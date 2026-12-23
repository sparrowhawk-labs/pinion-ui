// After a release: every component, taken from the CDN and pasted into a new page that loads only the CDN files.
// BROWSER=chromium | webkit | firefox. No local file is served except the page around the snippet.
import * as playwright from 'playwright';
import { components } from '../build/components.mjs';
import { CDN, wholePage } from '../build/release.mjs';
import { actions } from './actions.mjs';

const engine = process.env.BROWSER ?? 'chromium';
const html = Object.fromEntries(await Promise.all(components.map(async ({ slug }) => {
  const r = await fetch(`${CDN}/snippets/${slug}.html`);
  if (!r.ok) throw new Error(`${slug}: ${r.status}`);
  return [slug, await r.text()];
})));
const browser = await playwright[engine].launch();
const try1 = async (slug) => {
  const ctx = await browser.newContext({ viewport: { width: 900, height: 700 } });
  const p = await ctx.newPage();
  const bad = [];
  const hosts = new Set();
  p.on('pageerror', (e) => bad.push(e.message));
  p.on('response', (r) => { hosts.add(new URL(r.url()).host); if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  try {
    await p.route('http://my-page.test/', (r) => r.fulfill({ contentType: 'text/html', body: wholePage(`<div id="slot">${html[slug]}</div>`) }));
    await p.goto('http://my-page.test/', { timeout: 40000 });
    await p.waitForFunction(() => window.Alpine && [...document.querySelectorAll('#slot [x-data]')].every((e) => e._x_dataStack), null, { timeout: 40000 });
    const ok = actions[slug] ? await actions[slug](p) : (await p.locator('#slot > *').count()) > 0;
    return { ok: !!ok && !bad.length, bad, hosts };
  } catch (e) { return { ok: false, bad: [...bad, e.message.split('\n')[0]], hosts }; } finally { await ctx.close(); }
};
const results = [];
const queue = components.map((c) => c.slug);
await Promise.all(Array.from({ length: 4 }, async () => { for (let s; (s = queue.shift());) { let r = await try1(s); if (!r.ok) r = await try1(s); results.push({ slug: s, ...r }); } }));
await browser.close();
const failed = results.filter((r) => !r.ok);
for (const r of failed) console.log('NO ', r.slug, r.bad.join(' | ').slice(0, 200));
console.log(`${engine}: ${results.length - failed.length}/${results.length} work from ${CDN}; hosts: ${[...new Set(results.flatMap((r) => [...r.hosts]))].join(', ')}`);
process.exit(failed.length ? 1 : 0);

// Promises the README makes, checked on the shipped files over http.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as playwright from 'playwright';
import { CDN, version, wholePage } from '../build/release.mjs';

const dist = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'dist');
const snippet = (slug) => readFileSync(join(dist, 'snippets', `${slug}.html`), 'utf8');
const TYPES = { '.css': 'text/css', '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
let body = {};
const srv = createServer((req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  if (body[path]) { res.setHeader('content-type', 'text/html'); return res.end(/^<!doctype/.test(body[path]) ? body[path] : `<!doctype html><link rel="stylesheet" href="/pinion.css"><script defer src="/pinion.js"></script>${body[path]}`); }
  try { const f = readFileSync(join(dist, path)); res.setHeader('content-type', TYPES[extname(path)] ?? 'text/plain'); res.end(f); } catch { res.statusCode = 404; res.end(); }
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${srv.address().port}`;
const engine = process.env.BROWSER ?? 'chromium'; // chromium | webkit (Safari) | firefox
const browser = await playwright[engine].launch();
// The shipped files name the CDN. Before a release that address does not exist yet, so it is answered from dist/.
// CDN=live leaves the network alone: run it after the tag is pushed.
const page = async (path, options) => { const ctx = await browser.newContext(options); const p = await ctx.newPage();
  if (process.env.CDN !== 'live') await p.route(`${CDN}/**`, (r) => { const f = new URL(r.request().url()).pathname.split('/dist/')[1]; return r.fulfill({ contentType: TYPES[extname(f)], body: readFileSync(join(dist, f)) }); });
  p.missing = []; p.on('response', (r) => r.status() >= 400 && p.missing.push(r.url())); await p.goto(base + path); await p.waitForTimeout(200); return p; };

const tests = {
  'modal opens from host code and reports the answer': async () => {
    body['/modal'] = snippet('modal'); const p = await page('/modal');
    await p.evaluate(() => { window.addEventListener('confirmed', () => { window.answer = 'yes'; }); window.dispatchEvent(new CustomEvent('open-modal-confirm')); });
    await p.getByRole('button', { name: 'Delete project' }).click(); await p.waitForTimeout(400);
    return (await p.evaluate(() => window.answer)) === 'yes' && !(await p.getByText('This cannot be undone.').isVisible());
  },
  'toast fires from host code': async () => {
    body['/toast'] = snippet('notification-system'); const p = await page('/toast');
    await p.evaluate(() => window.dispatchEvent(new CustomEvent('notify', { detail: { type: 'error', content: 'Offline' } }))); await p.waitForTimeout(400);
    return p.getByText('Offline').isVisible();
  },
  'third accordion item needs one new word': async () => {
    const one = snippet('accordion').match(/ {2}<div x-data="\{ item: 'refund' \}">[\s\S]*?\n {2}<\/div>\n/)[0];
    body['/accordion'] = snippet('accordion').replace(one, one + one.replace("'refund'", "'third'").replace('Can I get a refund?', 'Third?').replace('Yes, within 30 days.', 'Third answer.'));
    const p = await page('/accordion'); await p.getByRole('button', { name: 'Third?' }).click(); await p.waitForTimeout(500);
    return await p.getByText('Third answer.').isVisible() && !(await p.getByText('Yes, within 30 days.').isVisible());
  },
  'accordion answers readable with JavaScript off': async () => {
    body['/nojs'] = snippet('accordion'); const p = await page('/nojs', { javaScriptEnabled: false });
    return (await p.getByText('Within two business days.').isVisible()) && p.getByText('Yes, within 30 days.').isVisible();
  },
  'accordion answers readable when the script never loads': async () => {
    body['/noscript'] = snippet('accordion'); const ctx = await browser.newContext(); const p = await ctx.newPage(); await p.route('**/pinion.js', (r) => r.abort());
    await p.goto(`${base}/noscript`); const hidden = !(await p.getByText('Within two business days.').isVisible()); await p.waitForTimeout(3400);
    return hidden && (await p.getByText('Within two business days.').boundingBox()).height > 10 && p.getByText('Yes, within 30 days.').isVisible();
  },
  'README: one modal for a table, with the name in the title': async () => {
    const code = readFileSync(join(dist, '../README.md'), 'utf8').match(/```html\n(<button onclick[\s\S]*?)```/)[1]; const [button, script] = [code.slice(0, code.indexOf('<script>')), code.slice(code.indexOf('<script>'))];
    body['/table'] = `<table><tr id="w"><td>${button}</td></tr></table>${script}${snippet('modal')}`; const p = await page('/table');
    await p.locator('#w button').click(); await p.waitForTimeout(400); const named = await p.getByText('Delete Website?').isVisible();
    await p.getByRole('button', { name: 'Delete project' }).click(); await p.waitForTimeout(300);
    return named && (await p.locator('#w').count()) === 0;
  },
  'headings use the page font until a tune is set': async () => {
    body['/font'] = `<style>body{font-family:Georgia}</style>${snippet('card')}`; const p = await page('/font'); const font = () => p.locator('h3').evaluate((e) => getComputedStyle(e).fontFamily);
    const before = await font(); await p.evaluate(() => { document.documentElement.dataset.tune = 'editorial'; });
    return before === 'Georgia' && (await font()) !== 'Georgia';
  },
  'brand color override': async () => {
    const css = readFileSync(join(dist, '../README.md'), 'utf8').match(/```css\n([\s\S]*?)```/)[1]; // the block readers copy
    body['/brand'] = `<style>${css}</style>${snippet('button')}`;
    body['/brand-whole'] = wholePage(snippet('button')).replace('</head>', `<style>${css}</style></head>`);
    const color = async (path) => (await page(path)).locator('button').evaluate((b) => getComputedStyle(b).backgroundColor);
    return (await color('/brand')) === 'rgb(122, 75, 30)' && (await color('/brand-whole')) === 'rgb(122, 75, 30)';
  },
  'light page stays light when the OS is dark': async () => {
    body['/os'] = snippet('card'); const p = await page('/os', { colorScheme: 'dark' });
    return (await p.locator('[data-pinion]').first().evaluate((b) => getComputedStyle(b).backgroundColor)) === 'rgb(255, 255, 255)';
  },
  'theme on a wrapper leaves the page alone': async () => {
    body['/wrap'] = `<p id="host">host</p><div data-theme="pinion-dark" data-tune="brutal">${snippet('card')}</div>`; const p = await page('/wrap');
    const bg = (s) => p.locator(s).first().evaluate((e) => getComputedStyle(e).backgroundColor);
    return (await bg('html')) === 'rgba(0, 0, 0, 0)' && (await bg('[data-theme]')) === 'rgb(13, 17, 23)';
  },
  'gallery: both copy buttons, nothing 404s, no sideways scroll': async () => {
    const p = await page('/index.html', { viewport: { width: 390, height: 800 } });
    // Only Chromium lets a test read the clipboard back, so record what the page writes.
    await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.copied = t; } } }); });
    const copied = async (sel) => { await p.locator(sel).click(); return p.evaluate(() => window.copied); };
    return (await copied('#tabs [data-copy]:not([data-page])')) === snippet('tabs') && (await copied('#tabs [data-page]')) === wholePage(snippet('tabs'))
      && p.missing.length === 0 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  },
  'starter page works': async () => { const p = await page('/starter.html'); await p.getByRole('tab', { name: 'Specs' }).click(); await p.waitForTimeout(300); return p.getByText('Specs panel.').isVisible(); },
  'README: the first page works as written, on the version in package.json': async () => {
    const readme = readFileSync(join(dist, '../README.md'), 'utf8');
    const pages = readme + readFileSync(join(dist, '../../../README.md'), 'utf8');
    if ([...pages.matchAll(/@html-v([\d.]+)\//g)].some(([, v]) => v !== version)) return false;
    body['/first'] = readme.match(/```html\n(<!doctype[\s\S]*?)```/)[1]; const p = await page('/first');
    await p.locator('[aria-label=Close]').click(); await p.waitForTimeout(400);
    const button = await p.locator('button[data-pinion]').evaluate((b) => getComputedStyle(b).backgroundColor);
    return button === 'rgb(9, 105, 218)' && !(await p.getByText('Your changes are live.').isVisible()) && p.missing.length === 0;
  },
};
const rows = await Promise.all(Object.entries(tests).map(async ([name, run]) => { try { return [name, await run()]; } catch (e) { return [name, false, e.message.split('\n')[0]]; } }));
await browser.close(); srv.close();
for (const [name, ok, why] of rows) console.log(ok ? 'ok ' : 'NO ', name, why ?? '');
process.exit(rows.every(([, ok]) => ok) ? 0 : 1);

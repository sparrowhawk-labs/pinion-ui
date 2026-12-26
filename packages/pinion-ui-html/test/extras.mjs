// Promises the README makes, checked on the shipped files over http.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as playwright from 'playwright';
import { colorable, coloredClasses, recolor } from '../build/colors.mjs';
import { components } from '../build/components.mjs';
import { BRAND, CDN, COLORS, version, wholePage } from '../build/release.mjs';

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
const readme = readFileSync(join(dist, '../README.md'), 'utf8');
const yes = (p) => p.locator('[data-pinion]:has(#confirm_title) button', { hasText: 'Delete' }).last();
const page = async (path, options) => { const ctx = await browser.newContext(options); const p = await ctx.newPage();
  if (process.env.CDN !== 'live') await p.route(`${CDN}/**`, (r) => { const f = new URL(r.request().url()).pathname.split('/dist/')[1]; return r.fulfill({ contentType: TYPES[extname(f)], body: readFileSync(join(dist, f)) }); });
  p.missing = []; p.on('response', (r) => r.status() >= 400 && p.missing.push(r.url())); await p.goto(base + path); await p.waitForTimeout(200); return p; };

const files = [['a.png'], ['b.png'], ['c.png']].map(([name]) => ({ name, mimeType: 'image/png', buffer: Buffer.from('x') }));
const sent = (p) => p.evaluate(() => [...new FormData(document.querySelector('form')).values()].map((f) => f.name).join());
/** For every painted frame: the page's background, the colour of a button with a transition, the icon. */
const watch = () => { const log = (window.frames_ = []); const look = () => {
  const b = document.querySelector('[aria-label="Toggle theme"]'), t = document.getElementById('trail');
  if (b && t) log.push([getComputedStyle(document.body).backgroundColor, getComputedStyle(t).color, [...b.querySelectorAll('svg')].map((s) => getComputedStyle(s).display).join()].join('|'));
  requestAnimationFrame(look); }; requestAnimationFrame(look); };
const themed = () => `<!doctype html><html data-theme="pinion"><head><link rel="stylesheet" href="/pinion.css"><style>body{background:var(--color-base-100)}#trail{color:var(--color-base-content);transition:color .2s}</style><script>(${watch})()</script></head><body>${snippet('theme-switcher')}<p id="trail">x</p><script defer src="/pinion.js"></script></body></html>`;

const tests = {
  'file-upload: a removed file is not sent, dropped files are, a reset empties the list': async () => {
    body['/files'] = `<form>${snippet('file-upload')}<button type="reset">Reset</button></form>`; const p = await page('/files');
    await p.locator('input[type=file]').setInputFiles(files); await p.locator('button[aria-label="Remove file"]').nth(1).click();
    const kept = await sent(p) === 'a.png,c.png' && await p.getByRole('listitem').count() === 2;
    const taken = await p.locator('input[type=file]').evaluate((i) => { const data = new DataTransfer(); data.items.add(new File(['x'], 'd.png', { type: 'image/png' })); data.items.add(new File(['x'], 'e.png', { type: 'image/png' })); return !i.parentElement.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: data })); });
    const dropped = await sent(p) === 'd.png,e.png' && await p.getByText('e.png').isVisible();
    let outside = true; // a drag from outside the browser: only Chromium lets a test make one
    if (engine === 'chromium') {
      const cdp = await p.context().newCDPSession(p), box = await p.getByText('or drag and drop here').boundingBox();
      for (const type of ['dragEnter', 'dragOver', 'drop']) await cdp.send('Input.dispatchDragEvent', { type, x: box.x + 9, y: box.y + 5, data: { items: [], files: [join(dist, 'pinion.css')], dragOperationsMask: 1 } });
      await p.waitForTimeout(200); outside = await sent(p) === 'pinion.css';
    }
    await p.getByRole('button', { name: 'Reset' }).click(); await p.waitForTimeout(100);
    return kept && taken && dropped && outside && await p.getByRole('listitem').count() === 0;
  },
  'theme-switcher: the page changes in one frame, and opens in the saved theme': async () => {
    body['/theme'] = themed(); const p = await page('/theme'); const click = () => p.getByRole('button', { name: 'Toggle theme' }).click();
    await click(); await p.waitForTimeout(400); const seen = new Set(await p.evaluate(() => window.frames_));
    await p.reload(); await p.waitForTimeout(400); const opened = new Set(await p.evaluate(() => window.frames_));
    return seen.size === 2 && opened.size === 1 && seen.has([...opened][0]) && await p.evaluate(() => document.documentElement.dataset.theme) === 'pinion-dark';
  },
  'button-group: the chosen button is filled, and only one is': async () => {
    body['/group'] = snippet('button-group'); const p = await page('/group'); await p.getByRole('button', { name: 'Month' }).click(); await p.mouse.move(0, 300); await p.waitForTimeout(400);
    const fill = await p.locator('button').evaluateAll((all) => all.map((b) => [b.getAttribute('aria-pressed'), getComputedStyle(b).backgroundColor !== 'rgba(0, 0, 0, 0)', getComputedStyle(b, '::after').width === '16px'].join()));
    return fill.join(' ') === 'false,false,false false,false,false true,true,true';
  },
  'terminal keeps the prompt and the command on one line': async () => {
    body['/terminal-line'] = snippet('terminal'); const p = await page('/terminal-line'); await p.waitForTimeout(900);
    return p.evaluate(() => { const [prompt, text] = [...document.querySelectorAll('.whitespace-pre-wrap span')].map((e) => e.getBoundingClientRect()); return prompt.top === text.top && prompt.left - document.querySelector('.whitespace-pre-wrap').getBoundingClientRect().left < 1; });
  },
  'terminal shows the HTML in a line as text and runs none of it': async () => {
    const lines = JSON.stringify([{ prompt: '$', text: 'cat <file> &lt; <img src=x onerror=window.ran=true>', typed: false, display: '' }]).replaceAll('&', '&amp;').replaceAll('"', '&quot;');
    const html = snippet('terminal'); body['/terminal'] = html.replace(/lines: \[.*\],/, () => `lines: ${lines},`); const p = await page('/terminal');
    await p.waitForTimeout(600);
    return body['/terminal'] !== html && !(await p.evaluate(() => window.ran)) && (await p.locator('body').innerText()).includes('cat <file> &lt; <img src=x onerror=window.ran=true>');
  },
  'modal opens from host code and reports the answer': async () => {
    body['/modal'] = snippet('modal'); const p = await page('/modal');
    await p.evaluate(() => { window.addEventListener('confirm-yes', () => { window.answer = 'yes'; }); window.dispatchEvent(new CustomEvent('open-modal-confirm')); });
    await yes(p).click(); await p.waitForTimeout(400);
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
  'README: delete a table row, step by step': async () => {
    const code = readme.match(/```html\n( *<table>[\s\S]*?)```/)[1];
    const modal = snippet('modal').replace(/ {2}<div @click="open = true"[\s\S]*?\n {2}<\/div>\n/, '');
    body['/table'] = `${code}${modal}`; const p = await page('/table');
    await p.getByRole('row', { name: 'Blog' }).getByRole('button').click(); await p.waitForTimeout(400); const named = await p.getByText('Delete Blog?').isVisible();
    await yes(p).click(); await p.waitForTimeout(400);
    return named && !modal.includes('@click="open = true"') && (await p.locator('tr').allInnerTexts()).join().includes('Website') && !(await p.locator('table').innerText()).includes('Blog');
  },
  'README: a second modal under another name': async () => {
    body['/two'] = snippet('modal') + snippet('modal').replaceAll('confirm', 'logout'); const p = await page('/two');
    await p.evaluate(() => { window.got = []; for (const n of ['confirm-yes', 'logout-yes']) window.addEventListener(n, () => window.got.push(n)); window.dispatchEvent(new CustomEvent('open-modal-logout')); });
    await p.waitForTimeout(400); const only = !(await p.locator('#confirm_title').isVisible()) && await p.locator('#logout_title').isVisible();
    await p.locator('[data-pinion]:has(> div #logout_title) button', { hasText: 'Delete' }).last().click(); await p.waitForTimeout(300);
    return only && (await p.evaluate(() => window.got.join())) === 'logout-yes';
  },
  'headings use the page font until a tune is set': async () => {
    body['/font'] = `<style>body{font-family:Georgia}</style>${snippet('card')}`; const p = await page('/font'); const font = () => p.locator('h3').evaluate((e) => getComputedStyle(e).fontFamily);
    const before = await font(); await p.evaluate(() => { document.documentElement.dataset.tune = 'editorial'; });
    return before === 'Georgia' && (await font()) !== 'Georgia';
  },
  'every color word can be replaced by another': async () => {
    const p = await page('/pinion.css'); await p.goto(`${base}/index.html`);
    const slugs = colorable(Object.fromEntries(components.map((c) => [c.slug, snippet(c.slug)])));
    const names = [...new Set(slugs.flatMap(([, html]) => coloredClasses(html).filter((c) => !/^(success|info|warning|error)/.test(c)).flatMap((c) => COLORS.map((w) => recolor(c, w)))))];
    const missing = await p.evaluate(async (list) => { const css = await (await fetch('pinion.css')).text(); const plain = css.replace(/\\/g, ''); return list.filter((c) => !plain.includes(`.${c}`)); }, names);
    if (missing.length) console.log('   no rule for', missing.slice(0, 12).join('  '));
    return names.length > 100 && !missing.length;
  },
  'README: alert in the brand color, button in red': async () => {
    body['/recolor'] = `<style>${BRAND}</style>${snippet('alert').replaceAll('success', 'primary')}${snippet('button').replaceAll('primary', 'error')}`; const p = await page('/recolor');
    const css = (l, k) => l.evaluate((e, key) => getComputedStyle(e)[key], k);
    return (await css(p.getByRole('alert'), 'borderLeftColor')) === 'rgb(122, 75, 30)' && (await css(p.locator('button[data-pinion]'), 'backgroundColor')) === (await p.evaluate(() => { const d = document.body.appendChild(document.createElement('i')); d.style.color = 'var(--color-error)'; return getComputedStyle(d).color; }));
  },
  'brand color override': async () => {
    const css = readme.match(/```css\n([\s\S]*?)```/)[1]; // the block readers copy
    if (css !== BRAND || css !== readFileSync(join(dist, 'brand.css'), 'utf8')) return false;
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
    return (await copied('#tabs [data-copy]:not([data-page])')) === snippet('tabs') && (await copied('#tabs [data-page]')) === wholePage(snippet('tabs')) && (await copied('[data-copy=starter]')) === readFileSync(join(dist, 'starter.html'), 'utf8') && (await copied('[data-copy=brand]')) === BRAND.trimEnd()
      && p.missing.length === 0 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  },
  'README: the first page works as written, on the version in package.json': async () => {
    const pages = readme + readFileSync(join(dist, '../../../README.md'), 'utf8');
    if ([...pages.matchAll(/@html-v([\d.]+)\//g)].some(([, v]) => v !== version)) return false;
    if (readme.match(/```html\n(<!doctype[\s\S]*?)```/)[1] !== readFileSync(join(dist, 'starter.html'), 'utf8')) return false;
    const p = await page('/starter.html');
    await p.locator('[aria-label=Close]').click(); await p.waitForTimeout(400);
    const button = await p.locator('button[data-pinion]').evaluate((b) => getComputedStyle(b).backgroundColor);
    return button === 'rgb(9, 105, 218)' && !(await p.getByText('Your changes are live.').isVisible()) && p.missing.length === 0;
  },
};
const rows = await Promise.all(Object.entries(tests).map(async ([name, run]) => { try { return [name, await run()]; } catch (e) { return [name, false, e.message.split('\n')[0]]; } }));
await browser.close(); srv.close();
for (const [name, ok, why] of rows) console.log(ok ? 'ok ' : 'NO ', name, why ?? '');
process.exit(rows.every(([, ok]) => ok) ? 0 : 1);

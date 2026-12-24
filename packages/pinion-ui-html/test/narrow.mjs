// Phone widths: no component may stick out of the screen or out of the box it was pasted into, in any tune, closed or open,
// and what you press must stay large enough for a finger. `scrollWidth` misses everything that sticks out to the left, so this
// measures the visible part of every element instead.
//   node test/narrow.mjs [slug …]           this folder's dist
//   DIST=https://cdn.jsdelivr.net/…/dist    a published version
//   CASES=file.json                         { name: html } instead of the snippets
//   BROWSER=chromium|webkit|firefox  POINTER=coarse|fine  OUT=file.json  REPORT=1 (list, do not fail)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as playwright from 'playwright';
import { components } from '../build/components.mjs';

const pkg = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = process.env.DIST ?? join(pkg, 'dist');
const engine = process.env.BROWSER ?? 'chromium';
const coarse = (process.env.POINTER ?? 'coarse') === 'coarse';
const only = process.argv.slice(2);
const read = async (path) => {
  if (!/^https?:/.test(dist)) return readFileSync(join(dist, path), 'utf8');
  const r = await fetch(`${dist}/${path}`);
  if (!r.ok) throw new Error(`${r.status} ${dist}/${path}`);
  return r.text();
};
const WIDTHS = [320, 375, 390, 430];
const TUNES = ['default', 'minimal', 'sharp', 'corporate', 'tech', 'brutal', 'editorial', 'luxury', 'soft', 'plush', 'pixel', 'draft', 'proto'];
const MARGIN = 16;
const FINGER = 44;

// How each component is opened. Several entries = several things that open.
const button = (name) => async (p) => p.getByRole('button', { name, exact: true }).first().click();
const first = async (p) => p.locator('#slot button:visible').first().click();
const OPEN = {
  dropdown: [button('Account')], sidebar: [button('Open menu')], modal: [button('Delete')], popover: [button('Help')],
  tooltip: [(p) => p.getByRole('button', { name: 'Hover me' }).hover()],
  'notification-system': [button('Show toast')], accordion: [button('When will it ship?')],
  collapse: [(p) => p.getByText('Show details', { exact: true }).click()],
  'lang-switcher': [first], 'settings-switcher': [first],
  'theme-tune-switcher': [button('Theme'), button('Tune')],
};
// Proof that it is open: without it, a click that missed would count as "nothing sticks out".
const shown = (sel) => async (p) => (await p.locator(sel).filter({ visible: true }).count()) > 0;
const OPENED = {
  dropdown: shown('text=Log out'), sidebar: shown('text=Settings'), modal: shown('[role=dialog]'), popover: shown('[role=dialog]'), tooltip: shown('[role=tooltip]'),
  'notification-system': shown('text=Saved'), accordion: shown('text=Within two business days.'), collapse: shown('text=These are the details.'),
  'lang-switcher': shown('a[href="/ja"]'), 'settings-switcher': (p) => p.locator('[role=option]:visible').count(), 'theme-tune-switcher': (p) => p.locator('[role=option]:visible').count(),
};
// These open inside the page and Escape does not close them, so they stay open while the tune changes.
const STAYS = ['accordion', 'collapse'];
const kind = (name) => Object.keys(OPEN).find((k) => name === k || name.startsWith(`${k}:`));

const MEASURE = ([margin, finger]) => {
  const vw = document.documentElement.clientWidth;
  const found = new Map();
  const small = new Map();
  const label = (el) => `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 24)}"`;
  const slot = document.getElementById('slot');
  for (const el of document.body.querySelectorAll('*')) {
    if (el === slot || el.closest('svg') !== null && el.tagName !== 'svg' || ['SCRIPT', 'STYLE', 'TEMPLATE'].includes(el.tagName)) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (getComputedStyle(el).pointerEvents === 'none' && el.closest('[aria-hidden=true]')) continue; // decoration
    if (r.width <= 1 || r.height <= 1) continue; // text for screen readers only
    // What a scroller or a clipping parent hides does not stick out.
    let [left, right] = [r.left, r.right];
    let floating = false;
    for (let n = el, pos = getComputedStyle(el).position; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (n !== el) {
        const holds = pos === 'fixed' ? false : pos === 'absolute' ? cs.position !== 'static' : true;
        if (holds) {
          if (cs.overflowX !== 'visible') { const b = n.getBoundingClientRect(); left = Math.max(left, b.left); right = Math.min(right, b.right); }
          pos = cs.position;
        }
      }
      if (cs.position === 'absolute' || cs.position === 'fixed') floating = true;
    }
    if (right - left <= 0) continue;
    const screen = Math.max(0, -left, right - vw);
    // Panels and dialogs may leave the box they were pasted into, not the screen.
    const box = floating ? 0 : Math.max(0, margin - left, right - (vw - margin));
    const by = Math.round(Math.max(screen, box) * 10) / 10;
    if (by > 0.6) found.set(`${screen > 0.6 ? 'screen' : 'box'} ${label(el)}`, by);
    if (el.matches('button, a[href], [role=option]') && !el.disabled) {
      // An invisible ::before or ::after can make the area larger than what is drawn.
      const size = (axis) => Math.max(r[axis], ...['::before', '::after'].map((ps) => { const s = getComputedStyle(el, ps); return s.content !== 'none' && s.position === 'absolute' && s.pointerEvents !== 'none' ? parseFloat(s[axis]) || 0 : 0; }));
      const [w, h] = [size('width'), size('height')];
      if (w < finger - 0.6 || h < finger - 0.6) small.set(label(el), `${Math.round(w)}x${Math.round(h)}`);
    }
  }
  return { out: [...found].sort((a, b) => b[1] - a[1]).slice(0, 3), small: [...small].slice(0, 6) };
};

const cases = process.env.CASES ? JSON.parse(readFileSync(process.env.CASES, 'utf8'))
  : Object.fromEntries(await Promise.all(components.map(async ({ slug }) => [slug, await read(`snippets/${slug}.html`)])));
const [css, js] = await Promise.all([read('pinion.css'), read('pinion.js')]);
const pageOf = (html) => `<!doctype html><html lang="en" data-theme="pinion" data-tune="default"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>t</title>
<link rel="stylesheet" href="/pinion.css"><script defer src="/pinion.js"></script></head><body style="margin:0;padding:${MARGIN}px;min-height:900px"><div id="slot">${html}</div></body></html>`;

// WebKit stops answering after some sixty pages, so each worker takes a new browser now and then.
const PER_BROWSER = 15;
const launch = () => playwright[engine].launch(engine === 'firefox' && coarse ? { firefoxUserPrefs: { 'ui.primaryPointerCapabilities': 1, 'ui.allPointerCapabilities': 1 } } : {});
const rows = Object.fromEntries(Object.keys(cases).filter((n) => n !== 'look-head' && (!only.length || only.includes(n))).map((name) => [name, { name, measured: 0, out: [], small: {} }]));
// One job = one component at one width, closed or with one thing open. SHARD=1/2 and SHARD=2/2 can go side by side.
const [shard, shards] = (process.env.SHARD ?? '1/1').split('/').map(Number);
const jobs = Object.keys(rows).flatMap((name) => WIDTHS.flatMap((width) => [null, ...(OPEN[kind(name)] ?? [])].map((open, i) => ({ name, width, open, state: open ? `open ${i}` : 'closed' })))).filter((_, i) => i % shards === shard - 1);
const run = async (browser, { name, width, open, state }) => {
  const ctx = await browser.newContext({ viewport: { width, height: 844 }, ...(coarse && engine !== 'firefox' ? { isMobile: true, hasTouch: true } : {}) });
  try {
    await ctx.route('**/*', (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/pinion.css') return route.fulfill({ contentType: 'text/css', body: css });
      if (path === '/pinion.js') return route.fulfill({ contentType: 'text/javascript', body: js });
      if (path === '/') return route.fulfill({ contentType: 'text/html', body: pageOf(cases[name]) });
      return route.abort();
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(15000);
    await p.goto('http://narrow.test/');
    await p.waitForFunction(() => window.Alpine && [...document.querySelectorAll('#slot [x-data]')].every((e) => e._x_dataStack));
    const out = [];
    if (await p.evaluate(() => matchMedia('(pointer: coarse)').matches) !== coarse) throw new Error(`the browser does not say pointer coarse = ${coarse}`);
    for (const [i, tune] of TUNES.entries()) {
      // Each tune opens it again, as a person would. The first one keeps its animations, the rest skip them.
      const again = open && i && !STAYS.includes(kind(name));
      if (again) { await p.keyboard.press('Escape'); await p.mouse.move(1, 840); await p.waitForTimeout(30); }
      if (i === 1) await p.addStyleTag({ content: '*, ::before, ::after { transition-duration: 0s !important; animation-duration: 0s !important; }' });
      await p.evaluate((t) => { document.documentElement.dataset.theme = 'pinion'; document.documentElement.dataset.tune = t; }, tune);
      if (open && !i || again) { await open(p); await p.waitForTimeout(i ? 80 : 450); }
      else if (open) await p.waitForTimeout(30);
      if (open && !(await OPENED[kind(name)](p))) throw new Error(`${name} did not open (${width}px, ${tune})`);
      out.push([tune, await p.evaluate(MEASURE, [MARGIN, FINGER])]);
    }
    return out.map(([tune, m]) => ({ name, state, width, tune, ...m }));
  } finally { await ctx.close(); }
};
await Promise.all(Array.from({ length: Number(process.env.WORKERS ?? 6) }, async () => {
  let browser = null, used = 0;
  const fresh = async () => { await browser?.close(); browser = await launch(); used = 0; };
  for (let job; (job = jobs.shift());) {
    if (!browser || used >= PER_BROWSER) await fresh();
    used++;
    // One retry in a new browser: a busy machine, not a broken component.
    const measured = await run(browser, job).catch(async (e) => { console.error('retry', job.name, job.width, job.state, e.message.split('\n')[0]); await fresh(); return run(browser, job); });
    for (const m of measured) {
      const row = rows[m.name];
      row.measured++;
      for (const [what, by] of m.out) row.out.push({ state: m.state, width: m.width, tune: m.tune, what, by });
      for (const [what, size] of m.small) row.small[what] ??= `${size} (${m.tune})`;
    }
  }
  await browser?.close();
}));

const results = Object.values(rows);
results.sort((a, b) => a.name.localeCompare(b.name));
if (process.env.OUT) writeFileSync(process.env.OUT, `${JSON.stringify(results, null, 1)}\n`);
const bad = results.filter((r) => r.out.length);
for (const r of bad) {
  const worst = r.out.reduce((a, b) => (b.by > a.by ? b : a));
  console.log(`${r.name}: ${r.out.length} findings, tunes ${[...new Set(r.out.map((o) => o.tune))].join(',')}, widths ${[...new Set(r.out.map((o) => o.width))].join(',')}, worst ${worst.by}px ${worst.what} (${worst.state}, ${worst.width}px, ${worst.tune})`);
}
if (process.env.SMALL) for (const r of results) if (Object.keys(r.small).length) console.log('small', r.name, JSON.stringify(r.small));
console.log(`${engine} ${coarse ? 'touch' : 'mouse'}: ${results.length} components, ${results.reduce((n, r) => n + r.measured, 0)} measurements, ${bad.length} stick out`);
if (bad.length && !process.env.REPORT) process.exit(1);

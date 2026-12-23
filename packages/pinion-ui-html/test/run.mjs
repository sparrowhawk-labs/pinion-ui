// Runs every snippet in a page that has never heard of Laravel and writes results.json.
//   look    computed styles vs the Laravel build, 3 looks, every element, every property
//   css     works with pinion.css alone
//   js      works with pinion.css + pinion.js
//   host    pasted into a Bootstrap page and a hand-styled page: host elements unchanged,
//           component unchanged
//   react / vue   mounted by the framework, survives a re-render of its parent
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as esbuild } from 'esbuild';
import { chromium } from 'playwright';
import { components } from '../build/components.mjs';
import { actions, server as serverCases } from './actions.mjs';

const pkg = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => join(pkg, ...p);
const only = process.argv.slice(2);
const list = only.length ? components.filter((c) => only.includes(c.slug)) : components;
const html = Object.fromEntries(components.map((c) => [c.slug, readFileSync(at('dist/snippets', `${c.slug}.html`), 'utf8')]));

// The Laravel look: official preset + Tailwind's own reset, compiled the way an app does it.
mkdirSync(at('.cache'), { recursive: true });
writeFileSync(at('.cache/reference.entry.css'), '@import "tailwindcss";\n@import "../../../src/resources/css/pinion-ui.css";\n@source "../dist/snippets/*.html";\n[x-cloak]{display:none!important}\n');
const tw = spawnSync('node_modules/.bin/tailwindcss', ['-i', '.cache/reference.entry.css', '-o', '.cache/reference.css'], { cwd: pkg, encoding: 'utf8', env: { ...process.env, NODE_PATH: at('node_modules') } });
if (tw.status) { console.error(tw.stderr); process.exit(1); }
for (const fw of ['react', 'vue']) {
  await esbuild({ entryPoints: [at(`test/${fw}.entry.js`)], outfile: at(`.cache/${fw}.js`), bundle: true, format: 'iife', logLevel: 'error', define: { 'process.env.NODE_ENV': '"production"', __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false' } });
}

const CSS = '<link rel="stylesheet" href="/dist/pinion.css">';
const JS = '<script defer src="/dist/pinion.js"></script>';
const LOOKS = [['pinion', 'default'], ['pinion-dark', 'brutal'], ['monokai', 'editorial']];
const hosts = {
  bootstrap: { css: '<link rel="stylesheet" href="/node_modules/bootstrap/dist/css/bootstrap.min.css">' },
  handmade: { css: `<style>html{font-family:Georgia,serif}body{color:#234;line-height:1.9;letter-spacing:.01em}h1,h2,h3{color:crimson;margin:2em 0 1em;text-transform:uppercase}
    main p{margin:1.5em 0;color:#555}a{color:green;text-decoration:underline}button{background:orange;color:#000;padding:14px 40px;border:3px dashed;border-radius:0;text-transform:uppercase;width:100%}
    ul{list-style:square;padding-left:3em}li{margin:.5em 0}input,select,textarea{border:4px solid red;padding:20px;width:100%}label{display:block;font-weight:bold;color:purple}
    table{border:2px solid}td,th{border:1px solid;padding:20px}.border{border:9px solid lime}.table{width:50%}svg{outline:1px solid red}img{max-width:50px}</style>` },
};
const HOST_BODY = `<h1>My site</h1><p class="border">Text with a <a href="#x">link</a>.</p><ul><li>One</li><li>Two</li></ul><button class="btn btn-primary">Mine</button>
  <form><label>Name <input class="form-control" value="x"></label></form><table class="table border"><tr><th>A</th><td>B</td></tr></table>`;

const page = (slug, q) => {
  const attrs = q.get('theme') ? ` data-theme="${q.get('theme')}" data-tune="${q.get('tune')}"` : '';
  const host = hosts[q.get('host')];
  const fw = q.get('fw');
  // The page margin belongs to the host; the look check removes it on both sides.
  const css = q.get('ref') ? '<link rel="stylesheet" href="/.cache/reference.css">' : q.get('nocss') ? '' : CSS;
  const js = q.get('js') ? JS : '';
  const body = fw ? `<div id="app"></div><script>window.SNIPPET=${JSON.stringify(html[slug]).replace(/</g, '\\u003c')}</script><script defer src="/.cache/${fw}.js"></script>`
    : `<div id="slot">${q.get('nosnippet') ? '' : html[slug]}</div>`;
  return `<!doctype html><html lang="en"${attrs}><head><meta charset="utf-8"><title>t</title>${host?.css ?? ''}${q.get('theme') ? '<style>body{margin:0}</style>' : ''}${css}${js}</head><body>${host ? `<div id="host">${HOST_BODY}</div><main>${body}</main>` : body}</body></html>`;
};
const TYPES = { '.css': 'text/css', '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const files = new Map();
const file = (path) => files.get(path) ?? files.set(path, readFileSync(at(path))).get(path);
const srv = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const m = url.pathname.match(/^\/t\/([\w-]+)$/);
  if (m) { res.setHeader('content-type', 'text/html'); return res.end(page(m[1], url.searchParams)); }
  try { const f = file(decodeURIComponent(url.pathname).replace(/^\/fonts\//, 'dist/fonts/')); res.setHeader('content-type', TYPES[extname(url.pathname)] ?? 'application/octet-stream'); res.setHeader('cache-control', 'max-age=600'); res.end(f); } catch { res.statusCode = 404; res.end(); }
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${srv.address().port}`;

const browser = await chromium.launch();

const PROBE = `window.__probe = (sel, only, hashed) => {
  document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.currentTime = 0; a.pause(); } });
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h; };
  const out = [];
  for (const root of document.querySelectorAll(sel)) [root, ...root.querySelectorAll('*')].forEach((el, i) => {
    if (['SCRIPT', 'TEMPLATE', 'STYLE'].includes(el.tagName)) return;
    for (const pseudo of [null, '::before', '::after']) {
      const cs = getComputedStyle(el, pseudo);
      if (pseudo && (cs.content === 'none' || cs.content === 'normal')) continue;
      const o = {};
      for (const k of only ?? cs) if (!k.startsWith('--') && k !== 'scrollbar-color') o[k] = cs.getPropertyValue(k);
      out.push([i + ':' + el.tagName.toLowerCase() + (pseudo ?? ''), hashed ? { n: Object.keys(o).length, hash: hash(JSON.stringify(o)) } : o]);
    }
  });
  return out;
}`;
const snap = (p, sel, only, hashed = false) => p.evaluate(([s, o, h]) => window.__probe(s, o, h), [sel, only ?? null, hashed]);
const diff = (a, b) => {
  const d = []; let n = 0;
  if (a.length !== b.length) d.push(['element count', a.length, b.length]);
  for (let i = 0; i < Math.min(a.length, b.length); i++) for (const k in a[i][1]) { n++; if (a[i][1][k] !== b[i][1][k]) d.push([a[i][0], k, a[i][1][k], b[i][1][k]]); }
  return { n, d };
};
const open = async (ctx, slug, q) => {
  const p = await ctx.newPage();
  await p.addInitScript(PROBE);
  p.errors = [];
  p.on('pageerror', (e) => p.errors.push(e.message));
  p.setDefaultTimeout(2500);
  await p.goto(`${base}/t/${slug}?${new URLSearchParams(q)}`, { timeout: 20000 });
  // Ready = the framework has mounted and re-rendered, and Alpine has picked up every root.
  if (q.fw) await p.waitForSelector('[data-renders="1"]', { state: 'attached', timeout: 15000 });
  if (q.js) await p.waitForFunction(() => window.Alpine && [...document.querySelectorAll('#slot [x-data]')].every((e) => e._x_dataStack), null, { timeout: 15000 });
  await p.waitForTimeout(20);
  return p;
};
// One retry: hover and typing are timing-sensitive when the machine is busy. A real break fails twice.
const act = async (ctx, slug, q) => { const first = await actOnce(ctx, slug, q); return first.ok || (!q.js && !q.fw) ? first : { ...await actOnce(ctx, slug, q), retried: true }; };
const actOnce = async (ctx, slug, q) => {
  const p = await open(ctx, slug, q);
  try {
    const ok = actions[slug] ? await actions[slug](p) : (await p.locator('#slot > *, #app > * > *').count()) > 0;
    return { ok: !!ok && p.errors.length === 0, errors: p.errors.slice(0, 2) };
  } catch (e) { return { ok: false, errors: [e.message.split('\n')[0], ...p.errors.slice(0, 1)] }; } finally { await p.close(); }
};
// Inherited text settings are the host's to decide; the component's box must not change.
const BOX = ['display', 'position', 'background-color', 'border-top-width', 'border-top-style', 'border-top-color', 'border-top-left-radius', 'padding-top', 'padding-left', 'margin-top', 'margin-bottom', 'margin-left', 'font-size', 'line-height', 'text-transform', 'text-decoration-line', 'color', 'box-shadow', 'opacity', 'list-style-type'];

const check = async ({ slug }) => {
  // A context per component: the switchers write to localStorage.
  const ctx = await browser.newContext({ viewport: { width: 900, height: 700 } });
  const r = { slug, look: { values: 0, different: 0, samples: [] } };
  const [theme0, tune0] = LOOKS[0];
  const [a, b] = await Promise.all([open(ctx, slug, { ref: 1, js: 1, theme: theme0, tune: tune0 }), open(ctx, slug, { js: 1, theme: theme0, tune: tune0 })]);
  if (slug === 'skin-wall') await Promise.all([a, b].map((p) => p.evaluate(() => Promise.race([document.fonts.ready.then(() => true), new Promise((r) => setTimeout(r, 1500))]))));
  if (slug === 'terminal') await Promise.all([a, b].map((p) => p.waitForTimeout(3500))); // let the typing finish
  for (const [theme, tune] of LOOKS) {
    await Promise.all([a, b].map((p) => p.evaluate(([th, tu]) => { Object.assign(document.documentElement.dataset, { theme: th, tune: tu }); }, [theme, tune])));
    await Promise.all([a, b].map((p) => p.waitForTimeout(30)));
    // Hash first: shipping 2.7M strings out of the browser is what made this slow.
    const [ha, hb] = await Promise.all([a, b].map((p) => snap(p, '#slot > *', null, true)));
    const n = ha.reduce((sum, [, x]) => sum + x.n, 0);
    const same = ha.length === hb.length && ha.every(([, x], i) => x.hash === hb[i][1].hash);
    const { d } = same ? { d: [] } : diff(...await Promise.all([a, b].map((p) => snap(p, '#slot > *'))));
    r.look.values += n; r.look.different += d.length; r.look.samples.push(...(process.env.FULL ? d : d.slice(0, 4)));
  }
  // And once with no theme or tune attribute at all: what a first paste looks like.
  await Promise.all([a, b].map((p) => p.evaluate(() => { delete document.documentElement.dataset.theme; delete document.documentElement.dataset.tune; })));
  const bare = diff(...await Promise.all([a, b].map((p) => snap(p, '#slot > *', [...BOX, 'font-weight']))));
  r.look.values += bare.n; r.look.different += bare.d.length; r.look.samples.push(...bare.d.slice(0, 4));
  await Promise.all([a.close(), b.close()]);
  const [css, js, react, vue] = await Promise.all([act(ctx, slug, {}), act(ctx, slug, { js: 1 }), act(ctx, slug, { js: 1, fw: 'react' }), act(ctx, slug, { js: 1, fw: 'vue' })]);
  Object.assign(r, { css, js, react, vue, host: {} });
  const clean = await open(ctx, slug, { js: 1 });
  const want = await snap(clean, '#slot > *', BOX);
  await clean.close();
  for (const host of Object.keys(hosts)) {
    const [before, after] = await Promise.all([open(ctx, slug, { host, nocss: 1, nosnippet: 1 }), open(ctx, slug, { host, js: 1 })]);
    const page = diff(await snap(before, '#host'), await snap(after, '#host'));
    const comp = diff(want, await snap(after, '#slot > *', BOX));
    const { ok } = await act(ctx, slug, { host, js: 1 });
    r.host[host] = { hostChanged: page.d.length, componentChanged: comp.d.length, works: ok, samples: [...page.d.slice(0, 3), ...comp.d.slice(0, 6)] };
    await Promise.all([before.close(), after.close()]);
  }
  if (serverCases[slug]) {
    const p = await open(ctx, slug, { js: 1 });
    r.followsServer = await serverCases[slug].kept(p).catch(() => false);
    await p.close();
  }
  await ctx.close();
  return r;
};

const started = Date.now();
const results = [];
const queue = [...list];
await Promise.all(Array.from({ length: Number(process.env.WORKERS ?? 8) }, async () => { for (let c; (c = queue.shift());) results.push(await check(c)); }));
await browser.close();
srv.close();
results.sort((a, b) => components.findIndex((c) => c.slug === a.slug) - components.findIndex((c) => c.slug === b.slug));
writeFileSync(at(only.length ? '.cache/results.partial.json' : 'test/results.json'), `${JSON.stringify(results, null, 1)}\n`);

if (!only.length) {
  const yes = (b) => (b ? 'yes' : 'NO');
  const byHand = Object.keys(serverCases);
  const kind = (r) => (byHand.includes(r.slug) ? 'edit per page' : r.css.ok ? 'CSS only' : r.js.ok ? 'CSS + JS' : 'broken');
  const count = (k) => results.filter((r) => kind(r) === k).length;
  writeFileSync(at('test/RESULTS.md'), `# What works outside Laravel

Generated by \`npm test\`. Every row was opened and operated in a real browser (Chromium).

- ${count('CSS only')} need only \`pinion.css\`, ${count('CSS + JS')} also need \`pinion.js\`, ${count('edit per page')} work but need the current page or language written by hand, ${count('broken')} are broken.
- Look: ${results.reduce((s, r) => s + r.look.values, 0).toLocaleString('en')} computed style values compared with the Laravel build, ${results.reduce((s, r) => s + r.look.different, 0)} differ.
- Bootstrap column: works in a Bootstrap 5.3 page; the number is how many colors or spacings follow Bootstrap instead.
- React and Vue: the HTML mounted as an HTML string, after a re-render. Not native components.

| Component | Needs | Same look | Own CSS page | Bootstrap page | React | Vue |
|---|---|---|---|---|---|---|
${results.map((r) => `| ${r.slug} | ${kind(r)} | ${r.look.different ? `${r.look.different} differ` : 'yes'} | ${yes(r.host.handmade.works)} | ${yes(r.host.bootstrap.works)}${r.host.bootstrap.componentChanged ? `, ${r.host.bootstrap.componentChanged}` : ''} | ${yes(r.react.ok)} | ${yes(r.vue.ok)} |`).join('\n')}
`);
}
const mark = (b) => (b ? 'ok ' : 'NO ');
for (const r of results) console.log(r.slug.padEnd(20), `look ${r.look.different}/${r.look.values}`.padEnd(18), 'css', mark(r.css.ok), 'js', mark(r.js.ok), 'react', mark(r.react.ok), 'vue', mark(r.vue.ok), Object.entries(r.host).map(([h, x]) => `${h}: page ${x.hostChanged} comp ${x.componentChanged} ${x.works ? 'ok' : 'NO'}`).join(' | '), [...r.js.errors].join(' ').slice(0, 90));
console.log(`${results.length} components in ${Math.round((Date.now() - started) / 1000)}s`);
// Every component must match the Laravel look, work with JS, and leave the host page alone (the look switchers exist to change it).
const changesPage = /switcher|look-head/;
const failed = results.filter((r) => r.look.different || !r.js.ok || !r.react.ok || !r.vue.ok || Object.values(r.host).some((h) => !h.works || (h.hostChanged && !changesPage.test(r.slug))));
if (failed.length) { console.error('FAILED', failed.map((r) => r.slug).join(', ')); process.exit(1); }

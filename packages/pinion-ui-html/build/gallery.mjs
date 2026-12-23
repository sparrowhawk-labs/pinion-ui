// dist/index.html — the page a developer opens first. Its own chrome is plain hand-written CSS
// (g-*), on purpose: it is itself a non-Laravel, non-Tailwind page with components pasted in.
import { BRAND, HEAD, SITE, wholePage } from './release.mjs';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const LOOKS = [
  ['Default', '', ''], ['Dark', 'pinion-dark', 'default'], ['Editorial', 'atelier', 'editorial'],
  ['Brutal', 'pop', 'brutal'], ['Soft', 'macaron', 'plush'], ['Terminal', 'monokai-dark', 'tech'],
];

const GUIDE = 'https://github.com/sparrowhawk-labs/pinion-ui/blob/main/packages/pinion-ui-html/README.md';
const card = ({ slug, note, guide }, html, needsJs) => `
<article class="g-card" id="${slug}">
  <header><h3>${slug}</h3>${needsJs ? '<span class="g-tag">uses pinion.js</span>' : ''}<span class="g-actions">${slug === 'look-head' ? '' : `<button type="button" class="g-copy g-quiet" data-copy="${slug}" data-page aria-label="Copy ${slug} as a whole page">Whole page</button>`}<button type="button" class="g-copy" data-copy="${slug}" aria-label="Copy ${slug} HTML">Copy HTML</button></span></header>
  ${slug === 'look-head' ? '<p class="g-note">Goes in &lt;head&gt;. Remembers the visitor’s theme between visits.</p>' : `<div class="g-stage">${html}</div>`}
  ${note ? `<p class="g-note">${esc(note)}${guide ? ` <a href="${GUIDE}#${guide[1]}">${guide[0]}</a>` : ''}</p>` : ''}
  <details><summary>Show HTML</summary><pre data-src="${slug}">${esc(html)}</pre></details>
</article>`;

export function gallery(components, snippets) {
  const groups = [...new Set(components.map((c) => c.group))];
  const needsJs = (slug) => /\sx-data/.test(snippets[slug]);
  const anchor = (g) => g.toLowerCase().replace(/[^a-z]+/g, '-');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Copy-paste HTML components, no build step — Pinion UI</title>
<meta name="description" content="${components.length} components as plain HTML. Add two lines to your page, copy a component, paste it. No framework, no build step, no npm. MIT.">
<link rel="canonical" href="${SITE}">
<meta property="og:title" content="Copy-paste HTML components, no build step — Pinion UI">
<meta property="og:url" content="${SITE}">
<meta property="og:image" content="https://pinion-ui.dev/images/og.png">
<link rel="icon" href="https://pinion-ui.dev/favicon.svg">
<link rel="stylesheet" href="pinion.css">
<script defer src="pinion.js"></script>
<style>
  body { margin: 0; font: 16px/1.6 system-ui, sans-serif; background: var(--color-base-200); color: var(--color-base-content); }
  .g-wrap { max-width: 1120px; margin: 0 auto; padding: 40px 20px 80px; }
  .g-wrap > h1 { font-size: clamp(28px, 5vw, 44px); line-height: 1.15; letter-spacing: -.02em; margin: 0 0 8px; text-wrap: balance; }
  .g-lead { margin: 0 0 32px; max-width: 60ch; opacity: .75; }
  .g-steps { list-style: none; padding: 0; margin: 0 0 40px; display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
  .g-steps li { background: var(--color-base-100); border: 1px solid var(--color-base-300); border-radius: 10px; padding: 18px; min-width: 0; }
  .g-steps b { display: block; margin-bottom: 6px; }
  .g-steps p { margin: 0 0 10px; font-size: 14px; }
  .g-wrap pre { margin: 0; padding: 12px; font: 12px/1.55 ui-monospace, Menlo, monospace; background: var(--color-base-200); border-radius: 6px; overflow: auto; max-height: 320px; }
  .g-steps pre { white-space: pre-wrap; overflow-wrap: anywhere; }
  .g-bar { position: sticky; top: 0; z-index: 20; display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; padding: 10px 0; background: var(--color-base-200); border-bottom: 1px solid var(--color-base-300); }
  .g-bar nav { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-left: auto; font-size: 14px; }
  .g-bar nav a { color: inherit; }
  @media (max-width: 600px) { .g-bar { position: static; } }
  .g-look { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 14px; }
  #g-attrs { flex-basis: 100%; margin: 2px 0 0; font-size: 13px; }
  .g-look button, .g-copy { font: 600 13px/1 system-ui, sans-serif; padding: 9px 12px; border-radius: 6px; border: 1px solid var(--color-base-300); background: var(--color-base-100); color: inherit; cursor: pointer; }
  .g-look button[aria-pressed=true] { background: var(--color-base-content); color: var(--color-base-100); }
  .g-wrap h2 { font-size: 22px; margin: 44px 0 14px; scroll-margin-top: 70px; }
  .g-grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); align-items: start; }
  .g-card { background: var(--color-base-100); border: 1px solid var(--color-base-300); border-radius: 10px; min-width: 0; scroll-margin-top: 70px; }
  .g-card > header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px 10px 10px 16px; border-bottom: 1px solid var(--color-base-300); }
  .g-card h3 { margin: 0; font: 600 14px/1.3 ui-monospace, Menlo, monospace; }
  .g-tag { font-size: 11px; opacity: .7; white-space: nowrap; }
  .g-actions { margin-left: auto; display: flex; gap: 6px; }
  .g-copy { background: var(--color-primary); color: var(--color-primary-content); border-color: transparent; white-space: nowrap; }
  .g-copy.g-quiet { background: var(--color-base-100); color: inherit; border-color: var(--color-base-300); }
  .g-row { margin: 10px 0 0 !important; }
  .g-top { display: flex; flex-wrap: wrap; gap: 4px 18px; margin: 0 0 28px; font-size: 14px; }
  .g-top a { color: inherit; }
  .g-top a:first-child { font-weight: 700; text-decoration: none; margin-right: auto; }
  .g-stage { padding: 22px 16px; }
  .g-note { margin: 0; padding: 0 16px 12px; font-size: 13px; }
  .g-card > .g-note:nth-child(2) { padding-top: 16px; }
  .g-card details { border-top: 1px solid var(--color-base-300); padding: 8px 16px 12px; font-size: 13px; }
  .g-card summary { cursor: pointer; }
  .g-card pre { margin-top: 8px; }
  [id="skin-wall"], [id="section-hero"], [id="theme-tune-switcher"], [id="pagination"] { grid-column: 1 / -1; }
</style>
</head>
<body>
<div class="g-wrap">
  <nav class="g-top"><a href="https://pinion-ui.dev/en">Pinion UI</a><a href="https://github.com/sparrowhawk-labs/pinion-ui/tree/main/packages/pinion-ui-html#readme">Guide and limits</a><a href="https://github.com/sparrowhawk-labs/pinion-ui">GitHub</a></nav>
  <h1>Copy a component. Paste it into any page.</h1>
  <p class="g-lead">${components.length} components as plain HTML. No framework, no build step, no npm. Free, MIT.</p>
  <ul class="g-steps">
    <li><b>New page</b><p>Copy a page with a message and a button, paste it into an empty file named <code>index.html</code>, and open that file.</p><p><button type="button" class="g-copy" data-copy="starter" data-page>Copy a starter page</button></p><p>For another component, press <strong>Whole page</strong> on it below.</p></li>
    <li><b>Page you already have</b><p>Add these two lines to your <code>&lt;head&gt;</code>. Then press <strong>Copy HTML</strong> on any component and paste it into your <code>&lt;body&gt;</code>.</p><pre data-src="head">${esc(HEAD)}</pre><p class="g-row"><button type="button" class="g-copy" data-copy="head">Copy two lines</button></p></li>
    <li><b>Your color</b><p>Add this to your CSS and change the first two values: the color, and the text on top of it.</p><pre data-src="brand">${esc(BRAND.trimEnd())}</pre><p class="g-row"><button type="button" class="g-copy" data-copy="brand">Copy CSS</button></p><p class="g-row">Only one component? Replace its color word in the HTML: <code>success</code> → <code>primary</code>.</p></li>
  </ul>
  <pre data-src="starter" hidden>${esc(starterBody(snippets))}</pre>
  <pre data-src="page" hidden>${esc(wholePage('%COMPONENT%'))}</pre>
  <div class="g-bar">
    <div class="g-look" role="group" aria-label="Look"><span>Change the whole look:</span>${LOOKS.map(([n, th, tu], i) => `<button type="button" data-theme-to="${th}" data-tune-to="${tu}" aria-pressed="${i === 0}">${n}</button>`).join('')}</div>
    <nav>${groups.map((g) => `<a href="#g-${anchor(g)}">${g.replace('&', '&amp;')}</a>`).join('')}</nav>
    <p id="g-attrs" hidden>Put this on your page: <code></code> It also sets the page’s background, text color and font.</p>
  </div>
  ${groups.map((g) => `<h2 id="g-${anchor(g)}">${g.replace('&', '&amp;')}</h2><div class="g-grid">${components.filter((c) => c.group === g).map((c) => card(c, snippets[c.slug], needsJs(c.slug))).join('')}</div>`).join('\n')}
</div>
<script>
  document.addEventListener('click', async (e) => {
    const copy = e.target.closest('[data-copy]');
    if (copy) {
      const source = (name) => document.querySelector('[data-src="' + name + '"]').textContent;
      const html = source(copy.dataset.copy);
      const text = 'page' in copy.dataset ? source('page').replace('  %COMPONENT%', () => html.trimEnd().replace(/^(?=.)/gm, '  ')) : html;
      try { await navigator.clipboard.writeText(text); } catch {
        const t = Object.assign(document.createElement('textarea'), { value: text }); // file:// has no clipboard API in some browsers
        document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
      }
      const before = copy.dataset.label ??= copy.textContent;
      copy.textContent = 'Copied';
      setTimeout(() => { copy.textContent = before; }, 1200);
    }
    const look = e.target.closest('[data-theme-to]');
    if (look) {
      const { themeTo, tuneTo } = look.dataset, root = document.documentElement;
      if (themeTo) { root.dataset.theme = themeTo; root.dataset.tune = tuneTo; } else { delete root.dataset.theme; delete root.dataset.tune; }
      document.querySelectorAll('[data-theme-to]').forEach((b) => b.setAttribute('aria-pressed', b === look));
      const attrs = document.getElementById('g-attrs');
      attrs.hidden = !themeTo;
      attrs.querySelector('code').textContent = '<html data-theme="' + themeTo + '" data-tune="' + tuneTo + '">';
    }
  });
</script>
</body>
</html>
`;
}

const starterBody = (snippets) => `${snippets.alert}\n<br>\n\n${snippets.button}`;
export const starter = (snippets) => wholePage(starterBody(snippets));

// Blade components → dist/{pinion.css, pinion.js, snippets/*.html, index.html}.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as esbuild } from 'esbuild';
import { components } from './components.mjs';
import { flattenLayers, scopedReset, scopeUtilities } from './css.mjs';
import { gallery, starter } from './gallery.mjs';
import { toSnippet } from './html.mjs';
import { BRAND } from './release.mjs';
import { recolored } from './colors.mjs';

const pkg = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => join(pkg, ...p);
const app = process.env.PINION_APP ?? resolve(pkg, '../../../pinion-ui-playground');
const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { cwd: pkg, encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, NODE_PATH: at('node_modules') }, ...opts });
  if (r.status !== 0) { console.error(r.stderr); process.exit(r.status ?? 1); }
  return r.stdout;
};

// 1. snippets
const rendered = JSON.parse(run('php', ['build/render.php', app], { input: JSON.stringify(components) }));
rmSync(at('dist/snippets'), { recursive: true, force: true });
mkdirSync(at('dist/snippets'), { recursive: true });
mkdirSync(at('.cache'), { recursive: true });
const snippets = Object.fromEntries(components.map(({ slug }) => [slug, `${toSnippet(rendered[slug])}\n`]));
for (const [slug, html] of Object.entries(snippets)) writeFileSync(at('dist/snippets', `${slug}.html`), html);
writeFileSync(at('dist/index.html'), gallery(components, snippets));
writeFileSync(at('dist/starter.html'), starter(snippets));
writeFileSync(at('dist/brand.css'), BRAND);
writeFileSync(at('.cache/colors.html'), recolored(snippets).join('\n')); // read by pinion.entry.css

// 2. CSS: Tailwind → unlayered → scoped → reset in front → minified
run('node_modules/.bin/tailwindcss', ['-i', 'build/pinion.entry.css', '-o', '.cache/raw.css']);
const theme = '@import "tailwindcss/theme.css" layer(theme);\n';
writeFileSync(at('.cache/reset.entry.css'), theme + readFileSync(at('node_modules/tailwindcss/preflight.css'), 'utf8'));
run('node_modules/.bin/tailwindcss', ['-i', '.cache/reset.entry.css', '-o', '.cache/reset.css']);
const resetOnly = readFileSync(at('.cache/reset.css'), 'utf8').replace(/@layer theme\s*\{[\s\S]*?\n\}\n/, '');
const utilities = scopeUtilities(flattenLayers(readFileSync(at('.cache/raw.css'), 'utf8')));
writeFileSync(at('.cache/pinion.css'), `${scopedReset(resetOnly)}\n${utilities}`);
// The font files sit next to the stylesheet; only the `pixel` tune asks for them.
cpSync(at('../../src/resources/fonts/pixelmplus'), at('dist/fonts/pixelmplus'), { recursive: true });
writeFileSync(at('.cache/pinion.css'), readFileSync(at('.cache/pinion.css'), 'utf8').replaceAll('../fonts/pixelmplus/', 'fonts/pixelmplus/'));
await esbuild({ entryPoints: [at('.cache/pinion.css')], outfile: at('dist/pinion.css'), minify: true, logLevel: 'warning', target: ['chrome120', 'safari17', 'firefox121'] });

// 3. JS
await esbuild({ entryPoints: [at('build/pinion.entry.js')], outfile: at('dist/pinion.js'), bundle: true, minify: true, format: 'iife', logLevel: 'warning' });

console.log(`${components.length} snippets · dist/pinion.css · dist/pinion.js`);

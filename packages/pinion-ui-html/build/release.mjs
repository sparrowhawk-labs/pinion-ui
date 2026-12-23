// Where a published version lives. The tag `html-v<version>` in the GitHub repo is what jsDelivr serves.
import { readFileSync } from 'node:fs';

export const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
export const CDN = `https://cdn.jsdelivr.net/gh/sparrowhawk-labs/pinion-ui@html-v${version}/packages/pinion-ui-html/dist`;
export const SITE = 'https://pinion-ui.dev/html/';
export const HEAD = `<link rel="stylesheet" href="${CDN}/pinion.css">
<script defer src="${CDN}/pinion.js"></script>`;

/** Colors a component can take. Any of these words in a snippet can be replaced by another one. */
export const COLORS = ['primary', 'secondary', 'accent', 'neutral', 'info', 'success', 'warning', 'error'];

/** Shown in the gallery, on pinion-ui.dev and in the README. */
export const BRAND = `:root {
  --color-primary: #7a4b1e;
  --color-primary-content: #ffffff;
  --pn-solid-primary: var(--color-primary);
  --pn-solid-primary-content: var(--color-primary-content);
  --pn-ink: var(--color-primary);
  --pn-solid-ink: var(--color-primary);
}
`;

/** A complete file: save it as index.html, open it, and `component` works. */
export const wholePage = (component) => `<!doctype html>
<html lang="en" data-theme="pinion" data-tune="default">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My page</title>
  ${HEAD.replace('\n', '\n  ')}
</head>
<body style="max-width: 40rem; margin: 3rem auto; padding: 0 1rem">

${component.trimEnd().split('\n').map((l) => (l ? `  ${l}` : l)).join('\n')}

</body>
</html>
`;

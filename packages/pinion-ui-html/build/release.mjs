// Where a published version lives. The tag `html-v<version>` in the GitHub repo is what jsDelivr serves.
import { readFileSync } from 'node:fs';

export const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
export const CDN = `https://cdn.jsdelivr.net/gh/sparrowhawk-labs/pinion-ui@html-v${version}/packages/pinion-ui-html/dist`;
export const SITE = 'https://pinion-ui.dev/html/';
export const HEAD = `<link rel="stylesheet" href="${CDN}/pinion.css">
<script defer src="${CDN}/pinion.js"></script>`;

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

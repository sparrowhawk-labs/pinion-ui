# Pinion UI for plain HTML

57 components as plain HTML. Copy one, paste it into any page. No framework, no build step, no npm. Free, MIT.

**[Open the gallery → pinion-ui.dev/html](https://pinion-ui.dev/html/)**

## Your first component, in one file

Save this as `index.html` and open it. You get a message you can close, and a button.

```html
<!doctype html>
<html lang="en" data-theme="pinion" data-tune="default">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My page</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sparrowhawk-labs/pinion-ui@html-v0.1.0/packages/pinion-ui-html/dist/pinion.css">
  <script defer src="https://cdn.jsdelivr.net/gh/sparrowhawk-labs/pinion-ui@html-v0.1.0/packages/pinion-ui-html/dist/pinion.js"></script>
</head>
<body style="max-width: 40rem; margin: 3rem auto; padding: 0 1rem">

  <div data-pinion class="flex gap-xs rounded-[var(--radius-box)] min-h-[var(--h-field-md)] px-[var(--px-field-md)] py-[var(--px-field-md)] text-[length:var(--text-field-md)] bg-base-100 text-base-content tune-border border-base-content/10 border-l-4 border-l-success" role="alert" x-data="{ show: true }" x-show="show" x-transition="">
    <div class="shrink-0 mt-0.5 text-success">
      <svg class="w-[1.25em] h-[1.25em]" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"></circle>
          <path stroke-linecap="round" stroke-linejoin="round" d="m8.5 12.5l2 2l5-5"></path>
        </g>
      </svg>
    </div>
    <div class="flex-1">
      <p class="font-semibold ">Saved</p>
      <div class="mt-1 "> Your changes are live. </div>
    </div>
    <button type="button" class="shrink-0 opacity-60 hover:opacity-100 transition-opacity cursor-pointer" @click="show = false" aria-label="Close">
      <svg class="w-[1em] h-[1em]" viewBox="0 0 24 24">
        <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" d="m18 6l-12 12M6 6l12 12"></path>
      </svg>
    </button>
  </div>

  <br>

  <button data-pinion class="inline-flex items-center justify-center whitespace-nowrap font-medium tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 rounded-[var(--radius-field)] border-[length:var(--border)] h-[var(--h-field-md)] px-[var(--px-field-md)] text-[length:var(--text-field-md)] gap-2 bg-solid-primary text-solid-primary-content border-transparent hover:bg-solid-primary/90 focus-visible:ring-primary cursor-pointer"> Save changes </button>

</body>
</html>
```

Now change `data-theme="pinion" data-tune="default"` to `data-theme="pop" data-tune="brutal"` and reload: same HTML, different look.

For any other component, press **Whole page** in the [gallery](https://pinion-ui.dev/html/) and paste it into an empty file.

## Add a component to a page you already have

1. Add two lines to your `<head>`:

   ```html
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sparrowhawk-labs/pinion-ui@html-v0.1.0/packages/pinion-ui-html/dist/pinion.css">
   <script defer src="https://cdn.jsdelivr.net/gh/sparrowhawk-labs/pinion-ui@html-v0.1.0/packages/pinion-ui-html/dist/pinion.js"></script>
   ```

2. In the [gallery](https://pinion-ui.dev/html/), press **Copy HTML** on a component and paste it into your `<body>`.
   Change the words. Keep the `data-pinion` attribute: it turns the styles on.

Do not want a CDN? Download the [`dist`](dist) folder and point the two lines at your copy.
Working with an AI assistant? Give it this page. The HTML of each component is at `dist/snippets/<name>.html`.

## Good to know

- **Your page keeps its own style.** Nothing outside `data-pinion` changes, as long as you do not set `data-theme` or `data-tune`.
  The other way round too: your `button { … }` or `p { … }` rules do not reach the components. Your class rules (`.content p`) do.
- **37 of the 57 components need only the CSS.** The gallery marks the ones that use `pinion.js`.
  Alpine.js is already inside it, so do not add Alpine yourself. If JavaScript is off or the script fails to load, accordion and tab content is shown in full.
- **Size:** 47 KB CSS and 29 KB JS, gzipped, for everything. For a short FAQ, use one `collapse` per question: it needs no JS at all.
- **Font:** components use your page's font.
- **Brand color:** add this to your CSS and change the first two values (the color, and the text on top of it).

  ```css
  :root {
    --color-primary: #7a4b1e;
    --color-primary-content: #ffffff;
    --pn-solid-primary: var(--color-primary);
    --pn-solid-primary-content: var(--color-primary-content);
    --pn-ink: var(--color-primary);
    --pn-solid-ink: var(--color-primary);
  }
  ```

- **Change the look** with two attributes on `<html>`, for example `data-theme="atelier" data-tune="editorial"`.
  This also sets the background, text color and font of the page. To restyle one part only, put both on a wrapper `<div>`.
  Names are at the end of this page.
- **Dark mode does not switch by itself.** Set `data-theme="pinion-dark"` when you want it.
- **Your own tweaks:** use your own class or `style="…"`. `pinion.css` holds only the classes the components use,
  so other Tailwind classes do nothing here.
- **You may edit anything inside a snippet.** Text, order, and other snippets pasted into it (a button in a card, a form in a modal).
- **Adding an accordion item:** copy one `<div x-data="{ item: 'ship' }">` block and change that one word.
  **Adding a tab:** copy a button and the panel after it, and change `data-pn-tab` on both.
- **Pasting the same component twice?** Give the second one new `id`, `for` and `name` values.

## Talk to your own code

| You want to | Write |
|---|---|
| Open the modal | `window.dispatchEvent(new CustomEvent('open-modal-confirm'))` (`close-modal-confirm` closes it; `confirm` is the name in the snippet) |
| Know the answer | `window.addEventListener('confirmed', () => { … })`. The red button in the snippet sends it |
| Show a toast | `window.dispatchEvent(new CustomEvent('notify', { detail: { type: 'success', content: 'Saved' } }))` |
| Read a field | It is a normal form field: `change` and `input` events, `name`, form submit |

One modal is enough for a whole table. Remember which row was clicked, put its name in the title, open the modal, act on `confirmed`:

```html
<button onclick="askDelete(this.closest('tr'), 'Website')">Delete</button>
<script>
  let row;
  function askDelete(tr, name) {
    row = tr;
    window.dispatchEvent(new CustomEvent('open-modal-confirm'));
    document.getElementById('confirm_title').textContent = `Delete ${name}?`;
  }
  window.addEventListener('confirmed', () => row.remove());
</script>
```

If you open it only from your own code, delete the first `<div @click="open = true">…</div>` (the red trigger button) from the snippet.

## Limits

| Where | What happens |
|---|---|
| Version 0.1 | The HTML of a component may still change between versions. The address above names one version, so a page you made keeps working. |
| Browsers | Every component is tested in the engines of Chrome, Safari and Firefox on a Mac. Not tested on phones. The CSS is built with Tailwind v4, which needs Chrome 111, Safari 16.4 or Firefox 128, or newer. |
| `pagination`, `pagination-simple`, `lang-switcher` | Work, but the current page or language is fixed in the HTML. Write it for each page yourself. |
| A page that uses Bootstrap | Everything works. Some colors and paddings follow Bootstrap, because both use names like `text-primary`. |
| A page that already uses Tailwind | Use the Tailwind preset in [`pinion-ui-css`](../pinion-ui-css) instead. |
| React, Vue | The HTML works when inserted as an HTML string. There are no `<Tabs>`-style components yet. |

## Theme and tune names

Themes (`data-theme`; add `-dark` for the dark version): `pinion`, `monokai`, `neotokyo`, `frost`, `ember`, `vapor`, `botanical`, `solar`, `zen`, `pop`, `verdigris`, `bigblue`, `led`, `synth`, `phosphor`, `nixie`, `payments`, `docs`, `mono`, `ops`, `finance`, `people`, `health`, `analytics`, `devtool`, `comms`, `growth`, `commerce`, `education`, `legal`, `logistics`, `media`, `security`, `kids`, `wellness`, `civic`, `atelier`, `estate`, `food`, `travel`, `creative`, `agri`, `factory`, `carbon`, `glyph`, `noir`, `tide`, `nocturne`, `clay`, `moss`, `quartz`, `midnight`, `glacier`, `signal`, `macaron`.

Tunes (`data-tune`, shape and spacing): `default`, `minimal`, `sharp`, `corporate`, `tech`, `brutal`, `editorial`, `luxury`, `soft`, `plush`, `pixel`, `draft`, `proto`.
Most tunes name a Google Font. Load it yourself if you want it; without it the page uses the next font in the list.

## Develop

`npm run build` expands the Blade components (needs a Laravel app with pinion-ui; set `PINION_APP`).
`npm test` opens every component in the engines of Chrome, Safari and Firefox: look against the Laravel build,
behavior with and without JS, inside a Bootstrap page and a hand-styled page, in React and in Vue. Results: [`test/RESULTS.md`](test/RESULTS.md).
After a release, `node test/live.mjs` and `CDN=live node test/extras.mjs` run against the published files.

Release: raise `version` in `package.json` and the addresses in this file, `npm run build`, `npm test`, commit, push the tag `html-v<version>`.

# Pinion UI for plain HTML

Copy a component, paste it into any page. No framework, no build step, no npm.

> Prototype. Not published yet: use the files in `dist/`.

## Add one component to your page

1. Put `dist/pinion.css` and `dist/pinion.js` next to your page and add two lines to `<head>`:

   ```html
   <link rel="stylesheet" href="pinion.css">
   <script defer src="pinion.js"></script>
   ```

2. Open `dist/index.html` in a browser, press **Copy HTML** on a component, paste it into your `<body>`.
   The same HTML is in `dist/snippets/<name>.html`. `dist/starter.html` is a finished example.

3. Change the words. Keep the `data-pinion` attribute: it turns the styles on.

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
| `pagination`, `pagination-simple`, `lang-switcher` | Work, but the current page or language is fixed in the HTML. Write it for each page yourself. |
| A page that uses Bootstrap | Everything works. Some colors and paddings follow Bootstrap, because both use names like `text-primary`. |
| A page that already uses Tailwind | Use the Tailwind preset in `../pinion-ui-css` instead. |
| React, Vue | The HTML works when inserted as an HTML string. There are no `<Tabs>`-style components yet. |

## Theme and tune names

Themes (`data-theme`; add `-dark` for the dark version): `pinion`, `monokai`, `neotokyo`, `frost`, `ember`, `vapor`, `botanical`, `solar`, `zen`, `pop`, `verdigris`, `bigblue`, `led`, `synth`, `phosphor`, `nixie`, `payments`, `docs`, `mono`, `ops`, `finance`, `people`, `health`, `analytics`, `devtool`, `comms`, `growth`, `commerce`, `education`, `legal`, `logistics`, `media`, `security`, `kids`, `wellness`, `civic`, `atelier`, `estate`, `food`, `travel`, `creative`, `agri`, `factory`, `carbon`, `glyph`, `noir`, `tide`, `nocturne`, `clay`, `moss`, `quartz`, `midnight`, `glacier`, `signal`, `macaron`.

Tunes (`data-tune`, shape and spacing): `default`, `minimal`, `sharp`, `corporate`, `tech`, `brutal`, `editorial`, `luxury`, `soft`, `plush`, `pixel`, `draft`, `proto`.
Most tunes name a Google Font. Load it yourself if you want it; without it the page uses the next font in the list.

## Develop

`npm run build` expands the Blade components (needs a Laravel app with pinion-ui; set `PINION_APP`).
`npm test` opens every component in a browser: look against the Laravel build, behavior with and without JS,
inside a Bootstrap page and a hand-styled page, in React and in Vue. Results: `test/results.json`.

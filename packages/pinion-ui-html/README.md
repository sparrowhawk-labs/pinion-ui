# Pinion UI for plain HTML

56 components as plain HTML. Copy one, paste it into any page. No framework, no build step, no npm. Free, MIT.

**[Open the gallery → pinion-ui.dev/html](https://pinion-ui.dev/html/)**

## Your first component, in one file

Save this as `index.html` and open it. You get a message you can close, and a button.
It is the same file as **Copy a starter page** in the gallery.

```html
<!doctype html>
<html lang="en" data-theme="pinion" data-tune="default">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My page</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sparrowhawk-labs/pinion-ui@html-v0.3.0/packages/pinion-ui-html/dist/pinion.css">
  <script defer src="https://cdn.jsdelivr.net/gh/sparrowhawk-labs/pinion-ui@html-v0.3.0/packages/pinion-ui-html/dist/pinion.js"></script>
</head>
<body style="max-width: 40rem; margin: 3rem auto; padding: 0 1rem">

  <div data-pinion class="flex gap-xs rounded-[var(--radius-box)] min-h-[var(--h-field-md)] px-[var(--px-field-md)] py-md text-[length:var(--text-field-md)] bg-base-100 text-base-content tune-border border-base-content/10 border-l-4 border-l-success" role="alert" x-data="{ show: true }" x-show="show" x-transition="">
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
`data-theme` changes the colors, `data-tune` the shape, the spacing and the font. (A tune names a Google Font but does not load it. Until you do, you see a fallback.)

For any other component, press **Whole page** in the [gallery](https://pinion-ui.dev/html/) and paste it into an empty file.

## Add a component to a page you already have

1. Add two lines to your `<head>`:

   ```html
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sparrowhawk-labs/pinion-ui@html-v0.3.0/packages/pinion-ui-html/dist/pinion.css">
   <script defer src="https://cdn.jsdelivr.net/gh/sparrowhawk-labs/pinion-ui@html-v0.3.0/packages/pinion-ui-html/dist/pinion.js"></script>
   ```

2. In the [gallery](https://pinion-ui.dev/html/), press **Copy HTML** on a component and paste it into your `<body>`.
   Change the words. Keep the `data-pinion` attribute: it turns the styles on.
   Components have no space around them; add your own, for example `style="margin-top: 24px"`.

Do not want a CDN? Download the [`dist`](dist) folder and point the two lines at your copy.
Working with an AI assistant? Give it this page. The HTML of each component is at [`dist/snippets/<name>.html`](dist/snippets); the names are [below](#component-names).
These files always match the version on this page. The gallery can be one version behind for a short time after a release.

## Your colors

**Your brand color.** Add this to your CSS and change the first two values: the color, and the text on top of it.
Buttons, tabs, checkboxes and everything else that says `primary` in its HTML follow it.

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

**One component.** Replace the color word everywhere in its HTML, also inside longer names such as `bg-solid-primary`: `success` → `primary` turns the green alert into your brand color,
`primary` → `error` makes a button red. The words are `primary`, `secondary`, `accent`, `neutral`, `info`, `success`, `warning` and `error`.

**Text, lines and backgrounds** are `--color-base-content`, `--color-base-300` and `--color-base-100`. Set them the same way.
The questions of an accordion are plain text, so they use `--color-base-content`.

## Good to know

- **Your page keeps its own style.** Nothing outside `data-pinion` changes, as long as you do not set `data-theme` or `data-tune`.
  The other way round too: your `button { … }` or `p { … }` rules do not reach the components. Your class rules (`.content p`) do.
- **32 of the 56 components need only the CSS.** The gallery marks the ones that use `pinion.js`.
  Alpine.js is already inside it, so do not add Alpine yourself. If JavaScript is off or the script fails to load, accordion and tab content is shown in full.
- **Size:** 51 KB CSS and 29 KB JS, gzipped, for everything.
- **FAQ:** `accordion` keeps one answer open at a time and needs `pinion.js`. `collapse` (one per question) needs no JS. Both are fine.
- **`file-upload` sends nothing by itself.** The files go with your form: `<form method="post" enctype="multipart/form-data">`. The full green bar means that a file is on the list, not that it is uploaded.
  Change `accept` for the kinds of files you take, and `name` for the name your server reads.
- **A notice or a banner** is `alert`. A message that appears and goes away is `notification-system`.
- **Font:** components use your page's font, unless you set a `data-tune`.
- **Change the look** with two attributes on `<html>`, for example `data-theme="atelier" data-tune="editorial"`.
  This also sets the background, text color and font of the page. To restyle one part only, put both on a wrapper `<div>`.
  Names are at the end of this page.
- **Dark mode does not switch by itself.** Set `data-theme="pinion-dark"` when you want it.
- **Your own tweaks:** use your own class or `style="…"`. `pinion.css` holds only the classes the components use,
  so other Tailwind classes do nothing here.
- **You may edit anything inside a snippet.** Text, order, and other snippets pasted into it (a button in a card, a form in a modal).
- **Adding an accordion item:** copy one whole `<div x-data="{ item: 'ship' }"> … </div>`, change `ship` to any new word, then change the question and the answer.
  **Adding a tab:** copy a button and the panel after it, and change `data-pn-tab` on both.
- **Pasting the same component twice?** Give the second one new `id`, `for` and `name` values.

## Update a page you made earlier

1. Change the version in your two `<head>` lines to `@html-v0.3.0`.
2. Paste these components again, if your page has them. The changes are in their HTML, so step 1 alone does not bring them.
   Open the link in the table, press **Copy raw file** on GitHub, and replace the old one: everything from its first tag, the one with `data-pinion`, to the matching closing tag.
3. What you paste is a sample, so put your own words and settings back: the label, the button texts, `id`, `for` and `name`, and for a file field also `accept` and `multiple`.

Go by the version you copied each component from. If you once changed your two lines to `html-v0.2.0` without pasting anything
again, as the notes for that version first told you to, your components are still from the version you had before.

| Paste again, if your page has it | If you copied it from | Until you do |
|---|---|---|
| [`file-upload`](dist/snippets/file-upload.html) | any version before `html-v0.3.0` | **files removed with × are still sent** |
| [`theme-switcher`](dist/snippets/theme-switcher.html) | any version before `html-v0.3.0` | the page flickers when it changes between light and dark |
| [`button-group`](dist/snippets/button-group.html) | any version before `html-v0.3.0` | a click does not mark the chosen button |
| [`terminal`](dist/snippets/terminal.html) | `html-v0.1.0` or `html-v0.1.1` | **a security hole stays open** ([details](../../CHANGELOG.md#html-v012--2026-12-24)) |
| [`alert`](dist/snippets/alert.html), [`collapse`](dist/snippets/collapse.html), [`input`](dist/snippets/input.html), [`menu-divider`](dist/snippets/menu-divider.html) | any `html-v0.1.x` | part of their spacing is missing |
| [`card`](dist/snippets/card.html), [`dropdown`](dist/snippets/dropdown.html), [`input-number`](dist/snippets/input-number.html), [`pin-input`](dist/snippets/pin-input.html), [`radio-group`](dist/snippets/radio-group.html), [`range-slider`](dist/snippets/range-slider.html), [`select`](dist/snippets/select.html), [`stat`](dist/snippets/stat.html), [`stat-group`](dist/snippets/stat-group.html), [`textarea`](dist/snippets/textarea.html), [`timeline`](dist/snippets/timeline.html) | any `html-v0.1.x`, and your page sets `data-tune` to something other than `default` | their heights and gaps are off |
| [`pagination`](dist/snippets/pagination.html), [`popover`](dist/snippets/popover.html), [`settings-switcher`](dist/snippets/settings-switcher.html), [`sidebar`](dist/snippets/sidebar.html), [`theme-tune-switcher`](dist/snippets/theme-tune-switcher.html), [`tooltip`](dist/snippets/tooltip.html) | any version before `html-v0.2.1` | they can stick out of a phone screen, as before |

Every other component can stay as it is, also a `skin-wall`: it is no longer in the set, but one you pasted keeps working.

## Talk to your own code

| You want to | Write |
|---|---|
| Open the modal | `window.dispatchEvent(new CustomEvent('open-modal-confirm'))`. `close-modal-confirm` closes it |
| Know the answer | `window.addEventListener('confirm-yes', () => { … })`. The red button in the snippet sends it |
| Show a toast | `window.dispatchEvent(new CustomEvent('notify', { detail: { type: 'success', content: 'Saved' } }))` |
| Read a field | It is a normal form field: `change` and `input` events, `name`, form submit |

`confirm` is the name of the modal in the snippet. For a second modal on the page, paste it again and replace every `confirm` in it
with another word, for example `logout`. Its events are then `open-modal-logout` and `logout-yes`.
Then change the title, the text and the two button labels. To make its red button your brand color, replace `error` with `primary`.

### Ask before deleting a table row

1. Paste the `modal` snippet at the end of your `<body>`, outside the table.
   Delete its first inner block, `<div @click="open = true" class="cursor-pointer"> … </div>`: that is the demo button, and you have your own.
2. Your table and script. One modal serves every row; the title takes the name from the first cell.

   ```html
   <table>
     <tr><td>Website</td><td><button onclick="askDelete(this)">Delete</button></td></tr>
     <tr><td>Blog</td><td><button onclick="askDelete(this)">Delete</button></td></tr>
   </table>
   <script>
     let row;
     function askDelete(button) {
       row = button.closest('tr');
       window.dispatchEvent(new CustomEvent('open-modal-confirm'));
       document.getElementById('confirm_title').textContent = `Delete ${row.cells[0].textContent}?`;
     }
     window.addEventListener('confirm-yes', () => row.remove());
   </script>
   ```

The table and buttons here are yours, so they keep your page's look. Use the `table` and `button` snippets if you want them to match.
The `table` snippet has two columns. For a third, copy one `<th>` and one `<td>` per row, and put the button in that `<td>`.

## Limits

| Where | What happens |
|---|---|
| Version 0.1 | The HTML of a component may still change between versions. The address above names one version, so a page you made keeps working. |
| Browsers | Every component is tested in the engines of Chrome, Safari and Firefox on a Mac, also at phone widths (320 to 430px) with touch. Not tested on a real phone yet. The CSS is built with Tailwind v4, which needs Chrome 111, Safari 16.4 or Firefox 128, or newer. |
| `pagination`, `pagination-simple`, `lang-switcher` | Work, but the current page or language is fixed in the HTML. Write it for each page yourself. |
| A page that uses Bootstrap | Everything works. Some colors and paddings follow Bootstrap, because both use names like `text-primary`. |
| A page that already uses Tailwind | Use the Tailwind preset in [`pinion-ui-css`](../pinion-ui-css) instead. |
| React, Vue | The HTML works when inserted as an HTML string. There are no `<Tabs>`-style components yet. |

## Component names

- **Form:** `button`, `button-group`, `segmented`, `input`, `textarea`, `select`, `checkbox`, `radio`, `radio-group`, `toggle`, `file-upload`, `rating`, `range-slider`, `input-number`, `input-group`, `pin-input`
- **Data display:** `card`, `badge`, `avatar`, `avatar-group`, `accordion`, `collapse`, `divider`, `kbd`, `table`, `table-scroll`, `terminal`, `timeline`, `stat`, `stat-group`, `indicator`, `positioning-map`
- **Feedback:** `alert`, `progress`, `skeleton`, `spinner`, `notification-system`
- **Navigation:** `tabs`, `menu-item`, `menu-divider`, `dropdown`, `breadcrumb`, `sidebar`, `stepper`, `pagination`, `pagination-simple`, `lang-switcher`
- **Overlay:** `modal`, `tooltip`, `popover`
- **Look and page:** `theme-switcher`, `theme-tune-switcher`, `settings-switcher`, `backdrop`, `section-hero`, `look-head`

## Theme and tune names

Themes (`data-theme`; add `-dark` for the dark version): `pinion`, `monokai`, `neotokyo`, `frost`, `ember`, `vapor`, `botanical`, `solar`, `zen`, `pop`, `verdigris`, `bigblue`, `led`, `synth`, `phosphor`, `nixie`, `payments`, `docs`, `mono`, `ops`, `finance`, `people`, `health`, `analytics`, `devtool`, `comms`, `growth`, `commerce`, `education`, `legal`, `logistics`, `media`, `security`, `kids`, `wellness`, `civic`, `atelier`, `estate`, `food`, `travel`, `creative`, `agri`, `factory`, `carbon`, `glyph`, `noir`, `tide`, `nocturne`, `clay`, `moss`, `quartz`, `midnight`, `glacier`, `signal`, `macaron`.

Tunes (`data-tune`, shape and spacing): `default`, `minimal`, `sharp`, `corporate`, `tech`, `brutal`, `editorial`, `luxury`, `soft`, `plush`, `pixel`, `draft`, `proto`.
Most tunes name a Google Font. Load it yourself if you want it; without it the page uses the next font in the list.

## Develop

`npm run build` expands the Blade components (needs a Laravel app with pinion-ui; set `PINION_APP`).
`npm test` opens every component in the engines of Chrome, Safari and Firefox: look against the Laravel build,
behavior with and without JS, nothing sticking out of a phone screen, inside a Bootstrap page and a hand-styled page, in React and in Vue. Results: [`test/RESULTS.md`](test/RESULTS.md).
After a release, `node test/live.mjs` and `CDN=live node test/extras.mjs` run against the published files.

Release: raise `version` in `package.json` and the addresses in this file, `npm run build`, `npm test`, commit, push the tag `html-v<version>`.

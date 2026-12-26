# Changelog

All notable changes to `sparrowhawk-labs/pinion-ui` are documented here. The format
is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this
project adheres to the versioning policy in [`SEMVER.md`](./SEMVER.md) (which also
carries the authoritative audit trail of intentional default flips during `0.x`).

For releases before `v0.4.0`, see the per-tag GitHub release notes and `SEMVER.md`.

## [0.28.0] — 2026-12-26

Fixes a file field that sent files the user had removed. Also released for the plain HTML version as [`html-v0.3.0`](#html-v030--2026-12-26).

### How to update

1. **If you use `<x-skin-wall>`, copy it into your app first**: see [Keep using skin-wall](#keep-using-skin-wall).
2. `composer update` alone keeps you on v0.27, because a `^0.27` in your `composer.json` does not allow v0.28. Run:

   ```bash
   composer require sparrowhawk-labs/pinion-ui:^0.28
   npm run build
   php artisan view:clear
   ```

3. Look once at the two parts that changed, if you use them:

| If your app uses | You will see |
|---|---|
| `<x-button-group>` with `aria-pressed` | The chosen button is filled in the text color, with a small bar. The others get a gray outline, also if they had a colored one. Remove your own styles for the chosen button if you added some. For your brand color instead, see [`button-group`](./reference/components/button-group.md). |
| `<x-input floating>` | The label is above the field, so the form is a little taller. |

Nothing else changes. If your app has its own copy of `file-upload`, `theme-switcher`, `button-group` or `input` in `resources/views/components`,
the fixes are not in that copy.

### Removed
- **`<x-skin-wall>`** is no longer part of the free package. Everything up to v0.27.1 stays free under MIT, so you can keep it.

#### Keep using skin-wall

The component is one file and needs nothing else. While you are still on v0.27, copy it into your app:

```bash
mkdir -p resources/views/components
cp vendor/sparrowhawk-labs/pinion-ui/src/resources/views/components/skin-wall.blade.php resources/views/components/
```

Your `<x-skin-wall>` tags then work as before. Write it without a prefix: `<x-pn::skin-wall>` no longer finds it.
Already updated and seeing “Unable to locate a class or view for component [skin-wall]”? Download the file into the same folder:

```bash
curl -fL --create-dirs -o resources/views/components/skin-wall.blade.php https://raw.githubusercontent.com/sparrowhawk-labs/pinion-ui/v0.27.1/src/resources/views/components/skin-wall.blade.php
```

### Changed

**Default look changes** for `<x-button-group>` with `aria-pressed` and for `<x-input floating>`.

- **`<x-button-group>` shows which button is on.** The child with `aria-pressed="true"` is filled and carries a small bar, in every theme and
  tune. The other buttons of such a group get a neutral outline. Buttons without `aria-pressed` look the same as before.
  Setting `aria-pressed` when someone clicks is still up to your code, as before.
- **`<x-input floating>` puts the label above the field**, like every other input. The label no longer sits inside the box or moves.
  `floating` stays accepted and does nothing; `<x-select floating>` is unchanged.

### Fixed
- **`<x-theme-switcher>` no longer flickers.** The page used to change in steps for about 0.2 s, with both icons side by side. Now everything
  changes in one frame. A remembered dark theme no longer opens light first: the choice was saved under a key `<x-look-head>` did not read.
  It is now saved as `pn-theme`; a choice saved by an older version is still used.
- **`<x-file-upload>`: a file removed with × is no longer sent.** Before, with several files, the removed one was sent anyway. With `wire:model`
  it is now removed from the Livewire property too.
- **`<x-file-upload appearance="dropzone">` accepts dropped files.** Before, the browser opened the file instead. The box also highlights
  while files are held over it, and `form.reset()` empties the list.

### Added
- `<x-file-upload>` fires `file-upload-remove` with the removed file and the files that are left.
- `<x-theme-switcher storage-key="…">`.

### Documentation
- The README now takes you from an empty Laravel app to a first component on the screen.
- The number of themes is 55 (each light and dark) everywhere; some pages still said 37, 39, 45 or 54.

## [html-v0.3.0] — 2026-12-26

The same fixes as Laravel [`0.28.0`](#0280--2026-12-26), for the plain HTML version. The fixes are in the HTML you pasted, so changing the version alone does not bring them.

### How to update
1. Change the version in your two `<head>` lines to `@html-v0.3.0`.
2. Paste these again, if your page has them. Open the link, press **Copy raw file** on GitHub, and replace the old one: everything from its first tag,
   the one with `data-pinion`, to the matching closing tag.
3. What you paste is a sample, so put your own words and settings back: the label, the button texts, `id`, `for` and `name`, and for a file field also `accept` and `multiple`.

| Paste again, if your page has it | If you copied it from | Until you do |
|---|---|---|
| [`file-upload`](./packages/pinion-ui-html/dist/snippets/file-upload.html) | any version before `html-v0.3.0` | **files removed with × are still sent** |
| [`theme-switcher`](./packages/pinion-ui-html/dist/snippets/theme-switcher.html) | any version before `html-v0.3.0` | the page flickers when it changes between light and dark |
| [`button-group`](./packages/pinion-ui-html/dist/snippets/button-group.html) | any version before `html-v0.3.0` | a click does not mark the chosen button |

Coming from a version before `html-v0.2.1`? A few more components need it: see [the full list](./packages/pinion-ui-html/README.md#update-a-page-you-made-earlier).

### Removed
- The `skin-wall` snippet. A wall you already pasted keeps working. The last version that has it is [`html-v0.2.1`](https://github.com/sparrowhawk-labs/pinion-ui/blob/html-v0.2.1/packages/pinion-ui-html/dist/snippets/skin-wall.html).

### Changed
- The `button-group` sample is now a choice of one, and the `file-upload` sample a dropzone for several files.

## [0.27.1] — 2026-12-24

Phone fixes: six components stuck out of a 320–430px screen. On a wider screen nothing changes, unless a panel used to open
partly off the screen. Also released for the plain HTML version as [`html-v0.2.1`](#html-v021--2026-12-24).

### Fixed
- **`<x-pagination.full>` fits on a phone.** Below 640px it hides the page numbers next to the current one (the arrows beside them
  do the same) and keeps the first, current and last page: `‹ 1 … 5 … 20 ›`. Each button is still 44px wide or more in `md` and `lg`.
  Before, the row was cut off on both sides of a 320px screen, and with `plush` on a 375px one.
- **`<x-theme-tune-switcher>` fits on a phone.** Below 640px the bar goes onto a second line when it needs to, and the small
  category label is left out of the button (the open list still shows it). Before, the light/dark button was off the left edge.
  On touch screens each control now answers to a 44px area and the list rows are 44px tall.
- **Panels stay on the screen.** `<x-popover>`, `<x-tooltip>`, `<x-theme-tune-switcher>` and `<x-settings-switcher>` move
  sideways, only when part of the panel would be off the screen. The arrow keeps pointing at its button. A long tooltip wraps on a phone.
- **`<x-sidebar>`** is never wider than the screen (`size="lg"`, or `md` with the `pixel` tune).

Nothing to change in your code: run `composer update sparrowhawk-labs/pinion-ui` and rebuild your CSS (`npm run build`).

## [html-v0.2.1] — 2026-12-24

Plain HTML version ([`packages/pinion-ui-html`](./packages/pinion-ui-html/README.md)). Same phone fixes as Laravel [`0.27.1`](#0271--2026-12-24).

### How to update
1. Change the version in your two `<head>` lines to `@html-v0.2.1`.
2. Copy these components from the [gallery](https://pinion-ui.dev/html/) and paste them again, if your page has them. The changes are in their HTML, so step 1 alone does not bring them.

Go by the version you copied each component from. If you once changed your two lines to `html-v0.2.0` without pasting anything
again, as the notes for that version first told you to, your components are still from the version you had before.

| Paste again, if your page has it | If you copied it from | Until you do |
|---|---|---|
| `terminal` | `html-v0.1.0` or `html-v0.1.1` | **a security hole stays open** ([details](#html-v012--2026-12-24)) |
| `alert`, `collapse`, `input`, `menu-divider` | any `html-v0.1.x` | part of their spacing is missing |
| `card`, `dropdown`, `input-number`, `pin-input`, `radio-group`, `range-slider`, `select`, `stat`, `stat-group`, `textarea`, `timeline` | any `html-v0.1.x`, and your page sets `data-tune` to something other than `default` | their heights and gaps are off |
| `pagination`, `popover`, `settings-switcher`, `sidebar`, `theme-tune-switcher`, `tooltip` | any version before `html-v0.2.1` | they can stick out of a phone screen, as before |

Every other component can stay as it is.

### Fixed
- `pagination`, `popover`, `settings-switcher`, `sidebar`, `theme-tune-switcher` and `tooltip` no longer stick out of a 320–430px screen. Details: Laravel [`0.27.1`](#0271--2026-12-24).
- The `html-v0.2.0` notes said that pasted HTML continues to work after changing the two lines. That was wrong; they are corrected below.

## [0.27.0] — 2026-12-24

**Default look changes** for every tune except `default` (with a mouse). Also released for the plain HTML version as [`html-v0.2.0`](#html-v020--2026-12-24).

### Changed
- **Default flip — tunes now differ in control height and vertical spacing, and no longer sideways.** `p-lg`, `gap-md` and the other t-shirt
  utilities follow the tune on the vertical axis and stay the same on the horizontal one, so columns and edges keep
  their place when the tune changes. Control heights spread from 32 to 48px (md) instead of 36 to 42px (`pixel` was 49.5px, now 44px; `minimal` was 37.5px, now 44px). The `default` tune
  looks the same as before with a mouse. See [`SEMVER.md`](./SEMVER.md#v0270-and-html-v020--2026-12-24--spacing-by-axis) for the full table of old → new numbers.
- **Touch screens:** md controls are at least 44px and lg at least 48px tall, in every tune (including `default`, which grows from 40 to 44px on touch).
- **`data-tune-density`** now has five steps (`compact`, `snug`, `normal`, `relaxed`, `airy`), moves control heights as well, and no longer changes horizontal spacing. It can be set on a single section.
- **`<x-input floating>` and `<x-select floating>`** never shrink below their default height, so dense tunes no longer cut the text off.
- **Own CSS:** reading `var(--spacing-*)` for vertical space no longer follows the tune; use `var(--rhythm-*)` there instead.

### How to keep the previous look
- **Keep a control height:** override `--ovr-h-field-md` (or `--ovr-h-field-sm` / `--ovr-h-field-lg`), e.g. `:root { --ovr-h-field-md: 40px; }`.
- **Keep the old card sides / spacing:** override `--ovr-space-<size>` (for example `--ovr-space-lg`). It applies to **both** vertical and horizontal axes, so vertical spacing will follow that value too.
- **Reset only vertical density without changing font/radius/shadow:** set `data-tune-density="normal"` on `<html>` or on a section.
- **Keep the exact previous release:** stay on `sparrowhawk-labs/pinion-ui:^0.26` (Laravel) or `@html-v0.1.2` (plain HTML). Note that the `<x-terminal>` security fix is included in `v0.26.6` and `html-v0.1.2`.

### Added
- `--rhythm-3xs` … `--rhythm-7xl`: the vertical counterpart of `--spacing-*`, for your own CSS.
- `ui:eject` writes `py-* px-*` pairs when a tune's vertical and horizontal values differ.

## [html-v0.2.0] — 2026-12-24

Plain HTML version ([`packages/pinion-ui-html`](./packages/pinion-ui-html/README.md)). Same tune spacing and height change as Laravel [`0.27.0`](#0270--2026-12-24).

### Changed
- **Default flip — same vertical-only tune spacing and 32–48px control heights as Laravel `0.27.0`.** Horizontal spacing stays the same across tunes.
- **To upgrade from an older version, change the two `<head>` lines and paste some components again.** With only the two lines changed,
  `alert`, `collapse`, `input` and `menu-divider` lose part of their spacing (an `alert` shrinks from 80 to 48px), and others have
  the wrong height in tunes other than `default`. Go straight to `html-v0.2.1`: its [How to update](#html-v021--2026-12-24) lists every component.
  - Coming from `html-v0.1.0` or `html-v0.1.1`? Paste `terminal` again too, for the [security fix](#html-v012--2026-12-24).
  - *Corrected on 2026-12-24. This entry first said that pasted component HTML continues to work, which was wrong.*
- To keep the previous heights and spacing after pasting again, override `--ovr-h-field-md` / `--ovr-space-lg`, set `data-tune-density="normal"`, or stay on `@html-v0.1.2` and change nothing.

### Changed
- **Tunes now differ in height and vertical spacing, and no longer sideways.** `p-lg`, `gap-md` and the other t-shirt
  utilities follow the tune on the vertical axis and stay the same on the horizontal one, so columns and edges keep
  their place when the tune changes. Control heights spread from 32 to 48px (md) instead of 36 to 42px (`pixel` was 49.5px, now 44px). The `default` tune
  looks the same as before with a mouse. See SEMVER.md for the numbers.
- On touch screens, md controls are at least 44px and lg at least 48px tall, in every tune.
- `data-tune-density` has five steps (`compact` `snug` `normal` `relaxed` `airy`) and moves control heights as well. It can
  be set on a single section.
- `<x-input floating>` and `<x-select floating>` never shrink below their default height, so dense tunes no longer cut
  the text off.

### Added
- `--rhythm-3xs` … `--rhythm-7xl`: the vertical counterpart of `--spacing-*`, for your own CSS.
- `ui:eject` writes `py-* px-*` pairs when a tune's vertical and horizontal values differ.

### Fixed
- **Control heights in `pixel` and `minimal` tunes now match Laravel.** Before, the `:root[data-tune="pixel"]` / `:root[data-tune="minimal"]` overrides were dropped when scoping utilities to `[data-pinion]`, which made `pixel` controls taller (49.5px instead of 44px) and `minimal` controls shorter (37.5px instead of 44px).
- **`kbd` uses the tune's monospace font** (`--default-mono-font-family: var(--font-mono)` is now set on `[data-pinion]`).

## [0.26.6] — 2026-12-24

Security fix for `<x-terminal>` (Laravel). Also released for the plain HTML version as [`html-v0.1.2`](#html-v012--2026-12-24).

### Security
- **`<x-terminal>`: a line's `text` is now always shown as plain text.** Before, HTML inside `text` was rendered as part of
  the page, so any app that put someone else's text in a line (a user name, comment, or log) let that text run a script in
  the browser of whoever opened the page.
  - **Affected versions:** `v0.5.0` to `v0.26.5` (and plain HTML `html-v0.1.0`, `html-v0.1.1`).
  - **Affected usage:** you pass untrusted or external input into `lines[...]['text']` (for example user input, query strings,
    API responses, or log lines) without passing it through `e()` first.
  - **Not affected:** static lines you wrote yourself, `prompt`, `title`, and `text` values you had already passed through `e()`.
  - **How to fix:** run `composer update sparrowhawk-labs/pinion-ui`. If you previously wrapped `text` in `e()` as a workaround,
    remove it — otherwise `&lt;` will now be shown literally as `&lt;`.
  - **If you cannot update yet:** pass untrusted values through `e()`, e.g. `'text' => e($text)`.
  - A side effect of the same bug is fixed too: commands like `cat <file>` used to drop `<file>`.

### Fixed
- **`<x-terminal>`:** the prompt and the command are on one line again, without the empty line and the wide indent before them.

## [html-v0.1.2] — 2026-12-24

Security fix for the plain HTML `terminal` component ([`packages/pinion-ui-html`](./packages/pinion-ui-html/README.md)). Same
fix as Laravel [`0.26.6`](#0266--2026-12-24).

### Security
- **`terminal`: a line's `text` is now always shown as plain text.** Before, HTML inside `text` was rendered as part of the
  page, so any page that put someone else's text into a line's `text` let that text run a script in the visitor's browser.
  - **Affected versions:** `html-v0.1.0` and `html-v0.1.1`.
  - **Affected usage:** you changed a line's `text` in the pasted `terminal` snippet to show untrusted or external text (a name,
    comment, log, or query string).
  - **Not affected:** snippets where you only keep text you wrote yourself, `prompt`, or `text` that is already HTML-escaped.
  - **How to fix:** **re-paste the `terminal` HTML snippet** from `packages/pinion-ui-html/dist/snippets/terminal.html` (or, if
    you customized it, replace the `const esc = ...` line inside `highlight(text)`):
    - Before: `const esc = s =&gt; s.replace(/&amp;/g, '&amp;').replace(/&lt;/g, '&lt;').replace(/&gt;/g, '&gt;');`
    - After: `const esc = s =&gt; s.replace(/&amp;/g, '&amp;amp;').replace(/&lt;/g, '&amp;lt;').replace(/&gt;/g, '&amp;gt;');`
    The fix is in the pasted HTML itself — updating only `pinion.js` or `pinion.css` does **not** fix it.
  - A side effect of the same bug is fixed too: commands like `cat <file>` used to drop `<file>`.

### Fixed
- **`terminal`:** the prompt and the command are on one line again, without the empty line and the wide indent before them
  (also included in the re-pasted HTML snippet, not in `pinion.js` / `pinion.css`).

## [html-v0.1.1] — 2026-12-23

Plain HTML version only ([`packages/pinion-ui-html`](./packages/pinion-ui-html/README.md)). Nothing changes for the Laravel package.

### Added
- **Your own color in one paste.** [`dist/brand.css`](./packages/pinion-ui-html/dist/brand.css) is a short block to put in your CSS: change the first two values and every `primary` component follows.
- **Any component in any of the 8 colors.** Replace the color word in the pasted HTML (`success` → `primary`) and the styles for it are already in `pinion.css`.
- README: a step-by-step "Ask before deleting a table row".

### Changed
- The first example is the same everywhere (README, gallery, pinion-ui.dev): a message you can close, and a button.

## [html-v0.1.0] — 2026-12-23

First release of the plain HTML version ([`packages/pinion-ui-html`](./packages/pinion-ui-html/README.md)). It has its own
version and its own tags (`html-v*`). Nothing changes for the Laravel package.

### Added
- **57 components as HTML to copy and paste**, with one stylesheet and one script served from jsDelivr. No Laravel, no build step, no npm.
- **Gallery at [pinion-ui.dev/html](https://pinion-ui.dev/html/)**: copy a component, or copy it as a whole page that works when saved as a file.

## [0.26.4] — 2026-11-07

### Changed
- **The active page of `<x-pagination>` (primary) and the active `boxed` tab stay visible on tonal themes.** On the
  22 tonal blocks primary shares the surface's tone, so the boxed tab chip and the solid active page (`bg-primary`)
  blended into the page, and the soft / outline active page was the palest number in the row (ink of a pale
  primary, glyph light `#6D6C6C`). Now: solid × primary and boxed tabs → `bg-solid-primary
  text-solid-primary-content` (as `<x-button>`, v0.26.0); soft × primary, the default and outline × primary →
  `bg-solid-ink/15 text-solid-ink border-solid-ink/40` / `text-solid-ink border-solid-ink`. New token
  `--pn-solid-ink` (as `--color-solid-ink`, falling back to `--pn-ink`, then primary): the ink of the solid fill,
  emitted for every block and equal to `--pn-ink` except on the tonal ones (glyph light `#0B0B0B`). Every other
  theme computes the same colors as before.

### Fixed
- **`<x-toggle appearance="soft" color="neutral">` fills its thumb when checked.** The thumb class
  `peer-checked:[&_.xy-thumb]:bg-base-content` was missing from the safelist, so the checked thumb stayed
  base-100 and the switch looked off.
- The shipped `@sparrowhawk-labs/pinion-ui-css` dist now carries the v0.26.3 `--radius-textarea` tokens (it was not rebuilt then).

## [0.26.3] — 2026-11-07

### Fixed
- **`<x-textarea>` under `data-tune-radius="pill"` no longer runs its first line into the left curve.** A 999px
  field radius suits single-row controls but not a multi-line box. The textarea now rounds with a new token,
  `--radius-textarea`, which follows `--radius-field` everywhere except the pill override, where it is the box
  radius (1.5rem, `--ovr-radius-textarea`). `<x-input>` / `<x-select>` stay pills; `draft` keeps its own wobble
  (also when nested inside a pill page); `<x-input-group>` still squares the seams (its rounded ends still use `--radius-field`).

## [0.26.2] — 2026-11-07

### Fixed
- **Autofill background no longer pokes out of rounded `<x-textarea>` corners.** The wrapper can't clip
  (`overflow-clip` would cut the resize grip), so the bare `<textarea>` itself now gets the wrapper's inner
  radius (`FieldVariants::innerRadius()` — `--radius-field` minus `--border`; none for `underline`). The resize
  grip stays visible. `draft`'s multi-value wobble radius can't go through that `calc`, so `tune-core.css` spells
  draft's inner wobble out. Consumers who patched this with their own `textarea { border-radius: … }` rule can drop it.

## [0.26.1] — 2026-11-06

### Fixed
- **Autofill background no longer pokes out of rounded `<x-input>` / native single-row `<x-select>` corners.**
  The field wrapper owns border + radius and the inner control is transparent, but the browser's autofill paints
  the control's own (square) background. The wrapper now carries `overflow-clip` (`FieldVariants::CLIP`), which
  clips to its inner curve — and stays square at the seams `<x-input-group>` joins, so no gaps appear there or
  beside `prefix` / `suffix`. Focus rings inside `<x-input>`'s `append` slot are drawn inset so the clip doesn't
  cut them. `<x-textarea>`, list-mode and custom-mode `<x-select>` are unchanged (the clip would cut the resize
  grip, corner options or the dropdown). Consumers who patched this with their own `input { border-radius: … }`
  rule can drop it.

## [0.26.0] — 2026-11-06

### Changed
- **`<x-button>` solid × primary reads a new `--pn-solid-primary` fill, which is base-content-side on tonal
  themes.** The 22 tonal blocks (`glyph`, `carbon`, `noir`, `signal`, `tide`, `nocturne`, `moss`, `quartz`,
  `clay`, `glacier`, `midnight` and their `-dark`) put primary on the surface's own tone (1.05–1.18:1 against
  base-100 / base-200), so a filled primary button read as a flat chip. Their solid fill is now base-content
  mixed 15% toward base-200 (dark on light, light on dark), with matching `--pn-solid-primary-content`. The rule
  is data-driven in `gen-themes.mjs` (primary below 1.3:1 against the surface; the next-lowest theme is 1.51:1).
  Every other theme block (hand-written `reactive` included) emits `--pn-solid-primary` = primary, so it renders
  as before. The hover fill of `outline` / `wire` × primary uses the same variable (on tonal themes the old hover
  fill was invisible). On light tonal themes the solid primary fill equals the `neutral` fill.
- Only the button changed: badges, soft buttons, links, the active pagination item, the `boxed` tab and other
  primary uses keep `--color-primary`. A custom theme nested under a tonal parent should set
  `--pn-solid-primary` itself, or it inherits the parent's.
- `@sparrowhawk-labs/pinion-ui-css` `dist/pinion-ui.css` regenerated (adds the two `--pn-*` variables to every
  block). Hand-written CSS reads `var(--pn-solid-primary, var(--color-primary))`.

## [0.25.4] — 2026-11-06

### Fixed
- **`<x-modal>`'s × is now a 44px touch target.** Both close buttons (in-header and the floating one used when
  `title` is omitted) keep their visual size but carry an invisible, centred `::before` of a fixed 44px square
  (WCAG 2.5.5 / Apple HIG). It is fixed px rather than an `-inset-*` growth because the button follows the
  tune's rem scale (on `minimal` an inset growth reached only ~41px). Only `<x-modal>` changed; the sidebar's ×
  is untouched.
- **Consumers who patched the × with their own `::before` rule must remove it.** A rule such as
  `[role="dialog"] > button[aria-label="Close"]::before { content: ""; position: absolute; inset: -12px; }` wins
  over the new `top`/`left` and combines with the new size and translate, shifting the hit area ~22px up-left.
- **Titleless modals: the floating ×'s hit area now covers a ~32px square of the body's top-right corner**
  (was ~20px). Leave that corner free of links, inputs or other controls.

## [0.25.3] — 2026-10-19

### Fixed
- **v0.25.2's ink toggle fill was never generated in consumer builds.** `ToggleComposer` emits
  `peer-checked:bg-ink-<color>` / `peer-checked:[&_.xy-thumb]:bg-ink-<color>` by PHP interpolation, but the
  preset's `@source inline` safelist only listed the `bg-<color>` forms, so Tailwind dropped the ink variants
  and every checked toggle (except `neutral`) rendered as OFF. Two safelist lines added. Found by the
  playground sync's Playwright check before deploy; **v0.25.2 should not be used.**

## [0.25.2] — 2026-10-18

> **Do not use v0.25.2** — the ink toggle fill is missing from consumer builds (safelist); fixed in v0.25.3.

### Fixed
- **`<x-toggle>`'s checked fill takes the ink.** The rail of `solid` / `wire` and the thumb of `soft` now paint
  `bg-ink-<color>` when checked (was `bg-<color>`), and the `stateLabel` ON text is `base-100` for every color
  (was `<color>-content`). A toggle is a state lamp, not a surface: its only signal is the fill under a
  `base-100` thumb, so it follows the progress / upload fill rule (v0.23.2). On the achromatic Tonal theme
  `signal` / `signal-dark` the `primary` / `secondary` rail sat at 1.3:1 against the unchecked rail and the thumb at
  1.1–1.4:1 against the rail — a checked switch was unreadable in both modes. Ink is ≥ 4.5:1 against `base-100`
  by construction, so the thumb and the ON label now read everywhere (`signal-dark` solid primary: rail 3.45:1,
  thumb 5.03:1). Where ink = color (most saturated primaries on light themes) nothing changes; where it differs
  the ON color shifts toward the theme's text color — `ember` / `pop` light `warning` yellow → olive, `pop`'s yellow
  `primary` → dark. Default flip, recorded in `SEMVER.md` with the counts. `neutral` keeps `base-content`
  (v0.25.1). Fixtures updated; before / after page and the rejected alternatives (keep as is / recolor the
  theme): `scripts/compare-page/specs/signal-toggle.json`.

## [0.25.1] — 2026-10-18

### Fixed
- **`<x-toggle color="neutral">` paints `base-content` in every appearance.** `solid` wrote
  `peer-checked:bg-neutral` on the rail and `soft` put `bg-neutral` on the thumb; on every dark theme `neutral`
  is a near-base grey (≈ 1.2:1 against the `base-300` rail), so a checked neutral switch looked unchecked —
  the same fault v0.24.1 fixed for `wire`. Now `neutral` → `base-content` for `solid` / `soft` / `wire` alike
  (rail, soft thumb, the `stateLabel` ON text becomes `base-100`). The checkbox / radio keep `neutral` on
  `solid` because their `-content` glyph still reads; a toggle has no glyph. Light themes barely change
  (`neutral` ≈ `base-content` there); the other seven colors are untouched. Default flip, recorded in
  `SEMVER.md`. Fixtures added; before / after page: `scripts/compare-page/specs/toggle-solid-soft.json`.

## [0.25.0] — 2026-10-18

> **Packagist note:** the `v0.25.0` tag was re-pointed after an accidental early push, and Packagist kept the first
> reference (`5465ca5`, the v0.24.1 tree) because published versions are immutable. **Installing exactly `0.25.0` from
> Packagist does not contain the deterministic ids** — require `^0.25.1` (its reference is correct and includes everything below).

### Changed
- **Generated ids are deterministic.** The default `id` of `<x-input>`, `<x-textarea>`, `<x-select>`,
  `<x-input-number>`, `<x-range-slider>`, `<x-toggle>`, `<x-file-upload>`, `<x-checkbox>`, `<x-radio>`,
  `<x-radio-group>`, `<x-modal>` and `<x-sidebar>` was `{name}_<uniqid()>` — a fresh random suffix on every
  render — and `<x-accordion-item>` (without `name`) and `<x-collapse>` used `random_bytes` the same way. It is now `{name}_{n}` where `n` counts occurrences of that base within the request (`email_1`,
  `email_2`, … and `input_1` / `modal_1` / `sidebar_1` / `item_1` / `collapse_1` when there is no name). Inside a rendering Livewire
  component the id is prefixed with the component id (`{livewireId}-email_1`) so a partial re-render reproduces
  the ids it rendered the first time and cannot collide with the rest of the page. The base is sanitised to
  `[A-Za-z0-9_-]` for every component (`user[email]` → `user_email_1`; previously only `<x-checkbox>` did this).
  An explicit `id` still wins, as before. The ids are deterministic but not an API — keep passing `id` when
  something outside the component references it. Motivation: static exports (spatie/laravel-export) and
  snapshot tooling now produce byte-identical HTML run after run, and code-sample caches keyed on rendered
  markup stop missing on every request. Views published with `ui:eject` before this release keep `uniqid()`.
- New helpers `pn_id(string $base): string` and `pn_id_reset(): void` (`src/helpers.php`). The counters
  live on the current Request's attribute bag (PHP-FPM, Octane and the export crawler each start at `_1`
  with no middleware); outside a container a process-wide static is used. `pn_id_reset()` clears them —
  for tests and for console code that renders several documents in one process.

### Fixed
- `<x-modal>` / `<x-sidebar>` without an explicit `id` inside a Livewire component changed their
  `open-modal-{id}` / `open-sidebar-{id}` event names on every re-render; the Livewire-scoped counter keeps
  them stable.

### Tests
- `tests/Id/run.php` — 13 checks on `pn_id()` (sequence, sanitising, reset, static fallback). Wired into
  `composer test` and CI.

## [0.24.1] — 2026-10-18

> **Packagist note:** Packagist's `v0.24.1` points at the pre-amend commit `225752f` (same content, different SHA). Harmless, but prefer `^0.25.1`.

### Fixed
- **Checked `wire` toggle with `color="neutral"` fills with `base-content`.** It wrote `peer-checked:bg-neutral
  peer-checked:border-neutral`; on dark themes `neutral` is a near-base grey, so the checked rail and its
  `base-100` thumb sank into the page and a checked switch looked unchecked. Now the `wire` toggle routes
  `neutral` → `base-content` exactly as the `wire` checkbox / radio already did (`solid` / `soft` toggles are
  unchanged). Fixture added; before / after page: `scripts/compare-page/specs/toggle-neutral.json`.
- **`outline-neutral` / `wire-neutral` buttons write `hover:border-transparent`** like the other seven colors
  (they were `border-base-content/10` kept / `hover:border-base-content`). No visible change — the rim was the
  fill's own color — the variant map is simply uniform now.

### Changed
- **`backdrop.css` no longer redefines `--pn-ink` locally.** `.pn-backdrop` used the public ink token name for
  its own 5 % `base-content` mix (`--pn-ink` is the primary ink read by pinion-sections). Renamed to the
  private `--pn-backdrop-ink`; only the backdrop's own `<i>` layers read it, so nothing downstream changes.
  The css package does not bundle `backdrop.css` (dist gate: zero differences).

## [0.24.0] — 2026-10-15

### Changed
- **`corporate` and `editorial` tunes use BIZ UD for Japanese.** `corporate` falls back to `BIZ UDPGothic`
  (was `Noto Sans JP`) and `editorial` to `BIZ UDPMincho` (was `Shippori Mincho`); both are Morisawa-made,
  OFL, on Google Fonts. Latin faces are unchanged (IBM Plex Sans / Playfair Display / Source Serif 4), and
  the `data-ja="off"` stacks are untouched. `tune-fonts.json` and the css package dist are updated in
  step; `Shippori Mincho` is dropped from the family list (no tune uses it). Consumers that load fonts
  from the map get the new families automatically; others must add the two families to their link.

## [0.23.3] — 2026-10-15

### Fixed
- **The checked `wire` checkbox / toggle keeps its outline.** v0.23.2 wrote `peer-checked:border-transparent`
  on the filled `wire` box / track, treating it like the `solid` checked state. That misread the variant:
  `wire` is the line-drawn appearance, and a checked `wire` control without its outline reads as a `solid`
  one — the outline is what makes it `wire`. Back to the v0.23.1 `peer-checked:border-<name>` (the ink), so
  the fill keeps a 1px ink rim where ink ≠ color, exactly as the `wire` radio always did. The other two
  v0.23.2 changes (ink progress / upload fills, `hover:border-transparent` on the hovered `outline` / `wire`
  button) are unchanged. No markup changes; fixtures regenerated; css package dist gate: zero
  computed-style differences.

## [0.23.2] — 2026-10-15

### Fixed
- **Progress / upload fills read as ink for every color.** `<x-progress color="…">` and the
  `<x-file-upload>` progress bar wrote `bg-<name>` for the seven non-primary colors (primary has been
  `bg-ink-primary` since v0.17.0); a fill is a line, not a surface, so a `warning` bar was the raw
  2.3:1 yellow on light themes and `neutral` nearly vanished on dark ones. All eight (and the unset
  default, neutral) now write `bg-ink-<name>`. Yellow bars shift toward olive on light themes — the
  same v0.23.0 rule the text already follows.
- **No ink rim on the hovered `outline` / `wire` button.** Both variants fill with the color on hover
  while keeping `border-<name>` (outline) or switching to `hover:border-<name>` (wire) — the ink, so
  the hovered face carried the same 1px rim v0.23.1 removed from `solid`. Both now add
  `hover:border-transparent`; the resting state (`border-<name>` on outline, the neutral hairline on
  wire) is unchanged.
- **No ink rim on the checked `wire` checkbox / toggle.** `appearance="wire"` fills the box / track on
  check and wrote `peer-checked:border-<name>` next to it; now `peer-checked:border-transparent`, like
  the solid checked state since v0.23.1. The `wire` radio is untouched: it never fills (the dot is the
  mark), so its `peer-checked:border-<name>` *is* the outline. No markup changes; fixtures
  regenerated; css package dist gate: zero computed-style differences.

## [0.23.1] — 2026-10-15

### Fixed
- **Solid faces no longer carry a 1px ink rim.** Every `solid` variant wrote `bg-<name> border-<name>`;
  since `border-<name>` resolves to `--pn-ink-<name>` (v0.23.0, primary since v0.17.0) the border was
  a different color than the face on every theme where ink ≠ color — a dark hairline around solid
  buttons, badges, alerts, cards, indicator chips, the active pagination item, the tooltip bubble and
  arrow, solid toasts, the stepper `done` circle and the checked solid checkbox / radio / toggle. Those
  now write `border-transparent` (border *width* unchanged, so nothing moves; the face paints under
  the transparent border). `outline` / `soft` / `wire` / `ghost` variants are untouched. No markup
  changes; fixtures regenerated; css package dist gate: zero computed-style differences.

## [0.23.0] — 2026-10-14

### Added
- **`--pn-ink-<name>` — every semantic color as a foreground, on every theme.** Each of the 110
  generated theme blocks now carries `--pn-ink-secondary`, `-accent`, `-neutral`, `-info`, `-success`,
  `-warning` and `-error` next to the existing `--pn-ink` (primary, name unchanged): the color itself
  when it already reads at ≥ 4.5:1 against both `base-100` and `base-200`, otherwise its OKLCH lightness
  pushed toward `base-content` until 5.0:1 (hue/chroma kept) — the v0.17.0 rule, no per-color branch.
  `gen-themes.mjs` derives all eight; it still throws if a palette cannot reach the target (none does).
- **`text-ink-<name>` / `bg-ink-<name>`** for all eight colors (side effect of the `--color-ink-*` theme
  keys). Use `bg-ink-<name>` for an opaque fill that must read as a line or indicator.
- `ui:eject` — `ink-secondary` … `ink-error` columns in `eject-table.json`; foreground uses of the seven
  colors (and `bg-ink-<name>`) eject to the ink hex. A table with only the `ink` column still ejects
  primary as before.
- Harness: eight `ink-*` probes (inline `var(--pn-ink…)`), so the golden now covers the ink tokens.

### Changed
- **Foreground utilities of `secondary` / `accent` / `neutral` / `info` / `success` / `warning` / `error`
  are routed to their ink by the preset** — `text-<name>[/N]`, `border-{,t,b,l,r,x,y}-<name>[/N]`,
  `ring-<name>[/N]`, `outline-` / `decoration-` / `fill-` / `stroke-` / `caret-<name>`, and the translucent
  band `bg-<name>/N` with N ≤ 50 now resolve to `var(--pn-ink-<name>, var(--color-<name>))`. Surfaces are
  untouched (`bg-<name>`, `bg-<name>/N` N > 50, `text-<name>-content`). Same paired functional `@utility`
  blocks as v0.17.0; the band utility resolves its N > 50 surface per color via a second `--value()`.
  Blocks that change (light / dark): secondary 38 / 13, accent 32 / 6, neutral 0 / 55, info 48 / 3,
  success 52 / 0, warning 54 / 0, error 46 / 30. `pinion` (light) and `reactive` are byte-identical.
- **`warning` is the most visible change**: on 54 of 55 light blocks a yellow that failed as text
  (`pop` `#C4A347` 2.3:1) becomes an olive (`#846700`) — the lineup converges on what `pinion` already
  does (`#9A6700`, GitHub attention.fg). `bg-warning` buttons and `text-warning-content` stay yellow.
- **`neutral` on dark themes**: `neutral` is a near-canvas surface there (1.3–1.5:1), so `text-neutral`,
  `border-neutral`, the `border-t/l-neutral` accent bars and the divider label were unreadable; they now
  resolve to a mid grey on all 55 dark blocks. Light blocks are unchanged.
- Side effect, same as primary since v0.17.0: `solid-<name>` variants write `bg-<name> border-<name>`,
  so where ink ≠ color the solid button / badge / alert / card / pagination / indicator / tooltip gains a
  1px darker (light) or lighter (dark) edge.
- `.pn-range-<color>` track and thumb ring use the ink of their color (were the surface color).

## [0.22.0] — 2026-10-07

### Added
- **Theme `macaron` / `macaron-dark`** (Mood) — cream canvas, cocoa ink, denim primary, sage
  secondary, terracotta accent; pastel-leaning dark variant. For friendly diagnostics, quizzes and
  forms with soft illustration. Pairs with `plush`.
- **Tune `plush`** — clay-like: `soft` as the base, larger box radius (≈22px), two-layer soft shadow
  plus a faint top highlight (dimmed on `*-dark` themes), heavier headings, slightly looser leading.
  Fonts: Fredoka (headings) / Nunito (body) + M PLUS Rounded 1c (Japanese).

### Fixed
- `eject-table.json` regenerated — the `signal` / `signal-dark` rows had stale values (pinion's);
  no CSS output changes.

No existing theme or tune changes value (dist gate: zero computed-style differences).

## [0.21.0] — 2026-09-26

### Removed — BREAKING
- **`<x-editor>`, `<x-sheet>`, `<x-data-grid>`, `<x-calendar>` (+ `<x-calendar-grid>`) moved to
  `sparrowhawk-labs/pinion-sections`** (private, Sparrowhawk Labs products only). Gone from this
  package: their Blade views, `src/resources/js/{editor,sheet,data-grid,calendar}.js`,
  `src/resources/css/{editor,sheet,data-grid}.css` (no longer `@import`ed by the `pinion-ui.css`
  preset — `.pn-prose` / `.pn-sheet` / `.pn-data-grid` rules are not in the bundle any more),
  `SparrowhawkLabs\PinionUi\Compose\{Editor,Sheet,DataGrid,Calendar}Composer`, their reference
  pages and fixtures, and the standalone `demo/` (an `<x-editor>` demo).
- **`ui:install --editor` / `--data-grid` / `--sheet` / `--calendar` removed.** Apps that used them:
  `composer require sparrowhawk-labs/pinion-sections`, then `php artisan sections:install --editor …`
  — it re-points existing `app.js` imports from `vendor/sparrowhawk-labs/pinion-ui/src/resources/js/…`
  and adds the CSS. The tag names (`<x-editor>` etc.) are unchanged there. Apps that never used these
  four components are unaffected.

## [0.20.0] — 2026-09-24

### Added
- **`config('pinion-ui.look')`** — one place for the app's default theme × tune, the allowlist
  (theme FAMILIES + tunes), whether `?theme=` / `?tune=` may override, the localStorage key, and the
  default `<x-backdrop>`. Read by `pn_look()`, `<x-look-head>` and both switchers, so they cannot
  disagree. Without the block nothing changes (built-in defaults).
- **`pn_look()`** — resolves the look for the current request. Values outside the allowlist fall back
  to the default (an unknown `data-theme` would drop every color). Never throws, so a stale config
  cache cannot take the app — or artisan — down.
- **`<x-look-head />`** — applies the remembered / `?theme=` look before first paint (no flash of the
  default theme). A shared link wins over the recipient's remembered choice.
- **`<x-backdrop />`** — page backgrounds: `flow` (two theme-colored glows drifting, animated; stops
  under reduced motion), `glow`, `grid`, `dot`, `ndot`, `ring`, `cross`, `rule`, `diag`, and the SVG
  textures `paper` / `chev` / `sig`, each with `-s|-m|-l` density. Theme tokens only. `?bg=` to try.
- **`families`** prop on `<x-theme-tune-switcher>` / `<x-settings-switcher>` — narrows the grouped
  lineup to given families while keeping the light/dark toggle (the flat `themes` prop drops both).
- Helpers `pn_tunes()`, `pn_theme_groups_for()`, `pn_backdrops()`, `pn_backdrop_parse()`,
  `pn_look_resolve()`.

### Changed
- The switchers' `storageKey` and tune list now default to `pinion-ui.look` (falling back to `'pn'` and
  every tune, i.e. unchanged when the block is absent).

## [0.19.0] — 2026-09-24

### Added
- **`signal` / `signal-dark`** — a Tonal theme: achromatic warm paper (`#F2F2EF`) × ink (`#0D0D0D`),
  primary / secondary as paper tones one step off the canvas, accent a deep grey, and a single red
  (`#E0322B`) carried only as the `error` status colour — the red reads as an indicator lamp, never as a
  surface or a link. The dark mode inverts paper and ink (`#0D0D0C` / `#F2F2EF`); its red is lifted to
  `#EA3D34` by the lineup-wide dark status lightness floor. Lineup: 54 themes / 108 blocks.

## [0.18.0] — 2026-09-21

### Added
- **`data-text-scale="a" | "b"`** — opt-in responsive root text. Narrow screens fit fewer characters
  per line; lowering the ROOT font-size shrinks every rem-authored value at once (glyphs, t-shirt
  spacing, field heights, radii), so a phone gets a proportionally denser page rather than a desktop
  layout with smaller type. Two ladders — `a` gentle (−0.8 / −1.2 / −1.6 / −2.0px at 768 / 425 / 375 /
  320) and `b` stepped (−1.0 / −2.0 / −3.0px at 768 / 375 / 320) — both written as a **subtraction**
  from the tune's own `--font-size-base`, so they compose with `minimal` (.9375rem) and `pixel`
  (1.125rem) instead of replacing them, and they preserve a reader's browser font-size setting (on
  the root element `1rem` *is* that setting). The mechanism is one custom property, `--pn-text-trim`
  (0 by default), subtracted in the single root `font-size` declaration — apps can set it directly
  for a bespoke ladder. **Without the attribute nothing changes.**

## [0.17.2] — 2026-09-16

### Added
- **`appearance="wire"`** — a minimal / retro-future variant family (Nothing-phone flavour) added to
  `<x-checkbox>`, `<x-radio>`, `<x-toggle>`, `<x-input>`, `<x-textarea>`, `<x-button>` and `<x-badge>`.
  Transparent shell + neutral hairline (`border-base-content/45`); the colour appears only as the fill on
  check / hover. Corner radius follows the tune (square under `sharp` / `tech`), so the family stays
  orthogonal to theme × tune. Checkbox has no glyph (the box fills); radio's box and inner dot follow the
  tune's selector radius; toggle's thumb is a flat `base-content` block that inverts once the rail fills;
  fields sharpen the hairline on focus instead of showing a ring. Safelist gains `border-base-content/45`,
  the plain `text-{tone}` set, `peer-checked:{bg,border}-base-content` and
  `peer-checked:[&_.xy-thumb]:bg-base-100`.

- **4 Nothing-flavoured themes** (2026-09-16 "Nothing set"), each as a `<name>` / `<name>-dark` pair —
  Mood: **`led`** (pure monochrome canvas; indicator-light amber primary / phosphor-green secondary / red
  accent) and **`synth`** (monochrome canvas; CMY neon — magenta / cyan / yellow). Tonal: **`moss`**
  (olive-grey, tone-on-tone) and **`quartz`** (rose-grey, tone-on-tone). Generated via `gen:themes` (ink
  and status colours validated), `eject-table.json` regenerated, css-package golden gate re-run. Lineup is
  now 49 themes / 98 blocks; the theme-tune switcher picks them up from `lineup.json` automatically.
- **4 more in the same set** — Mood: **`phosphor`** (monochrome canvas; CRT phosphor green / cyan / orange
  afterglow) and **`nixie`** (charcoal canvas; nixie-tube orange / cold blue-white / violet). Tonal:
  **`midnight`** (navy, tone-on-tone) and **`glacier`** (icy cyan-white, tone-on-tone). Lineup: 53 themes /
  106 blocks.
- **`proto` tune** — the Nothing-OS shape/type companion to the wire family and the Nothing theme set (12th
  preset; "a prototype with its internals showing"). Capsule tiles (`--radius-box` 24px), pill fields
  (`--radius-field` 20px → a pill at md/lg field heights, soft corners on textareas), **square selectors**
  (`--radius-selector` 0), hairline border, flat (no shadow), airy rhythm (`lg` 2rem / `2xl` 4rem / `4xl` 6rem),
  42px md fields with extra side room. Type: display headings h1–h3 pair **Doto** (open dot-matrix face ≈ Ndot,
  round dots via its `ROND` axis, driven to weight 600 through `font-variation-settings`) with a hairline
  **IBM Plex Sans JP 200** for Japanese (heading weight 200 — the variation rule only reaches the variable Latin
  face, so the static CJK face stays thin); h4–h6 use the body face at weight 500; Inter body; **DM Mono** for
  labels/values; `data-ja="off"` drops the CJK families. Registered in `tune-fonts.json` (Doto / IBM Plex Sans
  JP / DM Mono), both switchers, the css-package harness (`probes` / `eject-table`), and the README tune table.
### Fixed
- **`<x-checkbox>` corner now follows the tune** — the box used `rounded-[var(--size-selector)]`, a fixed
  0.25rem scalar that only the spinner / range *size* ramp is meant to consume, so square tunes (`sharp`,
  `brutal`, `pixel`, `proto`) rendered a 4px-rounded checkbox next to a square radio. It is now
  `rounded-[min(var(--radius-selector),0.25rem)]`: the corner follows `--radius-selector` *downwards only* —
  `default` / `soft` / `luxury` / `editorial` / `tech` (selector radius 4px) keep their 4px, `corporate` gets
  2px, the square tunes get 0.
  (Using the raw token would make the default checkbox a full circle, indistinguishable from a radio.)
- **`<x-toggle>` thumb travel is now border-aware** — `translate-x-{4,5,6}` assumed a hairline rail; under a
  thick tune border (`tech` = 3px) the thumb overshot the inner edge by up to 2px on the checked side. Travel is
  now `calc({1,1.25,1.5}rem - 2 * var(--border))`, so the on/off gaps are symmetric on every tune. Class string
  change only (fixtures updated); no visual change on tunes with a 1px border.
- **`<x-toggle stateLabel>` — the OFF / ON text no longer runs under the thumb.** On `md` the vacated half
  is only ~20px wide, so a 9px label at a 4px inset touched (and on wide-glyph tunes overlapped) the thumb
  edge. `md` now uses 8px at a 2px inset, `lg` keeps 10px at a 3px inset; measured ≥ 0px clearance on every
  tune. Class string change only (fixtures updated).

## [0.17.1] — 2026-09-14

### Fixed
- **`eject-table.json` regenerated** from the reference build (browser-measured): now 91 themes — the 12
  Tonal blocks were missing since v0.15.0 — with the `ink` column captured live (`glyph-dark` → `#818284`)
  and `mono` / `mono-dark` base tones current. Tune tokens are unchanged.
- **`@sparrowhawk-labs/pinion-ui-css` dist rebuilt** with the v0.17.0 theme blocks (`--pn-ink` on all 90);
  golden gate identical (69,828 computed values).
- A self-referencing `packages/pinion-ui-css/node_modules` symlink was tracked by mistake (since
  2026-07-21) and shipped in the dist; removed from the tree (it was already in `.gitignore`).

## [0.17.0] — 2026-09-14

### Added
- **`--pn-ink` — primary as a foreground color, on every theme.** Each of the 90 generated theme blocks
  now carries `--pn-ink`: `primary` itself when it already reads at ≥ 4.5:1 against both `base-100` and
  `base-200`, otherwise `primary` with its OKLCH lightness pushed toward `base-content` until it reaches 5.0:1
  (hue/chroma kept — a touch past AA so the ink reads clearly). One invariant rule in `gen-themes.mjs`,
  no category branch; the generator throws if a palette cannot reach it. 58 blocks are byte-identical to primary; the 12 Tonal blocks and 20
  light/dark blocks whose primary failed AA as text (`pop` 1.6:1, `vapor`, `kids`, `growth`, …) get a
  readable one.
- **`text-ink-primary` / `bg-ink-primary`** — explicit aliases (side effect of the `--color-ink-primary`
  theme key that powers the routing below).
- `ui:eject` — `ink` column in `eject-table.json`; foreground uses of `primary` (and `bg-ink-primary`) eject to the ink hex.

### Changed
- **Foreground utilities of `primary` are routed to `--pn-ink` by the preset** — `text-primary[/N]`,
  `border-{,t,b,l,r,x,y}-primary[/N]`, `ring-primary[/N]`, `outline-` / `decoration-` / `fill-` /
  `stroke-` / `caret-primary`, and the translucent band `bg-primary/N` with N ≤ 50 now resolve to
  `var(--pn-ink, var(--color-primary))`. Surfaces are untouched (`bg-primary`, `bg-primary/N` N > 50,
  `text-primary-content`), so the Tonal sidebar rail still flips with the mode. Implemented as paired
  functional `@utility` blocks in `pinion-ui.css` (plain + opacity form) — the only shape that wins
  Tailwind v4's utility ordering against the core color utilities; rationale in the file and in
  `AGENTS.md` → Ink. Visible effect: on the 32 blocks above, primary-colored text / borders / focus
  rings / soft badges / active tabs / links become readable; everywhere else nothing changes.
- **`--pn-link` is replaced by `--pn-ink`** (v0.16.2 emitted it for Tonal blocks only). `.pn-doc a` /
  `.pn-prose a` read `var(--pn-ink, var(--color-primary))` — same rendering on Tonal themes (ink ≈ the
  accent it used), and `editor.css` / `sheet.css` / `data-grid.css` foreground uses of
  `var(--color-primary)` (task-list hover border, inline-code tint, drop indicators, focus rings,
  selection bands, sort arrows, range borders) follow the same token.
- **Indicator fills use `bg-ink-primary`** — progress / upload bar fills (`ProgressComposer`, `FileUploadComposer`),
  stepper and timeline `done` connectors, the sheet / data-grid fill-handle, and the `.pn-range` /
  `.pn-range-primary` track color were opaque `primary`, invisible against a Tonal track. Checked checkbox /
  radio / toggle fills, tooltip arrows and theme-swatch dots stay `bg-primary` (surface + `-content` mark).

## [0.16.2] — 2026-09-13

### Fixed
- **Links unreadable on Tonal themes** — `.pn-doc a` / `.pn-prose a` were `primary`-colored; on Tonal
  themes primary is a surface tone (≈1.1–1.3:1 against the canvas). Tonal theme blocks now emit
  **`--pn-link`** (= accent, 4.5–13:1 against base-100/200) and both link rules read
  `var(--pn-link, var(--color-primary))` — other themes are unchanged. `tide` / `nocturne` light accents
  nudged darker (`#3F6B76` / `#74627F`) so the link meets 4.5:1 on `base-200` too. Use the same token
  for any primary-colored text of your own; `AGENTS.md` documents it.

## [0.16.1] — 2026-09-13

### Fixed
- **Editor caret invisible on Tonal themes** — `.pn-prose` used `caret-color: var(--color-primary)`; on
  Tonal themes `primary` is a surface tone of the base, so the caret (and the primary-tinted
  `::selection` band) vanished into the page. Caret now follows `--color-base-content` and selection is
  an 18 % band of the text color — visible on all 45 pairs.

## [0.16.0] — 2026-09-13

### Removed
- **`nonblok` / `nonblok-dark`** (the app-brand pair added in 0.9.x) — the nonblok app now uses `solar` and
  the Tonal set, so the brand palette has no consumer. `data-theme="nonblok"` renders as the default theme
  from this release. Lineup is 45 pairs; `eject-table.json` entries dropped. Minor bump per SEMVER
  (removals only at minor boundaries during 0.x).

## [0.15.1] — 2026-09-13

### Changed
- **Tonal light variants: `primary` / `secondary` are now light tones of the base** (one and two steps
  darker than the canvas — e.g. `noir` `#E6DED2` / `#D8CEC0`, `carbon` `#E2E5E7` / `#D3D7DA`) instead of
  near-`fg` darks, mirroring the dark-mode rule from v0.14.2. A `bg-primary` surface now flips with the
  mode (light rail on light, dark rail on dark). `*-content` resolves to `fg` (≥ 12:1). `accent` unchanged.

## [0.15.0] — 2026-09-13

### Added
- **New theme category `トーナル (tonal)` → switcher group `Tonal`** (chip color `bg-neutral`). Tone-on-tone
  palettes: `primary` / `secondary` / `accent` share the base hue, and in dark mode `primary` stays a dark
  tone so `bg-primary` surfaces (rails, primary buttons) never invert to a light panel. `carbon` / `glyph` /
  `noir` move from Mood into this group.
- **Three tonal pairs derived from existing moods**: `tide` (`solar`'s teal × ivory), `nocturne`
  (`neotokyo`'s indigo-violet night), `clay` (`ember` / claude.ai-like ivory × clay). Status colors reuse
  the parent theme's `extra[]`. Lineup is now 46 pairs (`pn_theme_groups()` returns a 5th key `Tonal`).

### Changed
- `AGENTS.md` / `README.md` lineup counts and the category list updated (Brand / Mood / SaaS / Industry / Tonal).

## [0.14.3] — 2026-09-13

### Changed
- **`carbon` / `glyph` / `noir` pulled slightly apart** so the set reads as three characters instead of one:
  `carbon` = steel-cool charcoal (a step of blue in every grey, accent `#A7ADB3`), `glyph` = the hardest
  pure black × pure white (fg `#FFFFFF`, accent `#D0D0D6`), `noir` = sepia warm black with a tan accent
  (`#B49A7E`). Primary stays a dark tone of the base in dark mode (v0.14.2 rule); all `*-content`
  pairs ≥ 5:1.

## [0.14.2] — 2026-09-13

### Changed
- **`carbon-dark` / `glyph-dark` / `noir-dark`: `primary` / `secondary` are now *dark* tones** of the base
  family (`#1E1E1E` / `#161617` / `#201C19` primary; secondary one step lighter) instead of near-white,
  and `accent` is a mid grey. A `bg-primary` surface (sidebar rail, primary button) therefore stays dark
  on these themes rather than inverting to a light panel. `*-content` still resolves to the light `fg`
  (contrast 11–16:1). Light variants unchanged.

## [0.14.1] — 2026-09-13

### Changed
- **`mono` / `mono-dark` base ramp is now strictly monotonic** — `base-100` → `base-200` → `base-300`
  get progressively darker in both modes (light `#FFFFFF` → `#F5F5F5` → `#DFDFDF`; dark `#161616` →
  `#0E0E0E` → `#070707`). Previously `base-200` was *lighter* than `base-100` in light mode and
  `base-300` lighter than both in dark mode. Consumers styling borders with `border-base-300` on
  `mono-dark` will see a darker (recessed) rule instead of a lighter one.
- `gen-themes.mjs` accepts an optional per-palette `base300` in `lineup.json` (opt-in override of the
  derived `mix(bg→fg)` value); only `mono.dark` uses it so far.

## [0.14.0] — 2026-09-13

### Added
- **Monochrome theme set — `carbon`, `glyph`, `noir`** (each a `<name>` / `<name>-dark` pair,
  category 美学系 (mood), lineup now 43 pairs). All three keep `primary` / `secondary` /
  `accent` in the *same hue family as the base* instead of a contrasting brand color, so
  they read as "characterless defaults": `carbon` = neutral charcoal greys (#0B0B0B ground,
  white primary), `glyph` = Nothing-style near-black × cold white (#050505 ground, blue-grey
  secondary), `noir` = smoky warm black × unbleached white (#0E0C0B ground, beige accent).
  Status colors come from the generator's per-mode OKLCH anchors (no `extra[]`).
  Generated by `gen-themes.mjs` from `src/resources/themes/lineup.json`; `eject-table.json`
  is not regenerated for these (same as `nonblok` in v0.9.x).

## [0.13.0] — 2026-09-12

### Added
- **`<x-menu-divider>`** — full-bleed `role="separator"` rule (`my-1 border-t border-base-content/10`)
  for grouping `<x-menu-item>` rows inside `<x-dropdown>` / sidebar navs. Lighter than
  `<x-divider>` (no label, no flex wrapper). Class merges via `$attributes->merge`.
- **`<x-dropdown block>`** — fill-the-parent form: root becomes `block w-full`, the panel
  pins to both edges (`left-0 right-0`) and ignores `width`; only the vertical half of
  `position` applies. For sidebar-column footers and form rows, where the default
  `inline-block w-fit` + `w-52` root/panel could only hang off one edge. Default `false`
  (previous output unchanged). Fixture cases added.
- **`<x-theme-tune-switcher align>`** — horizontal anchor for the theme/tune dropdowns:
  `'right'` (default, unchanged) | `'left'`. Use `align="left"` when the switcher sits near
  the left edge (a sidebar footer): a right-anchored 256px panel would run off-screen.
  Composes with `drop="up"`.

### Docs
- Panel-padding rule: dropdown panels carry `py-1` only — rows bring their own `px`, so a
  divider reaches the panel edges. Recorded in `AGENTS.md`, `dropdown.md`, `menu-divider.md`.

## [0.12.1] — 2026-09-03

### Fixed
- **`<x-table.th>` / `<x-table.td>` with `numeric` or `action` no longer wrap.** Both now
  carry `whitespace-nowrap`: when a key column takes `w-full`, the remaining columns
  collapse to min-content and CJK header labels (「テーマ」「1日枠」) broke one character
  per line, and `5 / 10` fractions split at the space (hit in a real consumer ledger
  2026-09-03). Numbers and short labels are never meant to wrap. An explicit `align`
  still overrides (and drops the nowrap) as documented.

### Docs
- `reference/components/table.md`: "key column absorbs the width" recipe (`w-full` on the
  key `th`, optional `pl-2xl` on the clustered cells).

## [0.12.0] — 2026-09-03

### Added
- **`<x-table>` — data table component** (parent + nested cells, like `<x-tabs>`).
  Owns the whole "table in a card" recipe that consumer apps kept re-inventing by
  hand (and getting subtly wrong): card face, header-row styling, cell rhythm,
  row hover, last-row border removal, right-aligned `tabular-nums` numeric
  columns, first/last-column edge padding aligned to `x-card`'s `p-lg`, and an
  empty-state placeholder.
  - `<x-table size card hover>` + `<x-table.th>` / `<x-table.td numeric action muted align>` / `<x-table.empty>`.
  - Body rows stay **plain `<tr>`** (`wire:key` / `@forelse` friction-free) —
    divider/hover rules are injected from `<tbody>` via arbitrary-variant
    selectors, and edge padding from `<table>` the same way.
  - `card` defaults to `true` (the table brings its own `tune-border` +
    `rounded-[var(--radius-box)]` + `bg-base-100` face); pass `:card="false"`
    to embed in an existing `<x-card :padding="false">`.
  - `TableComposer` + fixture matrix (`tests/fixtures/compose/table.json`),
    reference doc (`reference/components/table.md`), AGENTS.md rule
    ("never hand-roll a `<table>` for data listings").

## [0.11.0] — 2026-08-30

### Changed
- **PixelMplus ships as lazy-split woff2 instead of raw TTF — the pixel tune's font
  cost on a latin-only page drops from ~1MB (gzipped TTF) to ~7KB.** Each face is now
  two `@font-face` rules for the same family/weight: a full-glyph woff2 (~200KB, JIS
  level 1+2 kanji intact — nothing subset away) plus a latin-subset woff2 (~3.5KB)
  declared last with `unicode-range`, Google-Fonts style. Browsers fetch only the
  file whose range matches characters actually painted, so the full file loads
  lazily the moment CJK text renders. Both range lists are generated from the fonts'
  *actual cmap* — PixelMplus has no U+2014 EM DASH (JIS uses U+2015), and declaring
  a range the font can't serve makes browsers fetch latin *then* full for nothing on
  one stray em dash (measured: 260KB wasted). Trigger: pinion-ui.dev's mobile LP
  measured 6.1s FCP / 6.3s LCP on throttled 4G with 62%+ of transfer being fonts
  (2026-08-29 ads-LP investigation).
- **`tune.css` split in three** (BC-transparent): `tune-fonts.css` (the PixelMplus
  `@font-face` set), `tune-core.css` (the entire token system), and `tune.css` itself
  as a two-import shim preserving the historical single-import contract. Importing
  `tune-core.css` alone gives the full tune system with zero font assets in the build.
- **Font unification (owner-reviewed visual decision, 2026-08-30):** the pixel tune's
  body/mono unify on **PixelMplus10** (PixelMplus12 dropped — the 10px/12px grid
  distinction read as noise at real sizes) and the draft tune's Japanese handwriting
  fallback unifies on **Yomogi** (Zen Kurenaido dropped — near-indistinguishable
  pairing). Reviewed and deliberately kept: brutal's M PLUS 1p, tech's M PLUS 1 Code.
  BC note: any consumer CSS referencing the `PixelMplus12` family name now falls
  through to the stack fallback — see `SEMVER.md`.
- **Source TTFs removed from the repo** (4.7MB → 535KB of font assets). The woff2
  files retain every glyph; originals remain upstream (itouhiro/PixelMplus) and in
  git history. M+ FONT LICENSE retained alongside; the fonts README documents the
  conversion provenance.

### Added
- **`src/resources/tune-fonts.json` — machine-readable tune→font-family manifest**, so
  consumers can build Google Fonts links for only the tunes they use instead of an
  all-tunes link (~2MB of font CSS, 96% CJK). Per family: `css2` URL fragment,
  `cjk` flag (lazy-load candidates), `selfHosted` (PixelMplus10), `fallbackOnly`
  (DotGothic16). Recipe in README "Loading the fonts". The golden harness purge-guard
  now cross-checks the manifest against `tune-core.css` in both directions.

### Docs
- README: new "Loading the fonts" section; the Tune presets table updated to the
  v2 lineup (it still listed pre-v2 names — playful/elegant/bold — and fonts like
  DM Sans/Fredoka that no longer exist in the CSS).

## [0.10.12] — 2026-08-28

### Fixed
- **`ui:lint` no longer flags Alpine state values as daisyUI component classes.** Two
  extraction bugs made JS string literals inside Alpine directives look like class
  strings (hit a real consumer app 2026-08-28 — `view === 'diff'` and `tab === '…'`
  were reported as excluded `diff` / `tab` component classes):
  1. The static `class="…"` regex also matched the tail of `:class=` / `x-bind:class=`,
     whitespace-splitting the whole JS expression so bare identifiers (`tab`) became
     phantom class tokens — and real hits inside ternary branches were double-counted.
     A lookbehind now leaves those attributes to the dynamic-binding extractor.
  2. The dynamic-binding extractor pulled *every* quoted literal out of the expression,
     including comparison/assignment right-hand sides (`view === 'diff'`, `tab = 'x'`).
     A literal whose preceding non-space character is `=` is now skipped as a state
     value. Ternary branches (`cond ? 'btn' : '…'`) and object keys
     (`{ 'tab-active': open }`) are still linted as class strings.

## [0.10.11] — 2026-08-26

### Fixed
- **Tune tokens no longer break when `<html>` has no `data-tune` attribute.** The
  public-token resolver block in `tune.css` (which composes `--h-field-*`, `--px-field-*`,
  `--px-input-*`, `--py-input-*`, `--text-field-*`, radius/border/spacing/font tokens from
  `--tb-* + --td-* × --tune-k`) only existed under `[data-tune]`, so in a host app that set
  `data-theme` but omitted `data-tune` every one of those tokens was invalid at
  computed-value time — declarations like `padding-inline: var(--px-input-md)` were dropped
  wholesale and component internals (x-button / x-input paddings and heights) collapsed to 0
  (hit a real consumer app 2026-08-26). The resolver, the delta-zero defaults, and the font
  application rules now also apply on `:root`, and the `default` tune's delta block gained a
  `:root:not([data-tune])` arm — **a root without `data-tune` renders exactly as
  `data-tune="default"`** (verified pixel-identical in a real consumer app, and
  computed-style-identical in the golden harness). All 275 tuned theme×tune×strength
  combos are bit-identical to v0.10.10 (69,575 computed values diffed); `data-tune-strength`
  and `--ovr-*` overrides are untouched.
- `ui:lint` still flags a root `<html>` missing `data-tune`, but the message no longer
  claims the cascade breaks — it now recommends declaring the choice explicitly.

### Added
- Golden harness: a 276th combo with **no** `data-tune`/`data-tune-strength` attribute, plus
  a selfcheck gate asserting it deep-equals `pinion|default|md` (regression guard for this bug).

## [0.10.10] — 2026-08-16

### Changed
- **Light-mode `base-200` / `base-300` lightened on the five themes whose page canvas sat
  visibly darker than every other theme** — `neotokyo`, `zen`, `verdigris`, `bigblue`, `vapor`.
  Trigger: a `bg-base-200` well (an author box on an article page under `neotokyo`) read as a
  heavy slab against `base-100` body copy. Measured in OKLab, those five had a
  panel↔canvas lightness gap of 0.040–0.044 while the brand default `pinion` and the median
  theme sit at ≈0.022; the palette `bg` of each was mixed toward its `panel` so the gap now
  lands at 0.021–0.023 (hue/chroma direction preserved). `base-300` and the neutral/status
  tints derived from `bg` shift by ≤1 hex step accordingly. `solar` has a similar gap but is
  the canonical Solarized `base3`/`base2` pair and is left intact. Dark variants are unchanged
  (their gap already matches `pinion-dark`). New light `bg`: neotokyo `#F5EEE3→#FAF5ED`,
  zen `#F1F1EB→#F8F8F5`, verdigris `#F5F0E8→#FAF7F3`, bigblue `#F2F2EA→#F8F8F4`,
  vapor `#F3E8FF→#F7F0FF`. Consumers get it via `composer update` + a CSS rebuild — no
  markup change.
- `src/resources/eject-table.json` and `packages/pinion-ui-css/dist/pinion-ui.css`
  regenerated; they now also carry the `nonblok` / `nonblok-dark` theme that had been added
  to `lineup.json` without a regen.

## [0.10.9] — 2026-08-14

### Fixed
- **`<x-modal>`: a panel taller than the viewport was clipped top and bottom**, pushing the
  `actions` slot (save/cancel buttons) off-screen and unclickable — e.g. a `size="lg"` form
  with a dozen fields on an 800px-tall window. The panel is now capped at
  `max-h-[calc(100dvh-2rem)]` (matching the overlay's `p-4` inset) and laid out as a column:
  the default slot sits in a new scrollable body wrapper (`min-h-0 overflow-y-auto`) while
  the header and `actions` stay pinned and visible. When content fits, rendering is
  unchanged. Note: absolutely-positioned flyouts inside the body (e.g. `<x-select>`
  dropdowns) now extend the body's scroll area instead of overhanging the panel edge —
  standard modal-body behaviour.

## [0.10.8] — 2026-08-14

### Added
- **`<x-file-upload browse-label drop-hint>`** — the dropzone-mode strings ("Browse" /
  "or drag and drop here") are now props, so they can be localized per call site.
  Defaults keep the existing English text — no behaviour change.
- **`<x-file-upload>` dispatches a bubbling `file-upload-change` CustomEvent**
  (`detail.files` = array of the selected `File` objects) from the native input on every
  selection. This is the hook for Livewire uploads inside teleported content (e.g.
  `<x-modal>`), where `wire:model` never reaches the input: listen with
  `x-on:file-upload-change="$wire.upload('photo', $event.detail.files[0])"`. Coexists
  with the built-in preview list. See `reference/components/file-upload.md`.

## [0.10.4] — 2026-08-01

### Fixed
- **Pagination: the active page rendered with a visibly darker/thicker left edge** in the
  default `soft` (and `outline`) appearance. The active item used to overlap its neighbor's
  grey border with a negative margin and paint over it — which only works for opaque paint;
  translucent active borders (`border-primary/40`) let the grey show through underneath.
  Now the item *before* the active page drops its right border instead
  (`:has(+ [aria-current=page])`), so both of the active item's vertical edges are painted
  by the active item itself, at exactly one border width, in every appearance.
- **Button group: a highlighted segment's trailing edge stayed grey** (three colored edges,
  one grey) because inner-border collapse hands every seam to the following child. Mark the
  active segment `aria-pressed="true"` — the wrapper now returns its trailing border to it
  and drops the follower's leading border. This is also the correct toggle-group semantics;
  see the segmented-control example in `reference/components/button-group.md` (bind the
  *string* `'true'`/`'false'`, not a bare boolean).
- **`<x-stat wrapped="false">` (plain attribute, string) silently rendered as `wrapped=true`**
  — the raw `(bool)` cast treats the string `"false"` as truthy, so stats inside an
  `<x-stat-group>` kept their own card border + radius and the group showed doubled seams
  and rounded inner corners. `wrapped` is now boolean-parsed (`FILTER_VALIDATE_BOOLEAN`);
  the documented `:wrapped="false"` form is unchanged and remains preferred.

All three were found by a computed-style seam audit across the playground's 40 component
pages × 5 theme/tune combos (2026-08-01); the audit now reports zero real anomalies.

## [0.10.3] — 2026-07-30

### Fixed
- **doc-core: headerless markdown tables rendered a blank header band** — an all-empty
  `<thead>` is now hidden.

## [0.10.2] — 2026-07-28

### Fixed
- **`ui:install` printed dark-mode advice that has been wrong since v0.7.0** — its closing
  notes said `set <html data-theme="dark"> (or dim/night/…)`, but those daisyUI built-in
  themes were removed in v0.7.0 (`themes: false`); following the advice silently left the
  app on the default light theme. Now points at the real mechanism (`pinion-dark`, and the
  `<name>` / `<name>-dark` pairing shared by all 39 themes). The `pinion` default's
  description ("warm cream + amber accent" — the pre-v0.7.0 palette) was also updated to
  the current Primer-derived blue. Found by a fresh-app install smoke test (Packagist
  v0.10.1 → Laravel 13.23), which otherwise passed end-to-end: install, build, render,
  Alpine interactions, and theme × tune switching all verified against real browser output.

## [0.10.1] — 2026-07-26

### Added
- **`<x-sheet :inline-md>`** — opt-in **display-time** rendering of a safe inline-markdown
  subset in text cells: `**bold**` / `*italic*` / `` `code` `` / `[text](url)`. The cell
  *editor* still edits the raw source string, so the round trip is lossless — for hosts
  whose canonical cell values are markdown (GFM-table-backed sheets). Off by default.
  Safety: values are HTML-escaped **before** markup is applied (so the `x-html` render is
  XSS-safe), link hrefs are limited to `http(s):` / `mailto:` / relative / `#`, underscore
  emphasis is deliberately unsupported (`snake_case` values must not italicize), and
  escaped punctuation (`\*`, `\_`) displays as the bare character.
- A `typeof mdInline === 'function'` guard on that render path: the Blade is
  server-rendered but `sheet.js` ships as a built bundle, so a long-lived tab can hold a
  bundle predating `mdInline`. Without the guard the Alpine expression throws and every
  text cell renders empty; with it, such a tab degrades to plain text.

## [0.10.0] — 2026-07-23

### Added
- **doc-core (`.pn-doc`) body-copy typography** — shared read-document prose CSS
  ([`src/resources/css/doc-core.css`](./src/resources/css/doc-core.css), imported by
  `pinion-ui.css` in `@layer components`). The single typographic source that
  visualize reports and nonblok's Inbox/review read-rendering both render through,
  replacing their previously-duplicated prose CSS. Inert until a `.pn-doc` element
  exists; coexists with S7 plates (see the file header for the contract).
- **mermaid-theme absorbed into this package** — the single source of the mermaid /
  self-authored-SVG color glue (pn class names, placeholder→CSS-var map, color-mix
  expressions, themeVariables) now lives at
  [`scripts/mermaid-theme/`](./scripts/mermaid-theme/) (`tokens.json` = canon data,
  `core.mjs` = expansion logic, `runtime.template.js` = runtime scaffold), and its
  build artifacts ship in **[`dist/`](./dist/)**: `dist/mermaid-theme.js` (runtime JS
  for visualize + nonblok) and `dist/mermaid-theme.json` (expanded JSON for
  sologentic's PHP renderer). Regenerate with `node scripts/mermaid-theme/build.mjs`.
  Consumers receive the artifacts via composer + git tag + lockfile (visualize, a
  non-composer local tool, reads the local clone's `dist/` directly). This replaces
  the previous bespoke distribution mechanism (`sync.mjs` / `targets.json` / `--check`),
  which is retired.

## [0.9.0] — 2026-07-21

### Added
- **3 new Mood themes** (each a light/dark pair): **`frost`** (Zenn-like —
  clean sky-blue on white, for engineering blogs / dev docs; light primary
  `#0675C9` is an AA-adapted Zenn blue, dark primary `#3EA8FF` is Zenn's actual
  brand hex), **`ember`** (claude.ai-like — warm ivory + clay, for refined
  minimal AI-product UI; light primary `#AA5731` AA-adapted, dark primary
  `#D97757` = Anthropic's clay), and **`solar`** (Solarized-derived — ivory + blue, for
  editor-like / precise tooling). All 24 colors are WCAG-AA against their
  canvas, status colors are derived from each palette, and no hex is shared with
  the existing lineup.

### Removed
- **BREAKING: the `outrun` theme was removed** — `data-theme="outrun"` /
  `"outrun-dark"` now matches no block and renders unthemed. It occupied the
  same neon-pink retro cluster as `vapor` and `monokai`. No 1:1 replacement;
  migrate to another Mood theme (`vapor`, `pop`, `neotokyo`) or one of the new
  `frost` / `ember` / `solar`.

### Changed
- **`pop` primary ↔ accent swapped** — `pop`'s primary is now the yellow
  (`#FFC300` / `#FFD34D`) and its accent the hot pink (`#FF3D9A` / `#FF6EB0`).
  A loud yellow CTA suits the dopamine/entertainment theme; the auto-derived
  content color keeps button labels readable.
- **Mood theme selector order de-clustered** — the three pink themes
  (`monokai` / `vapor` / `pop`) and three blue themes (`bigblue` / `frost` /
  `solar`) are now spread through the group instead of stacked at the top. New
  order: `monokai`, `neotokyo`, `frost`, `ember`, `vapor`, `botanical`,
  `solar`, `zen`, `pop`, `verdigris`, `bigblue`. (Presentation only — the
  themes themselves are unchanged.)
- Lineup is now **39 themes / 78 `[data-theme]` blocks** (was 37 / 74). The CSS
  golden gate was re-run (0 computed-style differences) and `eject-table.json`
  regenerated.

## [0.8.5] — 2026-07-20

### Fixed
- **`<x-dropdown>`'s built-in `label` trigger button could wrap its text
  across two lines** in a space-constrained flex/grid parent — CJK text has
  no spaces to anchor a "word", so the browser will break it between any two
  characters once the button is squeezed below its natural width, instead of
  keeping the label on one line and letting the layout overflow (the
  friendlier failure mode). `<x-button>` already carries `whitespace-nowrap`
  for exactly this reason; the dropdown composer's own trigger button didn't.
  Added it.

## [0.8.4] — 2026-07-20

### Fixed
- **v0.8.3's dropdown grid fix had its own regression, corrected here.**
  `self-start justify-self-start` (v0.8.3) suppresses grid/flex stretch, but
  it *hard-codes* `justify-self: start` — so a consumer grid that explicitly
  sets `place-items-center` (deliberately centering triggers in their cells)
  got its centering silently overridden back to flush-left. Replaced with
  `w-fit` (`width: fit-content`): a *definite* size is what actually
  suppresses stretch per the CSS box-alignment spec, without hard-coding an
  alignment — an explicit `place-items-center` (or any other alignment) on
  the consumer's grid/flex is still respected.
- **Same root-cause fix extended to `<x-popover>` and `<x-tooltip>`** — both
  share the identical `relative inline-block` wrapper pattern with
  center-anchored panels (`left-1/2 -translate-x-1/2`), so the same
  grid/flex stretch silently off-centered their panel/bubble too. Root class
  now `relative inline-block w-fit` on all three composers.

## [0.8.3] — 2026-07-20

### Fixed
- **`<x-dropdown>` panel drifted sideways inside a CSS Grid (or a column-direction
  flex) parent.** A grid/flex item's `inline-block` display is blockified, so the
  default `justify-items: stretch` (grid) / `align-items: stretch` (flex, cross
  axis) silently stretched the dropdown's `relative inline-block` wrapper to the
  full grid-cell/flex-cell size. `position="*-end"` (`right-0`) then anchored to
  that stretched edge instead of the trigger button's real right edge, drifting
  the panel right by the leftover cell width — worse the narrower the trigger.
  `position="*-start"` (`left-0`) coincidentally looked fine since the button
  sits flush-left in the stretched wrapper. Fixed by adding `self-start
  justify-self-start` to the composer's `root` class (no-ops outside grid/flex,
  so safe everywhere). `<x-dropdown>` inside any grid layout (card grids,
  dashboards, …) now aligns correctly.

## [0.8.2] — 2026-07-20

### Changed
- **Switcher chrome is now tune-neutral** (`<x-theme-switcher>`,
  `<x-theme-tune-switcher>`, `<x-lang-switcher>`, `<x-settings-switcher>`):
  a control that changes the tune is no longer itself re-rendered by it.
  Chrome font is pinned to the base sans stack (the applied tune's body font
  — most visibly `draft`'s handwriting — no longer leaks into labels,
  triggers, and list rows), `draft`'s rough SVG filter no longer wobbles the
  switcher buttons, and tune-token radii/borders/shadows
  (`--radius-field`/`--radius-box`/`tune-border`/`--shadow-box`) were replaced
  with static equivalents. The trigger now shows the current tune's *name* in
  the neutral font instead of previewing its typeface. Per-option previews
  inside the dropdowns (color dots per `data-theme`, "Aa" labels per
  `data-tune`) are unchanged — that's the feature. Recorded in `SEMVER.md`.

### Added
- `tune.css`: **`.tune-exempt`** escape hatch — mark a subtree as tune-neutral
  site chrome (pinned base font + effect-level tune styling such as draft's
  rough filter lifted). Used by the switcher family; available to consumers
  for their own chrome.

## [0.8.1] — 2026-07-20

### Fixed
- `<x-settings-switcher>` 500'd on render ("Undefined variable $component"):
  a literal `<x-lang-switcher>` inside an `@props` comment was expanded by
  Blade's component-tag compiler (which runs before directive compilation;
  only `@php…@endphp` blocks are placeholder-protected). v0.8.0 shipped the
  broken file — do not use v0.8.0.

## [0.8.0] — 2026-07-20

### Added
- **`<x-settings-switcher>`** — theme × tune × lang consolidated into one
  trigger + panel for tight chrome (mobile navbars): sliders-glyph trigger with
  a live color-dots chip, panel stacking the grouped theme lineup (+ sun/moon
  light/dark toggle), the tune list, and an optional server-rendered Lang
  section. Same storage semantics as `<x-theme-tune-switcher>` (share
  `storage-key` across the responsive pair).
- `<x-theme-tune-switcher>` / `<x-settings-switcher>`: new `link` prop for the
  attribution target — `'github'` (repo, **new default**) / `'site'`
  (pinion-ui.dev) / any URL.

### Changed
- **`<x-theme-tune-switcher>` attribution repositioned** — the corner badge
  (absolutely positioned below the bar) is removed; the in-dropdown footer link
  moved to a faint pin at each dropdown's **top-right, outside the scrollable
  list** (stays visible while the theme list scrolls). Default target flipped
  pinion-ui.dev → GitHub repo. `:attribution="false"` still opts out. Recorded
  in `SEMVER.md`.
- **`<x-lang-switcher>` redesigned into the switcher control family** (label +
  chip trigger + dropdown of server-rendered locale links) so it pairs cleanly
  with `<x-theme-tune-switcher>` in one header row. All previous props accepted
  (`size` inert, `position` vertical-axis only); new `label` prop. Recorded in
  `SEMVER.md`.

## [0.7.3] — 2026-07-20

### Fixed
- **Component-internal strings now follow the app locale** — `pn_trans()`
  resolved its locale from `config('pinion-ui.locale')` with a hard `'ja'`
  default and never consulted `app()->getLocale()`, so pagination labels,
  the select placeholder, the rating aria-label, table-scroll button labels,
  and the notification close label rendered in Japanese on every non-Japanese
  (and every multi-locale) app. The config now defaults to `null` = follow
  the runtime app locale; setting `pinion-ui.locale` / `PINION_UI_LOCALE`
  still pins one. Lookup falls back `{locale}` → `en` → callsite default.
  Recorded as a default flip in `SEMVER.md`.

### Added
- Bundled `zh-Hans` / `zh-Hant` translation buckets for the component-internal
  strings (joining `ja` / `en`).

## [0.7.2] — 2026-07-19

### Added
- **`pn-feather-{t,b,l,r,x,y}` — eased edge-dissolve mask utilities** (new
  `src/resources/css/feather.css`, bundled in the preset and in the
  `pinion-ui-css` dist). Melts an element's edge into the page background with
  no visible boundary line: the alpha curve is `(1 − smoothstep)²` sampled at
  9 stops, so the fade's onset has zero slope (no Mach band) and the middle
  sinks fog-like. Depth knob `--pn-feather` (default `4rem`). Born on the
  pinion-ui.dev hero carousel; intended for scroller/marquee edges, long-text
  bottom fades, and image blends. Docs: AGENTS.md → "Edge dissolve".

## [0.7.1] — 2026-07-19

### Fixed
- **`[x-cloak] { display: none !important; }` is now bundled in the `pinion-ui.css` preset.**
  Package components (dropdown, modal, sheet, `<x-theme-tune-switcher>`, … — 21 templates)
  rely on `x-cloak` to stay hidden until Alpine boots, but the rule that makes `x-cloak`
  effective was left to the consumer's CSS — apps that never added it saw closed dropdown
  panels flash open for a frame on every page load. A consumer's own duplicate rule is the
  identical declaration and remains harmless.
- **Theme switchers no longer show both mode icons stacked before Alpine initializes.**
  The dark-branch (sun) icon in `<x-theme-switcher>` and `<x-theme-tune-switcher>`'s mode
  toggle is now `x-cloak`'d, so pre-init only the light-default moon icon renders.

## [0.7.0] — 2026-07-19

### Changed
- **BREAKING: `mood-` prefix dropped from theme names** — `mood-zen` → `zen`, `mood-monokai` →
  `monokai`, …, and `mood-synthwave` → **`outrun`** (avoids daisyUI's stock `synthwave` name).
  Full rename map in [`SEMVER.md`](./SEMVER.md). Category is now metadata: `lineup.json`,
  `pn_theme_groups()`, and `<x-theme-tune-switcher>` (group headings + a per-category chip
  next to the selected theme name).
- **Theme-individuality overhaul across all 35 non-frozen palettes**: perceivable per-theme
  canvas tints, primary-hue re-assignments where crowded (docs → sepia, factory → hazard amber,
  logistics → navy×orange, food → citrus lime, security → graphite×red, kids → crayon,
  atelier → espresso, analytics → plum, civic → vermillion accent, estate → blueprint canvas),
  and full de-duplication of support-color hexes (28 cross-theme reuses → 0). Nearest-pair
  OKLCH distance 1.32 → 1.80. `verdigris` and `mono` palettes unchanged.
- **Brand `pinion` reverted to the Primer-derived palette** (light `#0969DA` / dark `#4493F8`,
  `#F6F8FA` canvas), keeping one deliberate delta: teal secondary (`#0F766E` / `#2DD4BF`) so
  secondary no longer near-duplicates the success green.

## [0.6.1] — 2026-07-17

### Changed
- **Brand default `pinion` / `pinion-dark` recolored to the `reactive` palette family**
  (GitHub-Primer-adjacent clean technical document: white canvas, ink text, link-blue /
  green / purple semantics; Primer-Dark-adjacent dark pair). Same-day brand call on top
  of v0.6.0. The verdigris palette survives as **`mood-verdigris` / `mood-verdigris-dark`**
  — the lineup is now 37 themes (74 blocks). The opt-in `reactive` theme is unchanged.

## [0.6.0] — 2026-07-17

### Changed
- **BREAKING: theme lineup replaced wholesale — daisyUI's built-in themes are gone.** The
  preset now loads daisyUI with `themes: false`; pinion-ui ships **only original themes**:
  36 palettes × light/dark pairs (72 `[data-theme]` blocks) + the opt-in `reactive`.
  Naming: `<name>` = light, `<name>-dark` = dark (`payments` / `payments-dark`); the brand
  default pair is `pinion` / `pinion-dark`. With no `data-theme` set, `pinion` applies
  at `:root` — or `pinion-dark` when the OS prefers dark (`prefersdark` flag); an
  explicit `data-theme` always wins. Setting `data-theme` to a daisyUI stock
  name (`light`, `dark`, `dracula`, …) now renders **unthemed** — pick a lineup theme
  instead (migration table in [`SEMVER.md`](./SEMVER.md)).
- **BREAKING: the `pinion` theme keeps its name but gets an entirely new palette** —
  the v0.4.0 warm cream + amber colors are replaced by the Claude Verdigris brand pair
  `pinion` / `pinion-dark` (teal-green primary, terracotta secondary, warm ivory canvas).
  Existing `data-theme="pinion"` layouts keep working with the new colors. `ui:install`
  migrates `data-theme="light"` layouts to `pinion` (with confirmation; defaults to
  *yes* for that value, *keep* for anything else).
- Every lineup theme paints the page canvas via daisyUI's `--root-bg` (tinted `bg` color)
  while components sit on `base-100` (= the palette's panel, white in light mode) — tinted
  page + white cards with zero consumer CSS.
- `<x-theme-switcher>` default cycle is now `['pinion', 'pinion-dark']`; the sun/moon
  icon keys off the `-dark` suffix.
- `<x-theme-tune-switcher>` shows the grouped lineup (Brand / Mood / SaaS / Industry, from
  the new `pn_theme_groups()` helper) with a light/dark mode toggle. Passing `:themes`
  (flat literal ids) restores the ungrouped list.
- `ui:eject` default is `--theme=pinion`; `eject-table.json` now carries colors for
  the entire lineup, so any shipped theme can be ejected.

### Added
- **Theme lineup catalog + LLM selection guide** in `AGENTS.md` ("Theme lineup & selection
  guide") — app-domain → recommended-theme mapping so AI agents can pick a fitting theme
  when scaffolding. Canonical data: `src/resources/themes/lineup.json` (palettes, categories,
  triggers), which also generates the theme CSS (`npm run gen:themes` in
  `packages/pinion-ui-css`) — one source, no drift.
- `pn_theme_groups()` helper — the grouped light/dark theme ids for pickers/docs.

## [0.5.0] — 2026-07-13

### Changed
- **BREAKING: tune spacing utilities renamed to t-shirt sizes** — the magnitude-tier spacing
  utilities (`gap-element`, `space-section`, `p-compact`, `space-y-text`, …) are removed and
  replaced by tune-reactive `@theme --spacing-<size>` keys that generate the full Tailwind
  spacing namespace (`p-md`, `px-sm`, `gap-lg`, `mt-2xl`, `space-y-xl`, …) for sizes
  `3xs`–`7xl`. Public tokens renamed `--space-<tier>` → `--spacing-<size>`. Computed output is
  unchanged for every mapped tier (golden-harness verified, diff=0). Migration map and details
  in [`SEMVER.md`](./SEMVER.md). Nested `data-tune` scopes keep working — the spacing keys are
  re-declared on `[data-tune]` so nested tunes recompute them.

### Added
- **`ui:lint --spacing`** — a non-gating spacing usage census: counts rhythmic (t-shirt) vs
  optical (numeric/arbitrary) spacing tokens and lists optical locations, so tune-reactivity
  drift stays visible. Purely informational — never affects the exit code (`spacing` key in
  `--json`). The rhythmic/optical convention itself stays an authoring guideline: it encodes
  designer intent, which a token-level lint cannot judge without false-positive noise.
- **`ui:spacing-migrate`** — bulk-convert numeric spacing utilities to the nearest tune-reactive
  t-shirt size (`p-4` → `p-md`, `py-10` → `py-2xl`), making an existing static-Tailwind page
  respond to `data-tune`. Nearest is judged in log space (spacing perception is ratio-based —
  `p-5` = 20px goes to `lg`, not `md`); values with no close t-shirt (>×1.5 off, e.g. `p-64`)
  are reported, not converted. Dry-run by default, `--write` applies, `--json` for automation;
  variants / `!` / negative margins are preserved, and `*-px` / `*-0` / arbitrary values /
  `pinion-lint-ignore`-marked lines / width-family utilities are never touched.
- **`ui:eject`** — the reverse direction: freeze a theme × tune × strength rendering into
  vanilla Tailwind classes (t-shirt spacing → numeric, `tune-btn-md` → `h-9 px-3.5 text-[14px]`,
  `[var(--token)]` → measured px, `bg-primary` → hex with opacity modifiers preserved). Migrate
  to adopt, eject to leave — no lock-in. Token values are browser-measured per combo into
  `src/resources/eject-table.json` by the golden harness (`packages/pinion-ui-css/harness/
  eject-table.mjs`) rather than re-deriving tune.css math in PHP. Per-tune fonts, unknown
  `var(--…)` tokens and `<x-…>` component tags are reported for manual handling, not converted.
- **Snapshot undo for the rewrite commands** — every `ui:spacing-migrate --write` /
  `ui:eject --write` records the pre-rewrite files to `storage/pinion-ui/rewrites/<run>/`;
  `--runs` lists history, `--undo [--run=<id>]` reverts. Restores are hash-guarded: a file
  hand-edited since the rewrite is reported and left untouched, never silently clobbered.
- **`<x-terminal>`** — fake terminal window with a typewriter reveal, for demoing a CLI step
  (`artisan tinker`, a seeder run, a build command, …) without recording a real terminal (which
  steals window focus and is brittle to automate). Commands type character-by-character, output
  lines appear instantly; default slot reveals on finish, plus a `terminal-done` event. Pure
  Alpine, no opt-in JS install required. See [`reference/components/terminal.md`](./reference/components/terminal.md).

### Removed
- **`<x-tune-styles>`** — the v1-era Blade fallback that injected tune presets as inline
  `<style>` blocks. It still emitted the deprecated v1 tune names (`playful`/`elegant`/`bold`,
  renamed to `soft`/`editorial`/`luxury` in the v0.4.4 Tune v2 release) and flat token values
  that fight the v2 `base + delta × strength` system: loaded alongside `pinion-ui.css` (the
  `ui:install` default), its equal-specificity `[data-tune="…"]` blocks come later in the
  cascade and override tune.css's computed values. The zero-config path it promised is now the
  single `pinion-ui.css` import that `ui:install` wires into `app.css`. The `ui:install
  --tune-only` option (declared but never read — the CLI mirror of this component's `only`
  prop) is removed with it. **BC note**: this removal must ship in a minor (v0.5.0), per
  [`SEMVER.md`](./SEMVER.md).

### Fixed
- **t-shirt spacing keys no longer shadow Tailwind's container scale** — the `@theme
  --spacing-<size>` keys share their names (`3xs`–`7xl`) with the default `--container-*` scale,
  and the spacing namespace wins name resolution for the width-family utilities, so in host apps
  `max-w-6xl` compiled to `max-width: var(--spacing-6xl)` (72rem → 8rem, tune-reactive) and broke
  layouts (`w-<size>`, `min-w-<size>`, `basis-<size>` likewise). `tune.css` now ships a
  container-scale compensation `@theme` block pinning the per-utility namespaces (`--width-*`,
  `--min-width-*`, `--max-width-*`, `--flex-basis-*` — all of which outrank spacing) back to
  `var(--container-<size>)`, restoring stock behaviour while keeping host `--container-*`
  overrides working. Guarded by new golden-harness probes + a selfcheck container-scale gate;
  existing golden surface unchanged (diff=0 over 25,410 values). Height/size-family t-shirt
  leakage (`h-md`, `size-lg`, …) is additive-only in stock Tailwind and remains accepted.
- **tune.css** — font deltas (`--td-font-heading/body/mono`) are now reset to the base stack
  on every `[data-tune]` subtree, like every other delta. Previously they fell through to the
  resolver's `var()` fallback, so a nested `[data-tune]` element (e.g. a `data-tune="default"`
  font preview inside a `data-tune="pixel"` page) inherited the ancestor tune's font delta and
  rendered in the wrong font. Html-level tunes are unaffected.

### Internal
- **`@sparrowhawk-labs/pinion-ui-css` Phase 1 shipped** (`packages/pinion-ui-css/dist/`) — the
  standalone theme × tune CSS dist (no Tailwind preflight, no daisyUI built-in themes, no Blade
  globs; self-hosted PixelMplus + opt-in `dist/fonts.css`). Golden-gated: 27,170 computed values
  identical to the Blade reference build (110 combos × 122 probes), 91/91 tune utilities survive
  purge. Not yet published to npm (org claim pending) — `npm run dist` rebuilds + re-gates.
- **Theme definitions extracted to `src/resources/css/theme.css`** (pinion + reactive daisyUI
  theme blocks), imported by both the Blade preset and the dist build so the two can't drift.
  No-op for consumers (golden diff=0 over 27,170 values).

## [0.4.6] — 2026-07

### Added
- **`<x-lang-switcher>`** — navbar language switcher, a thin `<x-dropdown>` + `<x-menu-item>`
  composition; locale-routing-agnostic (the consumer resolves each locale's href).
- **`<x-skin-wall>`** — decorative full-bleed diagonal marquee rendering the same slot markup
  across many `data-tune` × `data-theme` skins.
- **`<x-stat-group>`** — companion to `<x-stat>`, migrated off daisyUI's `.stats` class.
- **`<x-sheet>`** — `grid-columns-changed` flush-time notification (insert/delete/convert/add/
  reorder/undo; width excluded) so Livewire hosts can persist `detail.columns`.
- **`<x-editor>`** — JS-level `opts.extensions` for consumer Tiptap extensions (Table/Markdown/
  etc.), and the raw Editor instance now exposed via a `_pnEditor` DOM property (bypasses the
  reactive Alpine proxy that was corrupting ProseMirror transactions).
- **`packages/pinion-ui-css`** (internal, not yet shipped) — Phase 0 golden computed-style
  verification harness for the planned standalone CSS package.

### Fixed
- **`<x-select>`** — custom-mode trigger label stuck on the placeholder/first-option label on
  initial mount, even though the bound value (DB, Livewire property, native `<select>`) was
  already correct — an Alpine `init()` vs. `wire:model` init-order race.
- **daisyUI structural classes removed project-wide** — avatar-group, breadcrumb, collapse,
  divider, indicator, kbd, pagination, progress, range-slider, rating, skeleton, spinner, stat,
  and timeline no longer use daisyUI's own component CSS classes (only semantic color utilities
  remain); every daisyUI component is now excluded from the compiled preset.
- 6 visual regressions found in a follow-up review of the above migration: avatar-group ring
  tracing a rectangle instead of the circle, breadcrumb icon+label wrapping to 2 lines, vertical
  divider collapsing to content height, indicator single-char badges rendering as ovals,
  pagination active-item border seam, and timeline border/shadow overlap between items.
- **`<x-indicator>`** — badge rendered as a squashed oval instead of a circle for single-character
  content; pinned to a fixed square box.
- **`<x-tooltip>`** — dropped a redundant box-shadow (border alone was already sufficient).
- **`<x-range-slider>`** — a missing space before `@endif` made Blade treat it as literal text,
  leaving the directive uncompiled and breaking `showValue`.
- **`<x-editor>`** — added `wire:ignore` to the Tiptap host; Livewire re-renders were morphing
  the client-owned ProseMirror DOM back to an empty server-rendered div.

### Docs
- Spacing-tier-by-structural-level guidance added to AGENTS.md.
- README hero GIF.

## [0.4.5] — 2026-06

### Added
- **`<x-editor>` H4 heading** — heading level 4 added to the editor. Tiptap `heading.levels`
  is now `[1, 2, 3, 4]`, an **H4** button joins H1–H3 in the floating format toolbar, and the
  `####` + space markdown input rule creates an H4. New `.pn-prose h4` style (serif display,
  sized below H3 and above body) and empty-heading placeholder. Round-trips through markdown
  as `#### ` (bare StarterKit consumers preserve level 4).

## [0.4.4] — 2026-06

### Added
- **Tune v2 system** — `base + delta × strength` token model (`--tb-*` base / `--td-*`
  per-tune delta / `--ovr-*` override, scaled by `data-tune-strength="xs…xl"`), 11 MECE
  presets, tune-driven multi-layer shadows, new tokens (`--tracking-heading`,
  `--leading-body`, `--type-scale-ratio`, `--space-micro`), a micro spacing tier +
  `space-y-{micro,text,compact,element}` utilities, and the rhythmic-vs-optical spacing
  convention. v1 tune names are deprecated/renamed: `playful`→`soft`, `elegant`→`editorial`,
  `bold`/`monumental`→`luxury`, `sketch`→`draft`, `terminal`→`tech`.
- **`<x-positioning-map>`** — generic 2-axis positioning / perceptual map (tune-independent;
  takes `points()`).
- **`<x-sheet>` S3** — column sort, row/column reorder, fill-handle drag (tile fill),
  undo (Cmd/Ctrl+Z), column resize (drag header edge), and a right-click context menu with
  column type conversion.
- **`php artisan ui:lint`** — lints Blade markup against the class-vocabulary rule
  (AGENTS.md → "Class vocabulary"): flags excluded daisyUI **component** classes
  (`.btn`, `.card`, … — silent no-ops in the build) and **fixed/hex** colors
  (`bg-blue-500`, `text-[#1d4ed8]` — ignore `data-theme`), while leaving plain
  Tailwind, daisyUI *semantic* colors, tune classes/tokens, and the kept daisyUI
  parts (`progress`, `timeline`, `range`, …) untouched. Also flags a root `<html>`
  missing **`data-theme`** / **`data-tune`** — the theme × tune cascade root; without
  them colors stop tracking the theme and tune tokens don't apply (a silent break).
  Handles static `class="…"`, dynamic `:class` / `@class([…])`, and variant prefixes;
  a `pinion-lint-ignore` comment suppresses a line. Exits non-zero, so it gates CI /
  pre-commit / a Claude Code PostToolUse hook. Pure `ClassVocabularyLinter` core
  (no Laravel) with 44 unit tests (`composer lint`).
- **`ui:install` installs a lint-after-edit hook** — copies `.claude/hooks/lint-blade.php`
  and registers a `PostToolUse` (`Edit|Write`) entry in `.claude/settings.json`. After an
  agent edits a Blade file, the hook runs `ui:lint` on it and, on violations, feeds them
  back into the agent's context via `hookSpecificOutput.additionalContext` (the hook exits
  0 and prints JSON — a non-zero exit would be dropped from the model's context). Pure PHP
  (no `jq`), shell-guarded so it's a no-op where the script is absent (shared symlinked
  `settings.json`), idempotent, and skippable with `--skip-hooks`.
- **`ui:install --git-hook`** — installs a **general, agent-agnostic** git pre-commit hook
  that runs `ui:lint` on staged Blade files and blocks the commit on violations. Works for
  any workflow (human / CI / any CLI agent), complementing the Claude-Code-specific
  PostToolUse hook. Never clobbers an existing `.git/hooks/pre-commit`. `ui:lint --json` is
  documented in AGENTS.md as the single universal interface (no per-agent adapters).
- **`reactive` theme** — GitHub-Light-adjacent light palette (pure-white canvas, cool
  gray surfaces, blue/green/purple semantic set), ported from the `/visualize` report
  tooling so HTML reports and pinion-ui apps share one color system. Opt-in via
  `data-theme="reactive"`; `pinion` remains the default.

### Fixed
- **`<x-editor>`** — task-list checkbox is centered on the first text line with a larger,
  full-line-height click target; the empty `<span>` Tiptap appends is hidden so flex
  centering stays accurate.
- **`<x-sheet>`** — sorting no longer widens the column (the ↺ button box is reserved);
  S3d column resize honors a 120px minimum and the frame hugs the table.

### Internal
- `CLAUDE.md` and the `docs/` tree are no longer shipped in the package tarball — internal
  contributor/design docs are kept local-only (gitignored).

## [0.4.1] — 2026-06

### Added
- **`<x-rating>` Livewire support** — `wire:model` is detected and forwarded onto the
  individual radio inputs (with native `value` attributes) for two-way binding; it is
  stripped from the root `<div>`. Pure Blade, works without Livewire installed, and the
  non-Livewire output stays byte-identical (opt-in, backward-compatible).
- **Tune `minimal` preset** — airy spacing, restrained type (11th preset).
- **Tune spacing utilities** — `mb-element`, `mt-section-inner`, `mb-section-inner`.

### Fixed
- **`<x-input-group>`** — joined-row collapse for custom selects, focus-seam rework, and
  a uniform border width across joined children (focus ring no longer breaks the seam).
- **`<x-stepper>`** — dotted-variant connector alignment.
- **`<x-radio-group>` accessibility** — the `<legend>` now carries the `id` that the inner
  `role="radiogroup"` references via `aria-labelledby` (previously it pointed at no element,
  so screen readers got no group label). `aria-labelledby` is omitted entirely when no
  `label` is set, avoiding a dangling reference.

### Changed
- **Dependency resolution** — `sparrowhawk-labs/pinion-icons` is now required as `^1.0`
  (the icons package ships its first stable `v1.0.0`), and `minimum-stability` is `stable`.
  A default stable-only Laravel app can now `composer require sparrowhawk-labs/pinion-ui`
  without pulling dev versions.

### Internal
- **CI** — GitHub Actions runs the Compose fixture suite on PHP 8.2 / 8.3 / 8.4.
  Added a `composer test` script. The Compose layer is dependency-free, so the suite runs
  without `composer install`.
- **Docs freshness sweep** — `AGENTS.md`, `CLAUDE.md`, `README.md`, and the
  `reference/components/*.md` set were audited against the actual Blade/Composer/fixtures
  and corrected (appearance/color counts, default values, removed-API examples, the
  implemented `config('pinion-ui.locale')` i18n mechanism). Stale `input-group` / `stepper`
  fixtures were synced to the current composer output (suite green: 299 pass / 0 fail).

## [0.4.0] — 2026-05

### Changed (BC)
- **`<x-tabs>` and `<x-accordion>`**: array-driven props (`:tabs` / `:items`) removed in
  favour of nested anonymous children (`<x-tab>` / `<x-accordion-item>`). See `SEMVER.md`
  for the migration guide.
- **`pinion-dark` theme removed** — Pinion now ships only the `pinion` (light) theme.
  Consumers pick any daisyUI standard dark theme via `<html data-theme>`.

[0.10.1]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.8.5...v0.9.0
[0.8.5]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.8.4...v0.8.5
[0.8.4]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.8.3...v0.8.4
[0.8.3]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.8.2...v0.8.3
[0.8.2]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.8.1...v0.8.2
[0.8.1]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.7.3...v0.8.0
[0.7.3]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.7.2...v0.7.3
[0.7.2]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.6.1...v0.7.0
[0.6.1]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.4.6...v0.5.0
[0.4.6]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.4.5...v0.4.6
[0.4.5]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.4.4...v0.4.5
[0.4.4]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.4.3...v0.4.4
[0.4.1]: https://github.com/sparrowhawk-labs/pinion-ui/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/sparrowhawk-labs/pinion-ui/releases/tag/v0.4.0

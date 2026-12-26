<picture><source media="(prefers-color-scheme: dark)" srcset=".github/media/logo-dark.png"><img src=".github/media/logo.png" alt="" width="56" height="56" align="left"></picture>

# Pinion UI

### 📖 [pinion-ui.dev](https://pinion-ui.dev) — full docs, live component playground, theme/tune explorer

**Not using Laravel?** The same components also come as plain HTML to copy and paste, with no build step and no npm: [Guide](./packages/pinion-ui-html#readme) · [Gallery](https://pinion-ui.dev/html/)

<br clear="left">

[![Latest Version on Packagist](https://img.shields.io/packagist/v/sparrowhawk-labs/pinion-ui.svg?style=flat-square)](https://packagist.org/packages/sparrowhawk-labs/pinion-ui)
[![Total Downloads](https://img.shields.io/packagist/dt/sparrowhawk-labs/pinion-ui.svg?style=flat-square)](https://packagist.org/packages/sparrowhawk-labs/pinion-ui)
[![License](https://img.shields.io/packagist/l/sparrowhawk-labs/pinion-ui.svg?style=flat-square)](LICENSE)
[![PHP Version](https://img.shields.io/packagist/php-v/sparrowhawk-labs/pinion-ui.svg?style=flat-square)](composer.json)

<video src="https://github.com/sparrowhawk-labs/pinion-ui/raw/main/.github/media/hero.mp4" autoplay muted loop playsinline width="100%">One specimen, two attributes — data-tune morphs shape/space/type, data-theme morphs color</video>

A Blade UI component library for Laravel built on **Tailwind v4 + daisyUI v5 + Alpine.js**. Ships 56 ready-to-use components and a 13-preset *Tune* token system that lets you reshape spacing, radii, and typography with a single attribute swap — without touching component code.

By [Sparrowhawk Labs](https://sparrowhawk-labs.dev) — part of the `pinion-*` series. Hard-requires [`sparrowhawk-labs/pinion-icons`](https://github.com/sparrowhawk-labs/pinion-icons).

## Features

- **56 components** — buttons, inputs, selects, checkboxes, radios, toggles, textareas, file-upload, rating, range-slider, input-number, input-group, pin-input, dropdowns, popovers, modals, tabs, sidebars, accordions, collapses, alerts, badges, avatars, cards, tooltips, breadcrumbs, paginations, timelines, indicators, steppers, stats, skeletons, spinners, notification toasts, hero sections, theme-switcher, and more.
- **55 original themes × light/dark** — a brand default (`pinion`/`pinion-dark`) plus mood, SaaS, and industry palettes (`monokai`, `payments`, `atelier`, …), each shipped as a `<name>` / `<name>-dark` pair. daisyUI's built-in themes are deliberately not bundled — the lineup is the color system.
- **Three orthogonal style layers** — `data-theme` for color, `data-tune` for shape/space/font, Blade props for component variant. Mix freely (`data-theme="monokai-dark" data-tune="soft"`).
- **13 Tune presets** — `default`, `minimal`, `sharp`, `soft`, `plush`, `corporate`, `tech`, `brutal`, `editorial`, `luxury`, `pixel`, `draft`, `proto`. Each preset bundles ~30 CSS custom properties.
- **Drop-in CSS preset** — one `@import` wires Tailwind `@source` globs (Blade + Compose-layer PHP) and Tune tokens together. No more "did I scan the right paths?" debugging.
- **Compose-layer architecture** — class strings live in typed PHP composers (`InputComposer`, `SelectComposer`, etc.), not scattered in Blade. Variants/sizes/states stay testable and refactor-safe.
- **Dual-use output** — render via `<x-button>` or copy the rendered HTML; it's plain Tailwind + daisyUI + Alpine.
- **LLM-native docs** — ships with [`AGENTS.md`](./AGENTS.md) and per-component reference pages under [`reference/components/`](./reference/components/index.md). `php artisan ui:install --ai` wires the entry pointer into your project's `CLAUDE.md` so Claude Code / Cursor / Aider can look up props and gotchas in one place — no hallucinated props, no class-name guesses.

## Installation

You need PHP 8.2 or newer and Laravel 11, 12 or 13 with Vite and Tailwind CSS v4 (new apps have both since Laravel 12).

```bash
composer require sparrowhawk-labs/pinion-ui
php artisan ui:install --ai
```

`ui:install` does the wiring for you:

- npm dependencies in `package.json`: `daisyui`, `alpinejs`, `@alpinejs/focus` and `@alpinejs/collapse`
- one `@import` of the pinion-ui preset at the end of `resources/css/app.css`
- Alpine and its two plugins in `resources/js/app.js`
- `data-theme` and `data-tune` on the `<html>` of your layout, if you have one. A new app has none: the message “No standard layout found” is fine, the page below has both.
- with `--ai`: a `## pinion-ui (AI agents)` block in your project's `AGENTS.md`, and an `@AGENTS.md` line in `CLAUDE.md` so that Claude Code reads it too. Without `--ai` it asks you first.

It also installs a **lint-after-edit Claude Code hook**: `.claude/hooks/lint-blade.php` plus a `PostToolUse` entry in `.claude/settings.json`. After an agent edits a Blade file, the hook runs `ui:lint` on it and, on violations, injects them back into the agent's context (via `additionalContext`) so it fixes them in the same turn — not merely shown to you. Idempotent and self-guarding (a no-op where the script is absent, e.g. a shared symlinked `settings.json`). Skip with `--skip-hooks`.

Then build:

```bash
npm install && npm run build
```

### Your first component

In a new Laravel app, replace everything in `resources/views/welcome.blade.php` with this:

```blade
<!DOCTYPE html>
<html lang="en" data-theme="pinion" data-tune="default">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My page</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="mx-auto max-w-xl space-y-lg p-lg">
    <x-alert color="success" title="Saved" dismissible>Your changes are live.</x-alert>
    <x-input label="Email" type="email" name="email" />
    <x-button>Save changes</x-button>
</body>
</html>
```

Run `npm run build` and `php artisan serve`, then open <http://localhost:8000>. While you work, `npm run dev` in a second terminal rebuilds the styles as you save.

In an app you already have, make sure your layout loads the two files with `@vite` as above and has `data-theme` and `data-tune` on `<html>`. Then use the tags in any view.

The package does not download fonts. The `<link>` above is the one for the `default` tune; for another tune, see [Loading the fonts](#loading-the-fonts-per-tune-not-all-in).

### CSS preset (handled by `ui:install`, here's what it adds)

```css
@import "../../vendor/sparrowhawk-labs/pinion-ui/src/resources/css/pinion-ui.css";
```

This one line loads daisyUI (colors only), the themes and the tunes, and tells Tailwind where the package keeps its classes.
Tailwind finds the classes in your own views by itself. Leave the line where `ui:install` put it.

> **Do not add your own `@plugin "daisyui";` line** (remove it if an earlier setup added one — `ui:install` does this for you). The preset loads daisyUI with `themes: false` plus a full component exclude list: daisyUI *color token utilities* stay fully available (`bg-primary`, `text-base-content`, `data-theme`), but daisyUI *component classes* (`.btn`, `.card`, `.alert`, …) and daisyUI's *built-in themes* (`light`, `dark`, `dracula`, …) are not generated — the pinion-ui lineup (55 originals × light/dark + `reactive`) is the only theme source. A standalone full plugin would silently re-enable every daisyUI component class and theme.

> **Why a preset?**
> Pinion UI's Compose layer keeps class strings inside PHP (e.g. `bg-primary text-primary-content peer-checked:border-primary/70`). Tailwind v4's default scan only sees `*.blade.php` / `*.js`, so without the preset's `@source` rules those classes are silently dropped from the build. The preset's `@source` paths resolve from the preset file's own location — add a new component in the package and consumer apps keep working, no `app.css` re-edit needed.

### Linting the class vocabulary

Because excluded daisyUI component classes (`.btn`, `.card`, …) compile to nothing — a *silent* no-op — and fixed/hex colors quietly ignore `data-theme`, the package ships a linter that catches both in your Blade:

```bash
php artisan ui:lint                 # scans resources/views, exits non-zero on violations
php artisan ui:lint resources/views/livewire app/View
php artisan ui:lint --json          # machine-readable (for hooks / CI)
```

It flags excluded daisyUI **component** classes and **fixed/hex** colors, while leaving plain Tailwind, daisyUI *semantic* colors, tune classes/tokens, and the daisyUI parts pinion-ui keeps (`progress`, `timeline`, `range`, …) untouched. Suppress a deliberate exception with a `pinion-lint-ignore` comment on the line (or the line above). `ui:install` already wires it into a Claude Code PostToolUse hook (above); add it to CI or a pre-commit hook too so the design boundary is *enforced*, not just documented.

### Layout

```html
<html data-theme="pinion" data-tune="default">
```

Both attributes fall back to their defaults when omitted — a root without `data-tune`
renders exactly as `data-tune="default"` (since v0.10.11) — but declare them explicitly
so the theme × tune choice is visible at the cascade root (`ui:lint` nudges you to).

## Quick start

```blade
{{-- Primary action button --}}
<x-button color="primary" size="md">Save</x-button>

{{-- Form field with label + error --}}
<x-input label="Email" type="email" error="Required" />

{{-- Card with hover lift --}}
<x-card hoverable>
    <p>Card body</p>
</x-card>

{{-- Modal: the trigger opens it --}}
<x-modal title="Delete this project?">
    <x-slot:trigger><x-button appearance="outline" color="error">Delete</x-button></x-slot:trigger>
    <p>You cannot undo this.</p>
    <x-slot:actions><x-button color="error" @click="open = false">Delete</x-button></x-slot:actions>
</x-modal>

{{-- Tabs (nested children since v0.4.0) --}}
<x-tabs variant="underline">
    <x-tab name="overview" label="Overview"><p>What it is.</p></x-tab>
    <x-tab name="specs"    label="Specs"><p>The numbers.</p></x-tab>
</x-tabs>

{{-- Hero section --}}
<x-pn::section.hero
    variant="centered"
    title="Build faster with Pinion"
    :primaryAction="['label' => 'Get started', 'href' => '/docs']" />
```

Every component has a page with its props, slots and examples: [`reference/components/`](./reference/components/index.md).

Components are registered as **anonymous components** (no prefix needed) for the common case. The fully-qualified `<x-pn::button>` form is also available if you need to disambiguate.

## The three style layers

| Layer | Attribute / Prop | Controls | Examples |
|-------|------------------|----------|----------|
| **Theme** | `data-theme` | Color palette | `pinion`, `pinion-dark`, `monokai`, `payments-dark` (55 original light/dark pairs — see `AGENTS.md` for the catalog) |
| **Tune** | `data-tune` | Shape, spacing, font, component sizing | `default`, `tech`, `editorial`, `soft` |
| **Component** | Blade props | Variant, size, behavior | `color="primary"`, `appearance="outline"`, `size="lg"`, `dismissible` |

Theme and Tune are fully orthogonal — any combination works.

## Tune presets

| Tune | Shape | Font (heading / body) | Sizing | Character |
|------|-------|-----------------------|--------|-----------|
| **default** | standard radius | Inter + Noto Sans JP | standard | Neutral, all-purpose |
| **minimal** | small radius, no shadow | Inter + Noto Sans JP | airy spacing, smaller text | Quiet, restrained |
| **sharp** | no radius, hairline shadow | Instrument Sans + Noto Sans JP | slightly tighter | Geometric, precise |
| **soft** | large radius, soft-blur shadow | Quicksand / Nunito + Zen Maru Gothic | slightly larger | Soft, rounded, warm |
| **plush** | extra-large box radius, two-layer soft shadow + top highlight | Fredoka / Nunito + M PLUS Rounded 1c | slightly larger, heavier headings | Clay-like, plump, friendly |
| **corporate** | small radius, flat | IBM Plex Sans + BIZ UDPGothic | compact | Solid, business |
| **tech** | micro-radius, no shadow | JetBrains Mono / IBM Plex Sans + M PLUS 1 Code | compact | Dev console, dense |
| **brutal** | hard square, thick borders, hard-offset shadow | Space Grotesk / Space Mono + M PLUS 1p | slightly larger | Raw, impactful |
| **editorial** | standard radius, hairline shadow | Playfair Display / Source Serif 4 + BIZ UDPMincho | larger type scale, roomy | Refined, serif |
| **luxury** | generous radius, pill CTA, soft shadow | Hanken Grotesk / Inter + Noto Sans JP | standard | Thin display, premium |
| **pixel** | no radius, thick borders, hard-offset shadow | PixelMplus10 + DotGothic16 / Press Start 2P | big leading, discrete text ladder | Dot-matrix arcade |
| **draft** | wobble radius, drafty line | Patrick Hand + Yomogi | roomy leading | Excalidraw hand-drawn |
| **proto** | capsule tiles (24px), pill fields, square selectors, hairline, flat | Doto 600 (dot-matrix, h1–h3) + IBM Plex Sans JP 200 / Inter + Noto Sans JP, DM Mono | airy, larger type scale | Nothing-OS: LED-matrix display over a hairline Japanese face |

Each preset writes CSS custom properties across four categories:

- **Shape** — `--radius-box`, `--radius-field`, `--radius-selector`, `--border`, `--depth`, `--noise`
- **Spacing** — `--spacing-3xs` … `--spacing-7xl` (t-shirt ramp; drives `p-md`, `gap-lg`, `space-y-xl`, …)
- **Font** — `--font-heading`, `--font-body`, `--font-mono`, `--font-weight-heading`
- **Component Size** — `--h-field-{xs,sm,md,lg}`, `--px-field-{xs,sm,md,lg}`, `--text-field-{xs,sm,md,lg}`

### Loading the fonts (per-tune, not all-in)

Tunes *reference* font families; only **PixelMplus10** (the `pixel` tune's
Japanese pixel font) is bundled — as woff2 with a Google-Fonts-style
`unicode-range` split, so a page that paints only latin text costs ~7KB and
the full-glyph file (~200KB, JIS level 1+2 intact) loads lazily the moment
CJK text renders. Every other family is expected from Google Fonts, and
**you should load only the families for the tunes you actually use**: the
all-tunes link is ~2MB of CSS, 96% of it CJK families your app may never
render.

[`src/resources/tune-fonts.json`](./src/resources/tune-fonts.json) is the
machine-readable map (kept in sync with `tune-core.css` by the golden
harness). Recipe:

1. Collect `tunes[<your tunes>]`, look each family up in `families`.
2. Skip `selfHosted` (bundled) and `fallbackOnly` (resilience-only) entries.
3. Join the `css2` values into
   `https://fonts.googleapis.com/css2?family=…&family=…&display=swap` —
   one `<link>` for `cjk: false` families, and a second one for
   `cjk: true` families loaded lazily
   (`media="print" onload="this.media='all'"` + `<noscript>` fallback), so
   multi-hundred-KB CJK font CSS never blocks first paint.

CSS entry points: `tune.css` = fonts + tokens (the historical single
import, what the preset uses; “fonts” here means PixelMplus only); `tune-core.css` = tokens only (zero font
assets in your build); `tune-fonts.css` = the PixelMplus `@font-face` set
alone.

## Components

The main ones by group. See [`reference/components/index.md`](./reference/components/index.md) for all of them, with the API reference (props, slots, examples) of each.

### Form (15)
`button`, `button-group`, `input`, `textarea`, `select`, `checkbox`, `radio`, `radio-group`, `toggle`, `file-upload`, `rating`, `range-slider`, `input-number`, `input-group`, `pin-input`

### Data display (12)
`card`, `badge`, `avatar`, `avatar-group`, `accordion`, `collapse`, `divider`, `kbd`, `table-scroll`, `timeline`, `stat`, `indicator`

### Feedback (5)
`alert`, `progress`, `skeleton`, `spinner`, `notification-system`

### Navigation (7)
`tabs`, `menu-item`, `dropdown`, `breadcrumb`, `sidebar`, `pagination`, `pagination-simple`

### Overlay (3)
`modal`, `tooltip`, `popover`

### Section (1)
`section.hero`

### Process (1)
`stepper`

### Theme / Tune (1)
`theme-switcher`

Most components share a `Compose` layer (`src/Compose/*Composer.php`) that centralises variant / size / state class composition — making behaviour testable and easy to extend. A handful of simple components (button, alert, card, badge, avatar, menu-item, section.hero, theme-switcher) compose their classes inline in the Blade file.

## Pairs with Pinion Icons

`pinion-ui` hard-requires [`sparrowhawk-labs/pinion-icons`](https://github.com/sparrowhawk-labs/pinion-icons) — install it once, then use `<x-i>` anywhere alongside `pinion-ui` components:

```blade
<x-button color="primary">
    <x-i type="check" class="w-4 h-4" /> Confirm
</x-button>
```

7,404 Solar icons across 6 variants, plus Fluent Emoji and Pixelarticons via virtual variants — no extra setup required.

## Pinion series

Pinion UI is part of the [Sparrowhawk Labs](https://sparrowhawk-labs.dev) `pinion-*` series — Laravel UI plugins built around a shared design language. A *pinion* is a primary flight feather: the stroke that lets a hawk steer.

- [`sparrowhawk-labs/pinion-icons`](https://github.com/sparrowhawk-labs/pinion-icons) — unified icon system, hard-required by this package
- **`sparrowhawk-labs/pinion-ui`** *(this package)*
- `sparrowhawk-labs/sparrowhawk` *(framework core, in design)*

## Versioning

Semantic versioning with BC discipline — see [SEMVER.md](./SEMVER.md). TL;DR while in `0.x`: patches are safe to bump, minors may flip defaults (always called out in the release notes), and breaking removals only happen at minor or major boundaries — never in a patch.

## License

MIT — see [LICENSE](LICENSE).

## Credits

- [daisyUI v5](https://daisyui.com) by Pouya Saadeghi (MIT)
- [Tailwind CSS v4](https://tailwindcss.com) (MIT)
- [Alpine.js](https://alpinejs.dev) by Caleb Porzio (MIT)
- Maintained by [Akihiko Takai](https://github.com/akihiko-takai) at [Sparrowhawk Labs](https://sparrowhawk-labs.dev)

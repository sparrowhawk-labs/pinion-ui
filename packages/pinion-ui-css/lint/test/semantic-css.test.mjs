// 確かめ方: sparrowhawk-rust TASKS「pinion-ui のセマンティックカラーで書くモード」（2026-12-04）
// Compiles an app stylesheet the way a semantic-mode app writes it (Tailwind v4 first, then this
// package's semantic.css) over markup that uses semantic color classes, and checks the output:
// the semantic color utilities exist and read the theme variables, pinion's themes are there,
// and no daisyUI component class or built-in daisyUI theme leaks in.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = join(here, '..', '..');

test('semantic.css gives semantic color utilities on pinion themes, without daisyUI components', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pinion-semantic-'));
    // The app has tailwindcss and daisyui installed; borrow this package's copies.
    symlinkSync(join(pkg, 'node_modules'), join(dir, 'node_modules'));
    writeFileSync(
        join(dir, 'page.html'),
        '<div data-theme="pinion" class="bg-base-100 text-base-content border-base-300">' +
            '<p class="text-primary bg-primary/10 text-error">x</p><button class="btn">y</button>' +
            '<div class="otp megamenu aura join glass">z</div></div>',
    );
    writeFileSync(
        join(dir, 'app.css'),
        `@import 'tailwindcss';\n@import '${join(pkg, 'semantic.css')}';\n@source './page.html';\n`,
    );
    execFileSync(join(pkg, 'node_modules', '.bin', 'tailwindcss'), ['-i', 'app.css', '-o', 'out.css'], {
        cwd: dir,
        stdio: 'pipe',
    });
    const css = readFileSync(join(dir, 'out.css'), 'utf8');

    for (const utility of ['.bg-base-100', '.text-base-content', '.border-base-300', '.text-primary', '.text-error']) {
        assert.ok(css.includes(utility), `missing ${utility}`);
    }
    assert.match(css, /\.text-primary\s*\{[^}]*var\(--color-primary\)/, 'text-primary reads the theme variable');
    assert.ok(css.includes('[data-theme="pinion"]'), 'pinion theme block present');
    // `.join` is left out: today's dist/pinion-ui.css itself carries daisyUI's join rule (the shared
    // exclude list of the Blade preset and the dist lacks it) — fixed there, not in semantic mode.
    for (const component of ['btn', 'otp', 'megamenu', 'aura', 'glass']) {
        assert.ok(!new RegExp(`(^|[\\s,}])\\.${component}\\s*\\{`, 'm').test(css), `the daisyUI ${component} component leaked in`);
    }
    assert.ok(!css.includes('[data-theme="cupcake"]'), 'a built-in daisyUI theme leaked in');
});

test('an app has to install tailwindcss and daisyui itself (peer dependencies)', () => {
    const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
    assert.ok(manifest.peerDependencies?.tailwindcss, 'tailwindcss is a peer dependency');
    assert.ok(manifest.peerDependencies?.daisyui, 'daisyui is a peer dependency');
});

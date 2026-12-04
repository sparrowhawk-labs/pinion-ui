// 確かめ方: sparrowhawk-rust TASKS「pinion-ui のセマンティックカラーで書くモード」（2026-12-04）
// Runs the real oxlint with the semantic-mode preset over two fixtures and checks which lines
// get a pinion/no-raw-color warning: exactly the lines marked `expect: raw-color` in raw.tsx,
// and none in semantic.tsx (semantic colors, keywords, and colors declared with pn-raw-color).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = join(here, '..', '..');
const fixtures = join(here, 'fixtures');

function lint(file) {
    let stdout;
    try {
        stdout = execFileSync(
            join(pkg, 'node_modules', '.bin', 'oxlint'),
            ['-c', join(here, 'oxlintrc.json'), '--format', 'json', join(fixtures, file)],
            { encoding: 'utf8' },
        );
    } catch (error) {
        // oxlint exits non-zero when it reports; the JSON is still on stdout.
        stdout = error.stdout;
    }
    const report = JSON.parse(stdout);
    return report.diagnostics.filter((d) => d.code.includes('no-raw-color'));
}

function lines(diagnostics) {
    return diagnostics.map((d) => d.labels[0].span.line).sort((a, b) => a - b);
}

function marked(file) {
    return readFileSync(join(fixtures, file), 'utf8')
        .split('\n')
        .flatMap((line, i) => (line.includes('expect: raw-color') ? [i + 1] : []));
}

test('every direct color is warned once, on its own line', () => {
    const found = lint('raw.tsx');
    assert.deepEqual(lines(found), marked('raw.tsx'));
    for (const d of found) {
        assert.equal(d.severity, 'warning');
        assert.match(d.message, /pn-raw-color/, 'the message tells how to declare an intended color');
    }
});

test('semantic colors, keywords and declared colors pass', () => {
    assert.deepEqual(lines(lint('semantic.tsx')), []);
});

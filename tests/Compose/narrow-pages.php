<?php

declare(strict_types=1);

// <x-pagination.full> below `sm`: every page a person can be on must fit in 288px (a 320px phone with 16px margins)
// with 44px items, must keep the first, current and last page, and must show a "…" wherever pages are skipped.

require_once dirname(__DIR__, 2).'/src/Compose/FieldVariants.php';
require_once dirname(__DIR__, 2).'/src/Compose/PaginationComposer.php';

use SparrowhawkLabs\PinionUi\Compose\PaginationComposer;

$checked = 0;
$failed = [];
foreach ([1, 2, 3, 4] as $side) {
    for ($last = 2; $last <= 40; $last++) {
        for ($current = 1; $current <= $last; $current++) {
            $w = PaginationComposer::windowPages($current, $last, $side);
            $n = PaginationComposer::narrowPages($current, $last, $side);
            $dotsLeft = $w['showDotsLeft'] || $n['dotsLeft'];
            $dotsRight = $w['showDotsRight'] || $n['dotsRight'];
            // The row as a phone shows it, "…" written as 0.
            $row = [];
            foreach (array_merge($w['showFirst'] ? [1] : [], $w['pages'], $w['showLast'] ? [$last] : []) as $page) {
                if ($page === $last && $dotsRight) $row[] = 0;
                if (! in_array($page, $n['hide'], true)) $row[] = $page;
                if ($page === 1 && $dotsLeft) $row[] = 0;
            }
            $numbers = array_values(array_filter($row));
            $width = (count($numbers) + 2) * 44 + (count($row) - count($numbers)) * 16;
            $why = [];
            if ($width > 288) $why[] = "{$width}px";
            foreach ([1, $current, $last] as $must) if (! in_array($must, $numbers, true)) $why[] = "page $must is missing";
            for ($i = 1; $i < count($row); $i++) {
                if ($row[$i] && $row[$i - 1] && $row[$i] !== $row[$i - 1] + 1) $why[] = "no … between {$row[$i - 1]} and {$row[$i]}";
                if (! $row[$i] && isset($row[$i + 1]) && $row[$i + 1] === $row[$i - 1] + 1) $why[] = "… between neighbours {$row[$i - 1]} and {$row[$i + 1]}";
            }
            // The item before the current page gives up its right border: by itself when it is the "…" of a phone.
            $before = $row[array_search($current, $row, true) - 1] ?? null;
            if ($n['hide'] && ($before === 0) !== $n['seam']) $why[] = 'seam';
            $checked++;
            if ($why) $failed[] = "current=$current last=$last side=$side [".implode(' ', array_map(fn ($p) => $p ?: '…', $row)).'] '.implode(', ', $why);
        }
    }
}
echo implode("\n", array_slice($failed, 0, 20)), $failed ? "\n" : '', "--- narrow pages: $checked checked, ".count($failed)." failed ---\n";
exit($failed ? 1 : 0);

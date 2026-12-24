<?php

namespace SparrowhawkLabs\PinionUi\Compose;

class PaginationComposer
{
    public static function compose(array $props): array
    {
        $current     = max(1, (int) ($props['current'] ?? 1));
        $last        = max(1, (int) ($props['last'] ?? 1));
        $onEachSide  = max(1, (int) ($props['onEachSide'] ?? 1));
        $size        = $props['size'] ?? 'md';
        $color       = $props['color'] ?? 'primary';
        $appearance  = $props['appearance'] ?? 'soft';

        $window = self::windowPages($current, $last, $onEachSide);

        return [
            'wrapper'      => 'flex flex-col sm:flex-row items-center justify-between gap-4 py-md w-full',
            'wrapperSimple'=> 'inline-flex flex-col items-center gap-3',
            'nav'          => 'flex shadow-[var(--shadow-box)]',
            'itemBase'     => self::itemBase($size),
            'itemActive'   => self::itemActive($appearance, $color),
            'itemIdle'     => self::itemIdle(),
            'itemDisabled' => self::itemDisabled(),
            'itemStatic'   => self::itemStatic(),
            'narrowItem'   => $size === 'sm' ? 'max-sm:px-[4px]' : 'max-sm:min-w-[44px] max-sm:px-[4px]',
            'narrowDots'   => 'max-sm:min-w-[16px] max-sm:px-0',
            'narrowHide'   => 'max-sm:hidden',
            'narrowOnly'   => 'sm:hidden',
            'narrowSeam'   => 'max-sm:border-r-0',
            'infoText'     => 'text-sm text-base-content/60',
            'pages'        => implode(',', $window['pages']),
            'showFirst'    => $window['showFirst'] ? '1' : '0',
            'showLast'     => $window['showLast'] ? '1' : '0',
            'showDotsLeft' => $window['showDotsLeft'] ? '1' : '0',
            'showDotsRight'=> $window['showDotsRight'] ? '1' : '0',
        ];
    }

    public static function windowPages(int $current, int $last, int $onEachSide = 1): array
    {
        $current    = max(1, $current);
        $last       = max(1, $last);
        $onEachSide = max(1, $onEachSide);

        $start = max(1, $current - $onEachSide);
        $end   = min($last, $current + $onEachSide);

        return [
            'start'         => $start,
            'end'           => $end,
            'pages'         => range($start, $end),
            'showFirst'     => $start > 1,
            'showLast'      => $end < $last,
            'showDotsLeft'  => $start > 2,
            'showDotsRight' => $end < $last - 1,
        ];
    }

    /**
     * What <x-pagination.full> shows below `sm`, where the whole window does not fit: seven to nine items of 44px
     * need 308 to 396px and a phone leaves about 288. The neighbours of the current page go, because the arrows
     * beside them do the same; the first, current and last page stay, with a "…" wherever pages are now skipped.
     * A window that fits as it is stays as it is.
     *
     * @return array{hide: list<int>, dotsLeft: bool, dotsRight: bool, seam: bool} `dots*`: a "…" only a phone needs, right after
     *         page 1 or right before the last page.
     *         `seam`: the "…" before the current page drops its right border (see fusedBorder; the item that does so on
     *         a wide screen is hidden).
     */
    public static function narrowPages(int $current, int $last, int $onEachSide = 1): array
    {
        $w       = self::windowPages($current, $last, $onEachSide);
        $numbers = count($w['pages']) + (int) $w['showFirst'] + (int) $w['showLast'];
        $dots    = (int) $w['showDotsLeft'] + (int) $w['showDotsRight'];
        if ($numbers <= 3 || ($numbers === 4 && $dots === 0)) {
            return ['hide' => [], 'dotsLeft' => false, 'dotsRight' => false, 'seam' => false];
        }

        return [
            'hide'      => array_values(array_diff($w['pages'], [1, $current, $last])),
            'dotsLeft'  => $current > 2 && ! $w['showDotsLeft'],
            'dotsRight' => $current < $last - 1 && ! $w['showDotsRight'],
            'seam'      => $current > 2,
        ];
    }

    public static function buildUrl(?string $baseUrl, int $page, string $pageParam = 'page', bool $preserveQuery = true, array $existingQuery = []): string
    {
        if (! $baseUrl) {
            return '#';
        }
        $query = $preserveQuery ? $existingQuery : [];
        $query[$pageParam] = $page;
        return $baseUrl.'?'.http_build_query($query);
    }

    private static function itemBase(string $size): string
    {
        // Border-left fusion (border-l-0 first:border-l) lives on the per-state
        // classes (itemIdle/itemDisabled/itemStatic), not here — the active item
        // keeps its own full border on all sides, and the item directly BEFORE
        // it drops its right border instead (see fusedBorder) so two borders
        // never sit side by side at that seam.
        return FieldVariants::join(
            'rounded-none first:rounded-l-[var(--radius-field)] last:rounded-r-[var(--radius-field)]',
            'inline-flex items-center justify-center font-medium transition-colors',
            'border-[length:var(--border)]',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
            self::sizeClasses($size),
        );
    }

    /**
     * Shared border-fusion for "flat" states that visually merge with their
     * neighbors. Each item keeps its right border and drops its left, so every
     * seam is exactly one border wide.
     *
     * The `has-[…]` rule handles the one seam that scheme can't: the item
     * directly before the ACTIVE page (marked aria-current="page" in both
     * pagination blades) also drops its RIGHT border, because the active item
     * keeps its own full 4-side border. v0.10.1 and earlier instead overlapped
     * the active item onto this border with a negative margin and painted over
     * it — which only works for opaque paint. The default `soft` appearance
     * uses translucent borders (border-primary/40), so the grey border showed
     * through underneath and the active item's left edge rendered visibly
     * darker/thicker than its right (found in the 2026-08-01 playground seam
     * audit). Suppressing the neighbor is paint-independent.
     */
    private static function fusedBorder(): string
    {
        return 'border-l-0 first:border-l has-[+[aria-current=page]]:border-r-0';
    }

    private static function sizeClasses(string $size): string
    {
        return match ($size) {
            'sm' => 'h-[var(--h-field-sm)] min-w-[var(--h-field-sm)] px-[var(--px-field-sm)] text-[length:var(--text-field-sm)] gap-1',
            'lg' => 'h-[var(--h-field-lg)] min-w-[var(--h-field-lg)] px-[var(--px-field-lg)] text-[length:var(--text-field-lg)] gap-2.5',
            default => 'h-[var(--h-field-md)] min-w-[var(--h-field-md)] px-[var(--px-field-md)] text-[length:var(--text-field-md)] gap-2',
        };
    }

    private static function itemActive(string $appearance, string $color): string
    {
        // The active item keeps its own full border (all 4 sides) rather than
        // fusing with its neighbor; the neighbor before it drops its right
        // border instead (see fusedBorder), so both of the active item's
        // vertical edges render its own border color at exactly one border
        // width. relative z-10 keeps the focus ring painting above siblings.
        return 'relative z-10 '.match ("{$appearance}-{$color}") {
            'solid-primary'   => 'bg-solid-primary text-solid-primary-content border-transparent focus-visible:ring-primary cursor-default',
            'solid-secondary' => 'bg-secondary text-secondary-content border-transparent focus-visible:ring-secondary cursor-default',
            'solid-accent'    => 'bg-accent text-accent-content border-transparent focus-visible:ring-accent cursor-default',
            'solid-neutral'   => 'bg-neutral text-neutral-content border-transparent focus-visible:ring-neutral cursor-default',
            'solid-info'      => 'bg-info text-info-content border-transparent focus-visible:ring-info cursor-default',
            'solid-success'   => 'bg-success text-success-content border-transparent focus-visible:ring-success cursor-default',
            'solid-warning'   => 'bg-warning text-warning-content border-transparent focus-visible:ring-warning cursor-default',
            'solid-error'     => 'bg-error text-error-content border-transparent focus-visible:ring-error cursor-default',

            'outline-primary'   => 'bg-base-100 text-solid-ink border-solid-ink focus-visible:ring-primary cursor-default',
            'outline-secondary' => 'bg-base-100 text-secondary border-secondary focus-visible:ring-secondary cursor-default',
            'outline-accent'    => 'bg-base-100 text-accent border-accent focus-visible:ring-accent cursor-default',
            'outline-neutral'   => 'bg-base-100 text-base-content border-base-content focus-visible:ring-base-content cursor-default',
            'outline-info'      => 'bg-base-100 text-info border-info focus-visible:ring-info cursor-default',
            'outline-success'   => 'bg-base-100 text-success border-success focus-visible:ring-success cursor-default',
            'outline-warning'   => 'bg-base-100 text-warning border-warning focus-visible:ring-warning cursor-default',
            'outline-error'     => 'bg-base-100 text-error border-error focus-visible:ring-error cursor-default',

            'soft-primary'   => 'bg-solid-ink/15 text-solid-ink border-solid-ink/40 focus-visible:ring-primary cursor-default',
            'soft-secondary' => 'bg-secondary/15 text-secondary border-secondary/40 focus-visible:ring-secondary cursor-default',
            'soft-accent'    => 'bg-accent/15 text-accent border-accent/40 focus-visible:ring-accent cursor-default',
            'soft-neutral'   => 'bg-base-content/15 text-base-content border-base-content/20 focus-visible:ring-base-content cursor-default',
            'soft-info'      => 'bg-info/15 text-info border-info/40 focus-visible:ring-info cursor-default',
            'soft-success'   => 'bg-success/15 text-success border-success/40 focus-visible:ring-success cursor-default',
            'soft-warning'   => 'bg-warning/15 text-warning border-warning/40 focus-visible:ring-warning cursor-default',
            'soft-error'     => 'bg-error/15 text-error border-error/40 focus-visible:ring-error cursor-default',

            default => 'bg-solid-ink/15 text-solid-ink border-solid-ink/40 focus-visible:ring-primary cursor-default',
        };
    }

    private static function itemIdle(): string
    {
        return self::fusedBorder().' bg-base-100 text-base-content border-base-content/10 hover:bg-base-200 focus-visible:ring-base-content cursor-pointer';
    }

    private static function itemDisabled(): string
    {
        return self::fusedBorder().' bg-base-100 text-base-content/30 border-base-content/10 cursor-not-allowed pointer-events-none';
    }

    private static function itemStatic(): string
    {
        return self::fusedBorder().' bg-base-100 text-base-content/50 border-base-content/10 cursor-default pointer-events-none';
    }
}

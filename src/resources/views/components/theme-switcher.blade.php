@props([
    'themes' => ['pinion', 'pinion-dark'],
    'size' => 'md',
    'storageKey' => null, // prefix of the localStorage key; null = the one x-look-head reads (config pinion-ui.look.storage_key)
])

@php
    try {
        $key = $storageKey ?? (config('pinion-ui.look.storage_key') ?: 'pn');
    } catch (\Throwable) {
        $key = $storageKey ?? 'pn';
    }
    // Which icon shows is up to the attribute on <html>, so it is right in the first paint and flips in the same frame.
    $sun = 'hidden [html:is([data-theme=dark],[data-theme$=-dark])_&]:block';
    $moon = '[html:is([data-theme=dark],[data-theme$=-dark])_&]:hidden';

    $sizeClasses = match($size) {
        'sm' => 'w-8 h-8',
        'lg' => 'w-12 h-12',
        default => 'w-10 h-10',
    };

    $iconSize = match($size) {
        'sm' => 'w-4 h-4',
        'lg' => 'w-6 h-6',
        default => 'w-5 h-5',
    };
@endphp

<button
    x-data="{
        themes: @js($themes),
        init() {
            // `theme` is the key used up to v0.27; a choice remembered there still counts.
            let saved = null;
            try { saved = localStorage.getItem(@js("$key-theme")) || localStorage.getItem('theme'); } catch (e) {}
            if (this.themes.includes(saved)) document.documentElement.setAttribute('data-theme', saved);
        },
        toggle() {
            const root = document.documentElement;
            const next = this.themes[(this.themes.indexOf(root.getAttribute('data-theme') || this.themes[0]) + 1) % this.themes.length];
            // Parts with a colour transition would trail behind the rest of the page: hold them all for this one change.
            const still = document.createElement('style');
            still.textContent = '*, ::before, ::after { transition: none !important }';
            document.head.append(still);
            root.setAttribute('data-theme', next);
            requestAnimationFrame(() => requestAnimationFrame(() => still.remove()));
            try { localStorage.setItem(@js("$key-theme"), next); localStorage.setItem('theme', next); } catch (e) {}
        },
    }"
    @click="toggle()"
    {{ $attributes->merge([
        'class' => "tune-exempt $sizeClasses inline-flex items-center justify-center rounded text-base-content hover:bg-base-200 transition-colors cursor-pointer",
        'type' => 'button',
        'aria-label' => 'Toggle theme',
    ]) }}
>
    {{-- The same as init(), but while the page is still being read: Alpine starts after the first paint. --}}
    <script>
        (function () {
            var saved = null;
            try { saved = localStorage.getItem(@js("$key-theme")) || localStorage.getItem('theme'); } catch (e) {}
            if (@js($themes).indexOf(saved) >= 0) document.documentElement.setAttribute('data-theme', saved);
        })();
    </script>

    {{-- Sun icon: dark themes are `dark` or end in "-dark" --}}
    <svg
        class="{{ $sun }} {{ $iconSize }}"
        aria-hidden="true"
        fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"
    >
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
    </svg>

    {{-- Moon icon --}}
    <svg
        class="{{ $moon }} {{ $iconSize }}"
        aria-hidden="true"
        fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"
    >
        <path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
    </svg>
</button>

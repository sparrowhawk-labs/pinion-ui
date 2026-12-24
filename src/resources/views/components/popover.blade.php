@props([
    'placement' => 'bottom',
    'width' => 'w-72',
    'arrow' => true,
    'trigger' => 'click', // 'click' | 'hover'
    'padding' => 'p-lg', // pass 'p-1' / 'p-sm' / 'p-0' for menu-style panels
])

@php
    use SparrowhawkLabs\PinionUi\Compose\PopoverComposer;

    $c = PopoverComposer::compose([
        'placement' => $placement,
        'width'     => $width,
        'arrow'     => $arrow,
        'padding'   => $padding,
    ]);

    $alpineOpen  = $trigger === 'hover'
        ? "x-on:mouseenter=\"open = true\" x-on:mouseleave=\"open = false\""
        : "x-on:click=\"open = !open\" x-on:click.outside=\"open = false\"";
@endphp

<div
    x-data="{ open: false, {!! pn_keep_on_screen() !!} }"
    @keydown.escape.window="open = false"
    {{ $attributes->merge(['class' => $c['root']]) }}
>
    {{-- Trigger slot --}}
    @if(isset($triggerSlot))
        <div {!! $alpineOpen !!} class="inline-block cursor-pointer">
            {{ $triggerSlot }}
        </div>
    @endif

    {{-- Panel --}}
    <div
        x-show="open"
        x-init="new ResizeObserver(() => keepOnScreen($el)).observe($el)" x-on:resize.window="keepOnScreen($el)"
        x-cloak
        x-transition:enter="transition ease-out duration-150"
        x-transition:enter-start="opacity-0 scale-95"
        x-transition:enter-end="opacity-100 scale-100"
        x-transition:leave="transition ease-in duration-100"
        x-transition:leave-start="opacity-100 scale-100"
        x-transition:leave-end="opacity-0 scale-95"
        role="dialog"
        class="{{ $c['panel'] }}"
    >
        @if($c['showArrow'])
            <div class="{{ $c['arrow'] }}"></div>
        @endif
        {{ $slot }}
    </div>
</div>

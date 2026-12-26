<?php

namespace SparrowhawkLabs\PinionUi\Compose;

class InputComposer
{
    public static function compose(array $props): array
    {
        $color        = $props['color'] ?? 'neutral';
        $appearance   = $props['appearance'] ?? 'outline';
        $size         = $props['size'] ?? 'md';
        $error        = $props['error'] ?? null;
        $hasIconLeft  = $props['hasIconLeft'] ?? false;
        $hasIconRight = $props['hasIconRight'] ?? false;
        $disabled     = $props['disabled'] ?? false;

        $effectiveColor = $error ? 'error' : $color;
        $variant        = FieldVariants::variant($appearance, $effectiveColor);
        $radius         = FieldVariants::radius($appearance);

        return [
            'wrapper'       => self::wrapper($size, $variant, $radius, $disabled),
            'inputClass'    => self::inputClass($size, $hasIconLeft, $hasIconRight),
            'addonBase'     => self::addonBase($size),
            'labelColor'    => FieldVariants::labelColor($error),
            'hintColor'     => FieldVariants::hintColor($error),
        ];
    }

    private static function wrapper(string $size, string $variant, string $radius, bool $disabled): string
    {
        $height = match ($size) {
            'sm'    => 'h-[var(--h-field-sm)]',
            'lg'    => 'h-[var(--h-field-lg)]',
            default => 'h-[var(--h-field-md)]',
        };
        $disabledClass = $disabled ? 'opacity-60 cursor-not-allowed' : '';
        return FieldVariants::join('flex items-stretch transition-colors', FieldVariants::CLIP, $radius, $variant, $disabledClass, $height);
    }

    private static function text(string $size): string
    {
        return match ($size) {
            'sm'    => 'text-[length:var(--text-field-sm)]',
            'lg'    => 'text-[length:var(--text-field-lg)]',
            default => 'text-[length:var(--text-field-md)]',
        };
    }

    private static function px(string $size): string
    {
        return match ($size) {
            'sm'    => 'px-[var(--px-input-sm)]',
            'lg'    => 'px-[var(--px-input-lg)]',
            default => 'px-[var(--px-input-md)]',
        };
    }

    private static function inputClass(
        string $size,
        bool   $hasIconLeft,
        bool   $hasIconRight
    ): string {
        $bare = 'flex-1 min-w-0 w-full bg-transparent border-0 outline-none placeholder:text-base-content/40';
        $text = self::text($size);

        // When iconLeft exists, override left padding only; otherwise px-* covers both sides.
        $pxLeft  = $hasIconLeft  ? 'pl-10' : self::px($size);
        $pxRight = $hasIconRight ? 'pr-10' : '';

        return FieldVariants::join($bare, 'peer', $text, $pxLeft, $pxRight);
    }

    private static function addonBase(string $size): string
    {
        $px   = self::px($size);
        $text = self::text($size);
        return "flex items-center shrink-0 bg-base-200 text-base-content/60 $px $text";
    }
}

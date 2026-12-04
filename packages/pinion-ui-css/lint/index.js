// oxlint JS plugin for pinion-ui's semantic color mode.
//
// The single rule, `pinion/no-raw-color`, warns when an app writes a direct
// color (a Tailwind palette utility or a literal color in an inline style)
// instead of a semantic one (bg-base-100, text-primary, ...). An intended color
// can be declared with a `pn-raw-color: <reason>` comment on the same line or
// the line directly before the reported value.

const MESSAGE =
    '直接の色指定 {{token}} です。セマンティックカラー（bg-base-100・text-primary など）を使うか、意図した色なら同じ行か前の行に pn-raw-color: 理由 を書いてください。';

// Color-bearing Tailwind utilities, longest first so `ring-offset` wins over `ring`.
const UTILITIES = [
    'inset-shadow',
    'ring-offset',
    'drop-shadow',
    'border-x',
    'border-y',
    'border-t',
    'border-r',
    'border-b',
    'border-l',
    'placeholder',
    'decoration',
    'outline',
    'border',
    'divide',
    'accent',
    'shadow',
    'stroke',
    'caret',
    'ring',
    'text',
    'from',
    'fill',
    'via',
    'bg',
    'to',
];

const PALETTE = [
    'slate',
    'gray',
    'zinc',
    'neutral',
    'stone',
    'red',
    'orange',
    'amber',
    'yellow',
    'lime',
    'green',
    'emerald',
    'teal',
    'cyan',
    'sky',
    'blue',
    'indigo',
    'violet',
    'purple',
    'fuchsia',
    'pink',
    'rose',
    'mauve',
    'olive',
    'mist',
    'taupe',
];

// Optional variant prefixes such as `hover:` or `md:`.
const VARIANT = '(?:[A-Za-z0-9_-]+:)*';
const UTILITY = `(?:${UTILITIES.join('|')})`;
const SHADE = '(?:50|[1-9]00|950)';

const PALETTE_UTILITY = new RegExp(`^${VARIANT}${UTILITY}-(?:${PALETTE.join('|')})-${SHADE}(?:/\\d+)?$`);
const BLACK_WHITE_UTILITY = new RegExp(`^${VARIANT}${UTILITY}-(?:black|white)$`);
const ARBITRARY_UTILITY = new RegExp(
    `^${VARIANT}${UTILITY}-\\[(?:#|rgb\\(|rgba\\(|hsl\\(|hsla\\(|oklch\\(|oklab\\(|lab\\(|lch\\(|color\\()[^\\]]*\\]$`,
);

// Full CSS named-color list (plus the style keywords handled separately).
const NAMED_COLORS = new Set([
    'aliceblue', 'antiquewhite', 'aqua', 'aquamarine', 'azure', 'beige', 'bisque', 'black',
    'blanchedalmond', 'blue', 'blueviolet', 'brown', 'burlywood', 'cadetblue', 'chartreuse',
    'chocolate', 'coral', 'cornflowerblue', 'cornsilk', 'crimson', 'cyan', 'darkblue', 'darkcyan',
    'darkgoldenrod', 'darkgray', 'darkgreen', 'darkgrey', 'darkkhaki', 'darkmagenta',
    'darkolivegreen', 'darkorange', 'darkorchid', 'darkred', 'darksalmon', 'darkseagreen',
    'darkslateblue', 'darkslategray', 'darkslategrey', 'darkturquoise', 'darkviolet', 'deeppink',
    'deepskyblue', 'dimgray', 'dimgrey', 'dodgerblue', 'firebrick', 'floralwhite', 'forestgreen',
    'fuchsia', 'gainsboro', 'ghostwhite', 'gold', 'goldenrod', 'gray', 'green', 'greenyellow',
    'grey', 'honeydew', 'hotpink', 'indianred', 'indigo', 'ivory', 'khaki', 'lavender',
    'lavenderblush', 'lawngreen', 'lemonchiffon', 'lightblue', 'lightcoral', 'lightcyan',
    'lightgoldenrodyellow', 'lightgray', 'lightgreen', 'lightgrey', 'lightpink', 'lightsalmon',
    'lightseagreen', 'lightskyblue', 'lightslategray', 'lightslategrey', 'lightsteelblue',
    'lightyellow', 'lime', 'limegreen', 'linen', 'magenta', 'maroon', 'mediumaquamarine',
    'mediumblue', 'mediumorchid', 'mediumpurple', 'mediumseagreen', 'mediumslateblue',
    'mediumspringgreen', 'mediumturquoise', 'mediumvioletred', 'midnightblue', 'mintcream',
    'mistyrose', 'moccasin', 'navajowhite', 'navy', 'oldlace', 'olive', 'olivedrab', 'orange',
    'orangered', 'orchid', 'palegoldenrod', 'palegreen', 'paleturquoise', 'palevioletred',
    'papayawhip', 'peachpuff', 'peru', 'pink', 'plum', 'powderblue', 'purple', 'rebeccapurple',
    'red', 'rosybrown', 'royalblue', 'saddlebrown', 'salmon', 'sandybrown', 'seagreen', 'seashell',
    'sienna', 'silver', 'skyblue', 'slateblue', 'slategray', 'slategrey', 'snow', 'springgreen',
    'steelblue', 'tan', 'teal', 'thistle', 'tomato', 'turquoise', 'violet', 'wheat', 'white',
    'whitesmoke', 'yellow', 'yellowgreen',
]);

// Inline-style property names that carry a color in addition to `*color`.
const STYLE_COLOR_PROPERTIES = new Set(['background', 'fill', 'stroke', 'outline']);

// CSS color functions that make an inline-style value a literal color.
const COLOR_FUNCTION = /^(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color)\(/i;

const MARKER = /pn-raw-color:\s*(\S[^\n]*)/;

/** Return the first raw-color class token in a class string, or null. */
function rawColorToken(text) {
    for (const token of text.split(/\s+/)) {
        if (!token) continue;
        if (PALETTE_UTILITY.test(token) || BLACK_WHITE_UTILITY.test(token) || ARBITRARY_UTILITY.test(token)) {
            return token;
        }
    }
    return null;
}

/** Whether an inline-style value is a literal color (theme variables and keywords are not). */
function isLiteralColor(value) {
    const color = value.trim();
    if (!color) return false;
    if (color.startsWith('#')) return true;
    if (COLOR_FUNCTION.test(color)) return true;
    return NAMED_COLORS.has(color.toLowerCase());
}

/** The name of an object property key, or null. */
function propertyName(key) {
    if (!key) return null;
    if (key.type === 'Identifier') return key.name;
    if (key.type === 'Literal' && typeof key.value === 'string') return key.value;
    return null;
}

/** The reason of a `pn-raw-color:` marker in a comment, or '' when absent/empty. */
function markerReason(comment) {
    const match = MARKER.exec(comment.value);
    return match ? match[1].trim() : '';
}

export default {
    meta: { name: 'pinion' },
    rules: {
        'no-raw-color': {
            meta: {
                type: 'suggestion',
                docs: { description: 'Warn on direct colors; prefer semantic colors or declare pn-raw-color.' },
                messages: { rawColor: MESSAGE },
            },
            create(context) {
                const sourceCode = context.sourceCode;
                const comments = sourceCode.getAllComments();
                const handled = new WeakSet();

                function isDeclared(node) {
                    const line = node.loc.start.line;
                    return comments.some((comment) => {
                        if (!markerReason(comment)) return false;
                        const { start, end } = comment.loc;
                        return (start.line <= line && end.line >= line) || end.line === line - 1;
                    });
                }

                function report(node, token) {
                    if (isDeclared(node)) return;
                    context.report({ node, messageId: 'rawColor', data: { token } });
                }

                return {
                    Literal(node) {
                        if (handled.has(node) || typeof node.value !== 'string') return;
                        const token = rawColorToken(node.value);
                        if (token) report(node, token);
                    },
                    TemplateElement(node) {
                        const token = rawColorToken(node.value.raw);
                        if (token) report(node, token);
                    },
                    JSXAttribute(node) {
                        if (node.name?.name !== 'style') return;
                        const value = node.value;
                        if (value?.type !== 'JSXExpressionContainer' || value.expression.type !== 'ObjectExpression') {
                            return;
                        }
                        for (const property of value.expression.properties) {
                            if (property.type !== 'Property') continue;
                            const name = propertyName(property.key);
                            if (!name) continue;
                            const lower = name.toLowerCase();
                            if (!lower.endsWith('color') && !STYLE_COLOR_PROPERTIES.has(lower)) continue;
                            const propertyValue = property.value;
                            if (propertyValue?.type !== 'Literal' || typeof propertyValue.value !== 'string') continue;
                            if (!isLiteralColor(propertyValue.value)) continue;
                            handled.add(propertyValue);
                            report(propertyValue, propertyValue.value.trim());
                        }
                    },
                };
            },
        },
    },
};

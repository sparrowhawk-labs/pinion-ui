// oxlint JS plugin for pinion-ui's semantic color mode.
//
// The single rule, `pinion/no-raw-color`, warns when an app writes a direct
// color (a Tailwind palette utility or a literal color in an inline style)
// instead of a semantic one (bg-base-100, text-primary, ...). An intended color
// can be declared with a `pn-raw-color: <reason>` comment on the same line or
// the line directly before the reported value.

const MESSAGE =
    '直接の色指定 {{token}} です。セマンティックカラー（bg-base-100・text-primary など）を使うか、意図した色なら同じ行か前の行に pn-raw-color: 理由 を書いてください。';

// Color-bearing Tailwind utilities, longest first so `border-s` wins over `border`.
const UTILITIES = [
    'mask-radial-from',
    'mask-radial-to',
    'mask-linear-from',
    'mask-linear-to',
    'mask-conic-from',
    'mask-conic-to',
    'mask-t-from',
    'mask-t-to',
    'mask-b-from',
    'mask-b-to',
    'mask-l-from',
    'mask-l-to',
    'mask-r-from',
    'mask-r-to',
    'mask-x-from',
    'mask-x-to',
    'mask-y-from',
    'mask-y-to',
    'inset-shadow',
    'text-shadow',
    'ring-offset',
    'drop-shadow',
    'inset-ring',
    'placeholder',
    'decoration',
    'border-bs',
    'border-be',
    'border-x',
    'border-y',
    'border-t',
    'border-r',
    'border-b',
    'border-l',
    'border-s',
    'border-e',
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
].sort((a, b) => b.length - a.length);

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

const PALETTE_SHADE = new RegExp(`^(?:${PALETTE.join('|')})-(?:50|[1-9]00|950)$`);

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
const STYLE_COLOR_PROPERTIES = new Set([
    'background',
    'fill',
    'stroke',
    'outline',
    'border',
    'bordertop',
    'borderright',
    'borderbottom',
    'borderleft',
    'boxshadow',
    'textshadow',
]);

// CSS color functions that make an arbitrary value or style token a literal color.
const COLOR_FUNCTION = /^(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color)\(/i;

const MARKER = /pn-raw-color:\s*(\S[^\n]*)/;

/** The token after the last `:` that is outside square brackets and parentheses. */
function stripVariants(token) {
    let depth = 0;
    for (let i = token.length - 1; i >= 0; i--) {
        const char = token[i];
        if (char === ']' || char === ')') depth++;
        else if (char === '[' || char === '(') depth--;
        else if (char === ':' && depth === 0) return token.slice(i + 1);
    }
    return token;
}

/** Remove the optional `/opacity` suffix (`/50`, `/[.5]`, `/(...)`). */
function stripOpacity(value) {
    let depth = 0;
    for (let i = 0; i < value.length; i++) {
        const char = value[i];
        if (char === '[' || char === '(') depth++;
        else if (char === ']' || char === ')') depth--;
        else if (char === '/' && depth === 0) {
            const suffix = value.slice(i + 1);
            if (/^(?:\d+|\[.*\]|\(.*\))$/.test(suffix)) return value.slice(0, i);
            return value;
        }
    }
    return value;
}

/** Whether an arbitrary value's content (`[...]` or `(...)`) is a literal color. */
function arbitraryValueIsColor(content) {
    let value = content.trim();
    const hint = /^([a-z-]+):/i.exec(value);
    if (hint) {
        if (hint[1].toLowerCase() !== 'color') return false;
        value = value.slice(hint[0].length).trim();
    }
    if (!value || value.startsWith('--') || /^var\(/i.test(value)) return false;
    if (value.startsWith('#')) return true;
    if (COLOR_FUNCTION.test(value)) return true;
    return NAMED_COLORS.has(value.toLowerCase());
}

/** Whether the value part of a utility (`red-500`, `[#f00]/50`, ...) is a literal color. */
function colorValueIsRaw(value) {
    const color = stripOpacity(value);
    if (!color) return false;
    if (PALETTE_SHADE.test(color) || color === 'black' || color === 'white') return true;
    if ((color.startsWith('[') && color.endsWith(']')) || (color.startsWith('(') && color.endsWith(')'))) {
        return arbitraryValueIsColor(color.slice(1, -1));
    }
    return false;
}

/** Whether a variant-stripped class token is a direct-color utility. */
function isRawColorUtility(token) {
    for (const utility of UTILITIES) {
        if (!token.startsWith(`${utility}-`)) continue;
        return colorValueIsRaw(token.slice(utility.length + 1));
    }
    return false;
}

/** Return the first raw-color class token in a class string, or null. */
function rawColorToken(text) {
    for (const raw of text.split(/\s+/)) {
        if (!raw) continue;
        const token = stripVariants(raw).replace(/^!+/, '').replace(/!+$/, '');
        if (token && isRawColorUtility(token)) return token;
    }
    return null;
}

/** Split a style value on spaces and commas that are outside parentheses. */
function styleTokens(value) {
    const tokens = [];
    let current = '';
    let depth = 0;
    for (const char of value) {
        if (char === '(') depth++;
        else if (char === ')') depth = Math.max(0, depth - 1);
        if (depth === 0 && /[\s,]/.test(char)) {
            if (current) tokens.push(current);
            current = '';
            continue;
        }
        current += char;
    }
    if (current) tokens.push(current);
    return tokens;
}

/** Whether a style token is a literal color (`#hex`, a color function, or a named color). */
function isLiteralColorToken(token) {
    const value = token.trim();
    if (!value) return false;
    if (value.startsWith('#')) return true;
    if (COLOR_FUNCTION.test(value)) return true;
    return NAMED_COLORS.has(value.toLowerCase());
}

/** The first literal-color node inside an inline-style value, or null. */
function findStyleColor(node) {
    if (!node) return null;
    switch (node.type) {
        case 'Literal':
            if (typeof node.value !== 'string') return null;
            return styleTokens(node.value).some(isLiteralColorToken) ? node : null;
        case 'TemplateLiteral':
            if (node.expressions.length > 0) return null;
            return node.quasis.some((quasi) => styleTokens(quasi.value.cooked ?? quasi.value.raw).some(isLiteralColorToken))
                ? node
                : null;
        case 'ConditionalExpression':
            return findStyleColor(node.consequent) ?? findStyleColor(node.alternate);
        case 'LogicalExpression':
            return findStyleColor(node.left) ?? findStyleColor(node.right);
        case 'ParenthesizedExpression':
            return findStyleColor(node.expression);
        default:
            return null;
    }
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

/** The nearest JSX attribute that contains a node, or null. */
function jsxAttributeOf(node) {
    for (let current = node.parent; current; current = current.parent) {
        if (current.type === 'JSXAttribute') return current;
        if (current.type === 'JSXElement' || current.type === 'JSXFragment') return null;
    }
    return null;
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
                const lines = (sourceCode.text ?? sourceCode.getText?.() ?? '').split('\n');

                function isDeclared(node) {
                    const line = node.loc.start.line;
                    return comments.some((comment) => {
                        if (!markerReason(comment)) return false;
                        const { start, end } = comment.loc;
                        if (start.line <= line && end.line >= line) return true;
                        if (end.line !== line - 1) return false;
                        // Only a comment standing alone (or after a JSX `{`) covers the next line.
                        const before = (lines[start.line - 1] ?? '').slice(0, start.column);
                        return /^[\s{]*$/.test(before);
                    });
                }

                function report(node, token) {
                    if (isDeclared(node)) return;
                    context.report({ node, messageId: 'rawColor', data: { token } });
                }

                function checkString(node, text) {
                    const token = rawColorToken(text);
                    if (token) report(node, token);
                }

                return {
                    Literal(node) {
                        if (typeof node.value !== 'string') return;
                        const attribute = jsxAttributeOf(node);
                        if (attribute && attribute.name?.name !== 'className' && attribute.name?.name !== 'class') {
                            return;
                        }
                        checkString(node, node.value);
                    },
                    TemplateElement(node) {
                        const attribute = jsxAttributeOf(node);
                        if (attribute && attribute.name?.name !== 'className' && attribute.name?.name !== 'class') {
                            return;
                        }
                        checkString(node, node.value.raw);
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
                            const offender = findStyleColor(property.value);
                            if (offender) report(offender, offender.value?.trim() || 'color');
                        }
                    },
                };
            },
        },
    },
};

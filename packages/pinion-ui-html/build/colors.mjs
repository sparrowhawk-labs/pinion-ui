// "Replace the color word" is how a snippet changes color (README). It only works if the CSS holds the class
// in every color, so list each colored class of each snippet in all eight.
import { COLORS } from './release.mjs';

const WORD = new RegExp(`(?<=[-(])(${COLORS.join('|')})(?=$|[-/)_\\]])`, 'g');
/** The colored classes of a snippet, e.g. `hover:bg-error/90`. */
export const coloredClasses = (html) => [...new Set(html.replaceAll('&quot;', '"').replaceAll('&gt;', '>').replaceAll('&lt;', '<').replaceAll('&amp;', '&').split(/[\s"'`]+/))].filter((t) => /^[a-z[]/.test(t) && !t.startsWith('--') && t.search(WORD) > 0);
export const recolor = (text, color) => text.replace(WORD, color);
/** The look switchers show other themes, not a color of their own. */
export const colorable = (snippets) => Object.entries(snippets).filter(([slug]) => !/switcher|skin-wall|look-head/.test(slug));
export const recolored = (snippets) => [...new Set(colorable(snippets).flatMap(([, html]) => coloredClasses(html)).flatMap((c) => COLORS.map((color) => recolor(c, color))))].sort();

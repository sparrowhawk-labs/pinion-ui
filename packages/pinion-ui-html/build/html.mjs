import { parseFragment, serialize } from 'parse5';
import beautify from 'js-beautify';

const isElement = (n) => n.tagName !== undefined;
const mark = (el) => {
  if (!['script', 'style'].includes(el.tagName) && !el.attrs.some((a) => a.name === 'data-pinion')) {
    el.attrs.unshift({ name: 'data-pinion', value: '' });
  }
};
const walk = (node, visit) => {
  for (const child of [...(node.childNodes ?? []), ...(node.content?.childNodes ?? [])]) { visit(child); walk(child, visit); }
};

const attr = (el, name) => el.attrs?.find((a) => a.name === name);

/** Blade writes an item's key into every expression. By hand that is five edits per new item, so
 *  the HTML edition keeps the key in one attribute and lets the expressions read it. */
function keyOnce(root) {
  walk(root, (n) => {
    if (!n.attrs) return;
    const cls = n.attrs.map((a) => a.value).join(' ');
    const tab = cls.match(/activeTab === '([^']+)'/)?.[1];
    if (tab) {
      if (!attr(n, 'data-pn-tab')) n.attrs.unshift({ name: 'data-pn-tab', value: tab });
      n.attrs.forEach((a) => { if (a.name !== 'data-pn-tab') a.value = a.value.replaceAll(`activeTab === '${tab}'`, 'activeTab === $el.dataset.pnTab').replaceAll(`activeTab = '${tab}'`, 'activeTab = $el.dataset.pnTab'); });
    }
    const kids = (n.childNodes ?? []).filter(isElement);
    const item = kids[0]?.attrs?.map((a) => a.value).join(' ').match(/open = \(open === '([^']+)'\)/)?.[1];
    if (item) {
      n.attrs.unshift({ name: 'x-data', value: `{ item: '${item}' }` });
      walk(n, (c) => c.attrs?.forEach((a) => { a.value = a.value.replaceAll(`'${item}'`, 'item'); }));
    }
  });
}

/** Blade output → the HTML people copy: roots carry `data-pinion`, no leftovers of the server. */
export function toSnippet(html) {
  const root = parseFragment(html);
  root.childNodes.filter(isElement).forEach(mark);
  walk(root, (n) => {
    if (n.childNodes) n.childNodes = n.childNodes.filter((c) => c.nodeName !== '#comment');
    // Teleported panels leave their parent, so they need the marker themselves.
    if (n.tagName === 'template' && n.attrs.some((a) => a.name === 'x-teleport')) n.content.childNodes.filter(isElement).forEach(mark);
  });
  keyOnce(root);
  const pretty = beautify.html(serialize(root), { indent_size: 2, wrap_line_length: 0, preserve_newlines: false, inline: ['b', 'i', 'em', 'strong', 'code'] });
  return pretty.replace(/ data-pinion=""/g, ' data-pinion').replace(/(\s(?:x-cloak|x-collapse|disabled|checked|required|selected|multiple|readonly))=""/g, '$1');
}

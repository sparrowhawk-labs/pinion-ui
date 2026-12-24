import postcss from 'postcss';

const IN = ':where([data-pinion], [data-pinion] *)';
// `:is(*, a b c d)` matches anything but counts as four element selectors: enough to beat a
// host rule like `main p { margin }`, never enough to beat one utility class.
const BUMP = ':is(*, _ _ _ _)';

// One step above BUMP, so it also wins on roots that are themselves a <button> or <label>.
const ROOT = ':where([data-pinion]):is(*, _ _ _ _ _ _)';
// Tailwind writes `space-*` / `divide-*` as `:where(…)`, i.e. zero specificity, and relies on layers to
// beat the reset. Without layers they need their own step: above the reset, below one utility class.
const LIFT = ':is(*, _ _ _ _ _ _ _ _)';

/** `button::after` → [`button`, `::after`]; legacy one-colon pseudo-elements stay in the base. */
function split(selector) {
  const at = selector.search(/::[\w-]+(\([^)]*\))?(:[\w-]+)*$/);
  return at < 0 ? [selector, ''] : [selector.slice(0, at), selector.slice(at)];
}

/** Tailwind's preflight, limited to pasted components. */
export function scopedReset(preflight) {
  const root = postcss.parse(preflight);
  root.walkComments((c) => c.remove());
  root.walkRules((rule) => {
    if (rule.selectors.includes('html')) { rule.remove(); return; } // the page's font stays the host's
    rule.selectors = rule.selectors.map((s) => {
      const [base, pseudo] = split(s);
      return `${base || '*'}${IN}${BUMP}${pseudo}`;
    });
  });
  // Things preflight assumes nobody set, but a host page often does.
  root.append(postcss.parse(`
    :is(button, input, select, textarea)${IN}${BUMP} {
      text-transform: none; box-shadow: none; width: auto; min-width: auto; max-width: none; min-height: auto; height: auto;
    }
    :is(p, h1, h2, h3, h4, h5, h6, label, li, th, td)${IN}${BUMP} { text-transform: none; letter-spacing: inherit; line-height: inherit; color: inherit; }
    a${IN}${BUMP} { text-decoration-line: none; }
    ${ROOT} { line-height: 1.5; tab-size: 4; -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent; color: var(--color-base-content); --default-mono-font-family: var(--font-mono); }
  `).nodes);
  return root.toString();
}

/** Put every rule outside a layer, in layer order. Unlayered host CSS (`button { … }`) beats
 *  anything layered, so a layered bundle would lose to the page it is pasted into. */
export function flattenLayers(css) {
  const root = postcss.parse(css);
  const buckets = new Map();
  const bucket = (name) => buckets.get(name) ?? buckets.set(name, []).get(name);
  const rest = [];
  for (const node of root.nodes) {
    if (node.type === 'atrule' && node.name === 'layer') {
      if (node.nodes) bucket(node.params.trim()).push(...node.nodes);
      else node.params.split(',').forEach((n) => bucket(n.trim()));
    } else rest.push(node);
  }
  const out = postcss.root();
  for (const nodes of buckets.values()) out.append(nodes.map((n) => n.clone()));
  out.append(rest.map((n) => n.clone()));
  for (let found = true; found;) {
    found = false;
    out.walkAtRules('layer', (r) => { found = true; if (r.nodes) r.replaceWith(r.nodes); else r.remove(); });
  }
  return out;
}

const ancestors = function* (node) { for (let p = node.parent; p; p = p.parent) yield p; };
const isVariable = (d) => d.type !== 'decl' || d.prop.startsWith('--');

/**
 * Keep the bundle inside pasted components:
 *  - class rules match only [data-pinion] and its descendants, so the host's own `.table` or `.border` is untouched
 *  - `:root` may define variables and nothing else; page-wide looks need an explicit data-theme / data-tune
 *  - the OS dark mode does not flip the components on a page that stays light
 */
export function scopeUtilities(root) {
  root.walkRules((rule) => {
    if (rule.parent.type === 'rule' || rule.parent.parent?.type === 'rule') {
      rule.selectors = rule.selectors.map((s) => (/^:where\(&.*\)$/.test(s) ? s + LIFT : s));
    }
  });
  root.walkRules((rule) => {
    for (const p of ancestors(rule)) if (p.type === 'rule' || (p.type === 'atrule' && /keyframes$/.test(p.name))) return;
    const keep = [];
    const variablesOnly = [];
    const untuned = [];
    for (const s of rule.selectors) {
      if (/theme-controller|^:root:not\((\[data-theme\]|span)\)/.test(s)) continue;
      if (/^(:where\()?(:root|:host|html|body)\)?(:not\(\[data-tune\]\))?$/.test(s)) variablesOnly.push(s);
      else if (/^(:root)?(\[data-[^\]]+\])+$/.test(s) || s === '[x-cloak]') keep.push(s); // `:root[data-tune="pixel"]` is a look too
      else {
        // `:not(._)` stands in for the class-level weight that `:root ` carried.
        const [base, pseudo] = split(s.replace(/^:root\s+(.*)$/, '$1:not(._)'));
        (/^:root\s/.test(s) ? untuned : keep).push(`${base || '*'}${IN}${/^:where\(/.test(base) ? LIFT : ''}${pseudo}`);
      }
    }
    if (variablesOnly.length) {
      const vars = rule.clone({ selectors: variablesOnly });
      vars.nodes = vars.nodes.filter(isVariable);
      if (vars.nodes.some((n) => n.type === 'decl')) rule.before(vars);
    }
    if (untuned.length) { // no data-tune: text keeps the host page's font
      const plain = rule.clone({ selectors: untuned });
      plain.walkDecls('font-family', (d) => { d.remove(); });
      rule.before(plain);
    }
    if (keep.length) rule.selectors = keep; else rule.remove();
  });
  return root;
}

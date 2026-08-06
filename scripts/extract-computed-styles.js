/**
 * Per-component computed-style extractor.
 *
 * Two uses in this project:
 *  1. Optional live pass — inject via browser MCP / DevTools console on the target
 *     page when you happen to have live access, to ground-truth the static parse.
 *  2. As a checklist — `PROPS` below is the set of properties that actually matter
 *     for a clone. When resolving the supplied CSS statically, resolve THESE.
 *
 * Usage (live): paste, then call with the component's root selector.
 *   extractComponent('.hero')
 */

const PROPS = [
  'fontSize', 'fontWeight', 'fontFamily', 'lineHeight', 'letterSpacing', 'color',
  'textTransform', 'textDecoration', 'backgroundColor', 'background',
  'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'margin', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
  'width', 'height', 'maxWidth', 'minWidth', 'maxHeight', 'minHeight',
  'display', 'flexDirection', 'justifyContent', 'alignItems', 'gap',
  'gridTemplateColumns', 'gridTemplateRows',
  'borderRadius', 'border', 'borderTop', 'borderBottom', 'borderLeft', 'borderRight',
  'boxShadow', 'overflow', 'overflowX', 'overflowY',
  'position', 'top', 'right', 'bottom', 'left', 'zIndex',
  'opacity', 'transform', 'transition', 'cursor',
  'objectFit', 'objectPosition', 'mixBlendMode', 'filter', 'backdropFilter',
  'whiteSpace', 'textOverflow', 'WebkitLineClamp',
];

// Values that carry no information — dropped to keep the output readable.
const NOISE = new Set(['none', 'normal', 'auto', '0px', 'rgba(0, 0, 0, 0)']);

function extractComponent(selector, maxDepth = 4) {
  const root = document.querySelector(selector);
  if (!root) return JSON.stringify({ error: 'Element not found: ' + selector });

  const styles = (el) => {
    const cs = getComputedStyle(el);
    const out = {};
    for (const p of PROPS) {
      const v = cs[p];
      if (v && !NOISE.has(v)) out[p] = v;
    }
    return out;
  };

  const walk = (el, depth) => {
    if (depth > maxDepth) return null;
    const children = [...el.children];
    const onlyText =
      el.childNodes.length === 1 && el.childNodes[0].nodeType === 3;
    return {
      tag: el.tagName.toLowerCase(),
      classes: el.className?.toString().split(' ').slice(0, 5).join(' '),
      text: onlyText ? el.textContent.trim().slice(0, 200) : null,
      styles: styles(el),
      image:
        el.tagName === 'IMG'
          ? { src: el.src, alt: el.alt, naturalWidth: el.naturalWidth, naturalHeight: el.naturalHeight }
          : null,
      childCount: children.length,
      children: children.slice(0, 20).map((c) => walk(c, depth + 1)).filter(Boolean),
    };
  };

  return JSON.stringify(walk(root, 0), null, 2);
}

/**
 * State diffing: run on state A, trigger the change, run again on state B.
 * The diff IS the behavior specification — record it as
 * "PROP changes A → B, triggered by TRIGGER, transition: TRANSITION".
 */
function diffStyles(a, b) {
  const A = JSON.parse(a).styles, B = JSON.parse(b).styles;
  const changed = {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    if (A[k] !== B[k]) changed[k] = { before: A[k] ?? null, after: B[k] ?? null };
  }
  return JSON.stringify(changed, null, 2);
}

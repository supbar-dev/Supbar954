// The menu screens, drawn on a grid of the calculator's own screen proportions (170 × 63 dots), so they look the
// same on the calculator and on the enlarged copy. The icons are our own drawings.
const NS = 'http://www.w3.org/2000/svg';
const INK = '#0c100d', PAPER = '#dde5dc';

const node = (tag, attrs, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent?.append(e);
  return e;
};
const text = (parent, x, y, s, { size = 11, fill = INK, anchor = 'start', width } = {}) => {
  const t = node('text', { x, y, 'font-size': size, fill, 'text-anchor': anchor, 'font-family': "'Courier New',Courier,monospace", 'font-weight': 700 }, parent);
  if (width) { t.setAttribute('textLength', width); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
  t.textContent = s;
  return t;
};

// each icon sits in a box 28 wide and 15 high; c is the ink colour, b the background (they swap when highlighted)
const rect = (g, x, y, w, h, fill) => node('rect', { x, y, width: w, height: h, fill }, g);
const line = (g, d, c, w = 1.6) => node('path', { d, stroke: c, 'stroke-width': w, fill: 'none' }, g);
const small = (g, x, y, s, c, size = 8) => text(g, x, y, s, { size, fill: c, anchor: 'middle' });
const ICONS = [
  // Calculate
  (g, c) => { line(g, 'M6 1.5l5 5M11 1.5l-5 5', c); line(g, 'M16 4h8M6 11.5h6M9 8.5v6M16 11.5h8', c); rect(g, 19, 1, 2, 1.6, c); rect(g, 19, 5.4, 2, 1.6, c); },
  // Complex
  (g, c, b) => { rect(g, 3, 1.5, 22, 12, c); rect(g, 4.5, 3, 7, 9, b); small(g, 8, 10.5, 'i', c, 10); line(g, 'M22.5 4l-7.5 7h8', b, 1.5); },
  // Base-N
  (g, c) => { small(g, 14, 7, '2 8', c); small(g, 14, 14.5, '10 16', c); },
  // Matrix
  (g, c, b) => { line(g, 'M6 1.5H3v12h3M22 1.5h3v12h-3', c); for (const x of [8, 16]) for (const y of [2.5, 8.5]) { rect(g, x, y, 5, 4.5, c); rect(g, x + 1.8, y + 1.5, 1.5, 1.5, b); } },
  // Vector
  (g, c) => { line(g, 'M7 2v11h13M7 13L17 4', c); rect(g, 5, 1, 4, 2, c); line(g, 'M13 3.5h5v5', c); rect(g, 19, 11, 2, 4, c); },
  // Statistics
  (g, c) => { line(g, 'M4 1v13h21', c); line(g, 'M8 14V7h4v7M12 14V3h4v11M16 14V6h4v8M20 14V10h3v4', c, 1.2); },
  // Distribution
  (g, c) => { line(g, 'M2 13.5h24', c); line(g, 'M3 12C10 12 10 2 14 2s4 10 11 10', c); line(g, 'M14 2v11', c, 1.2); },
  // Spreadsheet
  (g, c, b) => { rect(g, 4, 1, 21, 14, c); for (const x of [10, 15, 20]) for (const y of [5, 8.5, 12]) rect(g, x, y, 3.6, 2, b); for (const x of [10, 15, 20]) rect(g, x, 2, 3.6, 1.4, b); },
  // Table
  (g, c) => { line(g, 'M3 1.5h22v12H3zM3 5.5h22M14 1.5v12', c, 1.2); small(g, 8.5, 12, 'x', c, 7); small(g, 19.5, 12, 'f', c, 7); },
  // Equation/Func
  (g, c) => { small(g, 14, 7, 'xy=0', c); small(g, 14, 14.5, 'ax=b', c); },
  // Inequality
  (g, c) => { small(g, 14, 7, 'x>0', c); small(g, 14, 14.5, 'y<0', c); },
  // Ratio
  (g, c) => { small(g, 14, 7, 'a:b', c); small(g, 14, 14.5, 'x:d', c); },
];
export const tag = (i) => (i < 9 ? String(i + 1) : 'ABC'[i - 9]);

const sheet = (box) => {
  box.replaceChildren();
  const svg = node('svg', { viewBox: '0 0 170 63', preserveAspectRatio: 'xMidYMid meet' }, box);
  return svg;
};
const marks = (svg, up, down) => {
  if (up) node('path', { d: 'M110 6l3-4 3 4z', fill: INK }, svg);
  if (down) node('path', { d: 'M122 2l3 4 3-4z', fill: INK }, svg);
};
const clickable = (g, fn) => { g.style.cursor = 'pointer'; g.addEventListener('click', fn); };

/** the MENU screen: two rows of four icons and the name of the highlighted one */
export function iconMenu(box, { items, sel }, choose) {
  const svg = sheet(box);
  const first = Math.max(0, Math.floor(sel / 4) - 1) * 4;
  marks(svg, first > 0, first + 8 < items.length);
  items.slice(first, first + 8).forEach((_, n) => {
    const i = first + n, on = i === sel;
    const x = 8 + (n % 4) * 39, y = 9 + Math.floor(n / 4) * 20;
    const g = node('g', { transform: `translate(${x} ${y})` }, svg);
    rect(g, 0, 0, 38, 19, 'transparent');
    line(g, 'M1 18.5h37V1', INK, 0.9);
    if (on) rect(g, 0.5, 0.5, 30, 17, INK); else rect(g, 30, 8.5, 7, 9.5, INK);
    const ink = on ? PAPER : INK, back = on ? INK : PAPER;
    const icon = node('g', { transform: 'translate(1 1.5)' }, g);
    ICONS[i](icon, ink, back);
    text(g, 33.5, 16.5, tag(i), { size: 9, fill: on ? INK : PAPER, anchor: 'middle' });
    clickable(g, () => choose(i));
  });
  text(svg, 8, 60, `${tag(sel)}:${items[sel]}`, { size: 12 });
}

/** the text menus (SETUP, OPTN and the others): up to four lines, or two columns */
export function listMenu(box, { title, items, up, down }, choose) {
  const svg = sheet(box);
  marks(svg, up, down);
  const head = title ? 1 : 0;
  const two = items.length + head > 4;
  if (title) text(svg, 3, 13, title, { size: 12 });
  items.forEach((s, i) => {
    const x = two && i >= Math.ceil(items.length / 2) ? 88 : 3;
    const row = (two ? i % Math.ceil(items.length / 2) : i) + head;
    const g = node('g', {}, svg);
    const label = s.startsWith('[') ? s : `${tag(i)}:${s}`;
    rect(g, x, row * 15 + 2, two ? 80 : 160, 14, 'transparent');
    text(g, x, row * 15 + 13, label, { size: 12, width: !two && label.length > 22 ? 160 : undefined });
    clickable(g, () => choose(i));
  });
}

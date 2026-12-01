// Second key block, shown next to the main keypad on roomy screens (iPad landscape / portrait, desktop):
// every second function as a direct key (no 2nd needed), a few extras, and in STPM954 mode the 18 topic
// buttons that open the step-by-step wizards of that topic.
//
//   buildBlock2(box, { profile, layout, syllabus(), onKey(template), onTopic(term, topic) })
import { LAYOUTS } from './keys.js';
import { SHORT } from './panels.js';

const TERMS = ['Term 1', 'Term 2', 'Term 3'];

// extras that are not the second function of any key
const EXTRA = [
  ['log', 'log10(|)'], ['logₐ', 'logb(|,)'], ['nCr', 'nCr(|,)'], ['nPr', 'nPr(|,)'],
  ['2×2', '[[|,],[,]]'], ['3×3', '[[|,,],[,,],[,,]]'], ['csolve', 'csolve(|,x)'], ['|x|', 'abs(|)'],
];
// STPM954 keeps only the functions the syllabus uses (the rest are still on the keys as 2nd functions)
const STPM_FUNCS = new Set(['sin⁻¹', 'cos⁻¹', 'tan⁻¹', '√', 'π', 'eˣ', 'ˣ', 'log', 'logₐ', '|x|', 'abs', '∞', 'n!', 'nCr', 'nPr', 'solve', 'factor', 'expand', 'd/dx', '∫dx', '∫ab', 'lim', 'Σ', 'det', 'inv', 'taylor']);
const GREEK = ['θ', 'α', 'β', 'γ', 'λ', 'μ', 'σ', 'φ'];

/** every second function of the key layout, de-duplicated */
function secondFunctions(layoutName) {
  const seen = new Set(), out = [];
  for (const row of (LAYOUTS[layoutName] || LAYOUTS.inspire).rows) {
    for (const k of row) {
      const s = k.s;
      if (!s || !s.i || /^[A-Z]+$/.test(s.i) || seen.has(s.i)) continue;   // skip tokens like HOME / CLEAR
      seen.add(s.i); out.push([s.l, s.i]);
    }
  }
  return out;
}

export function buildBlock2(box, { profile, layout, syllabus, onKey, onTopic }) {
  box.innerHTML = '';
  const head = (t) => { const h = document.createElement('div'); h.className = 'b2h'; h.textContent = t; box.append(h); };
  const key = (label, fn, cls = '', title = '') => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'key b2 ' + cls; b.textContent = label;
    if (title) b.title = title;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });
    box.append(b);
  };

  if (profile === 'stpm') {
    head('Topics  ·  step-by-step wizards');
    let n = 0;
    syllabus().forEach((term, ti) => term.items.forEach((topic, k) => {
      key(`${n + 1} ${SHORT[n]}`, () => onTopic(ti, k), `topic t${ti}`, `${TERMS[ti]}: ${topic.l.replace(/\s{2,}/g, ' ')}`);
      n++;
    }));
  }
  head('Functions');
  const keep = ([l]) => profile !== 'stpm' || STPM_FUNCS.has(l) || /^e.?$/.test(l) && l !== 'e';
  for (const [l, i] of secondFunctions(layout).filter(keep)) key(l, () => onKey(i));
  for (const [l, i] of EXTRA.filter(keep)) key(l, () => onKey(i), 'extra');
  head('Greek letters');
  for (const g of GREEK) key(g, () => onKey(g), 'greek');
}

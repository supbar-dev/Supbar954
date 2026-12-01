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
  ['i', 'i'], ['≤', '≤'], ['≥', '≥'],
];
// the keys an STPM 954 student reaches for most (syllabus: trigonometry and inverses, logarithms, matrices, sums, counting)
const STPM_COMMON = [
  ['sin', 'sin(|)'], ['cos', 'cos(|)'], ['tan', 'tan(|)'], ['ln', 'ln(|)'],
  ['sin⁻¹', 'asin(|)'], ['cos⁻¹', 'acos(|)'], ['tan⁻¹', 'atan(|)'], ['log', 'log10(|)'],
  ['eˣ', 'exp(|)'], ['logₐ', 'logb(|,)'], ['n!', '!'], ['Σ', 'sum(|,k,1,n)'],
  ['2×2', '[[|,],[,]]'], ['3×3', '[[|,,],[,,],[,,]]'], ['nCr', 'nCr(|,)'], ['nPr', 'nPr(|,)'],
];
const GREEK = ['θ', 'α', 'β', 'γ', 'δ', 'λ', 'μ', 'σ', 'φ', 'ω', 'ρ', 'τ'];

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
    head('Trig, logs, matrices  ·  most used');
    for (const [l, i] of STPM_COMMON) key(l, () => onKey(i), 'fn');
    head('Topics  ·  step-by-step wizards');
    let n = 0;
    syllabus().forEach((term, ti) => term.items.forEach((topic, k) => {
      key(`${n + 1} ${SHORT[n]}`, () => onTopic(ti, k), `topic t${ti}`, `${TERMS[ti]}: ${topic.l.replace(/\s{2,}/g, ' ')}`);
      n++;
    }));
  }
  if (profile !== 'stpm') {
    head('Functions');
    for (const [l, i] of secondFunctions(layout)) key(l, () => onKey(i));
    for (const [l, i] of EXTRA) key(l, () => onKey(i), 'extra');
  }
  if (profile !== 'stpm') {
    head('Greek letters');
    for (const g of GREEK) key(g, () => onKey(g), 'greek');
  }
}

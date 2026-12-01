// Second key block, shown next to the main keypad on roomy screens (iPad landscape / portrait, desktop):
// the most used trig / log / matrix keys and the 18 topic buttons that open the step-by-step wizards.
//
//   buildBlock2(box, { syllabus(), onKey(template), onTopic(term, topic) })
import { SHORT } from './panels.js';

const TERMS = ['Term 1', 'Term 2', 'Term 3'];

// the keys an STPM 954 student reaches for most (syllabus: trigonometry and inverses, logarithms, matrices, sums, counting)
const STPM_COMMON = [
  ['sin', 'sin(|)'], ['cos', 'cos(|)'], ['tan', 'tan(|)'], ['ln', 'ln(|)'],
  ['sin⁻¹', 'asin(|)'], ['cos⁻¹', 'acos(|)'], ['tan⁻¹', 'atan(|)'], ['log', 'log10(|)'],
  ['eˣ', 'exp(|)'], ['logₐ', 'logb(|,)'], ['n!', '!'], ['Σ', 'sum(|,k,1,n)'],
  ['2×2', '[[|,],[,]]'], ['3×3', '[[|,,],[,,],[,,]]'], ['nCr', 'nCr(|,)'], ['nPr', 'nPr(|,)'],
];
export function buildBlock2(box, { syllabus, onKey, onTopic }) {
  box.innerHTML = '';
  const head = (t) => { const h = document.createElement('div'); h.className = 'b2h'; h.textContent = t; box.append(h); };
  const key = (label, fn, cls = '', title = '') => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'key b2 ' + cls; b.textContent = label;
    if (title) b.title = title;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });
    box.append(b);
  };

  head('Trig, logs, matrices  ·  most used');
  for (const [l, i] of STPM_COMMON) key(l, () => onKey(i), 'fn');
  head('Topics  ·  step-by-step wizards');
  let n = 0;
  syllabus().forEach((term, ti) => term.items.forEach((topic, k) => {
    key(`${n + 1} ${SHORT[n]}`, () => onTopic(ti, k), `topic t${ti}`, `${TERMS[ti]}: ${topic.l.replace(/\s{2,}/g, ' ')}`);
    n++;
  }));
}

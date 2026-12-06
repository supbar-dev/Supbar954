// Teacher layout: no 2nd / alpha layers, every key visible, maths written as maths.
//   buildTeacherKeys(container, press)                       the key panel
//   buildTeacherBar(box, { terms(), run(action) })           term tabs, topic buttons and the wizard tiles of the topic
//   buildTeacherActions(box, { undo, clear, zoom, copy, present })   Undo / Clear / A- / A+ / Copy / Present
const key = (l, i, cls = '', span = 0) => ({ l, i, cls, span });

const VARS = ['x', 'y', 'z', 'a', 'b', 'n', 'θ'].map((c) => key(c, c, 'var'));
const OPS = [key('a/b', '/', 'op'), key('xⁿ', '^', 'op'), key('√', 'sqrt(|)', 'op'), key('|x|', 'abs(|)', 'op'), key('≤', '≤', 'op'), key('≥', '≥', 'op')];
const NUM = [
  key('7', '7', 'blk'), key('8', '8', 'blk'), key('9', '9', 'blk'), key('÷', '/', 'blk op'),
  key('4', '4', 'blk'), key('5', '5', 'blk'), key('6', '6', 'blk'), key('×', '*', 'blk op'),
  key('1', '1', 'blk'), key('2', '2', 'blk'), key('3', '3', 'blk'), key('−', '-', 'blk op'),
  key('0', '0', 'blk'), key('.', '.', 'blk'), key('π', 'π', 'cst'), key('+', '+', 'blk op'),
  key('(', '(', 'op'), key(')', ')', 'op'), key('e', 'e', 'cst'), key('i', 'i', 'cst'),
  key('⌫', 'BACK', 'blk del'), key('=', '=', 'op'), key('Enter ↵', 'ENTER', 'blk enter', 2),
];
const FN = [
  key('sin', 'sin(|)', 'fn'), key('cos', 'cos(|)', 'fn'), key('tan', 'tan(|)', 'fn'), key('ln', 'ln(|)', 'fn'), key('eˣ', 'exp(|)', 'fn'),
  key('sin⁻¹', 'asin(|)', 'fn'), key('cos⁻¹', 'acos(|)', 'fn'), key('tan⁻¹', 'atan(|)', 'fn'), key('log', 'log10(|)', 'fn'), key('Σ', 'sum(|,k,1,n)', 'fn'),
];

export function buildTeacherKeys(box, press) {
  box.innerHTML = '';
  const section = (label, keys, cols) => {
    const h = document.createElement('div'); h.className = 'tlab'; h.textContent = label; box.append(h);
    const row = document.createElement('div'); row.className = 'trow'; row.style.gridTemplateColumns = `repeat(${cols},1fr)`;
    for (const k of keys) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = `tk ${k.cls}`.trim(); b.textContent = k.l;
      if (k.span) b.style.gridColumn = `span ${k.span}`;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(k.i); });   // keeps the caret in the entry line
      row.append(b);
    }
    box.append(row);
  };
  section('Variables and constants', VARS, 7);
  section('Maths written as maths', OPS, 6);
  section('Numbers', NUM, 4);
  section('Functions', FN, 5);
}

// ---- topics -----------------------------------------------------------------------------------------------
const TERM_NAMES = ['Term 1  Algebra & Geometry', 'Term 2  Calculus', 'Term 3  Statistics'];
const TOPIC_NAMES = [
  ['Functions', 'Sequences', 'Matrices', 'Complex', 'Geometry', 'Vectors'],
  ['Limits', 'Differentiation', 'Integration', 'Diff. equations', 'Maclaurin', 'Numerical'],
  ['Probability', 'Discrete', 'Continuous', 'Sampling', 'Hypothesis', 'Regression'],
];

// shown under the chapters of a term that is not finished yet (Term 2 has none); its modules stay open to use
const UNFINISHED = [0, 2];
const unfinishedNote = (term) => `<b>Term ${term + 1} is still work in progress.</b> You can use everything here, but examples, working and layout are still being checked and may change. Please compare answers and methods with your class notes. We are finishing Term 2 first.`;

export function buildTeacherBar(box, { terms, run }) {
  let term = 0, topic = 0;
  try { term = Number(localStorage.getItem('cas-tterm')) || 0; topic = Number(localStorage.getItem('cas-ttopic')) || 0; } catch { /* no storage */ }
  const draw = () => {
    box.innerHTML = '';
    const tree = terms();
    const termRow = document.createElement('div'); termRow.className = 'tterms';
    TERM_NAMES.forEach((n, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = `tterm t${i}` + (i === term ? ' on' : ''); b.textContent = n;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); term = i; topic = 0; save(); draw(); });
      termRow.append(b);
    });
    const topicRow = document.createElement('div'); topicRow.className = 'ttopics';
    TOPIC_NAMES[term].forEach((n, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ttopic' + (i === topic ? ' on' : '');
      b.innerHTML = `<b>${term * 6 + i + 1}</b>${n}`;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); topic = i; save(); draw(); });
      topicRow.append(b);
    });
    const tiles = document.createElement('div'); tiles.className = 'ttiles';
    const node = tree[term] && tree[term].items[topic];
    const list = node ? node.items.filter((it) => it.run) : [];
    if (!list.length) { const m = document.createElement('div'); m.className = 'tnone'; m.textContent = 'Step-by-step wizards for this topic are coming.'; tiles.append(m); }
    for (const it of list) {
      const b = document.createElement('button'); b.type = 'button'; b.className = `ttile t${term}` + (/Which technique/.test(it.l) ? ' star' : '') + (it.run.startsWith('formulas:') ? ' sheetkey' : '');
      b.textContent = it.l.replace(/\s{2,}/g, ' '); b.title = it.run.startsWith('formulas:') ? 'All the formulae of this chapter, printable' : 'Open the wizard';
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); run(it.run); });
      tiles.append(b);
    }
    box.append(termRow, topicRow);
    if (UNFINISHED.includes(term)) { const m = document.createElement('div'); m.className = 'twip'; m.setAttribute('role', 'note'); m.innerHTML = unfinishedNote(term); box.append(m); }
    box.append(tiles);
  };
  const save = () => { try { localStorage.setItem('cas-tterm', String(term)); localStorage.setItem('cas-ttopic', String(topic)); } catch { /* no storage */ } };
  draw();
}

// ---- class controls -----------------------------------------------------------------------------------------
export function buildTeacherActions(box, { undo, clear, zoom, copy }) {
  box.innerHTML = '';
  const add = (label, fn, cls = '') => {
    const b = document.createElement('button'); b.type = 'button'; b.className = `tact ${cls}`.trim(); b.textContent = label;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(b); });
    box.append(b);
  };
  add('Undo', undo); add('Clear history', clear, 'tclear'); add('A−', () => zoom(-0.1)); add('A+', () => zoom(0.1));
  add('Copy', async (b) => { const ok = await copy(); const t = b.textContent; b.textContent = ok ? 'Copied ✓' : 'Nothing to copy'; setTimeout(() => { b.textContent = t; }, 1300); });
}

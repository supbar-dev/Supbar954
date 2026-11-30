// Matrix row-operations wizard: enter a matrix (optionally an augmented system), then apply
// row operations one at a time (swap, scale, add a multiple) with the matrix redrawn after
// every step. "Next step" proposes the Gauss-Jordan step; the whole working can be sent to
// the history. Arithmetic is exact (BigInt fractions), so the working stays in fractions.
//
//   createRowOps(box, { onDone(items), onClose() }) -> { open(), close(), isOpen(), key(token) }
import katex from 'katex';
import { getWizardLimits } from './wizard.js';
import { noKeyboard } from './touch.js';

const BS = String.fromCharCode(92);

// ---- exact rationals ----------------------------------------------------------
const babs = (a) => (a < 0n ? -a : a);
const gcd = (a, b) => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
const div = (a, b) => Q(a.n * b.d, a.d * b.n);
const neg = (a) => Q(-a.n, a.d);
const isZero = (a) => a.n === 0n;
const isOne = (a) => a.n === 1n && a.d === 1n;
const isNeg = (a) => a.n < 0n;

const dec = (t) => {
  if (!t || t === '.') return null;
  const [a, b = ''] = t.split('.');
  return Q(BigInt(a || '0') * 10n ** BigInt(b.length) + BigInt(b || '0'), 10n ** BigInt(b.length));
};
/** "3", "-1.5", "2/3", "" (= 0) -> rational, or null when it is not a number */
export function parseQ(s) {
  s = String(s).trim().split('−').join('-');
  if (!s) return Q(0n);
  const m = s.match(/^([+-]?)(\d*\.?\d*)(?:\/(\d*\.?\d*))?$/);
  if (!m) return null;
  let q = dec(m[2]);
  if (!q) return null;
  if (m[3] !== undefined) { const d = dec(m[3]); if (!d || isZero(d)) return null; q = div(q, d); }
  return m[1] === '-' ? neg(q) : q;
}

const txt = (q) => (q.d === 1n ? `${q.n}` : `${q.n}/${q.d}`);
const tex = (q) => (q.d === 1n ? `${q.n}` : `${q.n < 0n ? '-' : ''}${BS}frac{${babs(q.n)}}{${q.d}}`);
const par = (q) => (q.d === 1n ? txt(q) : `(${txt(q)})`);

export const matGiac = (mat) => `[${mat.map((r) => `[${r.map(txt).join(',')}]`).join(',')}]`;
export function matTex(mat, aug, hi = []) {
  const cols = mat[0].length;
  const spec = aug ? 'c'.repeat(cols - 1) + '|c' : 'c'.repeat(cols);
  return `${BS}left[${BS}begin{array}{${spec}}${mat.map((r, i) => { const t = r.map(tex).join(' & '); return hi.includes(i) ? r.map((q) => `${BS}textcolor{#e8590c}{${tex(q)}}`).join(' & ') : t; }).join(' ' + BS + BS + ' ')}${BS}end{array}${BS}right]`;
}

// ---- operations -----------------------------------------------------------------
const clone = (m) => m.map((r) => r.slice());

const signed = (c, first) => {
  const a = isNeg(c) ? neg(c) : c;
  const body = isOne(a) ? '' : par(a);
  return first ? (isNeg(c) ? '−' : '') + body : (isNeg(c) ? ' − ' : ' + ') + body;
};
/** R(i) -> sum of c * R(k), written like  R2 → 3R2 − 4R1  (own row first) */
function linLabel(op) {
  const terms = [...op.terms].sort((a, b) => (b.k === op.i) - (a.k === op.i));
  return `R${op.i + 1} → ` + terms.map((t, n) => signed(t.c, n === 0) + `R${t.k + 1}`).join('');
}

function applyOp(mat, op) {
  const m = clone(mat);
  if (op.type === 'lin') {
    m[op.i] = m[op.i].map((_, c) => op.terms.reduce((s, t) => add(s, mul(t.c, mat[t.k][c])), Q(0n)));
    return { mat: m, label: linLabel(op), hi: [op.i], kind: 'combo' };
  }
  if (op.type === 'swap') {
    [m[op.i], m[op.j]] = [m[op.j], m[op.i]];
    return { mat: m, label: `R${op.i + 1} ↔ R${op.j + 1}`, hi: [op.i, op.j], kind: 'swap' };
  }
  if (op.type === 'scale') {
    m[op.i] = m[op.i].map((x) => mul(x, op.k));
    const k = isOne(neg(op.k)) ? '−' : par(op.k).split('-').join('−');
    return { mat: m, label: `R${op.i + 1} → ${k}R${op.i + 1}`, hi: [op.i], kind: 'scale' };
  }
  m[op.i] = m[op.i].map((x, c) => add(x, mul(op.k, m[op.j][c])));
  const absK = isNeg(op.k) ? neg(op.k) : op.k;
  const coef = isOne(absK) ? '' : par(absK);
  return { mat: m, label: `R${op.i + 1} → R${op.i + 1} ${isNeg(op.k) ? '−' : '+'} ${coef}R${op.j + 1}`, hi: [op.i], kind: 'add' };
}

/** Parse typed row operations:  r2 -> 3r2 - 4r1,   r1 <-> r3,   R3 → R3 + (1/2)R1 */
export function parseOp(str, nrows) {
  const s = String(str).toLowerCase().split('−').join('-').split('–').join('-').split('→').join('->').split('↔').join('<->').split('×').join('*').split('·').join('*').replace(/\s+/g, '');
  let m = s.match(/^r(\d+)<->r(\d+)$/);
  if (m) {
    const i = +m[1] - 1, j = +m[2] - 1;
    if (i < 0 || j < 0 || i >= nrows || j >= nrows) return { error: `Rows go from R1 to R${nrows}.` };
    return i === j ? { error: 'Choose two different rows.' } : { op: { type: 'swap', i, j } };
  }
  m = s.match(/^r(\d+)->(.+)$/);
  if (!m) return { error: 'Write it like  R2 -> 3R2 - 4R1   or   R1 <-> R3.' };
  const i = +m[1] - 1;
  if (i < 0 || i >= nrows) return { error: `Rows go from R1 to R${nrows}.` };
  const rhs = s.slice(s.indexOf('->') + 2).replace(/[()]/g, '');
  const re = /([+-]?)((?:\d*\.?\d+)(?:\/(?:\d*\.?\d+))?)?\*?r(\d+)/gy;
  const terms = [];
  let used = 0, t;
  while ((t = re.exec(rhs)) !== null) {
    used = re.lastIndex;
    const k = +t[3] - 1;
    if (k < 0 || k >= nrows) return { error: `Rows go from R1 to R${nrows}.` };
    let c = t[2] ? parseQ(t[2]) : Q(1n);
    if (!c) return { error: 'Could not read a number.' };
    if (t[1] === '-') c = neg(c);
    const old = terms.find((x) => x.k === k);
    if (old) old.c = add(old.c, c); else terms.push({ k, c });
  }
  if (!terms.length || used !== rhs.length) return { error: 'Write it like  R2 -> 3R2 - 4R1.' };
  const own = terms.find((x) => x.k === i);
  if (!own || isZero(own.c)) return { error: `Keep a non-zero multiple of R${i + 1} on the right, otherwise the row is lost.` };
  return { op: { type: 'lin', i, terms: terms.filter((x) => !isZero(x.c)) } };
}

/** Rank by exact elimination (used to keep random systems solvable). */
function rankOf(mat) {
  const m = clone(mat); const rows = m.length, cols = m[0].length; let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    const p = m.findIndex((row, i) => i >= r && !isZero(row[c]));
    if (p < 0) continue;
    [m[r], m[p]] = [m[p], m[r]];
    for (let i = r + 1; i < rows; i++) {
      if (isZero(m[i][c])) continue;
      const f = div(m[i][c], m[r][c]);
      m[i] = m[i].map((x, j) => add(x, neg(mul(f, m[r][j]))));
    }
    r++;
  }
  return r;
}

/** A random augmented system [A | b] with small whole numbers, built from a known integer solution. */
export function randomSystem(rows, nc) {
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  for (let tries = 0; tries < 200; tries++) {
    const A = Array.from({ length: rows }, () => Array.from({ length: nc }, () => Q(BigInt(rnd(-4, 4)))));
    if (rankOf(A) < Math.min(rows, nc)) continue;
    const x = Array.from({ length: nc }, () => Q(BigInt(rnd(-4, 4))));
    return A.map((row) => [...row, row.reduce((s, a, j) => add(s, mul(a, x[j])), Q(0n))]);
  }
  return Array.from({ length: rows }, (_, i) => Array.from({ length: nc + 1 }, (_, j) => Q(i === j ? 1n : j === nc ? BigInt(i + 1) : 0n)));
}

/** The next Gauss-Jordan step toward reduced row echelon form, or null when finished. */
function nextOp(mat, ncoef) {
  const rows = mat.length;
  let r = 0;
  for (let c = 0; c < ncoef && r < rows; c++) {
    let p = -1;
    for (let i = r; i < rows; i++) if (!isZero(mat[i][c])) { p = i; break; }
    if (p < 0) continue;
    if (p !== r) return { type: 'swap', i: r, j: p };
    if (!isOne(mat[r][c])) return { type: 'scale', i: r, k: div(Q(1n), mat[r][c]) };
    for (let i = 0; i < rows; i++) if (i !== r && !isZero(mat[i][c])) return { type: 'add', i, j: r, k: neg(mat[i][c]) };
    r++;
  }
  return null;
}

function status(mat, aug) {
  const n = mat[0].length, nc = aug ? n - 1 : n;
  if (nextOp(mat, nc)) return '';
  let rank = 0, bad = false;
  for (const row of mat) {
    if (!row.slice(0, nc).every(isZero)) rank++;
    else if (aug && !isZero(row[n - 1])) bad = true;
  }
  if (!aug) return `Reduced row echelon form reached.  Rank = ${rank}.`;
  if (bad) return 'Reduced form reached: a row says 0 = 1, so there is no solution.';
  if (rank < nc) return 'Reduced form reached: infinitely many solutions (free variables).';
  const names = nc <= 3 ? ['x', 'y', 'z'] : Array.from({ length: nc }, (_, k) => `x${k + 1}`);
  return 'Unique solution:  ' + mat.slice(0, nc).map((row, k) => `${names[k]} = ${txt(row[n - 1])}`).join(',   ');
}

// ---- dialog ----------------------------------------------------------------------
export function createRowOps(box, { onDone, onClose = () => {} }) {
  box.hidden = true;
  let stage = null;         // 'entry' | 'steps'
  let rows = 3, cols = 4, aug = true, cells = [];
  let mat = null, log = [];  // log: [{ label, mat }]

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (label, fn, cls = 'xb') => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); }); return b; };
  const stepper = (label, fn) => { const b = el('button', 'wstep', label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); }); return b; };
  const maxR = () => getWizardLimits().maxMat;
  const maxC = () => getWizardLimits().maxMat + 1;

  // ---- stage 1: enter the matrix
  function drawEntry() {
    stage = 'entry';
    const keep = cells.map((r) => r.map((c) => c.value));
    box.innerHTML = '';
    box.append(el('div', 'wtitle', 'Row operations  ·  enter the matrix'));
    const form = el('div', 'wform');
    const grid = el('div', 'wgrid');
    grid.style.gridTemplateColumns = `repeat(${cols}, 56px)`;
    cells = [];
    for (let i = 0; i < rows; i++) {
      cells.push([]);
      for (let j = 0; j < cols; j++) {
        const c = el('input', 'wcell'); c.type = 'text'; c.autocomplete = 'off'; c.spellcheck = false; noKeyboard(c);
        c.value = (keep[i] && keep[i][j]) || '';
        if (aug && j === cols - 1 && cols > 1) c.classList.add('const');
        cells[i].push(c); grid.append(c);
      }
    }
    const dims = el('div', 'wdims');
    dims.append(el('span', '', 'rows'), stepper('−', () => { if (rows > 1) { rows--; drawEntry(); } }), stepper('+', () => { if (rows < maxR()) { rows++; drawEntry(); } }),
      el('span', '', 'cols'), stepper('−', () => { if (cols > 1) { cols--; drawEntry(); } }), stepper('+', () => { if (cols < maxC()) { cols++; drawEntry(); } }));
    const augRow = el('label', 'raug');
    const cb = el('input'); cb.type = 'checkbox'; cb.checked = aug;
    cb.addEventListener('change', () => { aug = cb.checked; drawEntry(); });
    augRow.append(cb, el('span', '', ' last column = constants (augmented matrix  [A | b])'));
    form.append(grid, dims, augRow, el('div', 'wnote', 'Entries can be whole numbers, decimals or fractions such as 2/3. Empty = 0.'));
    box.append(form);
    const foot = el('div', 'wfoot');
    foot.append(btn('Random augmented', fillRandom), btn('Cancel', close, 'wno'), btn('Start  ↵', start, 'wok'));
    box.append(foot);
    cells[0][0].focus();
  }

  // load a random solvable augmented system with the current number of rows
  function fillRandom() {
    aug = true; cols = Math.min(rows + 1, maxC());
    const sys = randomSystem(rows, cols - 1);
    drawEntry();
    sys.forEach((r, i) => r.forEach((q, j) => { cells[i][j].value = txt(q); }));
  }

  function start() {
    const m = [];
    for (const row of cells) {
      const r = [];
      for (const c of row) {
        const q = parseQ(c.value);
        c.classList.toggle('bad', !q);
        r.push(q);
      }
      m.push(r);
    }
    if (m.some((r) => r.some((q) => !q))) { cells.flat().find((c) => c.classList.contains('bad'))?.focus(); return; }
    mat = m; log = [{ label: aug ? 'Augmented matrix' : 'Matrix', mat }];
    drawSteps();
  }

  // ---- stage 2: step by step
  let msgBox = null;
  function drawSteps(msg = '') {
    stage = 'steps';
    box.innerHTML = '';
    box.append(el('div', 'wtitle', 'Row operations  ·  step by step'));
    const form = el('div', 'wform');

    // current matrix + the working so far
    const cur = el('div', 'rmat');
    try { katex.render(matTex(mat, aug, log[log.length - 1].hi || []), cur, { throwOnError: true, displayMode: true }); } catch { cur.textContent = matGiac(mat); }
    const steps = el('div', 'rlog');
    log.forEach((s, i) => steps.append(el('div', (i === log.length - 1 ? 'rstep last ' : 'rstep ') + (s.kind || 'start'), i === 0 ? s.label : `${i}.  ${s.label}`)));
    form.append(cur, steps);
    msgBox = el('div', 'rmsg', msg || status(mat, aug));
    form.append(msgBox);

    // choose an operation
    const rowSel = (def = 0) => { const s = el('select', 'rsel'); for (let k = 0; k < mat.length; k++) { const o = el('option', '', `R${k + 1}`); o.value = k; s.append(o); } s.value = String(Math.min(def, mat.length - 1)); return s; };
    const kBox = (ph) => { const c = el('input', 'wcell rk'); c.type = 'text'; c.placeholder = ph; c.autocomplete = 'off'; c.spellcheck = false; noKeyboard(c); return c; };
    const num = (s) => Number(s.value);

    // a label that always shows the name of the row picked in a drop-down, e.g. "× R2"
    const rname = (sel, before = '', after = '') => { const sp = el('span', 'rname'); const set = () => { sp.textContent = `${before}R${Number(sel.value) + 1}${after}`; }; sel.addEventListener('change', set); set(); return sp; };
    const opRow = (title) => { const r = el('div', 'rop'); r.append(el('span', 'rtitle', title)); return r; };

    const r1 = opRow('Swap'); r1.classList.add('swap');
    const s1a = rowSel(0), s1b = rowSel(1);
    r1.append(s1a, el('span', '', '↔'), s1b, btn('Apply', () => tryOp({ type: 'swap', i: num(s1a), j: num(s1b) })));

    const r2 = opRow('Scale'); r2.classList.add('scale');
    const s2 = rowSel(0), k2 = kBox('k'); k2.dataset.op = 'scale';
    r2.append(s2, el('span', '', '→'), k2, rname(s2, '× '), btn('Apply', () => applyScale()));
    const applyScale = () => { const k = parseQ(k2.value); k2.classList.toggle('bad', !k || isZero(k)); if (k && !isZero(k)) tryOp({ type: 'scale', i: num(s2), k }); };

    const r3 = opRow('Add'); r3.classList.add('add');
    const s3a = rowSel(1), k3 = kBox('k'), s3b = rowSel(0); k3.dataset.op = 'add';
    r3.append(s3a, el('span', '', '→'), rname(s3a, '', ' +'), k3, el('span', '', '×'), s3b, btn('Apply', () => applyAdd()));
    const applyAdd = () => { const k = parseQ(k3.value); k3.classList.toggle('bad', !k || isZero(k)); if (k && !isZero(k)) tryOp({ type: 'add', i: num(s3a), j: num(s3b), k }); };
    const r4 = opRow('Combine'); r4.classList.add('combo');
    const s4a = rowSel(1), a4 = kBox('a'), b4 = kBox('b'), s4b = rowSel(0); a4.dataset.op = 'combo'; b4.dataset.op = 'combo';
    r4.append(s4a, el('span', '', '→'), a4, rname(s4a, '× ', ' +'), b4, el('span', '', '×'), s4b, btn('Apply', () => applyCombo()));
    const applyCombo = () => {
      const a = parseQ(a4.value), b = parseQ(b4.value);
      a4.classList.toggle('bad', !a || isZero(a)); b4.classList.toggle('bad', !b);
      if (!a || isZero(a) || !b) return;
      const i = num(s4a), j = num(s4b);
      if (i === j) { drawSteps('Choose two different rows.'); return; }
      tryOp({ type: 'lin', i, terms: [{ k: i, c: a }, { k: j, c: b }].filter((t) => !isZero(t.c)) });
    };
    const r5 = opRow('Type it'); r5.classList.add('typed');
    const t5 = el('input', 'wcell wide rtext'); t5.type = 'text'; t5.placeholder = 'R2 -> 3R2 - 4R1'; t5.autocomplete = 'off'; t5.spellcheck = false; noKeyboard(t5); t5.dataset.op = 'typed';
    r5.append(t5, btn('Apply', () => applyTyped()));
    const applyTyped = () => {
      const r = parseOp(t5.value, mat.length);
      t5.classList.toggle('bad', !!r.error);
      if (r.error) { drawSteps(r.error); return; }
      tryOp(r.op);
    };
    const SHOW_TYPED = false;   // the free-text row "R2 -> 3R2 - 4R1" is built but hidden; set true to show it
    form.append(r1, r2, r3, r4);
    if (SHOW_TYPED) form.append(r5);
    box.append(form);
    form.dataset.hasOps = '1';
    box._apply = { scale: applyScale, add: applyAdd, combo: applyCombo, typed: applyTyped };

    const foot = el('div', 'wfoot rfoot');
    foot.append(
      btn('Next step ▸', autoStep), btn('Auto → reduced', autoAll),
      btn('Undo', undo), btn('Edit matrix', drawEntry),
      btn('New random', () => { const nr = mat.length; const s = randomSystem(nr, Math.max(1, Math.min(mat[0].length - (aug ? 1 : 0), maxR()))); aug = true; mat = s; log = [{ label: 'Augmented matrix', mat }]; drawSteps(); }),
      btn('Send to history', send, 'wok'), btn('Close', close, 'wno'),
    );
    box.append(foot);
  }

  function tryOp(op) {
    if ((op.type === 'swap' || op.type === 'add') && op.i === op.j) { drawSteps('Choose two different rows.'); return; }
    const r = applyOp(mat, op);
    mat = r.mat; log.push({ label: r.label, mat, hi: r.hi, kind: r.kind });
    drawSteps();
  }
  const autoStep = () => {
    const op = nextOp(mat, aug ? mat[0].length - 1 : mat[0].length);
    if (!op) { drawSteps(status(mat, aug) || 'Already reduced.'); return; }
    tryOp(op);
  };
  const autoAll = () => {
    const nc = aug ? mat[0].length - 1 : mat[0].length;
    for (let n = 0; n < 60; n++) {
      const op = nextOp(mat, nc);
      if (!op) break;
      const r = applyOp(mat, op); mat = r.mat; log.push({ label: r.label, mat, hi: r.hi, kind: r.kind });
    }
    drawSteps();
  };
  function undo() {
    if (log.length > 1) { log.pop(); mat = log[log.length - 1].mat; }
    drawSteps();
  }
  function send() {
    const items = log.map((s) => ({ input: s.label, text: matGiac(s.mat), tex: matTex(s.mat, aug) }));
    close();
    onDone(items);
  }

  function open() {
    rows = 3; cols = aug ? 4 : 3;
    rows = Math.min(rows, maxR()); cols = Math.min(cols, maxC());
    cells = []; box.hidden = false; drawEntry();
  }
  function close() { const was = !box.hidden; box.hidden = true; box.innerHTML = ''; stage = null; cells = []; if (was) onClose(); }

  box.addEventListener('keydown', (e) => {
    if (!stage) return;
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); key('ENTER'); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  }, true);

  function key(tok) {
    if (!stage) return false;
    if (tok === 'ESC' || tok === 'MENU' || tok === 'VCALC' || tok === 'VGRAPH') { close(); return true; }
    if (tok === 'ENTER' || tok === 'ENTERAPPROX') {
      if (stage === 'entry') {
        const inputs = [...box.querySelectorAll('input.wcell')];
        const k = inputs.indexOf(document.activeElement);
        if (k >= 0 && k < inputs.length - 1) inputs[k + 1].focus(); else start();
      } else {
        const op = document.activeElement?.dataset?.op;
        if (op && box._apply?.[op]) box._apply[op](); else autoStep();
      }
      return true;
    }
    if (tok === 'UP' || tok === 'DOWN') {
      const inputs = [...box.querySelectorAll('input.wcell')];
      const k = inputs.indexOf(document.activeElement);
      inputs[Math.min(inputs.length - 1, Math.max(0, k + (tok === 'DOWN' ? 1 : -1)))]?.focus();
      return true;
    }
    return false;
  }

  return { open, close, isOpen: () => !!stage, key };
}

// Row-operations wizard WITH VARIABLES: same idea as rowops.js, but entries and multipliers may be
// algebraic expressions (k, 2k+1, x^2 ...). Every row operation is done by the CAS (Giac), so the
// result of e.g. R3 -> R3 - (k+1)R1 comes back simplified. rowops.js (numbers only, exact fractions)
// is left untouched.
//
//   createRowOpsSym(box, { onClose() }) -> { open(), close(), isOpen(), key(token) }
//
// Next step / Auto proposes Gauss-Jordan steps. A pivot that is an expression (not a number) is
// assumed to be non-zero; the assumption is listed under the matrix.
import katex from 'katex';
import { giac, preprocess } from './engine.js';
import { getWizardLimits } from './wizard.js';
import { noKeyboard } from './touch.js';

const BS = String.fromCharCode(92);

// ---- CAS helpers ----------------------------------------------------------------
const bad = (s) => !s || /(^|[^A-Za-z])(error|erreur)|syntax|unable|invalid/i.test(s);
/** expression text -> simplified Giac text (decimals become exact) */
export async function norm(e) {
  const src = preprocess(String(e));
  // Giac prints some results as "exact=decimal" (2*sqrt(2)=2.828..., 2/3*pi=2.094...): keep the exact part
  const clean = (raw) => {
    const out = String(raw).trim();
    if (bad(out)) throw new Error(out || 'empty');
    // "exact=decimal": a single "=" whose right side holds a decimal number and whose left side is not a plain name
    const m = out.match(/^([^=]+)=(.*[0-9][.][0-9].*)$/);
    return m && !/^[A-Za-z_][A-Za-z0-9_]*$/.test(m[1].trim()) ? m[1] : out;
  };
  let out = clean(await giac(`normal(${src})`));
  // a decimal in the input (0.5) becomes exact (1/2); exact() is only used when needed because it can turn an
  // approximate part into a huge fraction
  if (/[0-9][.][0-9]/.test(out)) out = clean(await giac(`normal(exact(${src}))`));
  return out;
}
const texCache = new Map();
export async function texOf(e) {
  if (texCache.has(e)) return texCache.get(e);
  let t = e;
  try {
    const out = String(await giac(`latex(quote(${e}))`)).trim();
    const s = out.length > 1 && out[0] === '"' && out[out.length - 1] === '"' ? out.slice(1, -1) : out;
    if (s && !/error/i.test(s)) {
      // Giac prints a number as "exact=decimal" (13/19=0.684...): keep the exact part
      const m = s.match(/^(.*)=\s*-?[0-9]*[.][0-9]+(?:e[+-]?[0-9]+)?$/);
      t = m && !m[1].includes('=') ? m[1] : s;
      t = t.replace(/\\frac\{(-?)(\d+)\}\{(\d+)\}\s*\\cdot\s*\\pi(?!\s*[A-Za-z^])/g, (_, sign, p, q) => `${sign}\\frac{${p === '1' ? '' : p}\\pi}{${q}}`);   // (2/3)·π -> 2π/3
      t = t.replace(/(\d+)\s*\\cdot\s*\\frac\{\\pi\s*\}\{(\d+)\}/g, '\\frac{$1\\pi}{$2}');
      t = t.replace(/(\d)\s*\\cdot\s*\\pi(?![A-Za-z])/g, '$1\\pi');
      t = t.replace(/\\\^/g, '^');                        // Giac writes sin(x)^2 as \sin\^{2}x: "\^" is an accent in LaTeX, "^" is the power
    }
  } catch { /* keep plain text */ }
  texCache.set(e, t);
  return t;
}
export const texMatrix = (mat) => Promise.all(mat.map((r) => Promise.all(r.map(texOf))));

const isZ = (e) => e === '0';
const isNum = (e) => /^-?\d+(\/\d+)?$/.test(e);
const w = (e) => `(${e})`;

// ---- text for labels ---------------------------------------------------------------
const pretty = (e) => e.replace(/(\d)\*([A-Za-z(])/g, '$1$2').replace(/\*/g, '·').replace(/-/g, '−');
const isAtom = (e) => /^[A-Za-z0-9_.]+$/.test(e) || /^\d+\/\d+$/.test(e);
const par = (e) => (isAtom(e) ? pretty(e) : `(${pretty(e)})`);
const negSimple = (e) => e.startsWith('-') && !/[+-]/.test(e.slice(1).replace(/\([^)]*\)/g, ''));
const coef = (e) => (e === '1' ? '' : par(e));
function signedTerm(k, first) {
  const neg = negSimple(k), a = neg ? k.slice(1) : k;
  return first ? (neg ? '−' : '') + coef(a) : (neg ? ' − ' : ' + ') + coef(a);
}

// ---- operations ---------------------------------------------------------------------
export async function applyOp(mat, op) {
  // multipliers may arrive as raw text such as "-(1)" or "1/(k-3)": simplify them first so labels read well
  if (op.k !== undefined) op = { ...op, k: await norm(op.k) };
  if (op.a !== undefined) op = { ...op, a: await norm(op.a), b: await norm(op.b) };
  const m = mat.map((r) => r.slice());
  if (op.type === 'swap') {
    [m[op.i], m[op.j]] = [m[op.j], m[op.i]];
    return { mat: m, label: `R${op.i + 1} ↔ R${op.j + 1}`, hi: [op.i, op.j], kind: 'swap' };
  }
  if (op.type === 'scale') {
    m[op.i] = await Promise.all(mat[op.i].map((e) => norm(`${w(op.k)}*${w(e)}`)));
    const k = op.k === '-1' ? '−' : par(op.k);
    return { mat: m, label: `R${op.i + 1} → ${k}R${op.i + 1}`, hi: [op.i], kind: 'scale' };
  }
  if (op.type === 'add') {
    m[op.i] = await Promise.all(mat[op.i].map((e, c) => norm(`${w(e)}+${w(op.k)}*${w(mat[op.j][c])}`)));
    return { mat: m, label: `R${op.i + 1} → R${op.i + 1}${signedTerm(op.k, false)}R${op.j + 1}`, hi: [op.i], kind: 'add' };
  }
  // combine: R(i) -> a R(i) + b R(j)
  m[op.i] = await Promise.all(mat[op.i].map((e, c) => norm(`${w(op.a)}*${w(e)}+${w(op.b)}*${w(mat[op.j][c])}`)));
  return { mat: m, label: `R${op.i + 1} → ${op.a === '1' ? '' : op.a === '-1' ? '−' : par(op.a)}R${op.i + 1}${signedTerm(op.b, false)}R${op.j + 1}`, hi: [op.i], kind: 'combo' };
}

/** next Gauss-Jordan step, or null when reduced. Number pivots are preferred over expressions. */
export function nextOp(mat, ncoef) {
  const rows = mat.length;
  let r = 0;
  for (let c = 0; c < ncoef && r < rows; c++) {
    const cand = [];
    for (let i = r; i < rows; i++) if (!isZ(mat[i][c])) cand.push(i);
    if (!cand.length) continue;
    const p = isNum(mat[r][c]) && !isZ(mat[r][c]) ? r : (cand.find((i) => isNum(mat[i][c])) ?? cand[0]);
    if (p !== r) return { type: 'swap', i: r, j: p };
    const pivot = mat[r][c];
    if (pivot !== '1') return { type: 'scale', i: r, k: `1/(${pivot})`, assume: isNum(pivot) ? null : pivot };
    for (let i = 0; i < rows; i++) if (i !== r && !isZ(mat[i][c])) return { type: 'add', i, j: r, k: `-(${mat[i][c]})` };
    r++;
  }
  return null;
}

function status(mat, aug, assumed) {
  const n = mat[0].length, nc = aug ? n - 1 : n;
  if (nextOp(mat, nc)) return '';
  let rank = 0; const zeroRows = [];
  for (const row of mat) {
    if (row.slice(0, nc).some((e) => !isZ(e))) rank++;
    else if (aug && !isZ(row[n - 1])) zeroRows.push(row[n - 1]);
  }
  const tail = assumed.length ? `   (assuming ${assumed.map(pretty).join(', ')} ≠ 0)` : '';
  if (!aug) return `Reduced row echelon form reached.  Rank = ${rank}.${tail}`;
  if (zeroRows.length) {
    return 'Reduced form: ' + (zeroRows.every(isNum) ? 'a row says 0 = ' + pretty(zeroRows[0]) + ', so there is no solution.' : `a row says 0 = ${pretty(zeroRows[0])}: no solution unless ${pretty(zeroRows[0])} = 0.`) + tail;
  }
  if (rank < nc) return 'Reduced form: infinitely many solutions (free variables).' + tail;
  const names = nc <= 3 ? ['x', 'y', 'z'] : Array.from({ length: nc }, (_, k) => `x${k + 1}`);
  return 'Unique solution:  ' + mat.slice(0, nc).map((row, k) => `${names[k]} = ${pretty(row[n - 1])}`).join(',   ') + tail;
}

// ---- dialog ---------------------------------------------------------------------------
export function createRowOpsSym(box, { onClose = () => {} }) {
  let stage = null;                 // 'entry' | 'steps'
  let rows = 3, cols = 4, aug = true, cells = [];
  let mat = null, log = [], assumed = [], working = false;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (label, fn, cls = 'xb') => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!working) fn(); }); return b; };
  const stepper = (label, fn) => { const b = el('button', 'wstep', label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); }); return b; };
  const maxR = () => getWizardLimits().maxMat;
  const maxC = () => getWizardLimits().maxMat + 1;
  const cell = (cls = '') => { const c = el('input', 'wcell ' + cls); c.type = 'text'; c.autocomplete = 'off'; c.spellcheck = false; noKeyboard(c); return c; };

  // ---- stage 1: enter the matrix
  function drawEntry() {
    stage = 'entry';
    const keep = cells.map((r) => r.map((c) => c.value));
    box.hidden = false; box.innerHTML = '';
    box.append(el('div', 'wtitle', 'Row operations with variables  ·  enter the matrix'));
    const form = el('div', 'wform');
    const grid = el('div', 'wgrid');
    grid.style.gridTemplateColumns = `repeat(${cols}, 92px)`;
    cells = [];
    for (let i = 0; i < rows; i++) {
      cells.push([]);
      for (let j = 0; j < cols; j++) {
        const c = cell('sym');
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
    form.append(grid, dims, augRow, el('div', 'wnote', 'Entries may be numbers or expressions with letters, e.g.  k,  2k+1,  x^2,  1/3.  Empty = 0.'), el('div', 'rmsg', ''));
    box.append(form);
    const foot = el('div', 'wfoot');
    foot.append(btn('Example with k', example), btn('Cancel', close, 'wno'), btn('Start  ↵', start, 'wok'));
    box.append(foot);
    cells[0][0].focus();
  }

  function example() {
    rows = 3; cols = Math.min(4, maxC()); aug = true;
    drawEntry();
    const ex = [['1', '1', '1', '6'], ['1', '2', '3', '10'], ['1', '2', 'k', 'm']];
    ex.forEach((r, i) => r.forEach((v, j) => { if (cells[i] && cells[i][j]) cells[i][j].value = v; }));
  }

  const note = (msg) => { const m = box.querySelector('.rmsg'); if (m) m.textContent = msg; };

  async function start() {
    working = true; note('Checking the entries…');
    try {
      const m = await Promise.all(cells.map((row) => Promise.all(row.map(async (c) => {
        const v = c.value.trim() || '0';
        try { const out = await norm(v); c.classList.remove('bad'); return out; }
        catch { c.classList.add('bad'); return null; }
      }))));
      if (m.some((r) => r.some((e) => e == null))) { note('Some entries are not valid expressions.'); cells.flat().find((c) => c.classList.contains('bad'))?.focus(); return; }
      mat = m; assumed = [];
      log = [{ label: aug ? 'Augmented matrix' : 'Matrix', mat, tex: await texMatrix(mat) }];
      await drawSteps();
    } finally { working = false; }
  }

  // ---- stage 2: step by step
  function matTex(m, texes, hi = []) {
    const n = m[0].length;
    const spec = aug ? 'c'.repeat(n - 1) + '|c' : 'c'.repeat(n);
    const rowsTex = texes.map((r, i) => r.map((t) => (hi.includes(i) ? `${BS}textcolor{#e8590c}{${t}}` : t)).join(' & '));
    return `${BS}left[${BS}begin{array}{${spec}}${rowsTex.join(' ' + BS + BS + ' ')}${BS}end{array}${BS}right]`;
  }

  async function drawSteps(msg = '') {
    stage = 'steps';
    box.hidden = false; box.innerHTML = '';
    box.append(el('div', 'wtitle', 'Row operations with variables  ·  step by step'));
    const form = el('div', 'wform');
    const last = log[log.length - 1];

    const cur = el('div', 'rmat');
    try { katex.render(matTex(mat, last.tex, last.hi || []), cur, { throwOnError: true, displayMode: true }); } catch { cur.textContent = JSON.stringify(mat); }
    const steps = el('div', 'rlog');
    log.forEach((s, i) => steps.append(el('div', (i === log.length - 1 ? 'rstep last ' : 'rstep ') + (s.kind || 'start'), i === 0 ? s.label : `${i}.  ${s.label}`)));
    form.append(cur, steps);
    const st = status(mat, aug, assumed);
    form.append(el('div', 'rmsg', msg || st));
    if (assumed.length && !st) form.append(el('div', 'rassume', 'Assuming ' + assumed.map(pretty).join(', ') + ' ≠ 0'));

    const rowSel = (def = 0) => { const s = el('select', 'rsel'); for (let k = 0; k < mat.length; k++) { const o = el('option', '', `R${k + 1}`); o.value = k; s.append(o); } s.value = String(Math.min(def, mat.length - 1)); return s; };
    const kBox = (ph) => { const c = cell('rk sym'); c.placeholder = ph; return c; };
    const num = (s) => Number(s.value);
    const rname = (sel, before = '', after = '') => { const sp = el('span', 'rname'); const set = () => { sp.textContent = `${before}R${Number(sel.value) + 1}${after}`; }; sel.addEventListener('change', set); set(); return sp; };
    const opRow = (title, cls) => { const r = el('div', 'rop ' + cls); r.append(el('span', 'rtitle', title)); return r; };
    const readK = async (c, allowZero = false) => {
      try { const v = await norm(c.value.trim() || '0'); c.classList.toggle('bad', !allowZero && isZ(v)); return !allowZero && isZ(v) ? null : v; }
      catch { c.classList.add('bad'); return null; }
    };

    const r1 = opRow('Swap', 'swap');
    const s1a = rowSel(0), s1b = rowSel(1);
    r1.append(s1a, el('span', '', '↔'), s1b, btn('Apply', () => { if (num(s1a) === num(s1b)) return drawSteps('Choose two different rows.'); tryOp({ type: 'swap', i: num(s1a), j: num(s1b) }); }));

    const r2 = opRow('Scale', 'scale');
    const s2 = rowSel(0), k2 = kBox('k'); k2.dataset.op = 'scale';
    const applyScale = async () => { const k = await readK(k2); if (k) tryOp({ type: 'scale', i: num(s2), k }); };
    r2.append(s2, el('span', '', '→'), k2, rname(s2, '× '), btn('Apply', applyScale));

    const r3 = opRow('Add', 'add');
    const s3a = rowSel(1), k3 = kBox('k'), s3b = rowSel(0); k3.dataset.op = 'add';
    const applyAdd = async () => {
      const k = await readK(k3); if (!k) return;
      if (num(s3a) === num(s3b)) return drawSteps('Choose two different rows.');
      tryOp({ type: 'add', i: num(s3a), j: num(s3b), k });
    };
    r3.append(s3a, el('span', '', '→'), rname(s3a, '', ' +'), k3, el('span', '', '×'), s3b, btn('Apply', applyAdd));

    const r4 = opRow('Combine', 'combo');
    const s4a = rowSel(1), a4 = kBox('a'), b4 = kBox('b'), s4b = rowSel(0); a4.dataset.op = 'combo'; b4.dataset.op = 'combo';
    const applyCombo = async () => {
      const a = await readK(a4), b = await readK(b4, true);
      if (!a || b == null) return;
      if (num(s4a) === num(s4b)) return drawSteps('Choose two different rows.');
      tryOp({ type: 'combo', i: num(s4a), j: num(s4b), a, b });
    };
    r4.append(s4a, el('span', '', '→'), a4, rname(s4a, '× ', ' +'), b4, el('span', '', '×'), s4b, btn('Apply', applyCombo));
    form.append(r1, r2, r3, r4);
    box.append(form);
    box._apply = { scale: applyScale, add: applyAdd, combo: applyCombo };

    const foot = el('div', 'wfoot rfoot');
    foot.append(
      btn('Next step ▸', autoStep), btn('Auto → reduced', autoAll),
      btn('Undo', undo), btn('Edit matrix', drawEntry),
      btn('Close', close, 'wno'),
    );
    box.append(foot);
  }

  async function push(op) {
    const r = await applyOp(mat, op);
    if (op.assume && !assumed.includes(op.assume)) assumed.push(op.assume);
    mat = r.mat;
    log.push({ label: r.label, mat, tex: await texMatrix(mat), hi: r.hi, kind: r.kind, assume: op.assume || null });
  }
  async function tryOp(op) {
    working = true;
    try { await push(op); await drawSteps(); }
    catch (e) { await drawSteps('Could not do that: ' + String(e.message || e).slice(0, 80)); }
    finally { working = false; }
  }
  const ncoef = () => (aug ? mat[0].length - 1 : mat[0].length);
  async function autoStep() {
    const op = nextOp(mat, ncoef());
    if (!op) return drawSteps(status(mat, aug, assumed) || 'Already reduced.');
    await tryOp(op);
  }
  async function autoAll() {
    working = true;
    try {
      for (let n = 0; n < 40; n++) {
        const op = nextOp(mat, ncoef());
        if (!op) break;
        await push(op);
      }
      await drawSteps();
    } catch (e) { await drawSteps('Stopped: ' + String(e.message || e).slice(0, 80)); }
    finally { working = false; }
  }
  async function undo() {
    if (log.length > 1) {
      const gone = log.pop(); mat = log[log.length - 1].mat;
      if (gone.assume && !log.some((s) => s.assume === gone.assume)) assumed = assumed.filter((a) => a !== gone.assume);
    }
    await drawSteps();
  }

  function open() { rows = Math.min(3, maxR()); cols = Math.min(aug ? 4 : 3, maxC()); cells = []; drawEntry(); }
  function close() { const was = stage !== null; box.hidden = true; box.innerHTML = ''; stage = null; cells = []; if (was) onClose(); }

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
        if (k >= 0 && k < inputs.length - 1) inputs[k + 1].focus(); else if (!working) start();
      } else if (!working) {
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

  return { open, close, isOpen: () => stage !== null, key };
}

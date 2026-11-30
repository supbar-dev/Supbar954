// Adjoint (adjugate) of a square matrix, step by step: the minor and cofactor of every entry (with the
// matrix showing which row/column is crossed out), the cofactor matrix, its transpose = adj A, then
// det A by expansion along row 1 and A^-1 = adj A / det A.
// Entries may be numbers or expressions with letters; the arithmetic is done by the CAS (Giac).
//
//   createAdjoint(box, { onDone(items), onClose() }) -> { open(), close(), isOpen(), key(token) }
import katex from 'katex';
import { giac } from './engine.js';
import { norm, texOf } from './rowopsym.js';
import { getWizardLimits } from './wizard.js';
import { noKeyboard } from './touch.js';

const BS = String.fromCharCode(92);
const isZ = (e) => e === '0';
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const subs = (n) => String(n).split('').map((d) => SUBS[+d]).join('');

// ---- LaTeX pieces -------------------------------------------------------------------
const mat = (rows, env = 'bmatrix') => `${BS}begin{${env}}${rows.map((r) => r.join(' & ')).join(' ' + BS + BS + ' ')}${BS}end{${env}}`;
const color = (c, t) => `${BS}textcolor{${c}}{${t}}`;
const ORANGE = '#e8590c', BLUE = '#1769c9', GRAY = '#9aa0a9', GREEN = '#1e8e3e';
// put a term in brackets when it is a sum or negative, so products read correctly
const wrap = (t) => (/[+\-]/.test(t) ? `${BS}left(${t}${BS}right)` : t);

const giacMat = (rows) => `[${rows.map((r) => `[${r.join(',')}]`).join(',')}]`;
const texAll = (m) => Promise.all(m.map((r) => Promise.all(r.map(texOf))));

/** Work out every step. A = matrix of normalised Giac strings. */
async function buildSteps(A) {
  const n = A.length;
  const T = await texAll(A);                       // entry -> tex
  const steps = [];
  const sub = (i, j) => A.filter((_, r) => r !== i).map((row) => row.filter((_, c) => c !== j));
  const subT = (i, j) => T.filter((_, r) => r !== i).map((row) => row.filter((_, c) => c !== j));

  steps.push({ title: 'The matrix A', blocks: [`A = ${mat(T)}`], text: giacMat(A), tex: `A = ${mat(T)}` });

  // minors and cofactors
  const C = Array.from({ length: n }, () => Array(n).fill(null));
  const CT = Array.from({ length: n }, () => Array(n).fill(null));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const m = sub(i, j);
      let minor, expansion = '';
      if (n === 2) { minor = m[0][0]; }
      else if (n === 3) {
        minor = await norm(`det(${giacMat(m)})`);
        const mt = subT(i, j);
        expansion = `${wrap(mt[0][0])}${BS}cdot ${wrap(mt[1][1])} - ${wrap(mt[0][1])}${BS}cdot ${wrap(mt[1][0])} = `;
      } else minor = await norm(`det(${giacMat(m)})`);
      const sign = (i + j) % 2 === 0 ? 1 : -1;
      const cof = sign === 1 ? minor : await norm(`-(${minor})`);
      C[i][j] = cof; CT[i][j] = await texOf(cof);
      const mTex = await texOf(minor), cTex = CT[i][j];
      const det = `${BS}begin{vmatrix}${subT(i, j).map((r) => r.join(' & ')).join(' ' + BS + BS + ' ')}${BS}end{vmatrix}`;
      const sgn = sign === 1 ? '(+1)' : '(-1)';

      // A with the crossed-out row/column grey and the minor blue
      const hiA = mat(T.map((r, a) => r.map((t, b) => (a === i || b === j ? color(GRAY, t) : color(BLUE, t)))));
      // cofactor matrix so far
      const partial = mat(CT.map((r, a) => r.map((t, b) => (a === i && b === j ? color(ORANGE, t) : t === null ? `${BS}square` : t))));
      const line1 = `M_{${i + 1}${j + 1}} = ${det} = ${expansion}${mTex}`;
      const line2 = `C_{${i + 1}${j + 1}} = (-1)^{${i + 1}+${j + 1}} M_{${i + 1}${j + 1}} = ${sgn}${wrap(mTex)} = ${color(ORANGE, cTex)}`;
      steps.push({
        title: `Cofactor of a${subs(i + 1)}${subs(j + 1)}  (delete row ${i + 1} and column ${j + 1})`,
        blocks: [`A = ${hiA}`, `${BS}begin{aligned}${line1} ${BS}${BS} ${line2}${BS}end{aligned}`, `C ${BS}text{ so far} = ${partial}`],
        text: cof, tex: `${BS}begin{aligned}${line1} ${BS}${BS} ${line2}${BS}end{aligned}`,
      });
    }
  }

  const CTex = CT.map((r) => r.slice());
  steps.push({
    title: 'Cofactor matrix of A',
    note: 'C is the matrix made from the cofactors C_ij found in the steps above.',
    blocks: [`C = [C_{ij}] = ${mat(CTex)}`], text: giacMat(C), tex: `C = [C_{ij}] = ${mat(CTex)}`,
  });

  const adj = C[0].map((_, j) => C.map((row) => row[j]));
  const adjT = CTex[0].map((_, j) => CTex.map((row) => row[j]));
  steps.push({
    title: 'Adjoint of A  (transpose of C)',
    blocks: [`${BS}operatorname{adj}A = C^{T} = ${mat(adjT)}`],
    text: giacMat(adj), tex: `${BS}operatorname{adj}A = C^{T} = ${mat(adjT)}`,
  });

  // determinant by expansion along row 1, then the inverse
  const detA = await norm(`det(${giacMat(A)})`);
  const detTex = await texOf(detA);
  const terms = T[0].map((t, j) => `${wrap(t)}${BS}cdot ${wrap(CT[0][j])}`).join(' + ');
  const dLine = `${BS}det A = ${terms} = ${color(GREEN, detTex)}`;
  steps.push({ title: 'Determinant (expanding along row 1)', blocks: [dLine], text: detA, tex: dLine });

  if (isZ(detA)) {
    steps.push({ title: 'Inverse', blocks: [`${BS}det A = 0 ${BS}Rightarrow ${BS}text{ A is singular: it has no inverse}`], text: 'no inverse', tex: `${BS}det A = 0 ${BS}Rightarrow ${BS}text{ A is singular: it has no inverse}` });
  } else {
    const inv = [];
    for (const row of adj) inv.push(await Promise.all(row.map((e) => norm(`(${e})/(${detA})`))));
    const invT = await texAll(inv);
    const line = `A^{-1} = ${BS}frac{1}{${BS}det A}${BS}operatorname{adj}A = ${BS}frac{1}{${detTex}} ${mat(adjT)} = ${mat(invT)}`;
    steps.push({ title: 'Inverse  A⁻¹ = adj A / det A', blocks: [line], text: giacMat(inv), tex: line });
  }
  return steps;
}

// ---- dialog -----------------------------------------------------------------------------
export function createAdjoint(box, { onDone, onClose = () => {} }) {
  let stage = null;                  // 'entry' | 'steps'
  let size = 3, cells = [], steps = [], at = 0, working = false;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (label, fn, cls = 'xb') => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!working) fn(); }); return b; };
  const stepper = (label, fn) => { const b = el('button', 'wstep', label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); }); return b; };
  const maxN = () => getWizardLimits().maxMat;

  function drawEntry() {
    stage = 'entry';
    const keep = cells.map((r) => r.map((c) => c.value));
    box.hidden = false; box.innerHTML = '';
    box.append(el('div', 'wtitle', 'Adjoint of a matrix  ·  enter the matrix'));
    const form = el('div', 'wform');
    const grid = el('div', 'wgrid');
    grid.style.gridTemplateColumns = `repeat(${size}, 92px)`;
    cells = [];
    for (let i = 0; i < size; i++) {
      cells.push([]);
      for (let j = 0; j < size; j++) {
        const c = el('input', 'wcell sym'); c.type = 'text'; c.autocomplete = 'off'; c.spellcheck = false; noKeyboard(c);
        c.value = (keep[i] && keep[i][j]) || '';
        cells[i].push(c); grid.append(c);
      }
    }
    const dims = el('div', 'wdims');
    dims.append(el('span', '', 'size'), stepper('−', () => { if (size > 2) { size--; drawEntry(); } }), stepper('+', () => { if (size < Math.min(maxN(), 4)) { size++; drawEntry(); } }), el('span', '', `${size} × ${size}`));
    form.append(grid, dims, el('div', 'wnote', 'Square matrix. Entries may be numbers or expressions with letters (e.g. k, 2k+1). Empty = 0.'), el('div', 'rmsg', ''));
    box.append(form);
    const foot = el('div', 'wfoot');
    foot.append(btn('Example', example), btn('Random', random), btn('Cancel', close, 'wno'), btn('Start  ↵', start, 'wok'));
    box.append(foot);
    cells[0][0].focus();
  }
  function fill(vals) { vals.forEach((r, i) => r.forEach((v, j) => { if (cells[i] && cells[i][j]) cells[i][j].value = String(v); })); }
  function example() { size = Math.min(3, maxN()); drawEntry(); fill(size === 3 ? [[2, 1, 3], [0, -1, 4], [1, 2, 5]] : [[1, 2], [3, 4]]); }
  function random() { const r = () => Math.floor(Math.random() * 9) - 3; drawEntry(); fill(Array.from({ length: size }, () => Array.from({ length: size }, r))); }
  const note = (m) => { const x = box.querySelector('.rmsg'); if (x) x.textContent = m; };

  async function start() {
    working = true; note('Working out the steps…');
    try {
      const A = await Promise.all(cells.map((row) => Promise.all(row.map(async (c) => {
        try { const v = await norm(c.value.trim() || '0'); c.classList.remove('bad'); return v; } catch { c.classList.add('bad'); return null; }
      }))));
      if (A.some((r) => r.some((e) => e == null))) { note('Some entries are not valid expressions.'); cells.flat().find((c) => c.classList.contains('bad'))?.focus(); return; }
      steps = await buildSteps(A); at = 0;
      drawSteps();
    } catch (e) { note('Could not work that out: ' + String(e.message || e).slice(0, 80)); }
    finally { working = false; }
  }

  function drawSteps() {
    stage = 'steps';
    box.hidden = false; box.innerHTML = '';
    box.append(el('div', 'wtitle', 'Adjoint of a matrix  ·  step by step'));
    const form = el('div', 'wform');
    const s = steps[at];
    form.append(el('div', 'adjprog', `Step ${at + 1} of ${steps.length}  ·  ${s.title}`));
    if (s.note) form.append(el('div', 'adjnote', s.note));
    for (const b of s.blocks) {
      const d = el('div', 'rmat adjblock');
      try { katex.render(b, d, { throwOnError: true, displayMode: true }); } catch { d.textContent = b; }
      form.append(d);
    }
    box.append(form);
    const foot = el('div', 'wfoot rfoot');
    foot.append(
      btn('◂ Back', () => { if (at > 0) { at--; drawSteps(); } }),
      btn('Next ▸', next),
      btn('Show all', () => { at = steps.length - 1; drawSteps(); }),
      btn('Restart', () => { at = 0; drawSteps(); }),
      btn('Edit matrix', drawEntry),
      btn('Send to history', send, 'wok'), btn('Close', close, 'wno'),
    );
    box.append(foot);
  }
  const next = () => { if (at < steps.length - 1) { at++; drawSteps(); } };

  function send() {
    // one history line per step up to the one being shown
    const items = steps.slice(0, at + 1).map((st, i) => ({ input: i === 0 ? 'Adjoint of A' : st.title, text: st.text, tex: st.tex }));
    close();
    onDone(items);
  }

  function open() { size = Math.min(3, maxN()); cells = []; drawEntry(); }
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
      } else next();
      return true;
    }
    if (tok === 'UP' || tok === 'DOWN') {
      if (stage === 'steps') { if (tok === 'DOWN') next(); else if (at > 0) { at--; drawSteps(); } return true; }
      const inputs = [...box.querySelectorAll('input.wcell')];
      const k = inputs.indexOf(document.activeElement);
      inputs[Math.min(inputs.length - 1, Math.max(0, k + (tok === 'DOWN' ? 1 : -1)))]?.focus();
      return true;
    }
    return false;
  }

  return { open, close, isOpen: () => stage !== null, key };
}

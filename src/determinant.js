// Determinant of a square matrix, step by step, by cofactor expansion along a row or column
// (the method behind the adjoint in the STPM 954 syllabus, 3.1 Matrices): 2x2 uses ad - bc;
// a larger matrix is expanded along the row/column with the most zeros (or the one you choose),
// each term a_ij * C_ij is worked out with its minor, then the terms are added.
// Entries may be numbers or expressions with letters; arithmetic is done by the CAS (Giac).
//
//   createDeterminant(box, { onDone(items), onClose() }) -> { open(), close(), isOpen(), key(token) }
import katex from 'katex';
import { norm, texOf } from './rowopsym.js';
import { getWizardLimits } from './wizard.js';
import { noKeyboard } from './touch.js';

const BS = String.fromCharCode(92);
const isZ = (e) => e === '0';
const isNum = (e) => /^-?\d+(\/\d+)?$/.test(e);
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const subs = (n) => String(n).split('').map((d) => SUBS[+d]).join('');

const mat = (rows, env = 'bmatrix') => `${BS}begin{${env}}${rows.map((r) => r.join(' & ')).join(' ' + BS + BS + ' ')}${BS}end{${env}}`;
const color = (c, t) => `${BS}textcolor{${c}}{${t}}`;
const ORANGE = '#e8590c', BLUE = '#1769c9', GRAY = '#9aa0a9', GREEN = '#1e8e3e';
const wrap = (t) => (/[+\-]/.test(t) ? `${BS}left(${t}${BS}right)` : t);
const giacMat = (rows) => `[${rows.map((r) => `[${r.join(',')}]`).join(',')}]`;
const texAll = (m) => Promise.all(m.map((r) => Promise.all(r.map(texOf))));

/** the row/column with the most zeros: { type, idx, zeros } */
function bestLine(A) {
  const n = A.length;
  let best = { type: 'row', idx: 0, zeros: -1 };
  for (let k = 0; k < n; k++) {
    const rz = A[k].filter(isZ).length, cz = A.filter((r) => isZ(r[k])).length;
    if (rz > best.zeros) best = { type: 'row', idx: k, zeros: rz };
    if (cz > best.zeros) best = { type: 'col', idx: k, zeros: cz };
  }
  return best;
}


/** Sarrus' rule (3 x 3): write c1, c2 again after c3, add the three down-right diagonal products
 *  (sum1), add the three up-right ones (sum2), det = sum1 - sum2. */
async function sarrusSteps(A, T, detA, detTex, steps) {
  const ext = T.map((r) => [...r, r[0], r[1]]);          // tex, 3 x 5
  const extA = A.map((r) => [...r, r[0], r[1]]);         // Giac text, 3 x 5
  const arr = (cell) => `${BS}begin{array}{ccc|cc}${ext.map((r, i) => r.map((t, k) => cell(i, k, t)).join(' & ')).join(' ' + BS + BS + ' ')}${BS}end{array}`;
  const DCOL = [BLUE, '#7b3fc4', '#0b8f8c'];
  const down = [0, 1, 2].map((s) => [[0, s], [1, s + 1], [2, s + 2]]);
  const up = [0, 1, 2].map((s) => [[2, s], [1, s + 1], [0, s + 2]]);

  steps.push({
    title: 'Write columns c₁ and c₂ again after c₃',
    note: 'The matrix now has 5 columns: the two extra columns (orange) are copies of c₁ and c₂.',
    blocks: [`${BS}text{c}_1 ${BS}text{ and } ${BS}text{c}_2 ${BS}text{ repeated:}${BS}quad ${arr((i, k, t) => (k >= 3 ? color(ORANGE, t) : t))}`],
    text: 'columns c1 and c2 repeated', tex: `${BS}text{Repeat c}_1 ${BS}text{ and c}_2 ${BS}text{ after c}_3`,
  });

  async function pass(diags, name, title, note) {
    const prods = [], lines = [];
    const colourOf = new Map();
    diags.forEach((d, n) => d.forEach(([r, c]) => colourOf.set(`${r},${c}`, DCOL[n])));
    for (let n = 0; n < 3; n++) {
      const cs = diags[n];
      const p = await norm(cs.map(([r, c]) => `(${extA[r][c]})`).join('*'));
      const pT = await texOf(p);
      prods.push(p);
      lines.push(`p_{${n + 1}} = ${cs.map(([r, c]) => wrap(ext[r][c])).join(`${BS}cdot `)} = ${color(DCOL[n], pT)}`);
    }
    const sum = await norm(prods.map((p) => `(${p})`).join('+'));
    const sumT = await texOf(sum);
    const pTs = await Promise.all(prods.map(texOf));
    const sumLine = `${BS}text{${name}} = p_1 + p_2 + p_3 = ${pTs.map((t, k) => (k === 0 ? wrap(t) : `+ ${wrap(t)}`)).join(' ')} = ${color(GREEN, sumT)}`;
    const block = `${BS}begin{aligned}${lines.join(' ' + BS + BS + ' ')} ${BS}${BS} ${sumLine}${BS}end{aligned}`;
    steps.push({ title, note, blocks: [arr((i, k, t) => (colourOf.has(`${i},${k}`) ? color(colourOf.get(`${i},${k}`), t) : color(GRAY, t))), block], text: sum, tex: block });
    return { sum, sumT };
  }
  const s1 = await pass(down, 'sum}_1{', 'Multiply down the diagonals  (top to bottom) and add:  sum₁', 'Each diagonal runs from the top-left towards the bottom-right and takes three numbers.');
  const s2 = await pass(up, 'sum}_2{', 'Multiply up the diagonals  (bottom to top) and add:  sum₂', 'Each diagonal runs from the bottom-left towards the top-right and takes three numbers.');
  const f = `${BS}det A = ${BS}text{sum}_1 - ${BS}text{sum}_2 = ${wrap(s1.sumT)} - ${wrap(s2.sumT)} = ${color(GREEN, detTex)}`;
  steps.push({ title: 'det A = sum₁ − sum₂', blocks: [f], text: detA, tex: f });
}

async function buildSteps(A, choice, method) {
  const n = A.length;
  const T = await texAll(A);
  const steps = [];
  const detA = await norm(`det(${giacMat(A)})`);
  const detTex = await texOf(detA);
  steps.push({ title: 'The matrix A', blocks: [`A = ${mat(T)}`], text: giacMat(A), tex: `A = ${mat(T)}` });

  if (n === 1) {
    steps.push({ title: 'Determinant', blocks: [`${BS}det A = ${color(GREEN, detTex)}`], text: detA, tex: `${BS}det A = ${detTex}` });
  } else if (n === 2) {
    const f = `${BS}det A = ${BS}begin{vmatrix}${T.map((r) => r.join(' & ')).join(' ' + BS + BS + ' ')}${BS}end{vmatrix} = ${wrap(T[0][0])}${BS}cdot ${wrap(T[1][1])} - ${wrap(T[0][1])}${BS}cdot ${wrap(T[1][0])} = ${color(GREEN, detTex)}`;
    steps.push({ title: 'Determinant of a 2 × 2 matrix:  ad − bc', blocks: [f], text: detA, tex: f });
  } else if (n === 3 && method === 'sarrus') {
    await sarrusSteps(A, T, detA, detTex, steps);
  } else {
    const line = choice.type === 'best' ? bestLine(A) : { type: choice.type, idx: choice.idx, zeros: 0 };
    if (choice.type !== 'best') line.zeros = line.type === 'row' ? A[line.idx].filter(isZ).length : A.filter((r) => isZ(r[line.idx])).length;
    const pos = Array.from({ length: n }, (_, k) => (line.type === 'row' ? [line.idx, k] : [k, line.idx]));
    const name = `${line.type} ${line.idx + 1}`;
    const inLine = (a, b) => (line.type === 'row' ? a === line.idx : b === line.idx);

    // 2. which row/column, with the sign pattern
    const signs = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => ((a + b) % 2 === 0 ? '+' : '-')));
    const hiA = mat(T.map((r, a) => r.map((t, b) => (inLine(a, b) ? color(ORANGE, t) : t))));
    const hiS = mat(signs.map((r, a) => r.map((s, b) => (inLine(a, b) ? color(ORANGE, s) : color(GRAY, s)))));
    const why = line.zeros > 0 && choice.type === 'best' ? `${name} has the most zeros (${line.zeros}), so it needs the fewest terms.` : `Expanding along ${name}.`;
    steps.push({
      title: `Expand along ${name}`, note: why,
      blocks: [`A = ${hiA}`, `${BS}text{signs } (-1)^{i+j} = ${hiS}`],
      text: `expand along ${name}`, tex: `${BS}text{Expand along ${name}}`,
    });

    // 3. one term per entry of the chosen line
    const terms = [], termTex = [];
    for (const [i, j] of pos) {
      const a = A[i][j], aT = T[i][j];
      const label = `a${subs(i + 1)}${subs(j + 1)}`;
      if (isZ(a)) {
        terms.push('0'); termTex.push('0');
        steps.push({
          title: `Term from ${label} = 0`, note: `${label} = 0, so this term is 0 and no minor is needed.`,
          blocks: [`a_{${i + 1}${j + 1}}C_{${i + 1}${j + 1}} = 0 ${BS}cdot C_{${i + 1}${j + 1}} = 0`],
          text: '0', tex: `a_{${i + 1}${j + 1}}C_{${i + 1}${j + 1}} = 0`,
        });
        continue;
      }
      const m = A.filter((_, r) => r !== i).map((row) => row.filter((_, c) => c !== j));
      const mT = T.filter((_, r) => r !== i).map((row) => row.filter((_, c) => c !== j));
      const minor = await norm(`det(${giacMat(m)})`);
      const minorTex = await texOf(minor);
      const sign = (i + j) % 2 === 0 ? 1 : -1;
      const cof = sign === 1 ? minor : await norm(`-(${minor})`);
      const cofTex = await texOf(cof);
      const term = await norm(`(${a})*(${cof})`);
      const termT = await texOf(term);
      terms.push(term); termTex.push(termT);
      const expansion = n === 3 ? `${wrap(mT[0][0])}${BS}cdot ${wrap(mT[1][1])} - ${wrap(mT[0][1])}${BS}cdot ${wrap(mT[1][0])} = ` : '';
      const vm = `${BS}begin{vmatrix}${mT.map((r) => r.join(' & ')).join(' ' + BS + BS + ' ')}${BS}end{vmatrix}`;
      const cross = mat(T.map((r, x) => r.map((t, y) => (x === i || y === j ? color(GRAY, t) : color(BLUE, t)))));
      const l1 = `M_{${i + 1}${j + 1}} = ${vm} = ${expansion}${minorTex}`;
      const l2 = `C_{${i + 1}${j + 1}} = (-1)^{${i + 1}+${j + 1}}M_{${i + 1}${j + 1}} = ${sign === 1 ? '(+1)' : '(-1)'}${wrap(minorTex)} = ${cofTex}`;
      const l3 = `a_{${i + 1}${j + 1}}C_{${i + 1}${j + 1}} = ${wrap(aT)}${BS}cdot ${wrap(cofTex)} = ${color(ORANGE, termT)}`;
      steps.push({
        title: `Term from ${label}  (delete row ${i + 1} and column ${j + 1})`,
        blocks: [`A = ${cross}`, `${BS}begin{aligned}${l1} ${BS}${BS} ${l2} ${BS}${BS} ${l3}${BS}end{aligned}`],
        text: term, tex: `${BS}begin{aligned}${l1} ${BS}${BS} ${l2} ${BS}${BS} ${l3}${BS}end{aligned}`,
      });
    }

    // 4. add the terms
    const sym = pos.map(([i, j]) => `a_{${i + 1}${j + 1}}C_{${i + 1}${j + 1}}`).join(' + ');
    const sum = `${BS}det A = ${sym} = ${termTex.map((t, k) => (k === 0 ? t : /^-/.test(t) ? `- ${t.slice(1)}` : `+ ${t}`)).join(' ')} = ${color(GREEN, detTex)}`;
    steps.push({ title: 'Add the terms', blocks: [sum], text: detA, tex: sum });
  }

  // conclusion (syllabus: a matrix is invertible only if its determinant is non-zero)
  let verdict;
  if (isZ(detA)) verdict = `${BS}det A = 0 ${BS}Rightarrow ${BS}text{ A is singular (no inverse)}`;
  else if (isNum(detA)) verdict = `${BS}det A = ${detTex} ${BS}neq 0 ${BS}Rightarrow ${BS}text{ A is invertible}`;
  else verdict = `${BS}det A = ${detTex}: ${BS}text{ A is invertible when this is not } 0`;
  steps.push({ title: 'Conclusion', blocks: [verdict], text: detA, tex: verdict });
  return steps;
}

// ---- dialog -------------------------------------------------------------------------------
export function createDeterminant(box, { onDone, onClose = () => {} }) {
  let stage = null;
  let size = 3, cells = [], steps = [], at = 0, working = false, along = 'best', method = 'sarrus';

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (label, fn, cls = 'xb') => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!working) fn(); }); return b; };
  const stepper = (label, fn) => { const b = el('button', 'wstep', label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); }); return b; };
  const maxN = () => Math.min(getWizardLimits().maxMat, 4);

  function drawEntry() {
    stage = 'entry';
    const keep = cells.map((r) => r.map((c) => c.value));
    box.hidden = false; box.innerHTML = '';
    box.append(el('div', 'wtitle', 'Determinant  ·  enter the matrix'));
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
    dims.append(el('span', '', 'size'), stepper('−', () => { if (size > 2) { size--; drawEntry(); } }), stepper('+', () => { if (size < maxN()) { size++; drawEntry(); } }), el('span', '', `${size} × ${size}`));
    // method: Sarrus' rule (3 x 3 only) or cofactor expansion
    const methRow = el('div', 'rop');
    const msel = el('select', 'rsel');
    for (const [v, l] of [['sarrus', "Sarrus' rule  (repeat two columns)"], ['cof', 'Cofactor expansion']]) { const o = el('option', '', l); o.value = v; msel.append(o); }
    msel.value = method;
    msel.addEventListener('change', () => { method = msel.value; drawEntry(); });
    methRow.append(el('span', 'rname', 'Method'), msel);
    const useCof = size > 3 || method === 'cof';
    const sel = el('select', 'rsel');
    const opts = [['best', 'the row/column with most zeros']];
    for (let k = 0; k < size; k++) opts.push([`row${k}`, `row ${k + 1}`]);
    for (let k = 0; k < size; k++) opts.push([`col${k}`, `column ${k + 1}`]);
    for (const [v, l] of opts) { const o = el('option', '', l); o.value = v; sel.append(o); }
    sel.value = opts.some(([v]) => v === along) ? along : 'best';
    sel.addEventListener('change', () => { along = sel.value; });
    const alongRow = el('div', 'rop'); alongRow.append(el('span', 'rname', 'Expand along'), sel);
    if (size === 2) alongRow.append(el('span', 'wnote', '(a 2 × 2 uses ad − bc)'));
    form.append(grid, dims);
    if (size === 3) form.append(methRow);
    if (size > 2 && useCof) form.append(alongRow);
    form.append(el('div', 'wnote', 'Entries may be numbers or expressions with letters (e.g. k, 2k+1). Empty = 0.'), el('div', 'rmsg', ''));
    box.append(form);
    const foot = el('div', 'wfoot');
    foot.append(btn('Example', example), btn('Random', random), btn('Cancel', close, 'wno'), btn('Start  ↵', start, 'wok'));
    box.append(foot);
    cells[0][0].focus();
  }
  function fill(vals) { vals.forEach((r, i) => r.forEach((v, j) => { if (cells[i] && cells[i][j]) cells[i][j].value = String(v); })); }
  function example() { size = Math.min(3, maxN()); drawEntry(); fill(size === 3 ? [[2, 0, 3], [1, -1, 4], [0, 2, 5]] : [[1, 2], [3, 4]]); }
  function random() { const r = () => (Math.random() < 0.25 ? 0 : Math.floor(Math.random() * 9) - 3); drawEntry(); fill(Array.from({ length: size }, () => Array.from({ length: size }, r))); }
  const note = (m) => { const x = box.querySelector('.rmsg'); if (x) x.textContent = m; };

  async function start() {
    working = true; note('Working out the steps…');
    try {
      const A = await Promise.all(cells.map((row) => Promise.all(row.map(async (c) => {
        try { const v = await norm(c.value.trim() || '0'); c.classList.remove('bad'); return v; } catch { c.classList.add('bad'); return null; }
      }))));
      if (A.some((r) => r.some((e) => e == null))) { note('Some entries are not valid expressions.'); cells.flat().find((c) => c.classList.contains('bad'))?.focus(); return; }
      const choice = along === 'best' ? { type: 'best' } : { type: along.startsWith('row') ? 'row' : 'col', idx: Number(along.slice(3)) };
      steps = await buildSteps(A, choice, method); at = 0;
      drawSteps();
    } catch (e) { note('Could not work that out: ' + String(e.message || e).slice(0, 80)); }
    finally { working = false; }
  }

  function drawSteps() {
    stage = 'steps';
    box.hidden = false; box.innerHTML = '';
    box.append(el('div', 'wtitle', 'Determinant  ·  step by step'));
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
    const items = steps.slice(0, at + 1).map((st, i) => ({ input: i === 0 ? 'Determinant of A' : st.title, text: st.text, tex: st.tex }));
    close();
    onDone(items);
  }

  function open() { size = Math.min(3, maxN()); cells = []; drawEntry(); }
  function close() { const was = stage !== null; box.hidden = true; box.innerHTML = ''; stage = null; cells = []; if (was) onClose(); }

  box.addEventListener('keydown', (e) => {
    if (!stage) return;
    if (e.key === 'Enter' && e.target.tagName !== 'SELECT') { e.preventDefault(); e.stopPropagation(); key('ENTER'); }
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

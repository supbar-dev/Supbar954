// Topic 3: determinant (Sarrus' rule or cofactor expansion) and adjoint, step by step, plus the compact
// determinant / cofactor working that the "solve with the inverse" and Cramer's rule wizards show.
// Entries may be numbers or expressions with letters; the arithmetic is done by the CAS (Giac).
import {
  BS, GREEN, ORANGE, BLUE, color, wrap, isZ, isRat, norm, texOf, mat, sel, lines, matTexOf, texRows, parseMat, giacMat, joinTerms,
} from './common.js';

const GRAY = '#9aa0a9';
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const subs = (n) => String(n).split('').map((d) => SUBS[+d]).join('');
const pm = (rows) => matTexOf(rows);
const vm = (rows) => matTexOf(rows, 'vmatrix');
const without = (m, i, j) => m.filter((_, r) => r !== i).map((row) => row.filter((_, c) => c !== j));
const sub = (i, j) => `{${i + 1}${j + 1}}`;
/** ad − bc written out, for a 2 × 2 given as LaTeX entries */
const cross = (t) => `${wrap(t[0][0])}${BS}cdot ${wrap(t[1][1])} - ${wrap(t[0][1])}${BS}cdot ${wrap(t[1][0])}`;

const detOf = async (m) => (m.length ? norm(`det(${giacMat(m)})`) : '1');

async function squareMatrix(src) {
  const A = await parseMat(src);
  const n = A.length;
  if (A.some((r) => r.length !== n)) throw new Error('The matrix must be square: the same number of rows and columns.');
  if (n < 2 || n > 4) throw new Error('Use a square matrix from 2 × 2 to 4 × 4.');
  return A;
}

/** the row/column with the most zeros: { type, idx, zeros } */
function bestLine(A) {
  let best = { type: 'row', idx: 0, zeros: -1 };
  for (let k = 0; k < A.length; k++) {
    const rz = A[k].filter(isZ).length, cz = A.filter((r) => isZ(r[k])).length;
    if (rz > best.zeros) best = { type: 'row', idx: k, zeros: rz };
    if (cz > best.zeros) best = { type: 'col', idx: k, zeros: cz };
  }
  return best;
}
const positions = (line, n) => Array.from({ length: n }, (_, k) => (line.type === 'row' ? [line.idx, k] : [k, line.idx]));

// ---- compact working, for use inside other wizards ----------------------------------------------------------------
/** one aligned block showing how det M is worked out. name: LaTeX on the left; shown: entries to display (may be coloured) */
export async function detWorking(M, name, shown) {
  const n = M.length;
  const T = await texRows(M);
  const det = await detOf(M);
  const detTex = await texOf(det);
  const out = [];
  const head = `${name} &= ${vm(shown || T)}`;
  if (n === 1) out.push(`${head} = ${color(GREEN, detTex)}`);
  else if (n === 2) out.push(head, `&= ${cross(T)}`, `&= ${color(GREEN, detTex)}`);
  else {
    const symbolic = [], valued = [];
    for (const [i, j] of positions(bestLine(M), n)) {
      if (isZ(M[i][j])) continue;
      const mT = without(T, i, j);
      const minor = await texOf(await detOf(without(M, i, j)));
      const sg = (i + j) % 2 ? '-' : '+';
      const lead = symbolic.length ? `${sg} ` : (sg === '-' ? '-' : '');
      symbolic.push(`${lead}${wrap(T[i][j])}${vm(mT)}`);
      valued.push(`${lead}${wrap(T[i][j])}${BS}left(${n === 3 ? cross(mT) : minor}${BS}right)`);
    }
    out.push(head);
    if (symbolic.length) out.push(`&= ${symbolic.join(' ')}`, `&= ${valued.join(' ')}`);
    out.push(`&= ${color(GREEN, detTex)}`);
  }
  return { det, detTex, block: lines(out) };
}

/** the cofactors of every entry (one block), the cofactor matrix C and its transpose */
export async function cofactorWorking(A) {
  const n = A.length;
  const T = await texRows(A);
  const C = [], rows = [];
  for (let i = 0; i < n; i++) {
    C.push([]);
    const cells = [];
    for (let j = 0; j < n; j++) {
      const minor = await detOf(without(A, i, j));
      const cof = (i + j) % 2 ? await norm(`-(${minor})`) : minor;
      C[i].push(cof);
      const m = without(T, i, j);
      const body = n === 2 ? wrap(m[0][0]) : vm(m);
      cells.push(`C_${sub(i, j)} = ${(i + j) % 2 ? '-' : '+'}${body} = ${color(ORANGE, await texOf(cof))}`);
    }
    rows.push(cells.join(' & '));
  }
  const adj = C[0].map((_, j) => C.map((r) => r[j]));
  const block = `${BS}begin{array}{${'l'.repeat(n)}}${rows.join(` ${BS}${BS}[8pt] `)}${BS}end{array}`;
  return { C, adj, CT: await texRows(C), adjT: await texRows(adj), block };
}

// ---- determinant wizard ---------------------------------------------------------------------------------------------
/** Sarrus' rule (3 x 3): write c1, c2 again after c3, add the three down-right diagonal products (sum1),
 *  add the three up-right ones (sum2), det = sum1 - sum2. */
async function sarrusSteps(A, T, detA, detTex, steps) {
  const ext = T.map((r) => [...r, r[0], r[1]]);          // tex, 3 x 5
  const extA = A.map((r) => [...r, r[0], r[1]]);         // Giac text, 3 x 5
  const arr = (cell) => `${BS}begin{array}{ccc|cc}${ext.map((r, i) => r.map((t, k) => cell(i, k, t)).join(' & ')).join(` ${BS}${BS} `)}${BS}end{array}`;
  const DCOL = [BLUE, '#7b3fc4', '#0b8f8c'];
  const down = [0, 1, 2].map((s) => [[0, s], [1, s + 1], [2, s + 2]]);
  const up = [0, 1, 2].map((s) => [[2, s], [1, s + 1], [0, s + 2]]);

  steps.push({
    title: 'Write columns c₁ and c₂ again after c₃',
    note: 'The matrix now has 5 columns: the two extra columns (orange) are copies of c₁ and c₂.',
    blocks: [arr((i, k, t) => (k >= 3 ? color(ORANGE, t) : t))],
    text: 'columns c1 and c2 repeated',
  });

  async function pass(diags, name, title, note) {
    const prods = [], working = [];
    const colourOf = new Map();
    diags.forEach((d, n) => d.forEach(([r, c]) => colourOf.set(`${r},${c}`, DCOL[n])));
    for (let n = 0; n < 3; n++) {
      const p = await norm(diags[n].map(([r, c]) => `(${extA[r][c]})`).join('*'));
      prods.push(p);
      working.push(`p_{${n + 1}} &= ${diags[n].map(([r, c]) => wrap(ext[r][c])).join(`${BS}cdot `)} = ${color(DCOL[n], await texOf(p))}`);
    }
    const sum = await norm(prods.map((p) => `(${p})`).join('+'));
    const sumT = await texOf(sum);
    const pTs = await Promise.all(prods.map(texOf));
    working.push(`${BS}text{sum}_{${name}} &= p_1 + p_2 + p_3 = ${pTs.map((t, k) => (k === 0 ? wrap(t) : `+ ${wrap(t)}`)).join(' ')} = ${color(GREEN, sumT)}`);
    steps.push({ title, note, blocks: [arr((i, k, t) => (colourOf.has(`${i},${k}`) ? color(colourOf.get(`${i},${k}`), t) : color(GRAY, t))), lines(working)], text: sum });
    return sumT;
  }
  const s1 = await pass(down, '1', 'Multiply down the diagonals and add: sum₁', 'Each diagonal runs from the top-left towards the bottom-right and takes three numbers.');
  const s2 = await pass(up, '2', 'Multiply up the diagonals and add: sum₂', 'Each diagonal runs from the bottom-left towards the top-right and takes three numbers.');
  steps.push({ title: 'det A = sum₁ − sum₂', blocks: [`${BS}det A = ${BS}text{sum}_1 - ${BS}text{sum}_2 = ${wrap(s1)} - ${wrap(s2)} = ${color(GREEN, detTex)}`], text: detA });
}

/** cofactor expansion along one row or column, one term per step */
async function cofactorSteps(A, T, detA, detTex, along, steps) {
  const n = A.length;
  let line = bestLine(A);
  if (along !== 'best') {
    const type = along.startsWith('row') ? 'row' : 'col', idx = Number(along.slice(3)) - 1;
    if (idx >= n) throw new Error(`The matrix has no ${type === 'row' ? 'row' : 'column'} ${idx + 1}.`);
    line = { type, idx };
  }
  const name = `${line.type === 'row' ? 'row' : 'column'} ${line.idx + 1}`;
  const inLine = (a, b) => (line.type === 'row' ? a === line.idx : b === line.idx);
  const signs = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => ((a + b) % 2 === 0 ? '+' : '-')));
  const why = along === 'best' && line.zeros > 0 ? `${name[0].toUpperCase()}${name.slice(1)} has the most zeros (${line.zeros}), so it needs the fewest terms.` : `Expanding along ${name}.`;
  steps.push({
    title: `Expand along ${name}`, note: why,
    blocks: [`A = ${pm(T.map((r, a) => r.map((t, b) => (inLine(a, b) ? color(ORANGE, t) : t))))}`, `${BS}text{signs } (-1)^{i+j}: ${pm(signs.map((r, a) => r.map((s, b) => color(inLine(a, b) ? ORANGE : GRAY, s))))}`],
    text: `expand along ${name}`,
  });

  const termTex = [];
  for (const [i, j] of positions(line, n)) {
    const label = `a${subs(i + 1)}${subs(j + 1)}`;
    if (isZ(A[i][j])) {
      termTex.push('0');
      steps.push({ title: `Term from ${label} = 0`, note: `${label} = 0, so this term is 0 and no minor is needed.`, blocks: [`a_${sub(i, j)}C_${sub(i, j)} = 0 ${BS}cdot C_${sub(i, j)} = 0`], text: '0' });
      continue;
    }
    const mT = without(T, i, j);
    const minor = await detOf(without(A, i, j));
    const minorTex = await texOf(minor);
    const odd = (i + j) % 2 === 1;
    const cof = odd ? await norm(`-(${minor})`) : minor;
    const cofTex = await texOf(cof);
    const term = await norm(`(${A[i][j]})*(${cof})`);
    const termT = await texOf(term);
    termTex.push(termT);
    steps.push({
      title: `Term from ${label}  (delete row ${i + 1} and column ${j + 1})`,
      blocks: [
        `A = ${pm(T.map((r, x) => r.map((t, y) => color(x === i || y === j ? GRAY : BLUE, t))))}`,
        lines([
          `M_${sub(i, j)} &= ${vm(mT)} = ${n === 3 ? `${cross(mT)} = ` : ''}${minorTex}`,
          `C_${sub(i, j)} &= (-1)^{${i + 1}+${j + 1}}M_${sub(i, j)} = ${odd ? '(-1)' : '(+1)'}${wrap(minorTex)} = ${cofTex}`,
          `a_${sub(i, j)}C_${sub(i, j)} &= ${wrap(T[i][j])}${BS}cdot ${wrap(cofTex)} = ${color(ORANGE, termT)}`,
        ]),
      ],
      text: term,
    });
  }
  const sym = positions(line, n).map(([i, j]) => `a_${sub(i, j)}C_${sub(i, j)}`).join(' + ');
  steps.push({ title: 'Add the terms', blocks: [`${BS}det A = ${sym} = ${joinTerms(termTex)} = ${color(GREEN, detTex)}`], text: detA });
}

async function determinant(v) {
  const A = await squareMatrix(v.a);
  const n = A.length;
  const T = await texRows(A);
  const detA = await detOf(A);
  const detTex = await texOf(detA);
  const steps = [{ title: 'The matrix A', blocks: [`A = ${pm(T)}`], text: giacMat(A) }];
  if (n === 2) steps.push({ title: 'Determinant of a 2 × 2 matrix: ad − bc', blocks: [`${BS}det A = ${vm(T)} = ${cross(T)} = ${color(GREEN, detTex)}`], text: detA });
  else if (n === 3 && v.method !== 'cof') await sarrusSteps(A, T, detA, detTex, steps);
  else await cofactorSteps(A, T, detA, detTex, v.along || 'best', steps);

  // syllabus: a matrix is invertible only if its determinant is non-zero
  let verdict;
  if (isZ(detA)) verdict = `${BS}det A = 0 ${BS}Rightarrow ${BS}text{ A is singular (no inverse)}`;
  else if (isRat(detA)) verdict = `${BS}det A = ${detTex} ${BS}neq 0 ${BS}Rightarrow ${BS}text{ A is invertible}`;
  else verdict = `${BS}det A = ${detTex}: ${BS}text{ A is invertible when this is not } 0`;
  steps.push({ title: 'Conclusion', blocks: [verdict], text: detA });
  return steps;
}

// ---- adjoint wizard -------------------------------------------------------------------------------------------------
async function adjoint(v) {
  const A = await squareMatrix(v.a);
  const n = A.length;
  const T = await texRows(A);
  const steps = [{ title: 'The matrix A', blocks: [`A = ${pm(T)}`], text: giacMat(A) }];
  const C = Array.from({ length: n }, () => Array(n).fill(null));
  const CT = Array.from({ length: n }, () => Array(n).fill(null));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const mT = without(T, i, j);
      const minor = n === 2 ? without(A, i, j)[0][0] : await detOf(without(A, i, j));
      const odd = (i + j) % 2 === 1;
      C[i][j] = odd ? await norm(`-(${minor})`) : minor;
      CT[i][j] = await texOf(C[i][j]);
      const mTex = await texOf(minor);
      const soFar = pm(CT.map((r, a) => r.map((t, b) => (a === i && b === j ? color(ORANGE, t) : t === null ? `${BS}square` : t))));
      steps.push({
        title: `Cofactor of a${subs(i + 1)}${subs(j + 1)}  (delete row ${i + 1} and column ${j + 1})`,
        blocks: [
          `A = ${pm(T.map((r, a) => r.map((t, b) => color(a === i || b === j ? GRAY : BLUE, t))))}`,
          lines([
            `M_${sub(i, j)} &= ${vm(mT)} = ${n === 3 ? `${cross(mT)} = ` : ''}${mTex}`,
            `C_${sub(i, j)} &= (-1)^{${i + 1}+${j + 1}} M_${sub(i, j)} = ${odd ? '(-1)' : '(+1)'}${wrap(mTex)} = ${color(ORANGE, CT[i][j])}`,
          ]),
          `C ${BS}text{ so far} = ${soFar}`,
        ],
        text: C[i][j],
      });
    }
  }
  steps.push({ title: 'Cofactor matrix of A', note: 'C is the matrix made from the cofactors found in the steps above.', blocks: [`C = ${pm(CT)}`], text: giacMat(C) });
  const adj = C[0].map((_, j) => C.map((row) => row[j]));
  const adjT = CT[0].map((_, j) => CT.map((row) => row[j]));
  steps.push({ title: 'Adjoint of A  (transpose of C)', blocks: [`${BS}operatorname{adj}A = C^{T} = ${color(GREEN, pm(adjT))}`], text: giacMat(adj) });

  const detA = await detOf(A);
  const detTex = await texOf(detA);
  const terms = T[0].map((t, j) => `${wrap(t)}${BS}cdot ${wrap(CT[0][j])}`).join(' + ');
  steps.push({ title: 'Determinant (expanding along row 1)', blocks: [`${BS}det A = ${terms} = ${color(GREEN, detTex)}`], text: detA });
  if (isZ(detA)) {
    steps.push({ title: 'Inverse', blocks: [`${BS}det A = 0 ${BS}Rightarrow ${BS}text{ A is singular: it has no inverse}`], text: 'no inverse' });
  } else {
    const inv = [];
    for (const row of adj) inv.push(await Promise.all(row.map((e) => norm(`(${e})/(${detA})`))));
    steps.push({ title: 'Inverse  A⁻¹ = adj A / det A', blocks: [`A^{-1} = ${BS}frac{1}{${BS}det A}${BS}operatorname{adj}A = ${BS}frac{1}{${detTex}} ${pm(adjT)} = ${color(GREEN, pm(await texRows(inv)))}`], text: giacMat(inv) });
  }
  return steps;
}

const MATRIX = mat('a', 'Matrix A  (square)', { rows: 3, cols: 3, square: true, hint: 'Choose the size, then type each entry. Letters such as k are allowed.' });
const ALONG = [['best', 'the row or column with most zeros'], ['row1', 'row 1'], ['row2', 'row 2'], ['row3', 'row 3'], ['row4', 'row 4'], ['col1', 'column 1'], ['col2', 'column 2'], ['col3', 'column 3'], ['col4', 'column 4']];

export const SPECS = {
  det: {
    title: 'Determinant',
    intro: "Finds det A step by step, by Sarrus' rule (3 × 3) or by cofactor expansion, and says whether A has an inverse.",
    fields: [
      MATRIX,
      sel('method', "Method for 3 × 3", [['sarrus', "Sarrus' rule (repeat two columns)"], ['cof', 'Cofactor expansion']], 'sarrus'),
      sel('along', 'Expand along  (cofactor expansion only)', ALONG, 'best'),
    ],
    example: { a: '[[2,0,3],[1,-1,4],[0,2,5]]', method: 'sarrus', along: 'best' },
    build: determinant,
  },
  adjoint: {
    title: 'Adjoint',
    intro: 'The cofactor of every entry, the cofactor matrix, its transpose adj A, then det A and the inverse.',
    fields: [MATRIX],
    example: { a: '[[2,1,3],[0,-1,4],[1,2,5]]' },
    build: adjoint,
  },
};

export const TESTS = [
  ['det', { a: '[[2,0,3],[1,-1,4],[0,2,5]]', method: 'sarrus' }], ['det', { a: '[[2,0,3],[1,-1,4],[0,2,5]]', method: 'cof', along: 'best' }],
  ['det', { a: '[[1,2],[3,4]]' }], ['det', { a: '[[1,1,1],[1,2,3],[1,2,k]]', method: 'cof', along: 'col2' }],
  ['det', { a: '[[1,0,2,1],[0,3,0,1],[2,1,1,0],[1,0,0,2]]' }],
  ['adjoint', { a: '[[2,1,3],[0,-1,4],[1,2,5]]' }], ['adjoint', { a: '[[1,2],[3,4]]' }], ['adjoint', { a: '[[1,2],[2,4]]' }], ['adjoint', { a: '[[k,1],[2,k]]' }],
];

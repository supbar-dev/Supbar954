// Topic 3: determinant (2 x 2: ad - bc; 3 x 3: Sarrus' rule) and adjoint, step by step, plus the compact
// determinant / cofactor working that the "solve with the inverse" wizard shows.
// Entries may be numbers or expressions with letters; the arithmetic is done by the CAS (Giac).
import {
  BS, GREEN, ORANGE, BLUE, color, wrap, isZ, isRat, norm, texOf, mat, lines, matTexOf, texRows, parseMat, giacMat, giac, listItems,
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
  if (n < 2 || n > 3) throw new Error('Use a 2 × 2 or 3 × 3 matrix.');
  return A;
}

/** the three diagonals of Sarrus' rule in each direction, as [row, column] in the matrix with c1, c2 written again */
const DOWN = [0, 1, 2].map((s) => [[0, s], [1, s + 1], [2, s + 2]]);
const UP = [0, 1, 2].map((s) => [[2, s], [1, s + 1], [0, s + 2]]);
const DCOL = [BLUE, '#7b3fc4', '#0b8f8c'];                // one colour for each diagonal
/** the matrix with c1 and c2 written again; cell(i, k, tex) colours an entry */
const sarrusArray = (ext, cell) => `${BS}begin{array}{|ccc|cc}${ext.map((r, i) => r.map((t, k) => cell(i, k, t)).join(' & ')).join(` ${BS}${BS} `)}${BS}end{array}`;
const paintDiagonals = (diags) => {
  const colourOf = new Map();
  diags.forEach((d, n) => d.forEach(([r, c]) => colourOf.set(`${r},${c}`, DCOL[n])));
  return (i, k, t) => color(colourOf.get(`${i},${k}`) || GRAY, t);
};

// ---- compact working, for use inside other wizards ----------------------------------------------------------------
/** the blocks showing how det M is worked out. name: LaTeX on the left; shown: entries to display (may be coloured) */
export async function detWorking(M, name, shown) {
  const n = M.length;
  const T = await texRows(M);
  const det = await detOf(M);
  const detTex = await texOf(det);
  const out = [];
  const head = `${name} &= ${vm(shown || T)}`;
  if (n === 1) out.push(`${head} = ${color(GREEN, detTex)}`);
  else if (n === 2) out.push(head, `&= ${cross(T)}`, `&= ${color(GREEN, detTex)}`);
  if (n !== 3) return { det, detTex, blocks: [lines(out)] };

  // Sarrus' rule: write c1, c2 again; sum1 down the diagonals, sum2 up the diagonals; det = sum1 - sum2
  const ext = (shown || T).map((r) => [...r, r[0], r[1]]);
  const blocks = [`${name} = ${vm(shown || T)}`], sums = [];
  for (const [k, diags] of [DOWN, UP].entries()) {
    const products = diags.map((d) => d.map(([r, c]) => color(DCOL[diags.indexOf(d)], `(${T[r][c % 3]})`)).join(''));
    sums.push(await texOf(await norm(diags.map((d) => d.map(([r, c]) => `(${M[r][c % 3]})`).join('*')).join('+'))));
    blocks.push(sarrusArray(ext, paintDiagonals(diags)), `${BS}text{sum}_${k + 1} = ${products.join(' + ')} = ${sums[k]}`);
  }
  blocks.push(`${name} = ${BS}text{sum}_1 - ${BS}text{sum}_2 = ${wrap(sums[0])} - ${wrap(sums[1])} = ${color(GREEN, detTex)}`);
  return { det, detTex, blocks };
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
  const arr = (cell) => sarrusArray(ext, cell);

  steps.push({
    title: 'Write columns c₁ and c₂ again after c₃',
    note: 'The matrix now has 5 columns: the two extra columns (orange) are copies of c₁ and c₂.',
    blocks: [arr((i, k, t) => (k >= 3 ? color(ORANGE, t) : t))],
    text: 'columns c1 and c2 repeated',
  });

  async function pass(diags, name, title, note) {
    const prods = [], working = [];
    for (let n = 0; n < 3; n++) {
      const p = await norm(diags[n].map(([r, c]) => `(${extA[r][c]})`).join('*'));
      prods.push(p);
      working.push(`p_{${n + 1}} &= ${diags[n].map(([r, c]) => wrap(ext[r][c])).join(`${BS}cdot `)} = ${color(DCOL[n], await texOf(p))}`);
    }
    const sum = await norm(prods.map((p) => `(${p})`).join('+'));
    const sumT = await texOf(sum);
    const pTs = await Promise.all(prods.map(texOf));
    working.push(`${BS}text{sum}_{${name}} &= p_1 + p_2 + p_3 = ${pTs.map((t, k) => (k === 0 ? wrap(t) : `+ ${wrap(t)}`)).join(' ')} = ${color(GREEN, sumT)}`);
    steps.push({ title, note, blocks: [arr(paintDiagonals(diags)), lines(working)], text: sum });
    return sumT;
  }
  const s1 = await pass(DOWN, '1', 'Multiply down the diagonals and add: sum₁', 'Each diagonal runs from the top-left towards the bottom-right and takes three numbers.');
  const s2 = await pass(UP, '2', 'Multiply up the diagonals and add: sum₂', 'Each diagonal runs from the bottom-left towards the top-right and takes three numbers.');
  steps.push({ title: 'det A = sum₁ − sum₂', blocks: [`${BS}det A = ${BS}text{sum}_1 - ${BS}text{sum}_2 = ${wrap(s1)} - ${wrap(s2)} = ${color(GREEN, detTex)}`], text: detA });
}

async function determinant(v) {
  const A = await squareMatrix(v.a);
  const n = A.length;
  const T = await texRows(A);
  const detA = await detOf(A);
  const detTex = await texOf(detA);
  const steps = [{ title: 'The matrix A', blocks: [`A = ${pm(T)}`], text: giacMat(A) }];
  if (n === 2) steps.push({ title: 'Determinant of a 2 × 2 matrix: ad − bc', blocks: [`${BS}det A = ${vm(T)} = ${cross(T)} = ${color(GREEN, detTex)}`], text: detA });
  else await sarrusSteps(A, T, detA, detTex, steps);

  // syllabus: a matrix is invertible only if its determinant is non-zero
  let verdict;
  if (isZ(detA)) verdict = `${BS}det A = 0 ${BS}Rightarrow ${BS}text{ A is singular (no inverse)}`;
  else if (isRat(detA)) verdict = `${BS}det A = ${detTex} ${BS}neq 0 ${BS}Rightarrow ${BS}text{ A is invertible}`;
  else verdict = `${BS}det A = ${detTex}: ${BS}text{ A is invertible when this is not } 0`;
  let blocks = [verdict];
  const names = [...new Set(String(detA).match(/(?<![A-Za-z_])[a-df-hj-z](?![A-Za-z_(])/g) || [])];
  if (names.length === 1) {                                 // the usual question: for which k is A singular?
    const k = names[0];
    const raw = String(await giac(`solve(${detA}=0,${k})`)).trim();
    const roots = listItems(raw).filter((r) => r && !/(?<![A-Za-z])i(?![A-Za-z])/.test(r));
    const rootT = await Promise.all(roots.map(texOf));
    const fac = String(await giac(`factor(${detA})`)).trim();
    blocks = roots.length
      ? [`${BS}text{A is singular when } ${BS}det A = 0`, `${fac === detA ? detTex : await texOf(fac)} = 0 ${BS}Rightarrow ${color(GREEN, rootT.map((r) => `${k} = ${r}`).join(`${BS}text{ or }`))}`,
        `${BS}text{A is non-singular (has an inverse) when } ${rootT.map((r) => `${k} ${BS}neq ${r}`).join(`${BS}text{ and }`)}`]
      : [`${BS}det A = ${detTex} ${BS}neq 0 ${BS}text{ for every real } ${k}`, `${BS}text{A is non-singular for every real } ${k}`];
  }
  steps.push({ title: 'Conclusion', blocks, text: detA });
  return steps;
}

// ---- adjoint wizard -------------------------------------------------------------------------------------------------
async function adjoint(v) {
  const A = await squareMatrix(v.a);
  const n = A.length;
  const T = await texRows(A);
  const steps = [{ title: 'The matrix A', blocks: [`A = ${pm(T)}`], text: giacMat(A) }];
  const { det: detA, detTex, blocks: detBlocks } = await detWorking(A, `${BS}det A`);
  const verdict = isZ(detA) ? `${BS}det A = 0 ${BS}Rightarrow ${BS}text{ A is singular: it has no inverse}`
    : isRat(detA) ? `${BS}det A = ${detTex} ${BS}neq 0 ${BS}Rightarrow ${BS}text{ A is non-singular}` : `${BS}det A = ${detTex}: ${BS}text{ A is non-singular when this is not } 0`;
  steps.push({ title: n === 3 ? "Is A non-singular?  det A (Sarrus' rule)" : 'Is A non-singular?  det A = ad − bc', blocks: [...detBlocks, verdict], text: detA });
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

export const SPECS = {
  det: {
    title: 'Determinant',
    intro: "Finds det A step by step (2 × 2: ad − bc; 3 × 3: Sarrus' rule) and says whether A has an inverse.",
    fields: [MATRIX],
    example: { a: '[[2,0,3],[1,-1,4],[0,2,5]]' },
    build: determinant,
  },
  adjoint: {
    title: 'Inverse by the adjoint',
    intro: 'det A (is A non-singular?), the cofactor of every entry, the cofactor matrix, its transpose adj A, then the inverse.',
    fields: [MATRIX],
    example: { a: '[[2,1,3],[0,-1,4],[1,2,5]]' },
    build: adjoint,
  },
};

export const TESTS = [
  ['det', { a: '[[2,0,3],[1,-1,4],[0,2,5]]' }], ['det', { a: '[[1,2],[3,4]]' }], ['det', { a: '[[1,1,1],[1,2,3],[1,2,k]]' }],
  ['adjoint', { a: '[[2,1,3],[0,-1,4],[1,2,5]]' }], ['adjoint', { a: '[[1,2],[3,4]]' }], ['adjoint', { a: '[[1,2],[2,4]]' }], ['adjoint', { a: '[[k,1],[2,k]]' }],
];

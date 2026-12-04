// Topic 3 (continued): inverse by row operations, matrix arithmetic, solving a system with the inverse, Cramer's rule.
import {
  BS, GREEN, ORANGE, color, text, wrap, isZ, giac, norm, texOf, expr, mat, sel, opt, lines, matTexOf, texRows, parseMat, giacMat, augTex, joinTerms,
} from './common.js';
import { detWorking, cofactorWorking } from './matdet.js';
import { applyOp, nextOp } from '../rowopsym.js';

const pm = (texes) => matTexOf(texes);
// Giac may print a matrix as matrix[[0,0],[0,0]]: a zero matrix has only zeros and no letters
const isZeroMat = (str) => !/[1-9a-zA-Z.]/.test(String(str).replace(/matrix|list/g, ''));
const dims = (m) => `${m.length} ${BS}times ${m[0].length}`;

// ---- inverse by row operations ---------------------------------------------------------------------------------
async function matInv(v) {
  const A = await parseMat(v.a);
  const n = A.length;
  if (A.some((r) => r.length !== n)) throw new Error('Only a square matrix has an inverse.');
  if (n > 3) throw new Error('This wizard handles matrices up to 3 × 3.');
  const det = await norm(`det(${giacMat(A)})`);
  const steps = [];
  const AT = await texRows(A);
  steps.push({
    title: 'Is the matrix invertible?', note: 'A matrix has an inverse only when its determinant is not 0.',
    blocks: [`A = ${pm(AT)},${BS}quad ${BS}det A = ${await texOf(det)}`, isZ(det) ? text('det A = 0, so A is singular and has no inverse.') : `${BS}det A ${BS}neq 0 ${BS}Rightarrow ${text('A is invertible')}`], text: `det A = ${det}`,
  });
  if (isZ(det)) return steps;
  let M = A.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? '1' : '0'))]);
  const idT = (await texRows(M)).map((r) => r);
  steps.push({
    title: 'Write the augmented matrix  [A | I]', note: 'Row operations that turn A into I turn I into A⁻¹.',
    blocks: [augTex(idT, n)], text: `[A|I] = ${giacMat(M)}`,
  });
  for (let k = 0; k < 60; k++) {
    const op = nextOp(M, n);
    if (!op) break;
    const r = await applyOp(M, op);
    M = r.mat;
    steps.push({ title: r.label, note: { swap: 'Swap two rows.', scale: 'Make the pivot equal to 1.', add: 'Make the other entries in the pivot column 0.', combo: '' }[r.kind] || '', blocks: [augTex(await texRows(M), n, r.hi)], text: `${r.label}: ${giacMat(M)}` });
  }
  const inv = M.map((r) => r.slice(n));
  const invT = await texRows(inv);
  steps.push({ title: 'Read off the inverse', note: 'The left half is now the identity matrix, so the right half is A⁻¹.', blocks: [`A^{-1} = ${color(GREEN, pm(invT))}`], text: `A^-1 = ${giacMat(inv)}` });
  const chk = await norm(`normal(${giacMat(A)}*${giacMat(inv)}-idn(${n}))`);
  const allZero = isZeroMat(chk);
  steps.push({ title: 'Check  A A⁻¹ = I', blocks: [allZero ? `${text('Multiplying A by A')}^{-1}${text(' gives the identity matrix ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not give the identity matrix.')], text: allZero ? 'check ok' : 'check failed' });
  return steps;
}

// ---- matrix arithmetic -------------------------------------------------------------------------------------------
async function matOps(v) {
  const op = v.op || 'mul';
  const A = await parseMat(v.a);
  const steps = [];
  const AT = await texRows(A);
  if (op === 'trans') {
    const R = A[0].map((_, j) => A.map((r) => r[j]));
    steps.push({ title: 'Transpose', note: 'Rows become columns.', blocks: [`A = ${pm(AT)},${BS}quad A^{T} = ${color(GREEN, pm(await texRows(R)))}`], text: `A^T = ${giacMat(R)}` });
    return steps;
  }
  if (op === 'scalar') {
    const k = await norm(v.k || '2');
    const R = await Promise.all(A.map((r) => Promise.all(r.map((x) => norm(`(${k})*(${x})`)))));
    steps.push({ title: 'Multiply every entry by the number', blocks: [`${await texOf(k)}${pm(AT)} = ${pm((await texRows(A)).map((r, i) => r.map((t) => `${wrap(await_k(k))}${BS}cdot ${wrap(t)}`)))} = ${color(GREEN, pm(await texRows(R)))}`], text: `kA = ${giacMat(R)}` });
    return steps;
  }
  const B = await parseMat(v.b || '');
  const BT = await texRows(B);
  steps.push({ title: 'The matrices', goal: false, blocks: [`A = ${pm(AT)}\\ (${dims(A)}),${BS}quad B = ${pm(BT)}\\ (${dims(B)})`.replace(/\\ /g, `${BS} `)], text: `A=${giacMat(A)}, B=${giacMat(B)}` });
  if (op === 'add' || op === 'sub') {
    if (A.length !== B.length || A[0].length !== B[0].length) throw new Error('Matrices can be added or subtracted only when they have the same size.');
    const sg = op === 'add' ? '+' : '-';
    const R = await Promise.all(A.map((r, i) => Promise.all(r.map((x, j) => norm(`(${x})${sg}(${B[i][j]})`)))));
    const RT = await texRows(R);
    steps.push({ title: op === 'add' ? 'Add the matching entries' : 'Subtract the matching entries', note: 'Both matrices must have the same size.', blocks: [`A ${sg} B = ${pm(AT.map((r, i) => r.map((t, j) => `${t} ${sg} ${wrap(BT[i][j])}`)))} = ${color(GREEN, pm(RT))}`], text: `A${sg}B = ${giacMat(R)}` });
    return steps;
  }
  // product
  if (A[0].length !== B.length) throw new Error(`A is ${A.length} × ${A[0].length} and B is ${B.length} × ${B[0].length}: the number of columns of A must equal the number of rows of B.`);
  steps.push({ title: 'Check the sizes', link: 'Can the two be multiplied?', note: 'A (m × n) times B (n × p) is defined and gives an m × p matrix.', blocks: [`(${dims(A)})(${dims(B)}) ${BS}Rightarrow ${A.length} ${BS}times ${B[0].length}`], text: `result is ${A.length}x${B[0].length}` });
  const R = [], working = [];
  for (let i = 0; i < A.length; i++) {
    const row = [];
    for (let j = 0; j < B[0].length; j++) {
      const val = await norm(A[i].map((x, k) => `(${x})*(${B[k][j]})`).join('+'));
      row.push(val);
      working.push(`c_{${i + 1}${j + 1}} &= ${AT[i].map((t, k) => `${wrap(t)}${BS}cdot ${wrap(BT[k][j])}`).join(' + ')} = ${color(GREEN, await texOf(val))}`);
    }
    R.push(row);
  }
  steps.push({ title: 'Row of A times column of B', note: 'Entry (i, j) of AB is the sum of (row i of A) × (column j of B), entry by entry.', blocks: [lines(working)], text: 'entries computed' });
  steps.push({ title: 'The product', blocks: [`AB = ${color(GREEN, pm(await texRows(R)))}`], text: `AB = ${giacMat(R)}` });
  const chk = await norm(`normal(${giacMat(A)}*${giacMat(B)}-${giacMat(R)})`);
  steps.push({ title: 'Check', blocks: [isZeroMat(chk) ? `${text('Agrees with the CAS ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree.')], text: 'check ok' });
  return steps;
}
const await_k = (k) => k;

// ---- solve AX = b with the inverse -----------------------------------------------------------------------------------
async function matSolve(v) {
  const A = await parseMat(v.a);
  const b = await parseMat(v.b);
  const n = A.length;
  if (n > 3 || A.some((r) => r.length !== n)) throw new Error('A must be a square matrix, at most 3 × 3.');
  if (b.length !== n || b[0].length !== 1) throw new Error('b must be a column with the same number of entries as A has rows, for example [1, 2, 3].');
  const AT = await texRows(A), bT = await texRows(b);
  const names = n <= 3 ? ['x', 'y', 'z'] : Array.from({ length: n }, (_, i) => `x_{${i + 1}}`);
  const steps = [];
  steps.push({ title: 'Write the system as AX = b', blocks: [`${pm(AT)}${pm(names.map((q) => [q]))} = ${pm(bT)}`], text: `A=${giacMat(A)}, b=${giacMat(b)}` });
  const { det, detTex: detT, block: detBlock } = await detWorking(A, `${BS}det A`);
  steps.push({ title: 'The determinant of A', note: 'If det A = 0 there is no inverse, and the system has either no solution or infinitely many.', blocks: [detBlock], text: `det A = ${det}` });
  if (isZ(det)) throw new Error('det A = 0, so A has no inverse. Use row operations to see whether the system has no solution or infinitely many.');
  const { C, adj, CT, adjT, block: cofBlock } = await cofactorWorking(A);
  steps.push({ title: 'The cofactors of A', note: 'Each cofactor is the minor (delete that row and column) with the sign + or − from the chessboard pattern (+ at the top left).', blocks: [cofBlock], text: `C = ${giacMat(C)}` });
  steps.push({ title: 'The adjoint of A', note: 'The adjoint is the transpose of the matrix of cofactors.', blocks: [`C = ${pm(CT)}`, `${BS}operatorname{adj}A = C^{T} = ${pm(adjT)}`], text: `adj A = ${giacMat(adj)}` });
  const inv = await Promise.all(adj.map((r) => Promise.all(r.map((x) => norm(`(${x})/(${det})`)))));
  steps.push({ title: 'The inverse  A⁻¹ = adj A / det A', blocks: [`A^{-1} = ${BS}frac{1}{${detT}} ${pm(adjT)} = ${pm(await texRows(inv))}`], text: `A^-1 = ${giacMat(inv)}` });
  const X = await Promise.all(inv.map((r) => norm(r.map((x, k) => `(${x})*(${b[k][0]})`).join('+'))));
  const invT = await texRows(inv);
  steps.push({ title: 'Multiply:  X = A⁻¹ b', note: 'Multiply both sides of AX = b on the left by A⁻¹.', blocks: [`X = A^{-1}b = ${pm(invT)}${pm(bT)} = ${color(GREEN, pm(await Promise.all(X.map(async (q) => [await texOf(q)]))))}`], text: `X = ${X.join(', ')}` });
  steps.push({ title: 'The solution', blocks: [lines(await Promise.all(X.map(async (q, i) => `${names[i]} &= ${color(GREEN, await texOf(q))}`)))], text: X.map((q, i) => `${'xyz'[i] || `x${i + 1}`}=${q}`).join(', ') });
  const chk = await norm(`normal(${giacMat(A)}*${giacMat(X.map((q) => [q]))}-${giacMat(b)})`);
  steps.push({ title: 'Check  AX = b', blocks: [isZeroMat(chk) ? `${text('Substituting the answers satisfies every equation ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree.')], text: 'check ok' });
  return steps;
}

// ---- Cramer's rule -------------------------------------------------------------------------------------------------------
async function cramer(v) {
  const A = await parseMat(v.a), b = await parseMat(v.b);
  const n = A.length;
  if (n > 3 || A.some((r) => r.length !== n) || b.length !== n || b[0].length !== 1) throw new Error('A must be square, at most 3 × 3, and b a column with the same number of entries.');
  const names = n <= 3 ? ['x', 'y', 'z'] : Array.from({ length: n }, (_, i) => `x_{${i + 1}}`);
  const steps = [];
  const { det, detTex, block } = await detWorking(A, `${BS}det A`);
  steps.push({ title: 'The determinant of the coefficient matrix', goal: false, note: "Cramer's rule needs det A ≠ 0. Then xᵢ = det Aᵢ / det A, where Aᵢ is A with column i replaced by b.", blocks: [block], text: `det A = ${det}` });
  if (isZ(det)) throw new Error('det A = 0: Cramer\'s rule cannot be used.');
  const xs = [];
  for (let i = 0; i < n; i++) {
    const Ai = A.map((r, k) => r.map((x, j) => (j === i ? b[k][0] : x)));
    const shown = (await texRows(Ai)).map((r) => r.map((t, j) => (j === i ? color(ORANGE, t) : t)));
    const wk = await detWorking(Ai, `${BS}det A_{${i + 1}}`, shown);
    const val = await norm(`(${wk.det})/(${det})`);
    xs.push(val);
    steps.push({
      title: `Find ${names[i].replace(/[_{}]/g, '')}: replace column ${i + 1} by b`,
      blocks: [wk.block, `${names[i]} = ${BS}frac{${BS}det A_{${i + 1}}}{${BS}det A} = ${BS}frac{${wk.detTex}}{${detTex}} = ${color(GREEN, await texOf(val))}`],
      text: `${names[i]} = ${val}`,
    });
  }
  const chk = await norm(`normal(${giacMat(A)}*${giacMat(xs.map((q) => [q]))}-${giacMat(b)})`);
  steps.push({ title: 'Check', blocks: [isZeroMat(chk) ? `${text('The answers satisfy the system ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree.')], text: xs.join(', ') });
  return steps;
}

export const SPECS = {
  matinv: {
    title: 'Inverse by row operations',
    intro: 'Finds A⁻¹ by reducing [A | I] with row operations, one operation per step, then checks A A⁻¹ = I.',
    fields: [mat('a', 'Matrix A  (square)', { rows: 3, cols: 3, square: true, hint: 'Choose the size, then type each entry (fractions are fine).' })],
    example: { a: '[[2,1,0],[1,3,1],[0,1,4]]' },
    build: matInv,
  },
  matops: {
    title: 'Matrix arithmetic',
    intro: 'Product, sum, difference, scalar multiple or transpose, with the working for every entry.',
    fields: [
      sel('op', 'Operation', [['mul', 'A × B'], ['add', 'A + B'], ['sub', 'A − B'], ['scalar', 'k A'], ['trans', 'Transpose of A']], 'mul'),
      mat('a', 'Matrix A', { rows: 3, cols: 3 }), opt(mat('b', 'Matrix B  (leave empty for kA or the transpose)', { rows: 3, cols: 3 })), opt(expr('k', 'The number k  (for kA only)', '2')),
    ],
    example: { a: '[[1,2],[3,4]]', b: '[[0,1],[1,2]]' },
    build: matOps,
  },
  matsolve: {
    title: 'Solve a system using the inverse',
    intro: 'Solves AX = b with X = A⁻¹b: determinant, adjoint, inverse, product, and a check.',
    fields: [mat('a', 'Coefficient matrix A  (square)', { rows: 3, cols: 3, square: true }), mat('b', 'Right-hand side b  (a column)', { rows: 3, col: true, rowsFrom: 'a' })],
    example: { a: '[[1,1,1],[2,-1,1],[1,2,-1]]', b: '[6,3,2]' },
    build: matSolve,
  },
  cramer: {
    title: "Cramer's rule",
    intro: 'Solves AX = b with xᵢ = det Aᵢ / det A, showing each determinant.',
    fields: [mat('a', 'Coefficient matrix A  (square)', { rows: 3, cols: 3, square: true }), mat('b', 'Right-hand side b  (a column)', { rows: 3, col: true, rowsFrom: 'a' })],
    example: { a: '[[1,1,1],[2,-1,1],[1,2,-1]]', b: '[6,3,2]' },
    build: cramer,
  },
};

export const TESTS = [
  ['matinv', { a: '[[2,1,0],[1,3,1],[0,1,4]]' }], ['matinv', { a: '[[1,2],[3,4]]' }], ['matinv', { a: '[[1,2],[2,4]]' }],
  ['matops', { op: 'mul', a: '[[1,2],[3,4]]', b: '[[0,1],[1,2]]' }], ['matops', { op: 'add', a: '[[1,2],[3,4]]', b: '[[0,1],[1,2]]' }], ['matops', { op: 'scalar', a: '[[1,2],[3,4]]', k: '3' }],
  ['matops', { op: 'trans', a: '[[1,2,3],[4,5,6]]' }], ['matops', { op: 'mul', a: '[[1,2,3],[4,5,6]]', b: '[[1,0],[0,1],[2,2]]' }],
  ['matsolve', { a: '[[1,1,1],[2,-1,1],[1,2,-1]]', b: '[6,3,2]' }], ['cramer', { a: '[[1,1,1],[2,-1,1],[1,2,-1]]', b: '[6,3,2]' }],
];

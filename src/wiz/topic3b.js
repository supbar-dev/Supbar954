// Topic 3 (continued): matrix arithmetic and solving a system with the inverse. The inverse itself is found by the
// adjoint method only (wiz/matdet.js), as the STPM syllabus asks.
import {
  BS, GREEN, BLUE, ORANGE, PURPLE, color, text, wrap, isZ, giac, norm, texOf, expr, mat, sel, opt, lines, matTexOf, texRows, parseMat, giacMat, joinTerms,
} from './common.js';
import { detWorking, cofactorWorking } from './matdet.js';
import { product, matchEquations, equationFields } from './matexam.js';

const pm = (texes) => matTexOf(texes);
// Giac may print a matrix as matrix[[0,0],[0,0]]: a zero matrix has only zeros and no letters
const isZeroMat = (str) => !/[1-9a-zA-Z.]/.test(String(str).replace(/matrix|list/g, ''));
const dims = (m) => `${m.length} ${BS}times ${m[0].length}`;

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
  // the classroom layout: A B side by side, one matrix of sums, then the answer
  const { R, AT: coloredA, BT: coloredB, sums, RT } = await product(A, B, {
    leftColors: [BLUE, ORANGE, PURPLE],
    rightColors: ['#008080', '#c43370', '#757900'],
  });
  steps.push({
    title: 'Row of A times column of B', note: 'Entry (i, j): multiply row i of A by column j of B, pair by pair, then add',
    blocks: [`AB = ${pm(coloredA)}${pm(coloredB)}`, `= ${pm(sums)}`, `= ${color(GREEN, pm(RT))}`], text: `AB = ${giacMat(R)}`,
  });
  const chk = await norm(`normal(${giacMat(A)}*${giacMat(B)}-${giacMat(R)})`);
  steps.push({ title: 'Check', blocks: [isZeroMat(chk) ? `${text('Agrees with the CAS ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree.')], text: 'check ok' });
  return steps;
}
const await_k = (k) => k;

// ---- solve AX = b with the inverse -----------------------------------------------------------------------------------
async function matSolve(v) {
  const A = await parseMat(v.a);
  const n = A.length;
  if (n > 3 || A.some((r) => r.length !== n)) throw new Error('A must be a square matrix, at most 3 × 3.');
  const typed = [v.e1, v.e2, v.e3].some((t) => String(t || '').trim());
  const matched = typed ? await matchEquations(A, [v.e1, v.e2, v.e3]) : null;
  const b = matched ? matched.b : await parseMat(v.b || '');
  if (b.length !== n || b[0].length !== 1) throw new Error('b must be a column with the same number of entries as A has rows, for example [1, 2, 3].');
  const AT = await texRows(A), bT = await texRows(b);
  const names = n <= 3 ? ['x', 'y', 'z'] : Array.from({ length: n }, (_, i) => `x_{${i + 1}}`);
  const steps = matched ? [...matched.steps] : [];
  if (!matched) steps.push({ title: 'Write the system as AX = b', blocks: [`${pm(AT)}${pm(names.map((q) => [q]))} = ${pm(bT)}`], text: `A=${giacMat(A)}, b=${giacMat(b)}` });
  const { det, detTex: detT, blocks: detBlocks } = await detWorking(A, `${BS}det A`);
  steps.push({ title: n === 3 ? "The determinant of A (Sarrus' rule)" : 'The determinant of A', note: 'If det A = 0 there is no inverse, and the system has either no solution or infinitely many.', blocks: detBlocks, text: `det A = ${det}` });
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

export const SPECS = {
  matops: {
    title: 'Matrix arithmetic',
    intro: 'Product, sum, difference, scalar multiple or transpose, with the working for every entry.',
    fields: [
      sel('op', 'Operation', [['mul', 'A × B'], ['add', 'A + B'], ['sub', 'A − B'], ['scalar', 'k A'], ['trans', 'Transpose of A']], 'mul'),
      mat('a', 'Matrix A', { rows: 3, cols: 3 }), opt(mat('b', 'Matrix B  (empty for kA or Aᵀ)', { rows: 3, cols: 3, beside: true })), opt(expr('k', 'The number k  (for kA only)', '2')),
    ],
    example: { a: '[[1,2],[3,4]]', b: '[[0,1],[1,2]]' },
    build: matOps,
  },
  matsolve: {
    title: 'Solve a system using the inverse',
    intro: 'Solves AX = b with X = A⁻¹b: determinant, adjoint, inverse and product.',
    fields: [mat('a', 'Coefficient matrix A  (square)', { rows: 3, cols: 3, square: true }), opt(mat('b', 'Column b', { rows: 3, col: true, rowsFrom: 'a', beside: true })), ...equationFields()],
    example: { a: '[[1,1,1],[2,-1,1],[1,2,-1]]', b: '[6,3,2]' },
    build: matSolve,
  },
};

export const TESTS = [
  ['matops', { op: 'mul', a: '[[1,2],[3,4]]', b: '[[0,1],[1,2]]' }], ['matops', { op: 'add', a: '[[1,2],[3,4]]', b: '[[0,1],[1,2]]' }], ['matops', { op: 'scalar', a: '[[1,2],[3,4]]', k: '3' }],
  ['matops', { op: 'trans', a: '[[1,2,3],[4,5,6]]' }], ['matops', { op: 'mul', a: '[[1,2,3],[4,5,6]]', b: '[[1,0],[0,1],[2,2]]' }],
  ['matsolve', { a: '[[1,1,1],[2,-1,1],[1,2,-1]]', b: '[6,3,2]' }],
];

// Chapter 3, the way the exam asks it:
//  - a system with a constant: row-echelon form, then which values give one, infinitely many or no solution
//  - A⁻¹ deduced from AB = kI or from a matrix polynomial such as A² + mA + nI = 0
// and the "hence solve" part shared with matsolve: equations given in another order, matched to the rows of A.
import {
  BS, GREEN, ORANGE, color, text, wrap, isZ, giac, norm, texOf, expr, mat, sel, opt, lines, matTexOf, texRows, parseMat, giacMat,
  augTex, parsePlane, E, listItems, splitTop, joinTerms,
} from './common.js';
import { applyOp, echelonOp, pretty } from '../rowopsym.js';
import { solveEchelon } from './rowopswiz.js';

const pm = (rows) => matTexOf(rows);
const NAMES = ['x', 'y', 'z'];
export const letters = (s) => [...new Set(String(s).match(/(?<![A-Za-z_])[a-df-hj-z](?![A-Za-z_(])/g) || [])];
const isNumber = (e) => /^-?\d+(\/\d+)?$/.test(e);
const sub = (e, values) => norm(Object.entries(values).reduce((t, [k, v]) => `subst(${t},${k}=(${v}))`, `(${e})`));
const colTex = async (list) => pm(await Promise.all(list.map(async (q) => [await texOf(q)])));

/** A times B: the result and the "matrix of sums" written the classroom way */
export async function product(A, B, { leftColors, rightColors } = {}) {
  const AT = await texRows(A), BT = await texRows(B);
  const left = leftColors ? AT.map((row) => row.map((entry, k) => color(leftColors[k % leftColors.length], entry))) : AT;
  const right = rightColors ? BT.map((row, k) => row.map((entry) => color(rightColors[k % rightColors.length], entry))) : BT;
  const R = [], sums = [];
  for (let i = 0; i < A.length; i++) {
    const row = [];
    for (let j = 0; j < B[0].length; j++) row.push(await norm(A[i].map((x, k) => `(${x})*(${B[k][j]})`).join('+')));
    R.push(row);
    sums.push(B[0].map((_, j) => AT[i].map((entry, k) => {
      const first = wrap(entry);
      const factor = leftColors ? color(leftColors[k % leftColors.length], first) : first;
      return `${factor}(${right[k][j]})`;
    }).join('+')));
  }
  return { R, AT: left, BT: right, sums, RT: await texRows(R) };
}

// ---- equations typed in any order --------------------------------------------------------------------------------------
/** a row of coefficients as the left side of an equation */
async function lhsTex(row) {
  const terms = [];
  for (let j = 0; j < row.length; j++) {
    if (isZ(row[j])) continue;
    const t = await texOf(row[j]);
    terms.push(row[j] === '1' ? NAMES[j] : row[j] === '-1' ? `-${NAMES[j]}` : `${t}${NAMES[j]}`);
  }
  return joinTerms(terms.length ? terms : ['0']);
}

/** the equations typed by the user, matched to the rows of M. -> { b, steps } */
export async function matchEquations(M, texts, name = 'A') {
  const n = M.length;
  const given = texts.map((t) => String(t || '').trim()).filter(Boolean);
  if (given.length !== n) throw new Error(`Type all ${n} equations, or leave all the equation boxes empty.`);
  const eqs = [];
  for (const t of given) {
    const p = await parsePlane(E(t));
    eqs.push({ row: p.n.slice(0, n), d: p.d });
  }
  const b = Array(n).fill(null), used = [];
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n && b[i] === null; k++) {
      if (used.includes(k)) continue;
      const j = M[i].findIndex((x) => !isZ(x));
      if (j < 0 || isZ(eqs[k].row[j])) continue;
      const f = await norm(`(${eqs[k].row[j]})/(${M[i][j]})`);          // equation k = f × row i of M
      let same = true;
      for (let c = 0; c < n; c++) if (!isZ(await norm(`(${eqs[k].row[c]})-(${f})*(${M[i][c]})`))) same = false;
      if (!same) continue;
      used.push(k);
      b[i] = { value: await norm(`(${eqs[k].d})/(${f})`), from: k, f };
    }
    if (b[i] === null) throw new Error(`No equation matches row ${i + 1} of ${name}. Check the equations: their coefficients must be the rows of ${name} (in any order, or multiplied by a number).`);
  }
  const rewritten = [];
  for (let i = 0; i < n; i++) {
    const how = b[i].f === '1' ? '' : `${BS}quad (${text('equation ')}${b[i].from + 1} ${BS}div ${wrap(await texOf(b[i].f))})`;
    rewritten.push(`${await lhsTex(M[i])} &= ${await texOf(b[i].value)}${how}`);
  }
  const values = b.map((q) => q.value);
  const steps = [{
    title: `Arrange the equations to match ${name}`, note: `Write the equations in the order of the rows of ${name}, with the unknowns in the order x, y, z.`,
    blocks: [lines(rewritten), `${pm(await texRows(M))}${pm(NAMES.slice(0, n).map((q) => [q]))} = ${await colTex(values)}`], text: `b = ${values.join(', ')}`,
  }];
  return { b: values.map((q) => [q]), steps };
}

/** X = A⁻¹ b, then the values of x, y, z */
export async function solveWithInverse(inv, b, name = 'A') {
  const X = await Promise.all(inv.map((r) => norm(r.map((x, k) => `(${x})*(${b[k][0]})`).join('+'))));
  const xt = await Promise.all(X.map(texOf));
  return [{
    title: `Multiply:  X = ${name}⁻¹ b`, note: `Multiply both sides of ${name}X = b on the left by ${name}⁻¹.`,
    blocks: [`X = ${name}^{-1}b = ${pm(await texRows(inv))}${pm(await texRows(b))} = ${color(GREEN, pm(xt.map((t) => [t])))}`, `${xt.map((t, i) => `${NAMES[i]} = ${color(GREEN, t)}`).join(`,${BS}quad `)}`],
    text: X.map((q, i) => `${NAMES[i]}=${q}`).join(', '),
  }];
}

// ---- 1. a system with a constant ------------------------------------------------------------------------------------
const apart = (list) => list.join(`,${BS}; `);

/** an operation with a letter pivot is written as R_i - q R_j when q is a polynomial (no assumption needed) */
async function friendly(op) {
  if (!op.assume) return op;
  const q = await norm(`(${op.b})/(${op.a})`);                          // b = -(entry), a = pivot
  const den = String(await giac(`denom(${q})`)).trim();
  return isNumber(den) ? { type: 'add', i: op.i, j: op.j, k: q } : op;
}

async function reduce(start, ncoef) {
  let m = start;
  const log = [];
  for (let n = 0; n < 30; n++) {
    let op = echelonOp(m, ncoef);
    if (!op) break;
    op = await friendly(op);
    const r = await applyOp(m, op);
    m = r.mat;
    log.push({ ...r, assume: op.assume || null });
  }
  return { m, log };
}

async function systemCases(v) {
  const start = await parseMat(v.a);
  const n = start.length;
  if (n < 2 || n > 3 || start[0].length !== n + 1) throw new Error('Type the augmented matrix [A | b]: 3 rows and 4 columns (or 2 rows and 3 columns).');
  const coef = start.map((r) => r.slice(0, n));
  const all = letters(start.flat().join(' ')), inA = letters(coef.flat().join(' '));
  if (!all.length) throw new Error('There is no constant letter here. Use "Row operations" to solve a system with numbers only.');
  const tex = async (m, hi) => augTex(await texRows(m), n, hi);

  const steps = [{ title: 'The augmented matrix  [A | b]', goal: false, blocks: [await tex(start)], text: giacMat(start) }];
  const { m: ref, log } = await reduce(start, n);
  for (const r of log) steps.push({ title: r.label, note: r.assume ? `This multiplies the row by ${pretty(r.assume)}, so it needs ${pretty(r.assume)} ≠ 0.` : undefined, blocks: [await tex(r.mat, r.hi)], text: giacMat(r.mat) });
  steps.push({ title: 'Row-echelon form', blocks: [await tex(ref)], text: giacMat(ref) });

  if (inA.length > 1) {
    steps.push({ title: 'The cases', blocks: [text(`There are two constants among the coefficients (${inA.join(' and ')}).`), text('Read the cases from the last row, and test each value where a leading entry is 0.')], text: 'two constants' });
    return steps;
  }

  const k = inA[0];
  let roots = [];
  const det = await norm(`det(${giacMat(coef)})`);
  const detT = await texOf(det);
  if (k) {
    const factored = await norm(det);
    const raw = String(await giac(`solve(${factored}=0,${k})`)).trim();
    roots = listItems(raw).filter((r) => r && !/i/.test(r));
    const fac = String(await giac(`factor(${det})`)).trim();
    const lastRow = ref[n - 1];
    const blocks = [`${BS}det A = ${detT}${fac !== det ? ` = ${await texOf(fac)}` : ''}`];
    if (!roots.length) blocks.push(`${BS}det A ${BS}neq 0 ${BS}text{ for every real } ${k}`);
    else blocks.push(`${BS}det A = 0 ${BS}Rightarrow ${k} = ${apart(await Promise.all(roots.map(texOf)))}`);
    steps.push({
      title: 'Unique solution', note: `There is one solution only when every column has a leading entry, that is, when det A ≠ 0.`,
      blocks: [...blocks, roots.length ? color(GREEN, `${BS}text{Unique solution: } ${apart(await Promise.all(roots.map(async (r) => `${k} ${BS}neq ${await texOf(r)}`)))}`) : color(GREEN, `${BS}text{Unique solution for every real } ${k}`)],
      text: `det = ${det}; last row ${lastRow.join(', ')}`,
    });
  } else if (!isZ(det)) {
    steps.push({ title: 'Unique solution', blocks: [`${BS}det A = ${detT} ${BS}neq 0`, color(GREEN, `${BS}text{Unique solution for every value of } ${all.join(', ')}`)], text: `det = ${det}` });
    return steps;
  }

  const safe = !log.some((r) => r.assume);
  const found = { many: [], none: [] };
  for (const root of k ? roots : ['']) {
    const rootT = root ? await texOf(root) : '';
    const values = root ? { [k]: root } : {};
    const put = async (m) => Promise.all(m.map((r) => Promise.all(r.map((x) => sub(x, values)))));
    const from = await put(safe ? ref : start);
    const { m, log: more } = await reduce(from, n);
    const blocks = [await tex(from)];
    if (more.length) blocks.push(`${BS}text{${more.map((r) => r.label.replace('→', 'to').replace('↔', 'swap').replace(/−/g, '-').replace(/·/g, '')).join(', ')}}`, await tex(m));
    const zero = m.filter((r) => r.slice(0, n).every(isZ)).map((r) => r[n]);
    const bad = zero.find((c) => !isZ(c) && isNumber(c));
    const open = zero.filter((c) => !isZ(c) && !isNumber(c));
    const at = root ? `${k} = ${rootT}` : '';
    if (bad !== undefined) {
      blocks.push(color(ORANGE, `0 = ${await texOf(bad)} ${BS}text{ is impossible} ${BS}Rightarrow ${BS}text{no solution}`));
      found.none.push(at);
    } else {
      const other = open.length ? letters(open.join(' '))[0] : null;
      let m2 = m, cond = '';
      if (other) {
        const need = listItems(String(await giac(`solve(${open[0]}=0,${other})`)));
        const needT = apart(await Promise.all(need.map(async (r) => `${other} = ${await texOf(r)}`)));
        blocks.push(`${BS}text{Last row: } 0 = ${await texOf(open[0])}`, `${BS}text{infinitely many solutions when } ${needT}, ${BS}text{ otherwise no solution}`);
        m2 = await Promise.all(m.map((r) => Promise.all(r.map((x) => sub(x, { [other]: need[0] })))));
        cond = needT;
        found.none.push([at, `${other} ${BS}neq ${await texOf(need[0])}`].filter(Boolean).join(`${BS}text{ and }`));
      } else blocks.push(color(GREEN, `0 = 0 ${BS}Rightarrow ${BS}text{infinitely many solutions}`));
      found.many.push([at, cond].filter(Boolean).join(`${BS}text{ and }`));
      const solved = await solveEchelon(m2, true, []);
      if (solved?.block) blocks.push(`${BS}text{Let the free unknown be a parameter and substitute back:}`, solved.block);
    }
    steps.push({ title: root ? `When ${k} = ${pretty(root)}` : 'The last row', blocks, text: giacMat(m) });
  }

  const summary = [];
  if (k) summary.push(`${BS}text{Unique solution:} && ${roots.length ? apart(await Promise.all(roots.map(async (r) => `${k} ${BS}neq ${await texOf(r)}`))) : `${BS}text{all real } ${k}`}`);
  summary.push(`${BS}text{Infinitely many:} && ${found.many.length ? found.many.map((t) => t || `${BS}text{always}`).join(`;${BS}; `) : `${BS}text{never}`}`);
  summary.push(`${BS}text{No solution:} && ${found.none.length ? found.none.map((t) => t || `${BS}text{always}`).join(`;${BS}; `) : `${BS}text{never}`}`);
  steps.push({ title: 'Conclusion', blocks: [`${BS}begin{alignedat}{2}${summary.join(` ${BS}${BS} `)}${BS}end{alignedat}`], text: `many ${found.many.length}, none ${found.none.length}` });
  return steps;
}

// ---- 2. the inverse deduced from a matrix equation ------------------------------------------------------------------
const identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? '1' : '0')));

/** solve polynomial equations for the letters; the first real solution -> { letter: value } */
async function solveFor(eqs, unknowns) {
  const list = [...new Set(eqs.filter((e) => !isZ(e)))];
  const raw = String(await giac(`solve([${list.map((e) => `(${e})=0`).join(',')}],[${unknowns.join(',')}])`)).trim();
  const first = listItems(raw)[0];
  if (!first) throw new Error('These conditions cannot all be true. Check the entries and the signs.');
  const parts = splitTop(first.replace(/^list/, '').replace(/^\[/, '').replace(/\]$/, '')).map((x) => x.trim());
  if (parts.length !== unknowns.length || parts.some((p) => letters(p).length)) throw new Error('The unknown constants cannot all be found from these conditions.');
  return Object.fromEntries(unknowns.map((u, i) => [u, parts[i]]));
}

async function squareOf(src, name) {
  const A = await parseMat(src || '');
  if (A.length < 2 || A.length > 3 || A.some((r) => r.length !== A.length)) throw new Error(`${name} must be a square matrix, 2 × 2 or 3 × 3.`);
  return A;
}

async function fromProduct(v) {
  const A0 = await squareOf(v.a, 'A'), B0 = await squareOf(v.b, 'B');
  const n = A0.length;
  if (B0.length !== n) throw new Error('A and B must have the same size.');
  const P = await product(A0, B0);
  const steps = [{ title: 'Find AB', goal: false, blocks: [`AB = ${pm(P.AT)}${pm(P.BT)}`, `= ${pm(P.sums)}`, `= ${color(GREEN, pm(P.RT))}`], text: `AB = ${giacMat(P.R)}` }];

  const unknowns = letters(P.R.flat().join(' '));
  let A = A0, B = B0, R = P.R;
  if (unknowns.length) {
    const eqs = [], shown = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i === j) continue;
      eqs.push(R[i][j]);
      if (letters(R[i][j]).length) shown.push(`(${i + 1},${j + 1}): ${BS}; ${await texOf(R[i][j])} &= 0`);
    }
    for (let i = 1; i < n; i++) {
      const d = await norm(`(${R[i][i]})-(${R[0][0]})`);
      eqs.push(d);
      if (letters(d).length) shown.push(`(${i + 1},${i + 1}) = (1,1): ${BS}; ${await texOf(R[i][i])} &= ${await texOf(R[0][0])}`);
    }
    const found = await solveFor(eqs, unknowns);
    steps.push({
      title: 'Compare AB with kI', note: 'In kI every entry off the diagonal is 0, and the three diagonal entries are equal.',
      blocks: [lines(shown), color(GREEN, apart(await Promise.all(unknowns.map(async (u) => `${u} = ${await texOf(found[u])}`))))], text: unknowns.map((u) => `${u}=${found[u]}`).join(', '),
    });
    const put = (m) => Promise.all(m.map((r) => Promise.all(r.map((x) => sub(x, found)))));
    A = await put(A0); B = await put(B0); R = await put(R);
  }
  const k = R[0][0];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const d = await norm(`(${R[i][j]})-(${i === j ? k : '0'})`);
    if (!isZ(d)) throw new Error('AB is not a multiple of I, so A⁻¹ cannot be read from it.');
  }
  if (isZ(k)) throw new Error('AB is the zero matrix, so A⁻¹ cannot be found from it.');
  const kT = await texOf(k);
  steps.push({ title: 'AB = kI', blocks: [`AB = ${pm(await texRows(R))} = ${color(GREEN, `${wrap(kT)}I`)}`, `k = ${color(GREEN, kT)}`], text: `k = ${k}` });
  const inv = await Promise.all(B.map((r) => Promise.all(r.map((x) => norm(`(${x})/(${k})`)))));
  steps.push({
    title: 'Deduce  A⁻¹', note: 'Divide both sides of AB = kI by k: A (B / k) = I.',
    blocks: [`A${BS}left(${BS}frac{1}{${kT}}B${BS}right) = I ${BS}Rightarrow A^{-1} = ${BS}frac{1}{${kT}}B`, `A^{-1} = ${BS}frac{1}{${kT}}${pm(await texRows(B))} = ${color(GREEN, pm(await texRows(inv)))}`], text: `A^-1 = ${giacMat(inv)}`,
  });
  return { steps, A, inv };
}

async function fromPolynomial(v) {
  const A = await squareOf(v.a, 'A');
  const n = A.length;
  const c = [];                                                          // c[p] multiplies A^p (A^0 = I)
  for (const key of ['c0', 'c1', 'c2', 'c3']) c.push(await norm(String(v[key] || '').trim() || '0'));
  const top = !isZ(c[3]) ? 3 : !isZ(c[2]) ? 2 : 0;
  if (!top) throw new Error('Give the coefficient of A² or of A³.');
  const powers = [identity(n), A];
  const steps = [];
  for (let p = 2; p <= top; p++) {
    const P = await product(powers[p - 1], A);
    powers.push(P.R);
    const left = p === 2 ? 'A' : 'A^{2}';
    steps.push({ title: `Find A${p === 2 ? '²' : '³'}`, goal: false, blocks: [`A^{${p}} = ${left}A = ${pm(P.AT)}${pm(P.BT)}`, `= ${pm(P.sums)}`, `= ${color(GREEN, pm(P.RT))}`], text: `A^${p} = ${giacMat(P.R)}` });
  }
  const poly = async (coeffs) => {                                       // the expression written with A and I
    const terms = [];
    for (let p = 3; p >= 0; p--) {
      if (isZ(coeffs[p])) continue;
      const sym = p === 0 ? 'I' : p === 1 ? 'A' : `A^{${p}}`;
      const t = await texOf(coeffs[p]);
      terms.push(coeffs[p] === '1' ? sym : coeffs[p] === '-1' ? `-${sym}` : `${/^-?[^+-]+$/.test(t) ? t : `(${t})`}${sym}`);
    }
    return joinTerms(terms);
  };
  const sum = await Promise.all(A.map((r, i) => Promise.all(r.map((_, j) => norm([0, 1, 2, 3].filter((p) => p <= top).map((p) => `(${c[p]})*(${powers[p][i][j]})`).join('+'))))));
  steps.push({ title: 'Substitute into the equation', blocks: [`${await poly(c)} = ${pm(await texRows(sum))}`], text: giacMat(sum) });

  const unknowns = letters(c.join(' '));
  let values = {};
  if (unknowns.length) {
    const eqs = sum.flat();
    values = await solveFor(eqs, unknowns);
    const distinct = [...new Set(eqs.filter((e) => !isZ(e) && letters(e).length))].slice(0, 4);
    steps.push({
      title: 'Every entry is 0: solve for the constants', note: 'Two matrices are equal only when all their matching entries are equal.',
      blocks: [lines(await Promise.all(distinct.map(async (e) => `${await texOf(e)} &= 0`))), color(GREEN, apart(await Promise.all(unknowns.map(async (u) => `${u} = ${await texOf(values[u])}`))))],
      text: unknowns.map((u) => `${u}=${values[u]}`).join(', '),
    });
  } else if (sum.flat().some((e) => !isZ(e))) throw new Error('The left side is not the zero matrix. Check the coefficients: move every term to the left, for example … = 24I gives −24 for I.');
  const cc = await Promise.all(c.map((q) => sub(q, values)));
  if (isZ(cc[0])) throw new Error('There is no I term, so A⁻¹ cannot be deduced from this equation.');

  // multiply by A^-1:  c3 A^2 + c2 A + c1 I + c0 A^-1 = 0
  const lower = [cc[1], cc[2], cc[3], '0'];
  const m0 = await norm(`-1/(${cc[0]})`);
  const inv = await Promise.all(A.map((r, i) => Promise.all(r.map((_, j) => norm(`(${m0})*(${[1, 2, 3].filter((p) => p <= top).map((p) => `(${cc[p]})*(${powers[p - 1][i][j]})`).join('+')})`)))));
  const m0T = await texOf(m0);
  steps.push({
    title: 'Deduce  A⁻¹', note: 'Multiply every term of the equation by A⁻¹, using A⁻¹A = I.',
    blocks: [
      `${await poly(cc)} = 0`,
      `${await poly(lower)} ${/^-/.test(cc[0]) ? '-' : '+'} ${/^-?1$/.test(cc[0]) ? '' : await texOf(cc[0].replace(/^-/, ''))}A^{-1} = 0`,
      `A^{-1} = ${m0 === '1' ? '' : m0 === '-1' ? '-' : m0T}${BS}left(${await poly(lower)}${BS}right)`,
      `A^{-1} = ${color(GREEN, pm(await texRows(inv)))}`,
    ], text: `A^-1 = ${giacMat(inv)}`,
  });
  if (top === 2) {
    // A^3 = -(c1 A^2 + c0 A) / c2
    const A2 = powers[2];
    const m2 = await norm(`-1/(${cc[2]})`);
    const A3 = await Promise.all(A.map((r, i) => Promise.all(r.map((x, j) => norm(`(${m2})*((${cc[1]})*(${A2[i][j]})+(${cc[0]})*(${x}))`)))));
    const subject = await poly(['0', await norm(`(${m2})*(${cc[0]})`), await norm(`(${m2})*(${cc[1]})`), '0']);
    steps.push({
      title: 'Deduce  A³', note: 'Make A² the subject, then multiply every term by A.',
      blocks: [`A^{3} = ${subject} = ${color(GREEN, pm(await texRows(A3)))}`], text: `A^3 = ${giacMat(A3)}`,
    });
  }
  return { steps, A, inv };
}

async function deduce(v) {
  const { steps, A, inv } = v.type === 'poly' ? await fromPolynomial(v) : await fromProduct(v);
  const eqs = [v.e1, v.e2, v.e3];
  if (eqs.some((t) => String(t || '').trim())) {
    const m = await matchEquations(A, eqs);
    steps.push(...m.steps, ...await solveWithInverse(inv, m.b));
  }
  return steps;
}

export const equationFields = () => [
  opt(expr('e1', 'Hence solve: equation 1', '2x+y=5')), opt(expr('e2', 'equation 2', 'x-y=1')), opt(expr('e3', 'equation 3  (3 × 3 only)', 'x+z=4')),
];

export const SPECS = {
  syscases: {
    title: 'System with a constant',
    intro: 'Reduces [A | b] to row-echelon form, then finds the values of the constant for which there is one solution, infinitely many or none.',
    fields: [mat('a', 'Augmented matrix  [A | b]', { rows: 3, cols: 4, max: 3, maxCols: 4, augBy: 'aug', hint: 'Type the coefficients and, in the last column, the constants. An empty box is 0.' })],
    example: { a: '[[1,1,1,3],[2,3,1,7],[3,4,k,k+8]]' },
    build: systemCases,
  },
  invdeduce: {
    title: 'Deduce the inverse',
    intro: 'A⁻¹ from AB = kI, or from a matrix equation such as A² + mA + nI = 0 (move every term to the left). Equations typed at the bottom are then solved.',
    fields: [
      sel('type', 'The question gives', [['prod', 'two matrices:  AB = kI'], ['poly', 'an equation in A:  A³, A², A, I']], 'prod'),
      mat('a', 'Matrix A', { rows: 3, cols: 3, square: true }), opt(mat('b', 'Matrix B  (for AB = kI)', { rows: 3, cols: 3, square: true, beside: true })),
      opt(expr('c3', 'Coefficient of A³', '1')), opt(expr('c2', 'Coefficient of A²', '1')), opt(expr('c1', 'Coefficient of A', 'm')), opt(expr('c0', 'Coefficient of I', 'n')),
      ...equationFields(),
    ],
    example: { type: 'prod', a: '[[1,1,0],[0,1,1],[1,0,1]]', b: '[[1,-1,1],[1,1,-1],[-1,1,1]]' },
    build: deduce,
  },
};

export const TESTS = [
  ['syscases', { a: '[[1,1,1,3],[2,3,1,7],[3,4,k,k+8]]' }],
  ['syscases', { a: '[[1,2,-1,1],[2,5,1,4],[3,7,0,k]]' }],
  ['invdeduce', { type: 'prod', a: '[[1,1,0],[0,1,1],[1,0,1]]', b: '[[1,-1,1],[1,1,-1],[-1,1,1]]' }],
  ['invdeduce', { type: 'poly', a: '[[3,1,1],[1,3,1],[1,1,3]]', c2: '1', c1: 'm', c0: 'n' }],
];

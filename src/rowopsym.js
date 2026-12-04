// Row operations WITH VARIABLES: same idea as rowops.js, but entries and multipliers may be
// algebraic expressions (k, 2k+1, x^2 ...). Every row operation is done by the CAS (Giac), so the
// result of e.g. R3 -> R3 - (k+1)R1 comes back simplified. rowops.js (numbers only, exact fractions)
// is left untouched. The screen for both is in wiz/rowopswiz.js.
//
// Next step / Auto proposes Gauss-Jordan steps. A pivot that is an expression (not a number) is
// assumed to be non-zero; the assumption is listed under the matrix.
import { giac, preprocess } from './engine.js';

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
export const pretty = (e) => e.replace(/(\d)\*([A-Za-z(])/g, '$1$2').replace(/\*/g, '·').replace(/-/g, '−');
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

export function status(mat, aug, assumed) {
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


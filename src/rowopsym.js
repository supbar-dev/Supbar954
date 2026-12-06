// Row operations WITH VARIABLES: same idea as rowops.js, but entries and multipliers may be
// algebraic expressions (k, 2k+1, x^2 ...). Every row operation is done by the CAS (Giac), so the
// result of e.g. R3 -> R3 - (k+1)R1 comes back simplified. rowops.js (numbers only, exact fractions)
// is left untouched. The screen for both is in wiz/rowopswiz.js.
//
// Next step / Auto proposes Gauss-Jordan steps. A pivot that is an expression (not a number) is
// assumed to be non-zero; the assumption is listed under the matrix.
import { mergeFractions, tidySurds } from './giactex.js';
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
/** a power of a logarithm is written with brackets, (ln x)^2, never ln^2 x */
export function bracketLogPowers(tex) {
  const head = /\\(ln|log)\s*\^\{([^{}]*)\}\s*/g;
  let out = '', last = 0, m;
  while ((m = head.exec(tex))) {
    const start = m.index + m[0].length;
    let end = start;
    if (tex.startsWith('\\left', start)) {                      // the argument is a bracket: find its partner
      const side = /\\(left|right)(?![a-zA-Z])\s*(\\[{}|]|\\[a-zA-Z]+|.)/g;
      side.lastIndex = start;
      let depth = 0, s;
      while ((s = side.exec(tex))) { depth += s[1] === 'left' ? 1 : -1; if (!depth) { end = side.lastIndex; break; } }
    } else {                                                    // a single letter or number
      const one = /^(\\[a-zA-Z]+|[a-zA-Z](?:_\{[^{}]*\})?|\d+)/.exec(tex.slice(start));
      if (one) end = start + one[0].length;
    }
    if (end === start) continue;
    const arg = bracketLogPowers(tex.slice(start, end));
    out += `${tex.slice(last, m.index)}\\left(\\${m[1]}${arg.startsWith('\\left') ? '' : ' '}${arg}\\right)^{${m[2]}}`;
    last = head.lastIndex = end;
  }
  return out + tex.slice(last);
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
    t = tidySurds(mergeFractions(t)).replace(/(?<![A-Za-z])e\^\{1\}/g, 'e');   // e^1 is written e
    // p·q is written pq. The dot stays for a letter times itself, and after d (d·x must not read as "dx")
    t = t.replace(/(?<![\\A-Za-z])(([A-Za-z])(?:\^\{[^{}]*\})?)\s*\\cdot\s*(?=([A-Za-z])(?![A-Za-z]))/g, (all, factor, a, b) => (a === 'd' || a === b ? all : factor));
    t = bracketLogPowers(t);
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

/** the next step of Gaussian elimination toward row-echelon form (see rowops.js), or null when it is reached.
 *  Number pivots are preferred; combining with a pivot that has letters assumes that it is not 0. */
export function echelonOp(mat, ncoef) {
  const rows = mat.length;
  const unit = (e) => e === '1' || e === '-1';
  const int = (e) => /^-?\d+$/.test(e);
  let r = 0;
  for (let c = 0; c < ncoef && r < rows; c++) {
    const cand = [];
    for (let i = r; i < rows; i++) if (!isZ(mat[i][c])) cand.push(i);
    if (!cand.length) continue;
    const best = cand.find((i) => unit(mat[i][c])) ?? cand.find((i) => isNum(mat[i][c]));
    if (isZ(mat[r][c])) return { type: 'swap', i: r, j: best ?? cand[0] };
    const below = cand.filter((i) => i > r);
    if (below.length) {
      const p = mat[r][c];
      if (!unit(p) && best !== undefined && best !== r && (unit(mat[best][c]) || !isNum(p))) return { type: 'swap', i: r, j: best };
      const i = below[0], a = mat[i][c];
      if (!isNum(p)) return { type: 'combo', i, j: r, a: p, b: `-(${a})`, assume: p };
      if (int(p) && int(a) && Number(a) % Number(p) !== 0) {
        const gcd = (x, y) => (y ? gcd(y, x % y) : Math.abs(x));
        const g = gcd(Number(a), Number(p));
        let m = Number(p) / g, n = Number(a) / g;
        if (m < 0) { m = -m; n = -n; }
        return { type: 'combo', i, j: r, a: String(m), b: String(-n) };
      }
      return { type: 'add', i, j: r, k: `-(${a})/(${p})` };
    }
    r++;
  }
  return null;
}

// Row operations on numbers (swap, scale, add a multiple) and the next Gauss-Jordan step. Arithmetic is
// exact (BigInt fractions), so the working stays in fractions. The screen for it is in wiz/rowopswiz.js.
const BS = String.fromCharCode(92);

// ---- exact rationals ----------------------------------------------------------
const babs = (a) => (a < 0n ? -a : a);
const gcd = (a, b) => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
const div = (a, b) => Q(a.n * b.d, a.d * b.n);
const neg = (a) => Q(-a.n, a.d);
export const isZero = (a) => a.n === 0n;
const isOne = (a) => a.n === 1n && a.d === 1n;
const isNeg = (a) => a.n < 0n;

const dec = (t) => {
  if (!t || t === '.') return null;
  const [a, b = ''] = t.split('.');
  return Q(BigInt(a || '0') * 10n ** BigInt(b.length) + BigInt(b || '0'), 10n ** BigInt(b.length));
};
/** "3", "-1.5", "2/3", "" (= 0) -> rational, or null when it is not a number */
export function parseQ(s) {
  s = String(s).trim().split('−').join('-');
  if (!s) return Q(0n);
  const m = s.match(/^([+-]?)(\d*\.?\d*)(?:\/(\d*\.?\d*))?$/);
  if (!m) return null;
  let q = dec(m[2]);
  if (!q) return null;
  if (m[3] !== undefined) { const d = dec(m[3]); if (!d || isZero(d)) return null; q = div(q, d); }
  return m[1] === '-' ? neg(q) : q;
}

export const txt = (q) => (q.d === 1n ? `${q.n}` : `${q.n}/${q.d}`);
export const tex = (q) => (q.d === 1n ? `${q.n}` : `${q.n < 0n ? '-' : ''}${BS}frac{${babs(q.n)}}{${q.d}}`);
const par = (q) => (q.d === 1n ? txt(q) : `(${txt(q)})`);

export const matGiac = (mat) => `[${mat.map((r) => `[${r.map(txt).join(',')}]`).join(',')}]`;
// ---- operations -----------------------------------------------------------------
const clone = (m) => m.map((r) => r.slice());

const signed = (c, first) => {
  const a = isNeg(c) ? neg(c) : c;
  const body = isOne(a) ? '' : par(a);
  return first ? (isNeg(c) ? '−' : '') + body : (isNeg(c) ? ' − ' : ' + ') + body;
};
/** R(i) -> sum of c * R(k), written like  R2 → 3R2 − 4R1  (own row first) */
function linLabel(op) {
  const terms = [...op.terms].sort((a, b) => (b.k === op.i) - (a.k === op.i));
  return `R${op.i + 1} → ` + terms.map((t, n) => signed(t.c, n === 0) + `R${t.k + 1}`).join('');
}

export function applyOp(mat, op) {
  const m = clone(mat);
  if (op.type === 'lin') {
    m[op.i] = m[op.i].map((_, c) => op.terms.reduce((s, t) => add(s, mul(t.c, mat[t.k][c])), Q(0n)));
    return { mat: m, label: linLabel(op), hi: [op.i], kind: 'combo' };
  }
  if (op.type === 'swap') {
    [m[op.i], m[op.j]] = [m[op.j], m[op.i]];
    return { mat: m, label: `R${op.i + 1} ↔ R${op.j + 1}`, hi: [op.i, op.j], kind: 'swap' };
  }
  if (op.type === 'scale') {
    m[op.i] = m[op.i].map((x) => mul(x, op.k));
    const k = isOne(neg(op.k)) ? '−' : par(op.k).split('-').join('−');
    return { mat: m, label: `R${op.i + 1} → ${k}R${op.i + 1}`, hi: [op.i], kind: 'scale' };
  }
  m[op.i] = m[op.i].map((x, c) => add(x, mul(op.k, m[op.j][c])));
  const absK = isNeg(op.k) ? neg(op.k) : op.k;
  const coef = isOne(absK) ? '' : par(absK);
  return { mat: m, label: `R${op.i + 1} → R${op.i + 1} ${isNeg(op.k) ? '−' : '+'} ${coef}R${op.j + 1}`, hi: [op.i], kind: 'add' };
}

/** Parse typed row operations:  r2 -> 3r2 - 4r1,   r1 <-> r3,   R3 → R3 + (1/2)R1 */
export function parseOp(str, nrows) {
  const s = String(str).toLowerCase().split('−').join('-').split('–').join('-').split('→').join('->').split('↔').join('<->').split('×').join('*').split('·').join('*').replace(/\s+/g, '');
  let m = s.match(/^r(\d+)<->r(\d+)$/);
  if (m) {
    const i = +m[1] - 1, j = +m[2] - 1;
    if (i < 0 || j < 0 || i >= nrows || j >= nrows) return { error: `Rows go from R1 to R${nrows}.` };
    return i === j ? { error: 'Choose two different rows.' } : { op: { type: 'swap', i, j } };
  }
  m = s.match(/^r(\d+)->(.+)$/);
  if (!m) return { error: 'Write it like  R2 -> 3R2 - 4R1   or   R1 <-> R3.' };
  const i = +m[1] - 1;
  if (i < 0 || i >= nrows) return { error: `Rows go from R1 to R${nrows}.` };
  const rhs = s.slice(s.indexOf('->') + 2).replace(/[()]/g, '');
  const re = /([+-]?)((?:\d*\.?\d+)(?:\/(?:\d*\.?\d+))?)?\*?r(\d+)/gy;
  const terms = [];
  let used = 0, t;
  while ((t = re.exec(rhs)) !== null) {
    used = re.lastIndex;
    const k = +t[3] - 1;
    if (k < 0 || k >= nrows) return { error: `Rows go from R1 to R${nrows}.` };
    let c = t[2] ? parseQ(t[2]) : Q(1n);
    if (!c) return { error: 'Could not read a number.' };
    if (t[1] === '-') c = neg(c);
    const old = terms.find((x) => x.k === k);
    if (old) old.c = add(old.c, c); else terms.push({ k, c });
  }
  if (!terms.length || used !== rhs.length) return { error: 'Write it like  R2 -> 3R2 - 4R1.' };
  const own = terms.find((x) => x.k === i);
  if (!own || isZero(own.c)) return { error: `Keep a non-zero multiple of R${i + 1} on the right, otherwise the row is lost.` };
  return { op: { type: 'lin', i, terms: terms.filter((x) => !isZero(x.c)) } };
}

/** Rank by exact elimination (used to keep random systems solvable). */
function rankOf(mat) {
  const m = clone(mat); const rows = m.length, cols = m[0].length; let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    const p = m.findIndex((row, i) => i >= r && !isZero(row[c]));
    if (p < 0) continue;
    [m[r], m[p]] = [m[p], m[r]];
    for (let i = r + 1; i < rows; i++) {
      if (isZero(m[i][c])) continue;
      const f = div(m[i][c], m[r][c]);
      m[i] = m[i].map((x, j) => add(x, neg(mul(f, m[r][j]))));
    }
    r++;
  }
  return r;
}

/** A random augmented system [A | b] with small whole numbers, built from a known integer solution. */
export function randomSystem(rows, nc) {
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  for (let tries = 0; tries < 200; tries++) {
    const A = Array.from({ length: rows }, () => Array.from({ length: nc }, () => Q(BigInt(rnd(-4, 4)))));
    if (rankOf(A) < Math.min(rows, nc)) continue;
    const x = Array.from({ length: nc }, () => Q(BigInt(rnd(-4, 4))));
    return A.map((row) => [...row, row.reduce((s, a, j) => add(s, mul(a, x[j])), Q(0n))]);
  }
  return Array.from({ length: rows }, (_, i) => Array.from({ length: nc + 1 }, (_, j) => Q(i === j ? 1n : j === nc ? BigInt(i + 1) : 0n)));
}

/** The next Gauss-Jordan step toward reduced row echelon form, or null when finished. */
export function nextOp(mat, ncoef) {
  const rows = mat.length;
  let r = 0;
  for (let c = 0; c < ncoef && r < rows; c++) {
    let p = -1;
    for (let i = r; i < rows; i++) if (!isZero(mat[i][c])) { p = i; break; }
    if (p < 0) continue;
    if (p !== r) return { type: 'swap', i: r, j: p };
    if (!isOne(mat[r][c])) return { type: 'scale', i: r, k: div(Q(1n), mat[r][c]) };
    for (let i = 0; i < rows; i++) if (i !== r && !isZero(mat[i][c])) return { type: 'add', i, j: r, k: neg(mat[i][c]) };
    r++;
  }
  return null;
}

export function status(mat, aug) {
  const n = mat[0].length, nc = aug ? n - 1 : n;
  if (nextOp(mat, nc)) return '';
  let rank = 0, bad = false;
  for (const row of mat) {
    if (!row.slice(0, nc).every(isZero)) rank++;
    else if (aug && !isZero(row[n - 1])) bad = true;
  }
  if (!aug) return `Reduced row echelon form reached.  Rank = ${rank}.`;
  if (bad) return 'Reduced form reached: a row says 0 = 1, so there is no solution.';
  if (rank < nc) return 'Reduced form reached: infinitely many solutions (free variables).';
  const names = nc <= 3 ? ['x', 'y', 'z'] : Array.from({ length: nc }, (_, k) => `x${k + 1}`);
  return 'Unique solution:  ' + mat.slice(0, nc).map((row, k) => `${names[k]} = ${txt(row[n - 1])}`).join(',   ');
}


// Equations, inequalities, statistics and distributions. Numbers are the values of num.js unless said otherwise.
import * as N from './num.js';
import * as O from './ops.js';
import { tidy } from './numeric.js';

const zero = () => N.rat(0n);
const isZero = (v) => Math.abs(v.x) < 1e-12;

// ---- simultaneous equations ---------------------------------------------------------------------------------------
/** rows [a1, …, an, d]. Returns the values of the unknowns, or 'No Solution' / 'Infinite Solution' */
export function linearSystem(rows) {
  const m = rows.map((r) => [...r]);
  const n = m.length;
  let rank = 0;
  for (let c = 0; c < n; c++) {
    let p = -1;
    for (let r = rank; r < n; r++) if (!isZero(m[r][c]) && (p < 0 || Math.abs(m[r][c].x) > Math.abs(m[p][c].x))) p = r;
    if (p < 0) continue;
    [m[rank], m[p]] = [m[p], m[rank]];
    for (let r = 0; r < n; r++) {
      if (r === rank || isZero(m[r][c])) continue;
      const f = N.div(m[r][c], m[rank][c]);
      m[r] = m[r].map((v, k) => N.sub(v, N.mul(f, m[rank][k])));
    }
    rank++;
  }
  if (rank < n) return m.slice(rank).some((r) => Math.abs(r[n].x) > 1e-9) ? 'No Solution' : 'Infinite Solution';
  return m.map((r, i) => N.div(r[n], r[i]));
}

// ---- polynomial equations ----------------------------------------------------------------------------------------
/** value of the polynomial with coefficients c (highest power first) at x */
export const polyAt = (c, x) => c.reduce((s, v) => N.add(N.mul(s, x), v), zero());
const floatAt = (c, x) => c.reduce((s, v) => s * x + v, 0);

/** all roots as floats [re, im] (Durand–Kerner) */
function floatRoots(c) {
  const a = c.map((v) => v / c[0]), n = a.length - 1;
  let z = Array.from({ length: n }, (_, k) => [Math.cos((2 * Math.PI * k) / n + 0.4) * 1.3, Math.sin((2 * Math.PI * k) / n + 0.4) * 1.3]);
  const times = ([p, q], [r, s]) => [p * r - q * s, p * s + q * r];
  for (let it = 0; it < 500; it++) {
    z = z.map((zi, i) => {
      let f = [1, 0];
      for (let k = 1; k <= n; k++) { f = times(f, zi); f[0] += a[k]; }
      let d = [1, 0];
      z.forEach((zj, j) => { if (j !== i) d = times(d, [zi[0] - zj[0], zi[1] - zj[1]]); });
      const m = d[0] * d[0] + d[1] * d[1] || 1e-30;
      return [zi[0] - (f[0] * d[0] + f[1] * d[1]) / m, zi[1] - (f[1] * d[0] - f[0] * d[1]) / m];
    });
  }
  return z;
}

function quadratic([a, b, c]) {
  const D = N.sub(N.mul(b, b), N.mul(N.rat(4n), N.mul(a, c)));
  const twoA = N.mul(N.rat(2n), a);
  const mid = N.div(N.neg(b), twoA);
  if (isZero(D)) return [mid, mid];
  const step = N.div(N.sqrt(D.x < 0 ? N.neg(D) : D), twoA);
  const size = step.x < 0 ? N.neg(step) : step;
  if (D.x < 0) return [O.cx(mid, size), O.cx(mid, N.neg(size))];
  // the larger root first when a > 0, as the calculator lists them
  return [N.add(mid, step), N.sub(mid, step)];
}

/** the roots of the polynomial, repeated ones repeated; exact where a rational root can be divided out */
export function polyRoots(coeffs) {
  if (isZero(coeffs[0])) throw new N.MathError();
  if (coeffs.length === 2) return [N.div(N.neg(coeffs[1]), coeffs[0])];
  if (coeffs.length === 3) return quadratic(coeffs);
  const guesses = floatRoots(coeffs.map((v) => v.x));
  for (const [x, y] of guesses) {
    if (Math.abs(y) > 1e-4) continue;
    const r = tidy(x, 1e-4);
    if (!N.asRat(r) || !isZero(polyAt(coeffs, r))) continue;
    const down = [coeffs[0]];
    for (let i = 1; i < coeffs.length - 1; i++) down.push(N.add(coeffs[i], N.mul(down[i - 1], r)));
    return sorted([r, ...polyRoots(down)]);
  }
  const f = coeffs.map((v) => v.x), slope = f.slice(0, -1).map((v, i) => v * (f.length - 1 - i));
  return sorted(guesses.map(([x, y]) => {
    if (Math.abs(y) > 1e-7 * Math.max(1, Math.abs(x))) return O.cx(N.num(Math.abs(x) < 1e-10 ? 0 : x), N.num(y));
    let r = x;
    for (let i = 0; i < 20; i++) { const d = floatAt(slope, r); if (!d) break; r -= floatAt(f, r) / d; }
    return N.num(r);
  }));
}
/** real roots first, largest first; then the complex pairs */
const sorted = (roots) => [...roots.filter((r) => !r.im).sort((a, b) => b.x - a.x), ...roots.filter((r) => r.im).sort((a, b) => b.x - a.x || b.im.x - a.im.x)];

/** the turning point of y = ax² + bx + c */
export function vertex([a, b, c]) {
  const x = N.div(N.neg(b), N.mul(N.rat(2n), a));
  return { name: a.x > 0 ? 'Minimum' : 'Maximum', x, y: polyAt([a, b, c], x) };
}

// ---- inequalities --------------------------------------------------------------------------------------------------
export const SIGNS = ['>', '<', '≥', '≤'];
/** the solution of p(x) ? 0 as a list of pieces { lo, hi, closed } (null = no end), or a point { at } */
export function inequality(coeffs, sign) {
  const roots = polyRoots(coeffs).filter((r) => !r.im).sort((a, b) => a.x - b.x);
  const cuts = roots.filter((r, i) => i === 0 || r.x - roots[i - 1].x > 1e-8 * Math.max(1, Math.abs(r.x)));
  const wants = sign === '>' || sign === '≥' ? 1 : -1;
  const closed = sign === '≥' || sign === '≤';
  const f = coeffs.map((v) => v.x);
  const holds = (x) => floatAt(f, x) * wants > 0;
  const test = (i) => {
    if (!cuts.length) return holds(0);
    if (i === 0) return holds(cuts[0].x - 1);
    if (i === cuts.length) return holds(cuts[i - 1].x + 1);
    return holds((cuts[i - 1].x + cuts[i].x) / 2);
  };
  const pieces = [];
  let open = null;   // the piece being built
  for (let i = 0; i <= cuts.length; i++) {
    const inside = test(i);
    if (inside && !open) open = { lo: i ? cuts[i - 1] : null };
    const end = cuts[i] || null;
    // does the solution carry on through the root at the end of this interval?
    if (open && (!end || !(closed && test(i + 1)))) { pieces.push({ ...open, hi: end }); open = null; }
    if (!inside && end && closed && !test(i + 1) && !(i && test(i))) pieces.push({ at: end });
  }
  return { pieces, closed, all: pieces.length === 1 && pieces[0].lo === null && pieces[0].hi === null };
}

// ---- statistics (plain numbers) ----------------------------------------------------------------------------------
const total = (list) => list.reduce((a, b) => a + b, 0);

export function oneVariable(data) {
  const rows = data.filter(([, f = 1]) => f > 0).sort((a, b) => a[0] - b[0]);
  const n = total(rows.map(([, f = 1]) => f));
  if (!n) throw new N.MathError();
  const sx = total(rows.map(([x, f = 1]) => x * f)), sxx = total(rows.map(([x, f = 1]) => x * x * f));
  const mean = sx / n;
  const ss = total(rows.map(([x, f = 1]) => f * (x - mean) ** 2));
  const list = [['\\bar{x}', mean], ['\\Sigma x', sx], ['\\Sigma x^{2}', sxx], ['\\sigma^{2}x', ss / n], ['\\sigma x', Math.sqrt(ss / n)],
    ['s^{2}x', n > 1 ? ss / (n - 1) : NaN], ['sx', n > 1 ? Math.sqrt(ss / (n - 1)) : NaN], ['n', n], ['\\mathrm{min}(x)', rows[0][0]]];
  // quartiles need whole frequencies; they are the medians of the two halves
  if (rows.every(([, f = 1]) => Number.isInteger(f)) && n <= 10000) {
    const flat = rows.flatMap(([x, f = 1]) => Array(f).fill(x));
    const median = (a) => (a.length ? (a[Math.floor((a.length - 1) / 2)] + a[Math.ceil((a.length - 1) / 2)]) / 2 : NaN);
    const half = Math.floor(flat.length / 2);
    list.push(['Q_{1}', median(flat.slice(0, half))], ['\\mathrm{Med}', median(flat)], ['Q_{3}', median(flat.slice(flat.length - half))]);
  }
  list.push(['\\mathrm{max}(x)', rows[rows.length - 1][0]]);
  return list;
}

export function twoVariable(data) {
  const n = total(data.map(([, , f = 1]) => f));
  if (!n) throw new N.MathError();
  const S = (g) => total(data.map(([x, y, f = 1]) => g(x, y) * f));
  const sx = S((x) => x), sy = S((x, y) => y), sxx = S((x) => x * x), syy = S((x, y) => y * y), sxy = S((x, y) => x * y);
  const mx = sx / n, my = sy / n;
  const dx = S((x) => (x - mx) ** 2), dy = S((x, y) => (y - my) ** 2);
  return [['\\bar{x}', mx], ['\\Sigma x', sx], ['\\Sigma x^{2}', sxx], ['\\sigma x', Math.sqrt(dx / n)], ['sx', Math.sqrt(dx / (n - 1))], ['n', n],
    ['\\bar{y}', my], ['\\Sigma y', sy], ['\\Sigma y^{2}', syy], ['\\sigma y', Math.sqrt(dy / n)], ['sy', Math.sqrt(dy / (n - 1))], ['\\Sigma xy', sxy]];
}

export const REGRESSIONS = ['y=a+bx', 'y=a+bx+cx²', 'y=a+b·ln(x)', 'y=a·e^(bx)', 'y=a·b^x', 'y=a·x^b', 'y=a+b/x'];
export function regression(type, data) {
  const logX = type === 2 || type === 5, logY = type === 3 || type === 4 || type === 5;
  const pts = data.map(([x, y, f = 1]) => {
    if ((logX && x <= 0) || (logY && y <= 0) || (type === 6 && x === 0)) throw new N.MathError();
    return [logX ? Math.log(x) : type === 6 ? 1 / x : x, logY ? Math.log(y) : y, f];
  });
  const n = total(pts.map((p) => p[2]));
  if (n < 2) throw new N.MathError();
  const S = (g) => total(pts.map(([x, y, f]) => g(x, y) * f));
  if (type === 1) {
    const row = (k) => [0, 1, 2].map((j) => N.num(S((x) => x ** (j + k))));
    const sol = linearSystem([0, 1, 2].map((k) => [...row(k), N.num(S((x, y) => y * x ** k))]));
    if (typeof sol === 'string') throw new N.MathError();
    return [['a', sol[0].x], ['b', sol[1].x], ['c', sol[2].x]];
  }
  const mx = S((x) => x) / n, my = S((x, y) => y) / n;
  const sxx = S((x) => (x - mx) ** 2), syy = S((x, y) => (y - my) ** 2), sxy = S((x, y) => (x - mx) * (y - my));
  if (!sxx) throw new N.MathError();
  const slope = sxy / sxx, cut = my - slope * mx;
  const a = logY ? Math.exp(cut) : cut, b = type === 4 ? Math.exp(slope) : slope;
  return [['a', a], ['b', b], ['r', syy ? sxy / Math.sqrt(sxx * syy) : 0]];
}

// ---- distributions (plain numbers) ----------------------------------------------------------------------------------
function erfc(x) {
  if (x < 0) return 2 - erfc(-x);
  if (x < 2) {
    let term = x, sum = x;
    for (let n = 1; n < 80; n++) { term *= -x * x / n; sum += term / (2 * n + 1); }
    return 1 - (2 / Math.sqrt(Math.PI)) * sum;
  }
  // continued fraction
  let t = x;
  for (let n = 80; n >= 1; n--) t = x + n / 2 / t;
  return Math.exp(-x * x) / (Math.sqrt(Math.PI) * t);
}
const phi = (z) => erfc(-z / Math.SQRT2) / 2;
const need = (ok) => { if (!ok) throw new N.MathError(); };
const wholeIn = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

export const normalPD = (x, s, m) => { need(s > 0); return Math.exp(-(((x - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI)); };
export const normalCD = (lo, hi, s, m) => {
  need(s > 0 && lo <= hi);
  const a = (lo - m) / s, b = (hi - m) / s;
  // work in the tail that keeps the digits
  return a > 0 ? phi(-a) - phi(-b) : phi(b) - phi(a);
};
export const inverseNormal = (area, s, m) => {
  need(s > 0 && area >= 0 && area <= 1);
  need(area > 0 && area < 1);
  let lo = -40, hi = 40;
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (phi(mid) < area) lo = mid; else hi = mid; }
  return m + s * ((lo + hi) / 2);
};
const logFact = (n) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
export const binomialPD = (x, n, p) => {
  need(wholeIn(n, 0, 100000) && p >= 0 && p <= 1 && wholeIn(x, 0, n));
  if (p === 0 || p === 1) return x === (p ? n : 0) ? 1 : 0;
  return Math.exp(logFact(n) - logFact(x) - logFact(n - x) + x * Math.log(p) + (n - x) * Math.log(1 - p));
};
export const binomialCD = (x, n, p) => { need(wholeIn(x, 0, n)); let s = 0; for (let k = 0; k <= x; k++) s += binomialPD(k, n, p); return Math.min(1, s); };
export const poissonPD = (x, l) => { need(l > 0 && wholeIn(x, 0, 100000)); return Math.exp(x * Math.log(l) - l - logFact(x)); };
export const poissonCD = (x, l) => { need(wholeIn(x, 0, 100000)); let s = 0; for (let k = 0; k <= x; k++) s += poissonPD(k, l); return Math.min(1, s); };

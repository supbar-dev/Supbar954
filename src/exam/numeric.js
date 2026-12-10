// The numerical methods behind ∫, d/dx and SOLVE. Each works on an ordinary function of a number.
import * as N from './num.js';

export class SolveError extends Error { constructor() { super("Can't Solve"); } }

/** a decimal that is (to within tol) a simple fraction is shown as that fraction, e.g. ∫ x² from 0 to 1 = 1/3 */
export function tidy(x, tol = 1e-11) {
  let a = Math.abs(x), p0 = 0, q0 = 1, p1 = 1, q1 = 0;
  for (let i = 0; i < 20; i++) {
    const whole = Math.floor(a);
    [p0, p1] = [p1, whole * p1 + p0];
    [q0, q1] = [q1, whole * q1 + q0];
    if (q1 > 999 || p1 > 1e9) break;
    if (Math.abs(p1 / q1 - Math.abs(x)) <= tol * Math.max(1, Math.abs(x))) return N.rat(BigInt(x < 0 ? -p1 : p1), BigInt(q1));
    if (a - whole < 1e-15) break;
    a = 1 / (a - whole);
  }
  return N.num(x);
}

// Gauss–Kronrod points and weights (7 and 15 points)
const XK = [0.991455371120812639, 0.949107912342758525, 0.864864423359769073, 0.741531185599394440, 0.586087235467691130, 0.405845151377397167, 0.207784955007898468, 0];
const WK = [0.022935322010529225, 0.063092092629978553, 0.104790010322250184, 0.140653259715525919, 0.169004726639267903, 0.190350578064785410, 0.204432940075298892, 0.209482141084727828];
const WG = [0.129484966168869693, 0.279705391489276668, 0.381830050505118945, 0.417959183673469388];

export function integrate(f, a, b) {
  let calls = 0;
  const piece = (lo, hi) => {
    const mid = (lo + hi) / 2, half = (hi - lo) / 2;
    const centre = f(mid);
    let k = centre * WK[7], g = centre * WG[3];
    for (let i = 0; i < 7; i++) {
      const pair = f(mid - half * XK[i]) + f(mid + half * XK[i]);
      k += WK[i] * pair;
      if (i % 2) g += WG[(i - 1) / 2] * pair;
    }
    calls += 15;
    return [k * half, Math.abs((k - g) * half)];
  };
  const go = (lo, hi, tol, depth) => {
    const [value, err] = piece(lo, hi);
    if (err <= tol || err <= 1e-14 * Math.abs(value)) return value;
    if (depth >= 30 || calls > 30000) { if (err > 1e-6) throw new N.MathError(); return value; }
    const mid = (lo + hi) / 2;
    return go(lo, mid, tol / 2, depth + 1) + go(mid, hi, tol / 2, depth + 1);
  };
  return a === b ? 0 : go(a, b, 1e-12, 0);
}

/** the gradient at a (Ridders' method: central differences with shrinking steps) */
export function differentiate(f, a) {
  let h = 0.01 * Math.max(1, Math.abs(a));
  const table = [[]];
  let best = 0, bestErr = Infinity;
  for (let i = 0; i < 10; i++, h /= 1.4) {
    table[i] = [(f(a + h) - f(a - h)) / (2 * h)];
    for (let j = 1, factor = 1.96; j <= i; j++, factor *= 1.96) {
      table[i][j] = (table[i][j - 1] * factor - table[i - 1][j - 1]) / (factor - 1);
      const err = Math.max(Math.abs(table[i][j] - table[i][j - 1]), Math.abs(table[i][j] - table[i - 1][j - 1]));
      if (err <= bestErr) { bestErr = err; best = table[i][j]; }
    }
    if (i === 0) best = table[0][0];
    else if (Math.abs(table[i][i] - table[i - 1][i - 1]) >= 2 * bestErr) break;
  }
  if (!Number.isFinite(best)) throw new N.MathError();
  return best;
}

/** a root of g near the guess: Newton's method, then a search for a change of sign */
export function solve(g, guess) {
  const at = (x) => { try { const y = g(x); return Number.isFinite(y) ? y : null; } catch { return null; } };
  const good = (x, y) => y !== null && Math.abs(y) < 1e-9 * Math.max(1, Math.abs(x));
  let x = guess, y = at(x);
  // a guess outside the domain (ln 0, 1/0): move off it
  for (const d of [1e-3, 1, -1, 10, 0.5]) { if (y !== null) break; x = guess + d; y = at(x); }
  for (let i = 0; i < 80 && y !== null; i++) {
    if (y === 0) return x;
    const h = 1e-7 * Math.max(1, Math.abs(x));
    const up = at(x + h), down = at(x - h);
    if (up === null || down === null || up === down) break;
    let step = y / ((up - down) / (2 * h));
    let next = x - step, ny = at(next);
    for (let k = 0; k < 40 && (ny === null || Math.abs(ny) > Math.abs(y)); k++) { step /= 2; next = x - step; ny = at(next); }
    if (ny === null || Math.abs(ny) > Math.abs(y)) break;
    if (Math.abs(next - x) <= 1e-15 * Math.max(1, Math.abs(x))) { x = next; y = ny; break; }
    x = next; y = ny;
  }
  if (good(x, y)) return x;
  for (let reach = 0.1; reach <= 1e6; reach *= 2) {
    for (const side of [1, -1]) {
      let lo = guess + (side * reach) / 2, hi = guess + side * reach;
      let a = at(lo);
      const b = at(hi);
      if (a === null || b === null || a * b > 0) continue;
      for (let i = 0; i < 200; i++) {
        const mid = (lo + hi) / 2, m = at(mid);
        if (m === null) break;
        if (a * m <= 0) hi = mid; else { lo = mid; a = m; }
      }
      if (good(lo, at(lo))) return lo;
    }
  }
  throw new SolveError();
}

// Arithmetic on everything the calculator can hold: real numbers (num.js), complex numbers { x, e, im },
// matrices { mat: [[number]] } and vectors { vec: [number] }.
import * as N from './num.js';

export class DimError extends Error { constructor() { super('Dimension ERROR'); } }

const zero = () => N.rat(0n);
const isZero = (a) => a.x === 0 && (!a.e || a.e.size === 0);
export const kind = (v) => (v.mat ? 'mat' : v.vec ? 'vec' : v.im ? 'cx' : 'real');
/** functions such as sin and ln take a real number only */
export const real = (v) => { if (kind(v) !== 'real') throw new N.MathError(); return v; };

export const re = (v) => (v.im ? { x: v.x, e: v.e } : v);
export const im = (v) => v.im || zero();
/** a + bi; a real number again when b is 0 */
export const cx = (a, b) => (isZero(b) || Math.abs(b.x) < 1e-14 * Math.max(1, Math.abs(a.x)) ? { x: a.x, e: a.e } : { x: a.x, e: a.e, im: { x: b.x, e: b.e } });
export const I = () => cx(zero(), N.rat(1n));
const scalar = (v) => { if (v.mat || v.vec) throw new N.MathError(); return v; };

// ---- matrices and vectors ----------------------------------------------------------------------------------------
const mapAll = (v, f) => (v.mat ? { mat: v.mat.map((r) => r.map(f)) } : { vec: v.vec.map(f) });
const sameShape = (a, b) => (a.mat && b.mat ? a.mat.length === b.mat.length && a.mat[0].length === b.mat[0].length : a.vec && b.vec && a.vec.length === b.vec.length);
const zip = (a, b, f) => {
  if (!sameShape(a, b)) throw new DimError();
  return a.mat ? { mat: a.mat.map((r, i) => r.map((v, j) => f(v, b.mat[i][j]))) } : { vec: a.vec.map((v, i) => f(v, b.vec[i])) };
};
const sum = (list) => list.reduce((s, v) => N.add(s, v), zero());
const matMul = (A, B) => {
  if (A[0].length !== B.length) throw new DimError();
  return A.map((r) => B[0].map((_, j) => sum(r.map((v, k) => N.mul(v, B[k][j])))));
};
const cross = (a, b) => {
  if (a.length !== b.length) throw new DimError();
  const [x, y, z = zero()] = a, [u, v, w = zero()] = b;
  const part = (p, q, r, s) => N.sub(N.mul(p, q), N.mul(r, s));
  return [part(y, w, z, v), part(z, u, x, w), part(x, v, y, u)];
};
export const dot = (a, b) => {
  if (!a.vec || !b.vec) throw new N.MathError();
  if (a.vec.length !== b.vec.length) throw new DimError();
  return sum(a.vec.map((v, i) => N.mul(v, b.vec[i])));
};
const square = (m) => { if (m.length !== m[0].length) throw new DimError(); return m.length; };
/** the cofactor of the element in row i, column j */
const cofactor = (m, i, j) => {
  const minor = m.filter((_, r) => r !== i).map((r) => r.filter((_, c) => c !== j));
  const d = detOf(minor);
  return (i + j) % 2 ? N.neg(d) : d;
};
function detOf(m) {
  if (!m.length) return N.rat(1n);
  if (m.length === 1) return m[0][0];
  return sum(m[0].map((v, j) => N.mul(v, cofactor(m, 0, j))));
}
export const det = (v) => { if (!v.mat) throw new N.MathError(); square(v.mat); return detOf(v.mat); };
/** the inverse by the adjoint */
function inverse(m) {
  const n = square(m), d = detOf(m);
  if (Math.abs(d.x) < 1e-12) throw new N.MathError();
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => N.div(cofactor(m, j, i), d)));
}
export const transpose = (v) => { if (!v.mat) throw new N.MathError(); return { mat: v.mat[0].map((_, j) => v.mat.map((r) => r[j])) }; };
export const identity = (v) => {
  const n = Math.round(real(v).x);
  if (!N.isInt(v) || n < 1 || n > 3) throw new DimError();
  return { mat: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => N.rat(i === j ? 1n : 0n))) };
};

// ---- arithmetic -----------------------------------------------------------------------------------------------------
export function neg(a) {
  if (a.mat || a.vec) return mapAll(a, N.neg);
  return a.im ? cx(N.neg(re(a)), N.neg(a.im)) : N.neg(a);
}
export function add(a, b) {
  if (a.mat || a.vec || b.mat || b.vec) return zip(a, b, N.add);
  return a.im || b.im ? cx(N.add(re(a), re(b)), N.add(im(a), im(b))) : N.add(a, b);
}
export const sub = (a, b) => add(a, neg(b));
export function mul(a, b) {
  if (a.mat && b.mat) return { mat: matMul(a.mat, b.mat) };
  if (a.vec && b.vec) return { vec: cross(a.vec, b.vec) };
  if ((a.mat && b.vec) || (a.vec && b.mat)) throw new N.MathError();
  if (a.mat || a.vec) return mapAll(a, (v) => N.mul(v, scalar(real(b))));
  if (b.mat || b.vec) return mapAll(b, (v) => N.mul(scalar(real(a)), v));
  if (!a.im && !b.im) return N.mul(a, b);
  const p = re(a), q = im(a), r = re(b), s = im(b);
  return cx(N.sub(N.mul(p, r), N.mul(q, s)), N.add(N.mul(p, s), N.mul(q, r)));
}
export function div(a, b) {
  if (b.mat || b.vec) throw new N.MathError();
  if (a.mat || a.vec) return mapAll(a, (v) => N.div(v, real(b)));
  if (!a.im && !b.im) return N.div(a, b);
  const p = re(a), q = im(a), r = re(b), s = im(b);
  const d = N.add(N.mul(r, r), N.mul(s, s));
  return cx(N.div(N.add(N.mul(p, r), N.mul(q, s)), d), N.div(N.sub(N.mul(q, r), N.mul(p, s)), d));
}
export function pow(a, b) {
  const p = real(b);
  const whole = N.isInt(p) && Math.abs(p.x) <= 40;
  if (a.mat) {
    if (p.x === -1) return { mat: inverse(a.mat) };
    if (!whole || p.x < 1) throw new N.MathError();
    square(a.mat);
    let r = a;
    for (let i = 1; i < Math.round(p.x); i++) r = mul(r, a);
    return r;
  }
  if (a.vec) throw new N.MathError();
  if (!a.im) return N.pow(a, p);
  if (!whole) throw new N.MathError();
  let r = N.rat(1n);
  for (let i = 0; i < Math.abs(Math.round(p.x)); i++) r = mul(r, a);
  return p.x < 0 ? div(N.rat(1n), r) : r;
}

// ---- complex ------------------------------------------------------------------------------------------------------
export const modulus = (v) => N.sqrt(N.add(N.mul(re(v), re(v)), N.mul(im(v), im(v))));
export const conj = (v) => cx(re(v), N.neg(im(v)));
export function arg(v, unit) {
  const a = re(v), b = im(v);
  if (a.x === 0 && b.x === 0) throw new N.MathError();
  const half = unit === 'deg' ? N.rat(180n) : unit === 'gra' ? N.rat(200n) : N.PI();
  if (a.x === 0) return N.div(b.x > 0 ? half : N.neg(half), N.rat(2n));
  const t = N.atrig('tan', N.div(b, a), unit);
  if (a.x > 0) return t;
  return b.x >= 0 ? N.add(t, half) : N.sub(t, half);
}
/** r∠θ */
export const polar = (r, t, unit) => cx(N.mul(real(r), N.trig('cos', real(t), unit)), N.mul(r, N.trig('sin', t, unit)));
/** |v|: the modulus, the length of a vector, or the size of a number */
export function abs(v) {
  if (v.vec) return N.sqrt(dot(v, v));
  if (v.mat) return mapAll(v, (a) => (a.x < 0 ? N.neg(a) : a));
  if (v.im) return modulus(v);
  return v.x < 0 ? N.neg(v) : v;
}
export function sqrt(v) {
  real(v);
  return N.sqrt(v);
}

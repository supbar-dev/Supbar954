// Numbers for the exam calculator. A value is { x, e }: x is the float, e the exact form or null.
// The exact form is a sum of terms q·b, where q is a fraction (BigInt) and b is 1, √d (d squarefree) or π.
// It is kept only while the real calculator could still show it; otherwise the value is a plain decimal.

export class MathError extends Error { constructor() { super('Math ERROR'); } }

const abs = (n) => (n < 0n ? -n : n);
const gcd = (a, b) => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a; };
const LIMIT = 10n ** 15n;
/** a reduced fraction [n, d] with d > 0, or null when it has grown too big to keep exactly */
const frac = (n, d = 1n) => {
  if (d === 0n) throw new MathError();
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d) || 1n;
  n /= g; d /= g;
  return abs(n) > LIMIT || d > LIMIT ? null : [n, d];
};

/** terms: Map from basis ('1', 'p' for π, or the number under the root) to a fraction */
const make = (pairs) => {
  const m = new Map();
  for (const [b, q] of pairs) {
    if (!q) return null;
    const old = m.get(b);
    const sum = old ? frac(old[0] * q[1] + q[0] * old[1], old[1] * q[1]) : q;
    if (!sum) return null;
    if (sum[0] === 0n) m.delete(b); else m.set(b, sum);
  }
  return m.size > 3 ? null : m;
};
const basisValue = (b) => (b === '1' ? 1 : b === 'p' ? Math.PI : Math.sqrt(Number(b)));
const floatOf = (e) => [...e].reduce((s, [b, q]) => s + (Number(q[0]) / Number(q[1])) * basisValue(b), 0);

export const num = (x, e = null) => {
  if (!Number.isFinite(x) || Math.abs(x) >= 1e100) throw new MathError();
  return { x: Math.abs(x) < 1e-99 ? 0 : x, e };
};
const exact = (e, x) => (e ? num(floatOf(e), e) : num(x));
export const rat = (n, d = 1n) => { const q = frac(n, d); return q ? exact(make([['1', q]]), 0) : num(Number(n) / Number(d)); };
export const PI = () => num(Math.PI, new Map([['p', [1n, 1n]]]));
export const E = () => num(Math.E);
/** the fraction of a value that is rational, else null */
export const asRat = (v) => (!v.e ? null : v.e.size === 0 ? [0n, 1n] : v.e.size === 1 && v.e.get('1')) || null;
/** a typed number such as "12.50" */
export function literal(s) {
  if (!/^(\d+\.?\d*|\.\d*)$/.test(s)) return null;
  const [i, f = ''] = s.split('.');
  if (i.length + f.length > 15) return num(Number(s));
  return rat(BigInt((i || '0') + f), 10n ** BigInt(f.length));
}

export const neg = (a) => exact(a.e && make([...a.e].map(([b, [n, d]]) => [b, [-n, d]])), -a.x);
export function add(a, b) {
  const x = a.x + b.x;
  if (a.e && b.e) { const e = make([...a.e, ...b.e]); if (e) return exact(e, x); }
  // two decimals that cancel give 0, not 1e-17
  return num(Math.abs(x) < 1e-13 * Math.max(Math.abs(a.x), Math.abs(b.x)) ? 0 : x);
}
export const sub = (a, b) => add(a, neg(b));

const basisMul = (a, b) => {
  if (a === '1') return [b, 1n];
  if (b === '1') return [a, 1n];
  if (a === 'p' || b === 'p') return null;
  const m = BigInt(a), n = BigInt(b), g = gcd(m, n);
  const d = (m / g) * (n / g);
  return [d === 1n ? '1' : String(d), g];
};
function mulExact(a, b) {
  const out = [];
  for (const [ba, qa] of a) for (const [bb, qb] of b) {
    const p = basisMul(ba, bb);
    if (!p) return null;
    out.push([p[0], frac(qa[0] * qb[0] * p[1], qa[1] * qb[1])]);
  }
  return make(out);
}
export const mul = (a, b) => exact(a.e && b.e && mulExact(a.e, b.e), a.x * b.x);

/** 1/e for one term, or two terms without π (multiply by the conjugate) */
function reciprocal(e) {
  const t = [...e];
  if (t.length === 1) {
    const [b, [n, d]] = t[0];
    if (b === 'p') return null;
    return make([[b, frac(d, b === '1' ? n : n * BigInt(b))]]);
  }
  if (t.length !== 2 || e.has('p')) return null;
  const conj = make([t[0], [t[1][0], [-t[1][1][0], t[1][1][1]]]]);
  const den = conj && mulExact(e, conj);
  const q = den && den.size === 1 && den.get('1');
  return q ? mulExact(conj, new Map([['1', frac(q[1], q[0])]])) : null;
}
export function div(a, b) {
  if (b.x === 0) throw new MathError();
  const x = a.x / b.x;
  // π ÷ π cancels, e.g. (5π/6) ÷ π
  if (a.e && b.e && b.e.size === 1 && b.e.has('p') && a.e.size === 1 && a.e.has('p')) {
    const p = a.e.get('p'), q = b.e.get('p');
    return rat(p[0] * q[1], p[1] * q[0]);
  }
  const r = a.e && b.e && reciprocal(b.e);
  return exact(r && mulExact(a.e, r), x);
}

/** m = k²·r with r squarefree */
function squarePart(m) {
  let k = 1n, r = m;
  for (let p = 2n; p * p <= r; p++) while (r % (p * p) === 0n) { r /= p * p; k *= p; }
  return [k, r];
}
export function sqrt(a) {
  if (a.x < 0) throw new MathError();
  const q = asRat(a);
  if (q && q[0] * q[1] < 10n ** 12n) {
    const [k, r] = squarePart(q[0] * q[1]);   // √(n/d) = √(nd)/d
    return exact(make([[r === 1n ? '1' : String(r), frac(k, q[1])]]), Math.sqrt(a.x));
  }
  return num(Math.sqrt(a.x));
}

export const isInt = (v) => Math.abs(v.x - Math.round(v.x)) < 1e-10 * Math.max(1, Math.abs(v.x));
/** a decimal result that is a whole number is kept as one (log 1000 = 3) */
export const snap = (x) => (Math.abs(x - Math.round(x)) < 1e-11 * Math.max(1, Math.abs(x)) && Math.abs(x) < 1e14 ? rat(BigInt(Math.round(x))) : num(x));

const intRoot = (n, k) => { const r = BigInt(Math.round(Number(abs(n)) ** (1 / k))); return r ** BigInt(k) === abs(n) ? (n < 0n ? -r : r) : null; };
export function pow(a, b) {
  if (a.x === 0 && b.x <= 0) throw new MathError();
  const p = asRat(b);
  if (p && p[1] === 1n && abs(p[0]) <= 40n) {
    let r = rat(1n);
    for (let i = 0n; i < abs(p[0]); i++) r = mul(r, a);
    return p[0] < 0n ? div(rat(1n), r) : r;
  }
  if (p && p[1] === 2n && abs(p[0]) === 1n) return p[0] > 0n ? sqrt(a) : div(rat(1n), sqrt(a));
  if (a.x < 0) {
    // an odd root of a negative number is real
    if (!p || p[1] % 2n === 0n) throw new MathError();
    const r = pow(neg(a), b);
    return p[0] % 2n === 0n ? r : neg(r);
  }
  const q = asRat(a);
  if (p && q && p[1] <= 12n && abs(p[0]) <= 12n) {
    const n = intRoot(q[0], Number(p[1])), d = intRoot(q[1], Number(p[1]));
    if (n !== null && d !== null) return pow(rat(n, d), rat(p[0]));
  }
  return num(a.x ** b.x);
}
export const root = (index, a) => {
  if (index.x === 2) return sqrt(a);
  if (index.x === 0) throw new MathError();
  return pow(a, div(rat(1n), index));
};

const whole = (v, max = 9999999999) => { const n = Math.round(v.x); if (!isInt(v) || n < 0 || n > max) throw new MathError(); return n; };
export function factorial(a) {
  const n = whole(a, 69);
  let r = 1n;
  for (let i = 2n; i <= BigInt(n); i++) r *= i;
  return n <= 17 ? rat(r) : num(Number(r));
}
export function choose(n, r, ordered) {
  const N = whole(n), R = whole(r);
  if (R > N || (ordered ? R : Math.min(R, N - R)) > 1000) throw new MathError();
  let x = 1;
  const k = ordered ? R : Math.min(R, N - R);
  for (let i = 0; i < k; i++) x = ordered ? x * (N - i) : (x * (N - i)) / (i + 1);
  return snap(x);
}
const wholeSigned = (v) => { if (!isInt(v)) throw new MathError(); return BigInt(Math.round(v.x)); };
export const GCD = (a, b) => rat(gcd(wholeSigned(a), wholeSigned(b)));
export const LCM = (a, b) => { const m = wholeSigned(a), n = wholeSigned(b); return m && n ? rat(abs((m / gcd(m, n)) * n)) : rat(0n); };

// ---- trigonometry -------------------------------------------------------------------------------------------------
const UNIT = { deg: Math.PI / 180, rad: 1, gra: Math.PI / 200 };
const q = (n, d = 1) => [BigInt(n), BigInt(d)];
// exact values for 0°, 15°, …, 90°
const SIN = [[], [['6', q(1, 4)], ['2', q(-1, 4)]], [['1', q(1, 2)]], [['2', q(1, 2)]], [['3', q(1, 2)]], [['6', q(1, 4)], ['2', q(1, 4)]], [['1', q(1)]]];
const TAN = [[], [['1', q(2)], ['3', q(-1)]], [['3', q(1, 3)]], [['1', q(1)]], [['3', q(1)]], [['1', q(2)], ['3', q(1)]], null];

/** the angle as an exact number of degrees [n, d], when it is one */
function degreesOf(a, unit) {
  if (!a.e) return null;
  if (unit === 'rad') {
    if (a.e.size === 0) return q(0);
    const p = a.e.size === 1 && a.e.get('p');
    return p ? frac(p[0] * 180n, p[1]) : null;
  }
  const r = asRat(a);
  return r && (unit === 'gra' ? frac(r[0] * 9n, r[1] * 10n) : r);
}
export function trig(name, a, unit) {
  const t = a.x * UNIT[unit];
  if (Math.abs(a.x) >= (unit === 'rad' ? 157079632.7 : 9e9)) throw new MathError();
  const d = degreesOf(a, unit);
  if (d && d[1] === 1n && d[0] % 15n === 0n) {
    const deg = Number(((d[0] % 360n) + 360n) % 360n);
    if (name === 'tan') {
      const h = deg % 180, i = (h <= 90 ? h : 180 - h) / 15;
      if (!TAN[i]) throw new MathError();
      const v = exact(make(TAN[i]), 0);
      return h <= 90 ? v : neg(v);
    }
    const s = name === 'cos' ? (deg + 90) % 360 : deg;
    const h = s % 180, v = exact(make(SIN[(h <= 90 ? h : 180 - h) / 15]), 0);
    return s < 180 ? v : neg(v);
  }
  return num(Math[name](t));
}
export function atrig(name, a, unit) {
  if (name !== 'tan' && Math.abs(a.x) > 1 + 1e-12) throw new MathError();
  const x = name === 'tan' ? a.x : Math.max(-1, Math.min(1, a.x));
  const t = Math[`a${name}`](x);
  const deg = (t * 180) / Math.PI, n = Math.round(deg / 15) * 15;
  if (a.e && Math.abs(deg - n) < 1e-9) {
    const angle = unit === 'deg' ? rat(BigInt(n)) : unit === 'gra' ? rat(BigInt(n) * 10n, 9n) : mul(rat(BigInt(n), 180n), PI());
    return angle;
  }
  return num(t / UNIT[unit]);
}
export const toUnit = (radians, unit) => radians / UNIT[unit];

// ---- showing a value ------------------------------------------------------------------------------------------------
const trim = (s) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
const sciTex = (m, p) => `${m}{\\times}10^{${p}}`;
function sciParts(x, digits) {
  const [m, p] = x.toExponential(digits - 1).split('e');
  return [m, Number(p)];
}
/** a decimal as the screen shows it. format: { type: 'norm' | 'fix' | 'sci', n } */
export function decimalTex(x, format = { type: 'norm', n: 1 }) {
  if (format.type === 'fix' && Math.abs(x) < 1e10) { const s = x.toFixed(format.n); return /^-0(\.0*)?$/.test(s) ? s.slice(1) : s; }
  if (format.type === 'sci') { const [m, p] = sciParts(x, format.n || 10); return sciTex(m, p); }
  if (x === 0) return '0';
  const r = Number(x.toPrecision(10)), size = Math.abs(r);
  if (size >= 1e10 || size < (format.type === 'norm' && format.n === 2 ? 1e-9 : 1e-2)) { const [m, p] = sciParts(x, 10); return sciTex(trim(m), p); }
  return trim(r.toFixed(Math.max(0, 9 - Math.floor(Math.log10(size)))));
}
/** engineering notation; shift moves the exponent down (positive) or up by multiples of 3 */
export function engTex(x, shift = 0) {
  if (x === 0) return sciTex('0', 0);
  const p = 3 * Math.floor(Math.log10(Math.abs(Number(x.toPrecision(10)))) / 3) - 3 * shift;
  const m = x / 10 ** p;
  return sciTex(trim(Number(m.toPrecision(10)).toFixed(Math.max(0, 9 - Math.max(0, Math.floor(Math.log10(Math.abs(m))))))), p);
}

const digits = (n) => String(abs(n)).length;
/** the exact form as the screen would show it, or null when only the decimal is shown */
export function exactTex(v, { mixed = false } = {}) {
  if (!v.e) return null;
  const terms = [...v.e];
  if (!terms.length) return '0';
  const r = asRat(v);
  if (r) {
    const [n, d] = r;
    const sign = n < 0n ? '-' : '';
    if (d === 1n) return digits(n) <= 10 ? String(n) : null;
    const w = abs(n) / d, top = mixed ? abs(n) % d : abs(n);
    if (digits(top) + digits(d) + (mixed && w ? digits(w) + 1 : 0) > 9) return null;
    return `${sign}${mixed && w ? w : ''}\\dfrac{${top}}{${d}}`;
  }
  if (terms.length > 2) return null;
  if (v.e.has('p')) {
    const p = terms.length === 1 && v.e.get('p');
    if (!p || digits(p[0]) + digits(p[1]) > 8) return null;
    const [n, d] = p, top = `${abs(n) === 1n ? '' : abs(n)}\\pi`;
    return `${n < 0n ? '-' : ''}${d === 1n ? top : `\\dfrac{${top}}{${d}}`}`;
  }
  const den = terms.reduce((l, [, t]) => (l / gcd(l, t[1])) * t[1], 1n);
  // the calculator shows surds only while the numbers stay small
  const parts = terms.map(([b, t]) => [b, t[0] * (den / t[1])]).sort((a, b) => (a[0] === '1' ? -1 : b[0] === '1' ? 1 : Number(b[0]) - Number(a[0])));
  if (den >= 100n || parts.some(([b, c]) => abs(c) >= 100n || (b !== '1' && Number(b) >= 1000))) return null;
  const term = ([b, c]) => (b === '1' ? `${abs(c)}` : `${abs(c) === 1n ? '' : abs(c)}\\sqrt{${b}}`);
  if (parts.every(([, c]) => c < 0n)) return `-${exactTex(neg(v))}`;
  if (parts[0][1] < 0n && parts[0][0] !== '1') parts.reverse();   // −1 + √2, but √6 − √2
  const top = parts.map((t, i) => `${t[1] < 0n ? '-' : i ? '+' : ''}${term(t)}`).join('');
  return den === 1n ? top : `\\dfrac{${top}}{${den}}`;
}

/** prime factorisation of a whole number up to 10 digits, else null */
export function factorTex(v) {
  let n = Math.round(v.x);
  if (!isInt(v) || n < 2 || n > 9999999999) return null;
  const out = [];
  for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) {
    let k = 0;
    while (n % p === 0) { n /= p; k++; }
    if (k) out.push(k > 1 ? `${p}^{${k}}` : String(p));
  }
  if (n > 1) out.push(String(n));
  return out.join('{\\times}');
}
export function dmsTex(x) {
  const a = Math.abs(x);
  if (a >= 1e7) return null;
  let d = Math.floor(a), m = Math.floor((a - d) * 60), s = Number(((a - d - m / 60) * 3600).toFixed(2));
  if (s >= 60) { s -= 60; m++; }
  if (m >= 60) { m -= 60; d++; }
  return `${x < 0 ? '-' : ''}${d}^{\\circ}${m}^{\\prime}${trim(s.toFixed(2))}^{\\prime\\prime}`;
}

// Evaluates the nodes of the input line in the calculator's order of operations:
// brackets and functions, then x², x!, powers, then (−), then multiplication with the sign left out (2π, 3(4)),
// then nPr / nCr, then × ÷, then + −. So −2² = −4 and 1 ÷ 2π = 1 ÷ (2π).
import * as N from './num.js';
import * as O from './ops.js';
import { integrate, differentiate, tidy } from './numeric.js';

/** the variables an expression asks for, in the order they appear (x inside ∫, d/dx and Σ is not one) */
export function variablesOf(nodes, found = [], bound = false) {
  for (const n of nodes) {
    if (!n.a) { if (/^[A-FMxy]$/.test(n.k) && !(bound && n.k === 'x') && !found.includes(n.k)) found.push(n.k); continue; }
    const calculus = n.k === 'integ' || n.k === 'deriv' || n.k === 'sum';
    n.a.forEach((slot, i) => variablesOf(slot, found, bound || (calculus && i === 0)));
  }
  return found;
}

export class SyntaxErr extends Error { constructor() { super('Syntax ERROR'); } }

const isDigit = (n) => n && !n.a && /^[\d.]$/.test(n.k);
const startsValue = (n) => n && (!!n.a && n.k !== 'pow' || isDigit(n) || n.k === '(' || n.k.endsWith('(') || ['pi', 'e', 'Ans', 'ran', 'i'].includes(n.k) || /^([A-FMxy]|(Mat|Vct)([A-D]|Ans))$/.test(n.k));

/**
 * ctx: { angle: 'deg' | 'rad' | 'gra', ans, vars, mats, vcts, complex }
 * Returns { value, brackets }: brackets lists the places where the calculator adds its own ( ) after ÷.
 */
export function evaluate(nodes, ctx) {
  const brackets = [];
  // ▶r∠θ or ▶a+bi at the end chooses how a complex answer is written
  const last = nodes[nodes.length - 1]?.k;
  const form = last === 'topolar' ? 'polar' : last === 'torect' ? 'rect' : null;
  const value = run(form ? nodes.slice(0, -1) : nodes, ctx, brackets);
  return { value, brackets, form };
}
/** put the added brackets into the expression, as the calculator does on its screen */
export function addBrackets(brackets) {
  for (const { seq, from, to } of [...brackets].sort((a, b) => b.from - a.from)) {
    seq.splice(to, 0, { k: ')' });
    seq.splice(from, 0, { k: '(' });
  }
}

function run(seq, ctx, brackets) {
  if (!seq.length) throw new SyntaxErr();
  let i = 0;
  const peek = () => seq[i];
  const is = (k) => seq[i] && !seq[i].a && seq[i].k === k;
  const sub = (list) => run(list, ctx, brackets);

  function expr() {
    let v = term();
    while (is('+') || is('-')) { const op = seq[i++].k; const w = term(); v = op === '+' ? O.add(v, w) : O.sub(v, w); }
    return v;
  }
  function term() {
    let v = perm();
    while (is('*') || is('/')) {
      const op = seq[i++].k, from = i;
      const [w, implied] = perm(true);
      if (op === '/' && implied) brackets.push({ seq, from, to: i });
      v = op === '*' ? O.mul(v, w) : O.div(v, w);
    }
    return v;
  }
  function perm(report) {
    let [v, implied] = product();
    while (is('nPr') || is('nCr') || is('angle') || is('dot')) {
      const op = seq[i++].k, w = product()[0];
      v = op === 'angle' ? O.polar(v, w, ctx.angle) : op === 'dot' ? O.dot(v, w) : N.choose(O.real(v), O.real(w), op === 'nPr');
    }
    return report ? [v, implied] : v;
  }
  function product() {
    let v = signed(), implied = false;
    while (startsValue(peek())) { v = O.mul(v, signed()); implied = true; }
    return [v, implied];
  }
  function signed() {
    // the − key at the start of a value is read as a negative sign
    if (is('neg') || is('-')) { i++; return O.neg(signed()); }
    if (is('+')) { i++; return signed(); }
    return postfix();
  }
  function postfix() {
    let v = primary();
    for (;;) {
      const n = peek();
      if (!n) return v;
      if (n.k === 'pow') { i++; v = O.pow(v, sub(n.a[0])); }
      else if (n.k === 'sq') { i++; v = O.pow(v, N.rat(2n)); }
      else if (n.k === 'cube') { i++; v = O.pow(v, N.rat(3n)); }
      else if (n.k === 'inv') { i++; v = O.pow(v, N.rat(-1n)); }
      else if (n.k === 'fact') { i++; v = N.factorial(O.real(v)); }
      else if (n.k === 'pct') { i++; v = O.div(v, N.rat(100n)); }
      else if (n.k === 'dms') {
        // degrees ° [minutes ° [seconds °]]
        i++;
        for (const part of [60n, 3600n]) {
          const save = i;
          if (!isDigit(peek())) break;
          const m = number();
          if (!is('dms')) { i = save; break; }
          i++;
          const piece = N.div(m, N.rat(part));
          v = v.x < 0 ? N.sub(v, piece) : N.add(v, piece);
        }
      } else return v;
    }
  }
  function number() {
    let s = '';
    while (isDigit(peek())) s += seq[i++].k;
    const v = N.literal(s);
    if (!v) throw new SyntaxErr();
    if (!is('EXP')) return v;
    i++;
    let sign = 1n;
    if (is('neg') || is('-')) { sign = -1n; i++; } else if (is('+')) i++;
    let p = '';
    while (isDigit(peek()) && peek().k !== '.') p += seq[i++].k;
    if (!p || p.length > 2) throw new SyntaxErr();
    return N.mul(v, N.pow(N.rat(10n), N.rat(sign * BigInt(p))));
  }
  const close = () => { if (is(')')) i++; else if (peek() && !is(',')) throw new SyntaxErr(); };
  function primary() {
    const n = peek();
    if (!n) throw new SyntaxErr();
    if (isDigit(n)) return number();
    i++;
    if (n.a) return template(n);
    const k = n.k;
    if (k === 'pi') return N.PI();
    if (k === 'e') return N.E();
    if (k === 'Ans') return ctx.ans;
    if (k === 'i') { if (!ctx.complex) throw new SyntaxErr(); return O.I(); }
    if (/^(Mat|Vct)([A-D]|Ans)$/.test(k)) {
      const held = k.startsWith('Mat') ? ctx.mats?.[k.slice(3)] : ctx.vcts?.[k.slice(3)];
      if (!held) throw new O.DimError();
      return held;
    }
    if (k === 'ran') return N.rat(BigInt(Math.floor(Math.random() * 1000)), 1000n);
    if (/^[A-FMxy]$/.test(k)) return ctx.vars[k] || N.rat(0n);
    if (k === '(') { const v = expr(); close(); return v; }
    if (k.endsWith('(')) return call(k.slice(0, -1));
    throw new SyntaxErr();
  }
  function call(name) {
    const a = expr();
    if (name === 'GCD' || name === 'LCM' || name === 'Angle') {
      if (!is(',')) throw new SyntaxErr();
      i++;
      const b = expr(); close();
      if (name !== 'Angle') return N[name](O.real(a), O.real(b));
      const cos = O.div(O.dot(a, b), O.mul(O.abs(a), O.abs(b)));
      return N.atrig('cos', cos, ctx.angle);
    }
    close();
    if (name === 'det') return O.det(a);
    if (name === 'Trn') return O.transpose(a);
    if (name === 'Identity') return O.identity(a);
    if (name === 'UnitV') { if (!a.vec) throw new N.MathError(); return O.div(a, O.abs(a)); }
    if (name === 'Arg') return O.arg(a, ctx.angle);
    if (name === 'Conjg') return O.conj(a);
    if (name === 'ReP') return O.re(a);
    if (name === 'ImP') return O.im(a);
    O.real(a);
    if (name === 'sin' || name === 'cos' || name === 'tan') return N.trig(name, a, ctx.angle);
    if (name === 'asin' || name === 'acos' || name === 'atan') return N.atrig(name.slice(1), a, ctx.angle);
    if (name === 'ln' || name === 'log') { if (a.x <= 0) throw new N.MathError(); return N.snap(name === 'ln' ? Math.log(a.x) : Math.log10(a.x)); }
    if (name === 'Int') return N.rat(BigInt(Math.trunc(a.x)));
    if (name === 'Intg') return N.rat(BigInt(Math.floor(a.x)));
    return N.snap(Math[name](a.x));   // the hyperbolic functions
  }
  /** the value of a list of nodes when the variable has the given value */
  function using(list, name, value) {
    const old = ctx.vars[name];
    ctx.vars[name] = value;
    try { return run(list, ctx, []); } finally { ctx.vars[name] = old; }
  }
  function calculus(n) {
    const f = (x) => using(n.a[0], 'x', N.num(x)).x;
    if (n.k === 'deriv') return tidy(differentiate(f, sub(n.a[1]).x), 1e-9);
    const lo = sub(n.a[1]), hi = sub(n.a[2]);
    if (n.k === 'integ') return tidy(integrate(f, lo.x, hi.x));
    if (!N.isInt(lo) || !N.isInt(hi) || hi.x < lo.x || hi.x - lo.x >= 100000) throw new N.MathError();
    let total = N.rat(0n);
    for (let k = Math.round(lo.x); k <= Math.round(hi.x); k++) total = N.add(total, using(n.a[0], 'x', N.rat(BigInt(k))));
    return total;
  }
  function template(n) {
    if (n.k === 'integ' || n.k === 'deriv' || n.k === 'sum') return calculus(n);
    const v = n.a.map(sub);
    if (n.k === 'abs') return O.abs(v[0]);
    if (n.k === 'frac') return O.div(v[0], v[1]);
    // in complex mode the square root of a negative number is imaginary
    if (n.k === 'sqrt' && ctx.complex && !v[0].im && v[0].x < 0) return O.cx(N.rat(0n), N.sqrt(N.neg(v[0])));
    v.forEach(O.real);
    switch (n.k) {
      case 'mixed': { const part = N.div(v[1], v[2]); return v[0].x < 0 ? N.sub(v[0], part) : N.add(v[0], part); }
      case 'sqrt': return N.sqrt(v[0]);
      case 'cbrt': return N.root(N.rat(3n), v[0]);
      case 'nroot': return N.root(v[0], v[1]);
      case 'logb': {
        const [b, a] = v;
        if (a.x <= 0 || b.x <= 0 || b.x === 1) throw new N.MathError();
        return N.snap(Math.log(a.x) / Math.log(b.x));
      }
      case 'exp': return v[0].e && v[0].x === 0 ? N.rat(1n) : N.num(Math.exp(v[0].x));
      case 'ten': return N.pow(N.rat(10n), v[0]);
      default: throw new SyntaxErr();   // a power with nothing in front of it
    }
  }

  const v = expr();
  if (i < seq.length) throw new SyntaxErr();
  return v;
}

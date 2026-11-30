// Tiny expression compiler for plotting: "2x^2 - sin(x)/x" -> (x) => number.
// Handles implicit multiplication, ^ (right-assoc, -x^2 = -(x^2)), common functions.
// No eval of user text: the source is parsed into a closure tree.

const FUNCS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, asinh: Math.asinh, acosh: Math.acosh, atanh: Math.atanh,
  exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10, log2: Math.log2,
  sqrt: Math.sqrt, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, round: Math.round,
  sign: Math.sign, cbrt: Math.cbrt,
};
const CONSTS = { pi: Math.PI, 'π': Math.PI, e: Math.E, inf: Infinity };

function tokenize(src) {
  const toks = [];
  let i = 0;
  const isDigit = (c) => c >= '0' && c <= '9';
  const isAlpha = (c) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_' || c === 'π';
  while (i < src.length) {
    const c = src[i];
    if (c === ' ' || c === '\t') { i++; continue; }
    if (isDigit(c) || (c === '.' && isDigit(src[i + 1] || ''))) {
      let j = i;
      while (isDigit(src[j] || '') || src[j] === '.') j++;
      if ((src[j] === 'e' || src[j] === 'E') && (isDigit(src[j + 1] || '') || ((src[j + 1] === '-' || src[j + 1] === '+') && isDigit(src[j + 2] || '')))) {
        j += 2;
        while (isDigit(src[j] || '')) j++;
      }
      toks.push({ t: 'num', v: parseFloat(src.slice(i, j)) });
      i = j; continue;
    }
    if (isAlpha(c)) {
      let j = i;
      while (isAlpha(src[j] || '') || isDigit(src[j] || '')) j++;
      toks.push({ t: 'id', v: src.slice(i, j) });
      i = j; continue;
    }
    if ('+-*/^(),'.includes(c)) { toks.push({ t: c }); i++; continue; }
    if (c === '×' || c === '·') { toks.push({ t: '*' }); i++; continue; }
    if (c === '÷') { toks.push({ t: '/' }); i++; continue; }
    if (c === '−') { toks.push({ t: '-' }); i++; continue; }
    if (c === '√') { toks.push({ t: 'id', v: 'sqrt' }); i++; continue; }
    throw new Error(`Unexpected "${c}"`);
  }
  return toks;
}

export function toFunction(src, variable = 'x') {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const startsPrimary = (t) => t && (t.t === 'num' || t.t === 'id' || t.t === '(');

  function expr() {
    let l = term();
    while (peek() && (peek().t === '+' || peek().t === '-')) {
      const op = toks[p++].t, r = term(), a = l;
      l = op === '+' ? (x) => a(x) + r(x) : (x) => a(x) - r(x);
    }
    return l;
  }
  function term() {
    let l = unary();
    for (;;) {
      const t = peek();
      if (t && (t.t === '*' || t.t === '/')) {
        p++;
        const r = unary(), a = l;
        l = t.t === '*' ? (x) => a(x) * r(x) : (x) => a(x) / r(x);
      } else if (startsPrimary(t)) { // implicit multiplication: 2x, x(x+1), (a)(b)
        const r = unary(), a = l;
        l = (x) => a(x) * r(x);
      } else return l;
    }
  }
  function unary() {
    const t = peek();
    if (t && t.t === '-') { p++; const a = unary(); return (x) => -a(x); }
    if (t && t.t === '+') { p++; return unary(); }
    return power();
  }
  function power() {
    const base = primary();
    if (peek() && peek().t === '^') {
      p++;
      const ex = unary(); // right-assoc, allows x^-2
      return (x) => Math.pow(base(x), ex(x));
    }
    return base;
  }
  function primary() {
    const t = toks[p++];
    if (!t) throw new Error('Unexpected end');
    if (t.t === 'num') return () => t.v;
    if (t.t === '(') {
      const e = expr();
      if (!peek() || peek().t !== ')') throw new Error('Missing )');
      p++; return e;
    }
    if (t.t === 'id') {
      const name = t.v;
      if (name === variable) return (x) => x;
      if (name in FUNCS && peek() && peek().t === '(') {
        p++;
        const arg = expr();
        if (!peek() || peek().t !== ')') throw new Error('Missing )');
        p++;
        const f = FUNCS[name];
        return (x) => f(arg(x));
      }
      if (name in CONSTS) { const v = CONSTS[name]; return () => v; }
      throw new Error(`Unknown name "${name}"`);
    }
    throw new Error(`Unexpected "${t.t}"`);
  }

  const f = expr();
  if (p < toks.length) throw new Error(`Unexpected "${toks[p].t === 'id' ? toks[p].v : toks[p].t}"`);
  return f;
}

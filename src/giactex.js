// Giac input text -> LaTeX, so that lines which were not typed in the entry line (the pop-up input forms)
// are still shown in natural notation:  integrate(x^2,x,0,3)  ->  \int_0^3 x^2 dx
//
//   giacToLatex(text) -> LaTeX string, or null when the text cannot be parsed
const BS = String.fromCharCode(92);

// ---- tokenizer ------------------------------------------------------------------------------
function tokenize(src) {
  const t = []; let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    let m;
    if ((m = /^\d+(\.\d+)?([eE][+-]?\d+)?/.exec(src.slice(i)))) { t.push({ k: 'num', v: m[0] }); i += m[0].length; continue; }
    if ((m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i)))) { t.push({ k: 'id', v: m[0] }); i += m[0].length; continue; }
    if ((m = /^(:=|<=|>=|!=|->)/.exec(src.slice(i)))) { t.push({ k: 'op', v: m[0] }); i += 2; continue; }
    if ('+-*/^=<>,()[]!'.includes(c)) { t.push({ k: 'op', v: c }); i++; continue; }
    return null;
  }
  return t;
}

// ---- parser (precedence climbing) --------------------------------------------------------------
function parse(tokens) {
  let p = 0;
  const peek = () => tokens[p], isOp = (v) => tokens[p] && tokens[p].k === 'op' && tokens[p].v === v;
  const fail = () => { throw new Error('parse'); };
  function rel() {
    let l = add();
    while (peek() && peek().k === 'op' && ['=', ':=', '<', '>', '<=', '>=', '!=', '->'].includes(peek().v)) { const op = tokens[p++].v; l = { t: 'bin', op, l, r: add() }; }
    return l;
  }
  function add() {
    let l = mul();
    while (isOp('+') || isOp('-')) { const op = tokens[p++].v; l = { t: 'bin', op, l, r: mul() }; }
    return l;
  }
  function mul() {
    let l = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) { const op = tokens[p++].v; l = { t: 'bin', op, l, r: unary() }; }
      else if (peek() && (peek().k === 'id' || peek().k === 'num' || isOp('(')) && l.t !== 'bin') { l = { t: 'bin', op: '*', l, r: unary(), implicit: true }; }
      else return l;
    }
  }
  function unary() {
    if (isOp('-')) { p++; return { t: 'neg', x: unary() }; }
    if (isOp('+')) { p++; return unary(); }
    return pow();
  }
  function pow() {
    let b = post();
    if (isOp('^')) { p++; return { t: 'bin', op: '^', l: b, r: unary() }; }
    return b;
  }
  function post() {
    let x = atom();
    while (isOp('!')) { p++; x = { t: 'fact', x }; }
    return x;
  }
  function args(close) {
    const out = [];
    if (isOp(close)) { p++; return out; }
    for (;;) {
      out.push(rel());
      if (isOp(',')) { p++; continue; }
      if (isOp(close)) { p++; return out; }
      fail();
    }
  }
  function atom() {
    const tk = tokens[p++];
    if (!tk) fail();
    if (tk.k === 'num') return { t: 'num', v: tk.v };
    if (tk.k === 'id') {
      if (isOp('(')) { p++; return { t: 'call', name: tk.v, args: args(')') }; }
      return { t: 'id', v: tk.v };
    }
    if (tk.v === '(') { const x = rel(); if (!isOp(')')) fail(); p++; return { t: 'paren', x }; }
    if (tk.v === '[') return { t: 'list', items: args(']') };
    fail();
  }
  const tree = rel();
  if (p !== tokens.length) fail();
  return tree;
}

// ---- printer --------------------------------------------------------------------------------------
const GREEK = { pi: 'pi', alpha: 'alpha', beta: 'beta', gamma: 'gamma', delta: 'delta', theta: 'theta', lambda: 'lambda', mu: 'mu', sigma: 'sigma', phi: 'phi', omega: 'omega' };
const FUNC = { sin: 'sin', cos: 'cos', tan: 'tan', asin: 'arcsin', acos: 'arccos', atan: 'arctan', ln: 'ln', sinh: 'sinh', cosh: 'cosh', tanh: 'tanh', log10: 'log', arg: 'arg', gcd: 'gcd', lcm: 'lcm', max: 'max', min: 'min' };
const strip = (n) => (n.t === 'paren' ? strip(n.x) : n);
const isScalarList = (n) => n.t === 'list' && n.items.length > 0 && n.items.every((x) => x.t !== 'list');
const isMatrix = (n) => n.t === 'list' && n.items.length > 0 && n.items.every((x) => x.t === 'list');

function pr(n, ctx = {}) {
  switch (n.t) {
    case 'num': return n.v;
    case 'id': {
      if (n.v === 'inf') return `${BS}infty`;
      if (GREEK[n.v]) return `${BS}${GREEK[n.v]}`;
      const m = n.v.match(/^([A-Za-z])_?(\d+)$/);
      return m ? `${m[1]}_{${m[2]}}` : n.v.length > 1 ? `${BS}mathrm{${n.v.replace(/_/g, `${BS}_`)}}` : n.v;
    }
    case 'paren': return `${BS}left(${pr(n.x)}${BS}right)`;
    case 'neg': return `-${n.x.t === 'bin' && (n.x.op === '+' || n.x.op === '-') ? `${BS}left(${pr(n.x)}${BS}right)` : pr(n.x)}`;
    case 'fact': return `${n.x.t === 'bin' ? `${BS}left(${pr(n.x)}${BS}right)` : pr(n.x)}!`;
    case 'list': return list(n, ctx);
    case 'bin': return bin(n);
    case 'call': return call(n);
    default: throw new Error('print');
  }
}
function list(n, ctx) {
  if (isMatrix(n)) return `${BS}begin{pmatrix}${n.items.map((r) => r.items.map((x) => pr(x)).join(' & ')).join(` ${BS}${BS} `)}${BS}end{pmatrix}`;
  if (ctx.vector && isScalarList(n)) return `${BS}begin{pmatrix}${n.items.map((x) => pr(x)).join(` ${BS}${BS} `)}${BS}end{pmatrix}`;
  return `${BS}left[${n.items.map((x) => pr(x)).join(', ')}${BS}right]`;
}
/** (p/q)*pi is written p pi / q, the way it is done by hand */
function piFraction(l, r) {
  const f = strip(l);
  if (!(r.t === 'id' && r.v === 'pi' && f.t === 'bin' && f.op === '/')) return null;
  let top = strip(f.l), sign = '';
  if (top.t === 'neg') { sign = '-'; top = strip(top.x); }
  const den = strip(f.r);
  if (top.t !== 'num' || den.t !== 'num') return null;
  return `${sign}${BS}frac{${top.v === '1' ? '' : top.v}${BS}pi}{${den.v}}`;
}
function bin(n) {
  const L = (x) => pr(x), op = n.op;
  if (op === '/') return `${BS}frac{${pr(strip(n.l))}}{${pr(strip(n.r))}}`;
  if (op === '^') {
    const base = strip(n.l);
    const isLog = base.t === 'call' && /^(ln|log|log10)$/.test(base.name);            // (ln x)^2, not ln(x)^2
    const b = base.t === 'bin' || base.t === 'neg' || isLog ? `${BS}left(${pr(base)}${BS}right)` : pr(n.l);
    return `${b}^{${pr(strip(n.r))}}`;
  }
  if (op === '*') {
    const l = n.l, r = n.r;
    const frac = piFraction(l, r);
    if (frac) return frac;
    const rTerm = r.t === 'id' || r.t === 'call' || r.t === 'paren' || (r.t === 'bin' && r.op === '^' && r.l.t !== 'num');
    if (rTerm && (l.t === 'num' || l.t === 'id' || l.t === 'paren' || l.t === 'call')) return `${L(l)}${l.t === 'call' || l.t === 'id' && r.t !== 'paren' && l.v && l.v.length > 1 ? `${BS},` : ''}${L(r)}`;
    return `${L(l)}${BS}cdot ${L(r)}`;
  }
  const sym = { '+': '+', '-': '-', '=': '=', ':=': `${BS}mathrel{:=}`, '<': '<', '>': '>', '<=': BS + 'le', '>=': BS + 'ge', '!=': BS + 'ne', '->': BS + 'to' }[op];
  const right = op === '-' && n.r.t === 'bin' && (n.r.op === '+' || n.r.op === '-') ? `${BS}left(${pr(n.r)}${BS}right)` : pr(n.r);
  return `${L(n.l)} ${sym} ${right}`;
}
function call(n) {
  const a = n.args, nm = n.name;
  const P = (x, ctx) => pr(strip(x), ctx);
  const arg0 = () => (a[0] ? P(a[0]) : '');
  switch (nm) {
    case 'integrate':
      if (a.length >= 4) return `${BS}int_{${P(a[2])}}^{${P(a[3])}} ${P(a[0])}${BS},d${P(a[1])}`;
      return `${BS}int ${P(a[0])}${BS},d${P(a[1] || { t: 'id', v: 'x' })}`;
    case 'diff':
      if (a.length >= 3) return `${BS}frac{d^{${P(a[2])}}}{d${P(a[1])}^{${P(a[2])}}}${BS}left(${P(a[0])}${BS}right)`;
      return `${BS}frac{d}{d${P(a[1] || { t: 'id', v: 'x' })}}${BS}left(${P(a[0])}${BS}right)`;
    case 'limit': {
      const dir = a[3] ? (strip(a[3]).t === 'neg' || P(a[3]) === '-1' ? '^{-}' : '^{+}') : '';
      return `${BS}lim_{${P(a[1])}${BS}to ${P(a[2])}${dir}} ${P(a[0])}`;
    }
    case 'sum': case 'product':
      return `${BS}${nm === 'sum' ? 'sum' : 'prod'}_{${P(a[1])}=${P(a[2])}}^{${P(a[3])}} ${P(a[0])}`;
    // probability distributions, written the way the syllabus does
    case 'binomial': return `P(X = ${P(a[2])}),${BS}; X ${BS}sim B(${P(a[0])}, ${P(a[1])})`;
    case 'binomial_cdf': return `P(X ${BS}le ${P(a[2])}),${BS}; X ${BS}sim B(${P(a[0])}, ${P(a[1])})`;
    case 'poisson': return `P(X = ${P(a[1])}),${BS}; X ${BS}sim Po(${P(a[0])})`;
    case 'poisson_cdf': return `P(X ${BS}le ${P(a[1])}),${BS}; X ${BS}sim Po(${P(a[0])})`;
    case 'normald_cdf': return `P(X < ${P(a[2])}),${BS}; X ${BS}sim N(${P(a[0])}, ${P(a[1])}^{2})`;
    case 'normal_cdf': return `P(${P(a[2])} < X < ${P(a[3])}),${BS}; X ${BS}sim N(${P(a[0])}, ${P(a[1])}^{2})`;
    case 'normald_icdf': return `${BS}text{x with } P(X < x) = ${P(a[2])},${BS}; X ${BS}sim N(${P(a[0])}, ${P(a[1])}^{2})`;
    case 'normald': return `f(${P(a[2])}),${BS}; X ${BS}sim N(${P(a[0])}, ${P(a[1])}^{2})`;
    case 'sqrt': return `${BS}sqrt{${arg0()}}`;
    case 'abs': return `${BS}left|${arg0()}${BS}right|`;
    case 'exp': return `e^{${arg0()}}`;
    case 'logb': return `${BS}log_{${P(a[1])}}${BS}left(${P(a[0])}${BS}right)`;
    case 'nCr': case 'comb': return `{}^{${P(a[0])}}C_{${P(a[1])}}`;
    case 'nPr': case 'perm': return `{}^{${P(a[0])}}P_{${P(a[1])}}`;
    case 'dot': return `${P(a[0], { vector: true })}${BS}cdot ${P(a[1], { vector: true })}`;
    case 'cross': return `${P(a[0], { vector: true })}${BS}times ${P(a[1], { vector: true })}`;
    case 'norm': return `${BS}left${BS}lVert ${P(a[0], { vector: true })}${BS}right${BS}rVert`;
    case 'unitV': return `${BS}hat{${P(a[0], { vector: true })}}`;
    case 'det': return `${BS}det${BS}left(${arg0()}${BS}right)`;
    case 'inv': return `${arg0()}^{-1}`;
    case 'tran': case 'trans': return `${arg0()}^{T}`;
    default: {
      const f = FUNC[nm];
      const body = a.map((x) => P(x)).join(', ');
      return f ? `${BS}${f}${BS}left(${body}${BS}right)` : `${BS}operatorname{${nm.replace(/_/g, `${BS}_`)}}${BS}left(${body}${BS}right)`;
    }
  }
}

/** the text of the {...} group that opens at s[i], and where it ends */
function group(s, i) {
  if (s[i] !== '{') return null;
  for (let d = 0, j = i; j < s.length; j++) {
    if (s[j] === '{') d++;
    else if (s[j] === '}' && --d === 0) return { body: s.slice(i + 1, j), end: j + 1 };
  }
  return null;
}
// one factor: a number, a letter (with a power), a square root, or a bracket
const FACTOR = String.raw`(?:\d+|[a-zA-Z](?:\^\{[^{}]*\})?|\\sqrt\{[^{}]*\}|\\left\([^()]*\\right\)(?:\^\{[^{}]*\})?)`;
const AFTER = new RegExp(`^\\s*\\\\cdot\\s*(${FACTOR})(?![\\w^!])`);
const BEFORE = new RegExp(`(^|[{(=+\\-,&]|\\\\quad|\\\\left\\()(\\s*)(${FACTOR})\\s*\\\\cdot\\s*$`);
const unbracket = (f) => { const m = f.match(/^\\left\(([^()]*)\\right\)$/); return m ? m[1] : f; };

/** (1/(5x+5))·x is written x/(5x+5): a factor beside a fraction with a letter below goes on top of it */
export function mergeFractions(tex) {
  let s = tex;
  for (let at = s.indexOf('\\frac{'); at >= 0; at = s.indexOf('\\frac{', at + 1)) {
    const top = group(s, at + 5), bot = top && group(s, top.end);
    if (!bot || !/[a-zA-Z]/.test(bot.body.replace(/\\[a-zA-Z]+/g, ''))) continue;
    let n = top.body.trim(), start = at, end = bot.end;
    const after = s.slice(end).match(AFTER);
    if (after) {
      n = n === '1' ? unbracket(after[1]) : `${n}\\cdot ${after[1]}`;
      end += after[0].length;
    }
    const before = s.slice(0, start).match(BEFORE);
    if (before) {
      const f = before[3];
      n = n === '1' ? unbracket(f) : /^\d+$/.test(f) && /^[a-zA-Z\\]/.test(n) ? `${f}${n}` : `${f}\\cdot ${n}`;
      start -= f.length + before[0].slice(before[0].indexOf(f, before[1].length + before[2].length) + f.length).length;
    }
    if (!after && !before) continue;
    s = `${s.slice(0, start)}\\frac{${n}}{${bot.body}}${s.slice(end)}`;
    at = start;
  }
  return s;
}

const SURD = String.raw`(?:\d+\s*(?:\\cdot\s*)?)?\\sqrt\{\d+\}`;
const SURD_FIRST = new RegExp(`^\\s*([+-]?)\\s*(${SURD})\\s*([+-])\\s*(\\d+)\\s*$`);
/** the number is written before the surd: 3 - √5, not -(√5) + 3 */
function numberFirst(t) {
  const m = t.match(SURD_FIRST);
  if (!m) return t;
  const [, sign, surd, op, k] = m;
  return `${op === '-' ? '-' : ''}${k}${sign === '-' ? '-' : '+'}${surd}`;
}
/** drops the brackets in -(√5) and puts a surd answer in its usual order, also inside a fraction */
export function tidySurds(tex) {
  let s = tex.replace(new RegExp(`-\\s*\\\\left\\(\\s*(${SURD})\\s*\\\\right\\)(?!\\^)`, 'g'), '-$1');
  for (let at = s.indexOf('\\frac{'); at >= 0; at = s.indexOf('\\frac{', at + 1)) {
    const top = group(s, at + 5);
    if (top) s = `${s.slice(0, at + 6)}${numberFirst(top.body)}${s.slice(top.end - 1)}`;
  }
  return numberFirst(s);
}

export function giacToLatex(text) {
  try {
    const tokens = tokenize(String(text));
    if (!tokens || !tokens.length) return null;
    return mergeFractions(pr(parse(tokens)));
  } catch { return null; }
}

/** AST of a Giac expression (for the step-by-step differentiation wizards); null when it cannot be parsed */
export function parseGiac(text) {
  try { const tk = tokenize(String(text)); return tk && tk.length ? parse(tk) : null; } catch { return null; }
}
/** AST -> Giac text, fully parenthesised where needed */
export function printGiac(n) {
  switch (n.t) {
    case 'num': return n.v;
    case 'id': return n.v;
    case 'paren': return `(${printGiac(n.x)})`;
    case 'neg': return `-(${printGiac(n.x)})`;
    case 'fact': return `(${printGiac(n.x)})!`;
    case 'list': return `[${n.items.map(printGiac).join(',')}]`;
    case 'call': return `${n.name}(${n.args.map(printGiac).join(',')})`;
    case 'bin': return `(${printGiac(n.l)})${n.op === ':=' || n.op === '=' ? n.op : n.op}(${printGiac(n.r)})`;
    default: return '';
  }
}

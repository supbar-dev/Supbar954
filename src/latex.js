// LaTeX (as produced by the MathLive editor) -> Giac input syntax.
// Hand-written so the structured templates (integrals, derivatives, sums, limits,
// matrices) map exactly onto Giac commands.
//
// No backslash is written literally in this file: tokens store command names
// without it, and BS is used where the character itself is needed.

const BS = String.fromCharCode(92);

// ---- tokenizer ---------------------------------------------------------------
const isDigit = (c) => c >= '0' && c <= '9';
const isAlpha = (c) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z');

function tokenize(src) {
  const t = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ' ' || c === '\n' || c === '\t' || c === '~') { i++; continue; }
    if (c === BS) {
      let j = i + 1;
      if (isAlpha(src[j] || '')) { while (isAlpha(src[j] || '')) j++; t.push({ k: 'cmd', v: src.slice(i + 1, j) }); }
      else { t.push({ k: 'cmd', v: src[j] || '' }); j++; }
      i = j; continue;
    }
    if (isDigit(c) || (c === '.' && isDigit(src[i + 1] || ''))) {
      let j = i;
      while (isDigit(src[j] || '') || src[j] === '.') j++;
      t.push({ k: 'num', v: src.slice(i, j) }); i = j; continue;
    }
    if (isAlpha(c)) {
      let j = i;
      while (isAlpha(src[j] || '')) j++;
      t.push({ k: 'id', v: src.slice(i, j) }); i = j; continue;
    }
    if (c === '{') { t.push({ k: 'open' }); i++; continue; }
    if (c === '}') { t.push({ k: 'close' }); i++; continue; }
    t.push({ k: 'op', v: c }); i++;
  }
  return t;
}

// TeX allows braceless arguments: rac12 = rac{1}{2}, x^2, sqrt2. Each such argument is
// exactly one character, so "x^23" means x^2 followed by 3. Insert the braces explicitly.
function normalize(t) {
  const out = [];
  let i = 0;
  const copyArg = () => {
    const tk = t[i];
    if (!tk) return;
    if (tk.k === 'open') { // braced group: copy it, normalizing what is inside
      let d = 0, j = i;
      do { if (t[j].k === 'open') d++; else if (t[j].k === 'close') d--; j++; } while (j < t.length && d > 0);
      out.push({ k: 'open' }, ...normalize(t.slice(i + 1, j - 1)), { k: 'close' });
      i = j;
      return;
    }
    out.push({ k: 'open' });
    if ((tk.k === 'num' || tk.k === 'id') && tk.v.length > 1) {
      out.push({ k: tk.k, v: tk.v[0] });
      t[i] = { k: tk.k, v: tk.v.slice(1) };
    } else { out.push(tk); i++; }
    out.push({ k: 'close' });
  };
  while (i < t.length) {
    const tk = t[i++];
    out.push(tk);
    if (tk.k === 'cmd' && (tk.v === 'frac' || tk.v === 'dfrac' || tk.v === 'tfrac')) { copyArg(); copyArg(); }
    else if (tk.k === 'op' && (tk.v === '^' || tk.v === '_')) copyArg();
    else if (tk.k === 'cmd' && tk.v === 'sqrt') {
      if (t[i] && t[i].k === 'op' && t[i].v === '[') { while (t[i] && !(t[i].k === 'op' && t[i].v === ']')) out.push(t[i++]); if (t[i]) out.push(t[i++]); }
      copyArg();
    }
  }
  return out;
}

// ---- tree ---------------------------------------------------------------------
// nodes: {k:'num'|'id'|'op'|'cmd', v} | {k:'grp', items} | {k:'fence', open, items} | {k:'mat', rows}
const IGNORE = new Set([',', ';', '!', ' ', 'quad', 'qquad', 'displaystyle', 'textstyle', 'limits', 'nolimits', 'hfill', 'mathstrut']);
const TEXTCMDS = new Set(['mathrm', 'operatorname', 'text', 'textrm', 'mathit', 'mathbf', 'mathsf', 'textit']);

function buildTree(tokens) {
  let p = 0;
  function items(stop) { // stop: 'close' | 'right' | 'end-env' | null
    const out = [];
    while (p < tokens.length) {
      const tk = tokens[p];
      if (stop === 'close' && tk.k === 'close') return out;
      if (stop === 'right' && tk.k === 'cmd' && tk.v === 'right') return out;
      if (stop === 'env' && ((tk.k === 'cmd' && tk.v === 'end') || (tk.k === 'op' && tk.v === '&') || (tk.k === 'cmd' && tk.v === BS))) return out;
      p++;
      if (tk.k === 'close') throw new Error('Unbalanced braces');
      if (tk.k === 'open') { const g = items('close'); p++; out.push({ k: 'grp', items: g }); continue; }
      if (tk.k === 'cmd') {
        if (IGNORE.has(tk.v)) continue;
        if (tk.v === 'left') {
          const o = delim();
          const inner = items('right');
          p++; delim(); // \right + closing delimiter
          out.push({ k: 'fence', open: o, items: inner }); continue;
        }
        if (tk.v === 'begin') { out.push(matrix()); continue; }
        if (TEXTCMDS.has(tk.v) && tokens[p] && tokens[p].k === 'open') {
          p++; const g = items('close'); p++;
          const txt = g.map((n) => (n.k === 'id' || n.k === 'num' ? n.v : '')).join('');
          out.push({ k: 'id', v: txt, upright: tk.v === 'mathrm', named: true }); continue;
        }
        if (tk.v === 'differentialD') { out.push({ k: 'id', v: 'd', diff: true }); continue; }
        if (tk.v === 'exponentialE') { out.push({ k: 'id', v: 'e' }); continue; }
        if (tk.v === 'imaginaryI') { out.push({ k: 'id', v: 'i' }); continue; }
      }
      out.push(tk);
    }
    if (stop === 'close' || stop === 'right') throw new Error('Unbalanced braces');
    return out;
  }
  function delim() {
    const d = tokens[p++];
    if (!d) return '';
    if (d.k === 'op') return d.v;
    if (d.k === 'cmd') return { '{': '{', '}': '}', lbrack: '[', rbrack: ']', lbrace: '{', rbrace: '}', lparen: '(', rparen: ')' }[d.v] ?? d.v;
    if (d.k === 'num' && d.v === '.') return '';
    return '';
  }
  function matrix() {
    // \begin{pmatrix} ... \end{pmatrix}
    p++; while (tokens[p] && tokens[p].k !== 'close') p++; p++; // skip {name}
    const rows = [[]];
    for (;;) {
      const cell = items('env');
      rows[rows.length - 1].push(cell);
      const tk = tokens[p++];
      if (!tk) throw new Error('Unterminated matrix');
      if (tk.k === 'cmd' && tk.v === 'end') { while (tokens[p] && tokens[p].k !== 'close') p++; p++; break; }
      if (tk.k === 'cmd' && tk.v === BS) rows.push([]);
    }
    return { k: 'mat', rows };
  }
  const r = items(null);
  return r;
}

// ---- translator ---------------------------------------------------------------
const FUNCS = {
  sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot', sec: 'sec', csc: 'csc',
  arcsin: 'asin', arccos: 'acos', arctan: 'atan', sinh: 'sinh', cosh: 'cosh', tanh: 'tanh',
  ln: 'ln', log: 'log10', lg: 'log10', exp: 'exp', min: 'min', max: 'max', det: 'det', gcd: 'gcd', lcm: 'lcm', arg: 'arg', sgn: 'sign',
};
const SYMBOLS = {
  pi: 'pi', infty: 'inf', alpha: 'alpha', beta: 'beta', gamma: 'gamma', delta: 'delta', theta: 'theta', lambda: 'lambda', mu: 'mu', sigma: 'sigma', phi: 'phi', omega: 'omega',
};
const OPS = { cdot: '*', times: '*', ast: '*', div: '/', le: '<=', leq: '<=', ge: '>=', geq: '>=', ne: '!=', neq: '!=', to: '->', rightarrow: '->', mapsto: '->', coloneq: ':=', coloneqq: ':=', colonequals: ':=', Coloneq: ':=', Coloneqq: ':=' };

// function names that may arrive as plain letters (pasted text), not as MathLive commands
const WORDS = { ...FUNCS, asin: 'asin', acos: 'acos', atan: 'atan', sqrt: 'sqrt', abs: 'abs' };

export function latexToGiac(src, { isFunc = () => false } = {}) {
  const tree = buildTree(normalize(tokenize(src)));

  function isOp(n, v) { return n && n.k === 'op' && n.v === v; }
  const isCmd = (n, v) => n && n.k === 'cmd' && n.v === v;
  const isD = (n) => n && n.k === 'id' && (n.diff || n.v === 'd');

  // translate a list of nodes into Giac text, inserting * between adjacent values
  function seq(list) {
    let out = '', prevVal = false, i = 0;
    const val = (s) => { if (prevVal) out += '*'; out += s; prevVal = true; };
    while (i < list.length) {
      const n = list[i];
      if (n.k === 'op') {
        const c = n.v;
        if (c === '+' || c === '-' || c === '=' || c === '<' || c === '>' || c === ',' || c === ':' || c === ';' || c === '/') { out += c; prevVal = false; i++; continue; }
        if (c === '*') { out += '*'; prevVal = false; i++; continue; }
        if (c === '(' || c === '[') { out += c; prevVal = false; i++; continue; }
        if (c === ')' || c === ']') {
          out += c; prevVal = true; i++;
          while (c === ')' && isOp(list[i], '^') && list[i + 1]) {          // (x+1)^2 with plain typed brackets
            const e = list[i + 1];
            out += `^(${seq(e.k === 'grp' ? e.items : [e])})`; i += 2;
          }
          continue;
        }
        if (c === '|') { out += c; prevVal = !prevVal; i++; continue; }
        if (c === '%') { out += '/100'; i++; continue; }
        if (c === "'") { out += "'"; i++; continue; }
        if (c === '^' || c === '_') throw new Error('Misplaced ' + c);
        throw new Error('Unsupported symbol: ' + c);
      }
      if (n.k === 'cmd' && OPS[n.v]) { out += OPS[n.v]; prevVal = false; i++; continue; }
      if (n.k === 'cmd' && (n.v === 'prime' || n.v === 'doubleprime' || n.v === 'tripleprime')) { out += "'".repeat(n.v === 'prime' ? 1 : n.v === 'doubleprime' ? 2 : 3); i++; continue; }          // y' typed in the math field
      const [s, next] = factor(list, i);
      val(s); i = next;
    }
    return out;
  }

  // one value: an atom with its ^ and ! postfixes. Returns [text, nextIndex]
  function factor(list, i) {
    let [s, j] = atom(list, i);
    for (;;) {
      const n = list[j];
      if (isOp(n, '^')) {
        const arg = list[j + 1];
        if (!arg) throw new Error('Missing exponent');
        const items = arg.k === 'grp' ? arg.items : [arg];
        const primes = (q) => (q.k === 'cmd' && q.v === 'prime' ? 1 : q.k === 'cmd' && q.v === 'doubleprime' ? 2 : q.k === 'cmd' && q.v === 'tripleprime' ? 3 : q.k === 'op' && (q.v === "'" || q.v === '′') ? 1 : 0);
        if (items.length && items.every((q) => primes(q))) { s = s + "'".repeat(items.reduce((a, q) => a + primes(q), 0)); j += 2; continue; }      // y' typed as a superscript prime
        const a = arg.k === 'grp' ? seq(arg.items) : seq([arg]);
        s = `${s}^(${a})`; j += 2;
      } else if (isOp(n, '!')) { s = `(${s})!`; j += 1; }
      else break;
    }
    return [s, j];
  }

  // text between { } or a single node, for sub/superscripts and limits
  const arg = (n) => (!n ? '' : n.k === 'grp' ? seq(n.items) : seq([n]));

  function atom(list, i) {
    const n = list[i];
    switch (n.k) {
      case 'num': return [n.v, i + 1];
      case 'grp': return [`(${seq(n.items)})`, i + 1];
      case 'mat': return [`[${n.rows.map((r) => `[${r.map((c) => seq(c)).join(',')}]`).join(',')}]`, i + 1];
      case 'fence': return [fence(n), i + 1];
      case 'id': return identifier(list, i);
      case 'cmd': return command(list, i);
      default: throw new Error('Unexpected ' + (n.v || n.k));
    }
  }

  function fence(n) {
    const inner = seq(n.items);
    switch (n.open) {
      case '(': return `(${inner})`;
      case '[': return `[${inner}]`;
      case '{': return `[${inner}]`;
      case '|': case 'vert': case 'lvert': return `abs(${inner})`;
      case 'lfloor': return `floor(${inner})`;
      case 'lceil': return `ceil(${inner})`;
      default: return `(${inner})`;
    }
  }

  function identifier(list, i) {
    const n = list[i];
    let name = n.v;
    let j = i + 1;
    // subscript: x_{1} -> x_1
    if (isOp(list[j], '_')) { name += '_' + arg(list[j + 1]).replace(/[^A-Za-z0-9]/g, ''); j += 2; }
    // sin(30) pasted as plain text is the sine of 30, never s*i*n*(30)
    if (!n.named && !n.diff && Object.hasOwn(WORDS, name) && !isFunc(name)) return plainCall(list, j, name);
    if (!n.named && !n.diff && /^(sin|cos|tan|ln|log|sqrt)([xyt]|theta)$/.test(name) && !isFunc(name)) {
      const f = name.replace(/(theta|[xyt])$/, '');
      throw new Error(`Write ${f} with brackets: ${f}(${name.slice(f.length)})`);
    }
    // call: name(args) when the next node is a parenthesised fence
    const nx = list[j];
    if (nx && nx.k === 'fence' && nx.open === '(' && (name.length > 1 || isFunc(name))) {
      return [`${name}(${seq(nx.items)})`, j + 1];
    }
    // letters typed next to each other are a product (xe^{2x} = x * e^(2x)), unless they are a named word (\mathrm{ans}) or a known function
    if (!n.named && !n.diff && /^[A-Za-z]{2,}$/.test(name) && !isFunc(name)) return [name.split('').join('*'), j];
    return [name, j];
  }

  // name(...) written with plain letters, also name^2(...)
  function plainCall(list, j, name) {
    let power = null;
    if (isOp(list[j], '^') && list[j + 1]) { power = arg(list[j + 1]); j += 2; }
    let inner = null, next = j;
    if (list[j] && list[j].k === 'fence' && list[j].open === '(') { inner = seq(list[j].items); next = j + 1; }
    else if (isOp(list[j], '(')) {
      let depth = 0, m = j;
      for (; m < list.length; m++) { if (isOp(list[m], '(')) depth++; else if (isOp(list[m], ')') && --depth === 0) break; }
      if (m < list.length) { inner = seq(list.slice(j + 1, m)); next = m + 1; }
    }
    if (inner === null) throw new Error(`Write ${name} with brackets: ${name}(x)`);
    const f = WORDS[name];
    if (power === '-1' && (f === 'sin' || f === 'cos' || f === 'tan')) return [`a${f}(${inner})`, next];
    return [power ? `(${f}(${inner}))^(${power})` : `${f}(${inner})`, next];
  }

  // operand after a function / big operator: a fence or a single factor
  function operand(list, i) {
    if (!list[i]) throw new Error('Missing argument');
    if (list[i].k === 'fence' && list[i].open === '(') return [seq(list[i].items), i + 1];
    return factor(list, i);
  }

  // term-level body of sum/product/limit: everything up to a top-level + - = , or end
  function term(list, i) {
    let j = i;
    while (j < list.length) {
      const n = list[j];
      if (n.k === 'op' && (n.v === '+' || n.v === '-' || n.v === '=' || n.v === ',')) break;
      j++;
    }
    return [seq(list.slice(i, j)), j];
  }

  function command(list, i) {
    const n = list[i];
    const v = n.v;
    if (SYMBOLS[v]) return [SYMBOLS[v], i + 1];
    if (v === 'log' && isOp(list[i + 1], '_')) {
      // \log_b x is a logarithm to base b. MathLive also turns a typed "log(" into \log_{(...)}: that is log(...) (base 10).
      const sub = list[i + 2];
      const only = sub && sub.k === 'grp' && sub.items.length === 1 ? sub.items[0] : sub;
      if (only && only.k === 'fence' && only.open === '(') return [`log10(${seq(only.items)})`, i + 3];
      const base = arg(sub);
      const [a, k] = operand(list, i + 3);
      return [`logb(${a},${base})`, k];
    }
    if (FUNCS[v]) {
      let j = i + 1, power = null;
      if (isOp(list[j], '^')) { power = arg(list[j + 1]); j += 2; }
      const [a, k] = operand(list, j);
      // sin^{-1} x is the inverse function, not 1 / sin x
      if (power === '-1' && (v === 'sin' || v === 'cos' || v === 'tan')) return [`a${FUNCS[v]}(${a})`, k];
      const call = `${FUNCS[v]}(${a})`;
      return [power ? `(${call})^(${power})` : call, k];
    }
    switch (v) {
      case 'frac': case 'dfrac': case 'tfrac': {
        const a = list[i + 1], b = list[i + 2];
        if (!a || !b || a.k !== 'grp' || b.k !== 'grp') throw new Error('Incomplete fraction');
        const d = derivative(a.items, b.items);
        if (d) { const [body, k] = operand(list, i + 3); return [`diff(${body},${d.v}${d.n > 1 ? ',' + d.n : ''})`, k]; }
        return [`((${seq(a.items)})/(${seq(b.items)}))`, i + 3];
      }
      case 'sqrt': {
        let j = i + 1, root = null;
        if (isOp(list[j], '[')) { // \sqrt[n]{x}: collect up to the matching ]
          const start = j + 1; let e = start;
          while (e < list.length && !isOp(list[e], ']')) e++;
          root = seq(list.slice(start, e)); j = e + 1;
        }
        const g = list[j];
        if (!g) throw new Error('Missing radicand');
        const inner = g.k === 'grp' ? seq(g.items) : seq([g]);
        return [root ? `(${inner})^(1/(${root}))` : `sqrt(${inner})`, j + 1];
      }
      case 'int': return integral(list, i);
      case 'sum': case 'prod': return bigOp(list, i, v === 'sum' ? 'sum' : 'product');
      case 'lim': return limit(list, i);
      case 'left': case 'right': return ['', i + 1];
      case 'placeholder': throw new Error('Fill in the empty boxes first');
      default: throw new Error('Unsupported: ' + BS + v);
    }
  }

  // \frac{d}{dx}, \frac{d^2}{dx^2}  ->  {v:'x', n:2}
  function derivative(num, den) {
    const power = (arr, from) => (isOp(arr[from], '^') ? parseInt(arg(arr[from + 1]), 10) || 1 : 1);
    if (!num.length || !isD(num[0])) return null;
    const nn = power(num, 1);
    if (num.length !== (isOp(num[1], '^') ? 3 : 1)) return null;
    let v, k;
    if (den[0] && den[0].k === 'id' && den[0].v.length === 2 && den[0].v[0] === 'd') { v = den[0].v[1]; k = 1; }
    else if (isD(den[0]) && den[1] && den[1].k === 'id' && den[1].v.length === 1) { v = den[1].v; k = 2; }
    else return null;
    const dn = power(den, k);
    if (dn !== nn) return null;
    return { v, n: nn };
  }

  // sub/superscript pair after \int, \sum, \prod, \lim (either order)
  function scripts(list, i) {
    let lo = null, hi = null, j = i;
    while (isOp(list[j], '_') || isOp(list[j], '^')) {
      if (list[j].v === '_') lo = list[j + 1]; else hi = list[j + 1];
      j += 2;
    }
    return { lo, hi, j };
  }

  function integral(list, i) {
    const { lo, hi, j } = scripts(list, i + 1);
    // integrand runs up to the first "dx" (id "dx", or d followed by a one-letter id)
    let e = j, v = null, after = j;
    for (; e < list.length; e++) {
      const n = list[e];
      if (n.k === 'id' && n.v.length === 2 && n.v[0] === 'd') { v = n.v[1]; after = e + 1; break; }
      if (isD(n) && list[e + 1] && list[e + 1].k === 'id' && list[e + 1].v.length === 1) { v = list[e + 1].v; after = e + 2; break; }
    }
    if (!v) throw new Error('Integral needs dx at the end');
    const body = seq(list.slice(j, e)) || '1';
    const limits = lo || hi ? `,${v},${arg(lo)},${arg(hi)}` : `,${v}`;
    return [`integrate(${body}${limits})`, after];
  }

  function bigOp(list, i, name) {
    const { lo, hi, j } = scripts(list, i + 1);
    if (!lo || lo.k !== 'grp') throw new Error(`${name} needs a lower limit like k=1`);
    const eq = lo.items.findIndex((n) => isOp(n, '='));
    if (eq < 0) throw new Error(`${name} lower limit must look like k=1`);
    const v = seq(lo.items.slice(0, eq)), a = seq(lo.items.slice(eq + 1));
    const [body, k] = term(list, j);
    return [`${name}(${body},${v},${a},${arg(hi)})`, k];
  }

  function limit(list, i) {
    const { lo, j } = scripts(list, i + 1);
    if (!lo || lo.k !== 'grp') throw new Error('limit needs x→a below it');
    const to = lo.items.findIndex((n) => isCmd(n, 'to') || isCmd(n, 'rightarrow'));
    if (to < 0) throw new Error('limit needs x→a below it');
    const v = seq(lo.items.slice(0, to)), a = seq(lo.items.slice(to + 1));
    const [body, k] = term(list, j);
    return [`limit(${body},${v},${a})`, k];
  }

  return seq(tree);
}

// A derivative written the way it is by hand: numbers and like factors are combined, brackets and roots stay
// as they came from the question (nothing is expanded or rationalised).
//   handForm(ast, quotient)  -> Giac text.  quotient(top, v) simplifies a quotient rule top/v^2 and gives
//   { n, base, e }: the new top line over base^e.
import { parseGiac, printGiac } from './giactex.js';

const strip = (n) => (n.t === 'paren' ? strip(n.x) : n);
const isSum = (n) => n.t === 'bin' && (n.op === '+' || n.op === '-');
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a) || 1);
const rat = (p, q = 1) => { const g = gcd(p, q) * (q < 0 ? -1 : 1); return [p / g, q / g]; };
const mul = (a, b) => rat(a[0] * b[0], a[1] * b[1]);
const add = (a, b) => rat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);

/** the value of a node that is a whole number or a fraction of whole numbers, else null */
function numberOf(node) {
  const n = strip(node);
  if (n.t === 'num') return /^\d+$/.test(n.v) ? [Number(n.v), 1] : null;
  if (n.t === 'neg') { const a = numberOf(n.x); return a && [-a[0], a[1]]; }
  if (n.t === 'bin' && (n.op === '/' || n.op === '*' || n.op === '+' || n.op === '-')) {
    const a = numberOf(n.l), b = numberOf(n.r);
    if (!a || !b) return null;
    if (n.op === '*') return mul(a, b);
    if (n.op === '/') return b[0] ? mul(a, [b[1], b[0]]) : null;
    return add(a, n.op === '+' ? b : [-b[0], b[1]]);
  }
  return null;
}

const grouped = (s) => (/^[A-Za-z0-9_.]+$/.test(s) || /^[A-Za-z_]\w*\([^()]*\)$/.test(s) ? s : `(${s})`);

export async function handForm(ast, quotient) {
  /** the sum node as its terms, each written by hand */
  const sum = async (node) => {
    const terms = [];
    const walk = (m, sign) => {
      const n = strip(m);
      if (isSum(n)) { walk(n.l, sign); walk(n.r, n.op === '-' ? -sign : sign); }
      else if (n.t === 'neg') walk(n.x, -sign);
      else terms.push([n, sign]);
    };
    walk(node, 1);
    let out = '';
    for (const [n, sign] of terms) {
      let s = await product(n);
      if (s === '0') continue;
      let neg = sign < 0;
      if (s.startsWith('-')) { neg = !neg; s = s.slice(1); }
      out += neg ? `-${s}` : out ? `+${s}` : s;
    }
    return out || '0';
  };

  const product = async (node) => {
    let c = [1, 1];
    const factors = new Map();                         // text -> exponent
    const put = (text, e) => factors.set(text, add(factors.get(text) || [0, 1], e));

    const collect = async (m, e) => {                  // m to the power e
      const n = strip(m);
      const whole = e[1] === 1;
      const value = numberOf(n);
      if (value && whole && Math.abs(e[0]) < 20) {
        const [p, q] = e[0] < 0 ? [value[1], value[0]] : value;
        if (!q) throw new Error('division by zero');
        for (let i = 0; i < Math.abs(e[0]); i++) c = mul(c, [p, q]);
        return;
      }
      if (n.t === 'neg' && whole) { if (e[0] % 2) c = mul(c, [-1, 1]); return collect(n.x, e); }
      if (n.t === 'bin' && n.op === '*') { await collect(n.l, e); return collect(n.r, e); }
      if (n.t === 'bin' && n.op === '/') {
        const top = strip(n.l), bottom = strip(n.r);
        // a quotient rule: simplify its top line
        if (bottom.t === 'bin' && bottom.op === '^' && numberOf(bottom.r)?.join() === '2,1' && (isSum(top) || top.t === 'neg' || top.t === 'bin')) {
          const q = await quotient(top, bottom.l);
          if (q) {
            const nAst = parseGiac(q.n);
            if (isSum(strip(nAst))) put(q.n, e); else await collect(nAst, e);
            return collect(parseGiac(q.base), mul(e, [-q.e[0], q.e[1]]));
          }
        }
        await collect(top, e);
        return collect(bottom, mul(e, [-1, 1]));
      }
      if (n.t === 'bin' && n.op === '^') {
        const k = numberOf(n.r);
        // (u^k)^e = u^(ke) is safe for whole e
        if (k && whole) return collect(n.l, mul(e, k));
      }
      if (n.t === 'call' && n.name === 'sqrt' && n.args.length === 1 && whole) {
        return put(printGiac(strip(n.args[0])), mul(e, [1, 2]));
      }
      if (n.t === 'id' && n.v === 'e') return put('e', e);
      put(isSum(n) ? await sum(n) : printGiac(n), e);
    };
    await collect(node, [1, 1]);
    if (!c[0]) return '0';

    const top = [], bottom = [];
    for (const [text, [p, q]] of factors) {
      if (!p) continue;
      const a = Math.abs(p);
      const piece = q === 1 ? (a === 1 ? grouped(text) : `${grouped(text)}^${a}`)
        : q === 2 && a === 1 ? `sqrt(${text})` : `${grouped(text)}^(${a}/${q})`;
      (p > 0 ? top : bottom).push(piece);
    }
    // x before brackets and functions, as it is usually written
    const rank = (s) => (/^[A-Za-z](\^|$)/.test(s) && !s.startsWith('e') ? 0 : s.startsWith('e^') ? 1 : 2);
    const order = (list) => list.sort((a, b) => rank(a) - rank(b));
    const num = Math.abs(c[0]), den = c[1];
    const up = [...(num !== 1 || !top.length ? [String(num)] : []), ...order(top)].join('*');
    const downList = [...(den !== 1 ? [String(den)] : []), ...order(bottom)];
    const down = downList.length > 1 ? `(${downList.join('*')})` : downList[0];
    return `${c[0] < 0 ? '-' : ''}${down ? `${top.length > 1 || (num !== 1 && top.length) ? `(${up})` : up}/${down}` : up}`;
  };

  return isSum(strip(ast)) ? sum(ast) : product(ast);
}

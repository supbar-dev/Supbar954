// Maclaurin series by a relation between y and its derivatives.  The idea taught: when the successive derivatives of f(x) get longer and longer,
// give the function a name, y = f(x), and SUBSTITUTE y FOR THE EXPRESSION wherever it fits.  Two kinds of relation:
//   root / power   f = g^(p/q)   ->  y^q = g^p                     (sqrt(sin^2 x + 9):  y^2 = sin^2 x + 9,  2 y y' = sin 2x)
//   first order    f' contains f ->  d(x) y' = n(x) phi(y)          (e^(sin x):  y' = y cos x;  tan x:  y' = 1 + y^2;  ln(1 + sin x):  (1 + sin x) y' = cos x)
// Differentiating the relation (chain rule on y, product rule on y y', ...) keeps every line short, and putting x = 0 gives y(0), y'(0), y''(0), ... one at a
// time: each new line is linear in the newest derivative.
import { BS, GREEN, color, giac, norm, texOf, lines, numOf } from './common.js';
import { parseGiac, printGiac } from '../giactex.js';

const strip = (n) => (n.t === 'paren' ? strip(n.x) : n);
const hasX = (t) => /(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(t);
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const badG = (t) => /undef|infinity|error|\?/i.test(t);
/** minus one over six becomes minus one sixth;  no dot between a number or a letter and the next letter */
const tidy = (t) => t
  .replace(new RegExp(`${BS}${BS}frac\\{-([^{}]+)\\}\\{([^{}]+)\\}`, 'g'), (m, a, b) => `-${BS}frac{${a}}{${b}}`)
  .replace(/([\da-z}'])\s*\\cdot\s*(?=[a-z]|\\left\()/g, '$1 ');
/** the CAS names  y, y1, y2 ...  show as  y, y', y'' ...  (arg: '(0)' or '') */
const yTex = (t, arg = '') => t.replace(/\\mathrm\{y(\d+)\}/g, (m, d) => { const k = Number(d); return `${k === 1 ? "y'" : k === 2 ? "y''" : k === 3 ? "y'''" : `y^{(${k})}`}${arg}`; });
const T = async (g, arg = '') => tidy(yTex(await texOf(g), arg));
const dN = (k) => (k === 1 ? "y'" : k === 2 ? "y''" : k === 3 ? "y'''" : `y^{(${k})}`);
const Y = (i) => (i === 0 ? 'y' : `y${i}`);

/** f = g^(p/q) with q > 1  ->  { g, p, q }  or null */
export async function rootForm(rawF) {
  const ast = parseGiac(rawF);
  if (!ast) return null;
  const one = async (n) => {                                     // a root or a rational power, as { g, p, q }
    n = strip(n);
    if (n.t === 'call' && n.name === 'sqrt') return { g: printGiac(n.args[0]), p: 1, q: 2 };
    if (n.t === 'bin' && n.op === '^') {
      const m = (await norm(printGiac(n.r))).match(/^(-?\d+)\/(\d+)$/);
      return m ? { g: printGiac(n.l), p: Number(m[1]), q: Number(m[2]) } : null;
    }
    return null;
  };
  const n = strip(ast);
  let r = await one(n);
  if (!r && n.t === 'bin' && n.op === '/' && strip(n.l).t === 'num' && strip(n.l).v === '1') {
    const d = await one(n.r);
    if (d) r = { ...d, p: -d.p };
  }
  if (!r || r.q < 2 || !hasX(r.g)) return null;
  if ((await norm(`degree(${r.g},x)`)) === '1') return null;          // the root of a linear expression is a plain binomial series
  const k = gcd(r.p, r.q);
  return { g: r.g, p: r.p / k, q: r.q / k };
}

/** the outermost function of f:  exp, tan, ln ... (null for a sum, a product ...) */
const outerHead = (rawF) => { const ast = parseGiac(rawF); if (!ast) return null; const n = strip(ast); return n.t === 'call' ? n.name : null; };

/** f' = a(x) phi(y) with a short and finite at 0  ->  { phi, a, d, n } (a = n / d)  or null */
async function firstOrderForm(f, rawF) {
  const head = outerHead(rawF);
  if (!head) return null;
  const fp = (await giac(`diff(${f},x)`)).trim();
  if (badG(fp)) return null;
  const PHI = [['y', (u) => u], ['1+y^2', (u) => `(1+(${u})^2)`], ['y^2', (u) => `(${u})^2`], ['1-y^2', (u) => `(1-(${u})^2)`], ['1', () => '1']];
  for (const [phi, mk] of PHI) {
    const a = (await giac(`normal((${fp})/(${mk(`(${f})`)}))`)).trim();
    if (badG(a) || a.includes(`${head}(`) || a.length > 40 || hasX(a) === false && phi === '1') continue;
    const a0 = await norm(`subst(${a},x=0)`);
    if (badG(a0)) continue;
    const n = await norm(`numer(${a})`), d = await norm(`denom(${a})`);
    if (phi === '1' && d === '1') continue;                      // f' alone is already a plain short function of x
    return { phi, a, n, d };
  }
  return null;
}

/**
 * The steps and the derivative values at 0.  rawF is the function (Giac text), N the highest derivative wanted.
 * Returns { steps, vals } (vals[k] = f^(k)(0), exact) or null when no short relation is found.
 */
export async function relationSteps(rawF, N) {
  const f = await norm(rawF);
  const steps = [];
  // total derivative: d/dx of an expression in x, y, y1, y2 ...  (y' = y1, y'' = y2, ...)
  const D = async (e) => {
    let s = `diff(${e},x)`;
    for (let i = 0; i < N; i++) s += `+diff(${e},${Y(i)})*${Y(i + 1)}`;
    return (await giac(`expand(${s})`)).trim();
  };
  const lhs = [], rhs = [];                                      // equation k:  lhs[k] = rhs[k]   (k = 1 .. N); the Giac texts, symbolic in y, y1, ...
  let y0, rhsShow = null, relRows = null;

  const form = await rootForm(rawF);
  if (form) {
    const { g, p, q } = form;
    const g0 = await norm(`subst(${g},x=0)`);
    if (!((await numOf(g0)) > 0)) return null;                   // y(0) must be a positive real root
    y0 = await norm(`(${g0})^(${p}/${q})`);
    lhs[0] = `y^${q}`; rhs[0] = `(${g})^(${p})`;
    for (let k = 1; k <= N; k++) { lhs[k] = await D(lhs[k - 1]); rhs[k] = `diff((${g})^(${p}),x,${k})`; }
    rhsShow = [];                                                // the right side, tidied for the display (a trig identity may shorten it)
    for (let k = 0; k <= N; k++) {
      let t = rhs[k];
      if (k > 0) { t = (await giac(rhs[k])).trim(); try { const c = (await giac(`tcollect(${t})`)).trim(); if (c && !/error/i.test(c) && c.length <= t.length) t = c; } catch { /* keep t */ } }
      rhsShow.push(t);
    }
    const gT = await T(g), pw = p === 1 ? '' : `^{${p}}`;
    const gp = p === 1 ? gT : `${BS}left(${gT}${BS}right)${pw}`;
    const relTex = `y^{${q}} = ${gp}`;
    const eqRow = async (k) => {
      const r = await T(rhsShow[k]);
      return `${await T(lhs[k])} = ${r.length > 220 ? `${BS}frac{d^{${k}}}{dx^{${k}}}${BS}left(${gp}${BS}right)` : r}`;
    };
    steps.push({
      title: 'A shorter way: name the function y',
      link: 'Differentiating f(x) directly gives longer and longer expressions. Give the function a name, y, and work with the letter y instead of the expression.',
      note: 'Clue: a root makes the derivatives grow. Remove the root first (raise both sides to a power), then differentiate this relation and keep the letter y.',
      blocks: [`y = f(x) = ${await T(rawF)}`], text: `y = ${rawF}`,
    });
    steps.push({
      title: 'Remove the root',
      link: `Raise both sides to the power ${q}${p === 1 ? '' : ` and then to the power ${p}`} so that y has no root.`,
      note: 'Since f(0) is positive, y(0) is the positive root.',
      blocks: [relTex, `y(0)^{${q}} = ${await T(await norm(`(${g0})^(${p})`))} ${BS}quad ${BS}Rightarrow ${BS}quad y(0) = ${color(GREEN, await T(y0))}`],
      text: `y^${q} = (${g})^${p}; y(0) = ${y0}`,
    });
    steps.push({
      title: 'Differentiate both sides',
      link: 'y is a function of x, so differentiate the left side with the chain rule: d/dx (yⁿ) = n yⁿ⁻¹ · y′.',
      note: 'Keep y and y′ as letters: do not put the expression back in.',
      blocks: [`${BS}frac{d}{dx}${BS}left(y^{${q}}${BS}right) = ${BS}frac{d}{dx}${BS}left(${gp}${BS}right)`, await eqRow(1)],
      text: `1st relation: ${lhs[1]} = ${rhsShow[1]}`,
    });
    if (N >= 2) {
      const rows = [];
      for (let k = 2; k <= N; k++) rows.push((await eqRow(k)).replace(' = ', ' &= '));
      steps.push({
        title: 'Differentiate again and again',
        link: 'Differentiate the new relation in the same way. The product rule is needed for terms such as y · y′, and every new line contains one more derivative of y.',
        note: 'Each line has the newest derivative only once, so it can be solved for it. The right side is the next derivative of the known function.',
        blocks: [lines(rows)], text: `relations up to ${N}`,
      });
    }
  } else {
    const fo = await firstOrderForm(f, rawF);
    if (!fo) return null;
    const { phi, a, n, d } = fo;
    y0 = await norm(`subst(${f},x=0)`);
    if (badG(y0)) return null;
    const phiG = phi === '1' ? '1' : phi;
    const L1 = `(${d})*y1`, R1 = `(${n})*(${phiG})`;
    lhs[1] = (await giac(`expand(${L1})`)).trim(); rhs[1] = (await giac(`expand(${R1})`)).trim();
    for (let k = 2; k <= N; k++) { lhs[k] = await D(lhs[k - 1]); rhs[k] = await D(rhs[k - 1]); }
    const fp = (await giac(`diff(${f},x)`)).trim();
    const phiT = phi === '1' ? '' : phi === 'y' ? 'y' : `${BS}left(${await T(phi)}${BS}right)`;
    const aT = await T(a);
    const wrapS = (t) => (/[+-]/.test(t.replace(/^-/, '')) ? `${BS}left(${t}${BS}right)` : t);      // a sum gets brackets
    const dT = await T(d), nT = await T(n);
    const relL = `${d === '1' ? '' : `${wrapS(dT)}${BS},`}y'`;                                      // d(x) y'
    const relR = phi === '1' ? nT : `${n === '1' ? '' : `${wrapS(nT)}${BS},`}${phiT}`;               // n(x) phi(y)
    const relRow = async (k) => `${await T(lhs[k])} = ${await T(rhs[k])}`;
    steps.push({
      title: 'A shorter way: substitute y for the expression',
      link: 'Differentiating f(x) directly gives longer and longer expressions. Give the function a name, y, and replace the expression by the letter y wherever it appears.',
      note: phi === '1'
        ? 'Clue: f′ is a fraction. Multiply out the denominator: this gives a short relation between y′ and x.'
        : 'Clue: look at f′(x). The original function f (or a simple expression in it) appears inside it. Replace it by y, and f′ becomes short.',
      blocks: [`y = f(x) = ${await T(rawF)}`, `y' = ${await T(fp)}`, phi === '1' ? `${relL} = ${relR}` : `y' = ${aT === '1' ? '' : `${aT}${BS},`}${phiT}`],
      text: `y' = (${a}) ${phi}`,
    });
    steps.push({
      title: 'Differentiate the relation',
      link: 'Differentiate both sides again with respect to x. y and y′ are functions of x, so use the product rule and the chain rule, and keep them as letters.',
      note: 'Whenever y′ appears, it may be replaced from the first relation, but it is shorter to leave it as y′.',
      blocks: [`${BS}frac{d}{dx}${BS}left(${relL}${BS}right) = ${BS}frac{d}{dx}${BS}left(${relR}${BS}right)`, ...(N >= 2 ? [await relRow(2)] : [])],
      text: `2nd relation: ${lhs[2] || ''} = ${rhs[2] || ''}`,
    });
    if (N >= 3) {
      const rows = [];
      for (let k = 3; k <= N; k++) rows.push((await relRow(k)).replace(' = ', ' &= '));
      steps.push({
        title: 'Differentiate again and again',
        link: 'Continue in the same way. Each line contains one more derivative of y, and the earlier ones are already known.',
        blocks: [lines(rows)], text: `relations up to ${N}`,
      });
    }
  }

  // the values at x = 0, one derivative at a time
  const known = [y0];
  const first = lhs[1] !== undefined;
  const evalRows = [`y(0) &= ${await T(y0)}`];
  for (let k = 1; k <= N; k++) {
    let e = `subst((${lhs[k]})-(${rhs[k]}),x=0)`;
    for (let i = 0; i < k; i++) e = `subst(${e},${Y(i)}=${known[i]})`;
    const eq = await norm(e);
    const sol = (await giac(`solve(${eq}=0,${Y(k)})`)).trim().replace(/^list\[/, '').replace(/\]$/, '');
    const val = await norm(sol.replace(new RegExp(`^${Y(k)}=`), ''));
    if (!sol || badG(val) || hasX(val)) return null;
    known.push(val);
    // the same equation with the numbers in, before solving
    let left = `subst(${lhs[k]},x=0)`, right = `subst(${rhs[k]},x=0)`;
    for (let i = 0; i < k; i++) { left = `subst(${left},${Y(i)}=${known[i]})`; right = `subst(${right},${Y(i)}=${known[i]})`; }
    const leftT = await T(await norm(left), '(0)'), rightT = await T(await norm(right), '(0)');
    evalRows.push(`${leftT} &= ${rightT} ${BS}quad ${BS}Rightarrow ${BS}quad ${dN(k)}(0) = ${color(GREEN, await T(val))}`);
  }
  void first;
  steps.push({
    title: 'Put x = 0, one derivative at a time',
    link: 'At x = 0 every line has the known values y(0), y′(0), … in it, and only the newest derivative is unknown: solve for it, then move to the next line.',
    note: 'y(0) comes first, then y′(0) from the first relation, then y″(0) from the second, and so on.',
    blocks: [lines(evalRows)],
    text: known.map((v, k) => `y^(${k})(0)=${v}`).join('; '),
  });
  return { steps, vals: known };
}

/** are the derivatives "heavy"?  (the LaTeX of one of them is long) */
export const isHeavy = (texs) => texs.some((t, k) => k >= 3 && t.length > 45) || texs.reduce((s, t) => s + t.length, 0) > 220;

// Maclaurin series of the solution of a differential equation, found WITHOUT solving it:  (1 + x) y' = y + e^x,  y(0) = 1.
// The idea taught: put x = 0 in the equation to get y'(0); differentiate the equation and put x = 0 to get y''(0); again for y'''(0) ...
// then y = y(0) + y'(0) x + y''(0) x^2 / 2! + ...  Every new line is linear in the newest derivative.
import { BS, GREEN, color, text, E, giac, norm, texOf, expr, opt, inRadians, numOf, isZ } from './common.js';

const bad = (t) => /undef|infinity|error|\?/i.test(String(t));
// the derivatives are given the letters  y, p, q, r, s, u, w, z, k, m  (y, y', y'', ...) while the CAS works
const LET = ['y', 'p', 'q', 'r', 's', 'u', 'w', 'z', 'k', 'm'];
const dTex = (i) => (i === 0 ? 'y' : i === 1 ? "y'" : i === 2 ? "y''" : i === 3 ? "y'''" : `y^{(${i})}`);
const plainName = (i) => (i === 0 ? 'y' : i === 1 ? 'y′' : i === 2 ? 'y″' : i === 3 ? 'y‴' : `y^(${i})`);
const dName = (i, arg = '') => `${dTex(i)}${arg}`;
const tidy = (t) => t.replace(/([\da-z}')])\s*\\cdot\s*(?=[a-z]|\\left\()/g, '$1 ');
/** the letters of the CAS written as y, y', y'' ... (every letter on its own, so that "qx" is read as q times x) */
const yTex = (tex, upTo) => String(tex).replace(/(\\[A-Za-z]+)|([A-Za-z])/g, (m, cmd, ch, at, whole) => {
  if (cmd) return cmd;
  const i = LET.indexOf(ch);
  return i >= 1 && i <= upTo ? `${dTex(i)}${/^[a-zA-Z]/.test(whole.slice(at + 1)) ? '\\,' : ''}` : ch;
});
const T = async (g, upTo = 9) => tidy(yTex(String(await texOf(g)), upTo).replace(/(y(?:'+|\^\{\(\d+\)\}))\\,x(?![A-Za-z])/g, 'x\\,$1'));
const hasL = (t, l) => new RegExp(`(^|[^A-Za-z_])${l}([^A-Za-z_]|$)`).test(t);

/** the typed equation -> { L, R, order } in the letters above */
function readRelation(rawIn) {
  let s = String(rawIn).trim();
  s = s.replace(/\(\s*d\s*\*?\s*y\s*\)\s*\/\s*\(\s*d\s*\*?\s*x\s*\)|d\s*\*?\s*y\s*\/\s*d\s*\*?\s*x/gi, "y'").replace(/y\s*′/g, "y'");
  for (let i = 4; i >= 1; i--) s = s.replace(new RegExp(`y\\s*${"'".repeat(i)}`, 'g'), LET[i]);
  if (/y\s*\(\s*\d/.test(s)) throw new Error("Write the derivatives as y', y'' or y'''.");
  const parts = s.split('=');
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) throw new Error("Type one equation with a single = sign, for example  (1 + x) y' = y + e^x.");
  return { L: E(parts[0]), R: E(parts[1]) };
}

async function macode(v) {
  return inRadians(async () => {
    const { L, R } = readRelation(v.rel || '');
    const n = Math.min(8, Math.max(2, parseInt(v.n, 10) || 4));
    const G = await norm(`(${L})-(${R})`);
    if (bad(G)) throw new Error('Could not read the equation.');
    let order = 0;
    for (let i = 1; i < LET.length; i++) if (hasL(G, LET[i])) order = i;
    if (order < 1) throw new Error("The equation must contain y', y'' or y'''.");
    if (order > 3) throw new Error("This wizard handles equations up to y'''.");
    if (!(v.y0 || '').trim()) throw new Error('Give y(0).');
    const known = [await norm(E(v.y0))];
    if (order >= 2) { if (!(v.y1 || '').trim()) throw new Error("Give y'(0) as well: a second-order equation needs two conditions."); known.push(await norm(E(v.y1))); }
    if (order >= 3) { if (!(v.y2 || '').trim()) throw new Error("Give y''(0) as well: a third-order equation needs three conditions."); known.push(await norm(E(v.y2))); }
    if (n < order) throw new Error(`Expand to at least x${n}: the equation already has y${"'".repeat(order)}.`);

    /** d/dx of an expression in x and the derivative letters */
    const D = async (e) => {
      let t = `diff(${e},x)`;
      for (let i = 0; i < LET.length - 1; i++) if (hasL(e, LET[i])) t += `+(diff(${e},${LET[i]}))*${LET[i + 1]}`;
      return norm(t);
    };
    const upTo = n + 1;
    const steps = [];
    const ode = `${await T(L, upTo)} = ${await T(R, upTo)}`;
    steps.push({
      title: 'The equation and what is known', goal: `y = ${BS}ldots`,
      link: 'We do not solve the equation. Instead we find y(0), y′(0), y″(0), … one at a time: put x = 0 in the equation, differentiate it, put x = 0 again.',
      note: 'The Maclaurin series of y needs these values.',
      blocks: [ode, ...known.map((k, i) => `${dName(i, '(0)')} = ${color(GREEN, k)}`.replace(/= \\textcolor\{[^}]*\}\{([^{}]*)\}/, '= $1')), `y = y(0) + y'(0)x + ${BS}frac{y''(0)}{2!}x^{2} + ${BS}frac{y'''(0)}{3!}x^{3} + ${BS}cdots`], text: ode,
    });

    // the relation differentiated m times, then x = 0
    let curL = L, curR = R, curG = G;
    const vals = [...known];
    for (let k = order; k <= n; k++) {
      const m = k - order;
      if (m > 0) { curL = await D(curL); curR = await D(curR); curG = await norm(`(${curL})-(${curR})`); }
      const symbol = LET[k];
      // put x = 0 and the known values in
      let sub = curG;
      sub = await norm(`subst(${sub},x=0)`);
      for (let i = 0; i < k; i++) sub = await norm(`subst(${sub},${LET[i]}=${vals[i]})`);
      if (!hasL(sub, symbol)) throw new Error(`y${"'".repeat(Math.min(k, 3))}(0) cannot be found from the equation here.`);
      const sol = String(await giac(`solve(${sub}=0,${symbol})`)).trim().replace(/^list\[/, '').replace(/\]$/, '');
      if (bad(sol) || !sol) throw new Error('Could not solve for the next derivative.');
      const val = await norm(sol.replace(new RegExp(`^${symbol}\\s*=\\s*`), ''));
      vals[k] = val;
      const lhsT = await T(curL, upTo), rhsT = await T(curR, upTo);
      const blocks = [];
      if (m === 0) {
        blocks.push(ode);
      } else {
        blocks.push(`${BS}frac{d${m === 1 ? '' : `^{${m}}`}}{dx${m === 1 ? '' : `^{${m}}`}}${BS}left(${await T(L, upTo)}${BS}right) = ${BS}frac{d${m === 1 ? '' : `^{${m}}`}}{dx${m === 1 ? '' : `^{${m}}`}}${BS}left(${await T(R, upTo)}${BS}right)`);
        blocks.push(`${lhsT} = ${rhsT}`);
      }
      const nums = [];
      for (let i = 0; i < k; i++) nums.push(`${dTex(i)}(0) = ${await T(vals[i], upTo)}`);
      blocks.push(`${text('At x = 0, with ')}${nums.join(`,${BS}; `)}${text(':')}`);
      blocks.push(`${await T(sub, upTo).then((t) => t.replace(new RegExp(`(?<![A-Za-z\\\\])${symbol}(?![A-Za-z])`, 'g'), dTex(k) + '(0)'))} = 0`);
      blocks.push(color(GREEN, `${dTex(k)}(0) = ${await T(val, upTo)}`));
      steps.push({
        title: m === 0 ? `Put x = 0: find ${plainName(k)}(0)` : `Differentiate${m > 1 ? ' again' : ''}, put x = 0: find ${plainName(k)}(0)`,
        link: m === 0 ? 'The equation holds for every x, so it holds at x = 0.' : 'Differentiate both sides of the equation (product rule, chain rule), then put x = 0.',
        note: m === 0 ? undefined : `Only ${plainName(k)}(0) is unknown now: the equation is linear in it.`,
        blocks, text: `${dTex(k)}(0) = ${val}`,
      });
    }

    // the series
    const coefs = [];
    for (let k = 0; k <= n; k++) { let f = 1; for (let i = 2; i <= k; i++) f *= i; coefs.push(await norm(`(${vals[k]})/${f}`)); }
    let tex = '';
    for (let k = 0; k <= n; k++) {
      const c = coefs[k];
      if (isZ(c)) continue;
      const neg = c.startsWith('-') && !/[+-]/.test(c.slice(1));
      const body = neg ? await norm(c.slice(1)) : c;
      const cT = body === '1' && k > 0 ? '' : await T(body);
      const term = k === 0 ? cT : `${cT}x${k === 1 ? '' : `^{${k}}`}`;
      tex += tex ? ` ${neg ? '-' : '+'} ${term}` : `${neg ? '-' : ''}${term}`;
    }
    steps.push({
      title: 'The series', link: 'Put the values into y = y(0) + y′(0)x + y″(0)x²/2! + …',
      blocks: [`y = ${color(GREEN, tex)} + ${BS}cdots`], text: `y = ${coefs.map((c, k) => `(${c})*x^${k}`).join('+')} + ...`,
    });

    // check: put the series back into the equation; the difference must vanish up to the powers that were found
    const poly = coefs.map((c, k) => `(${c})*x^${k}`).join('+');
    let expr0 = G;
    for (let i = order; i >= 1; i--) expr0 = expr0.replace(new RegExp(`(?<![A-Za-z_])${LET[i]}(?![A-Za-z_])`, 'g'), `(diff(${poly},x,${i}))`);
    expr0 = expr0.replace(/(?<![A-Za-z_])y(?![A-Za-z_])/g, `(${poly})`);
    const h = 0.001, m = n - order;
    const r = Math.abs(await numOf(`evalf(subst(${expr0},x=${h}))`));
    const ok = Number.isFinite(r) && r < 50 * h ** (m + 1);
    steps.push({
      title: 'Check', link: 'Put the series back into the equation: the two sides must agree up to the powers found.',
      blocks: [ok ? `${text('The series satisfies the equation up to the terms found ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')], text: ok ? 'check ok' : 'check failed',
    });
    return steps;
  });
}

export const SPECS = {
  macode: {
    title: 'Series from a differential equation',
    intro: "Type the equation as it is written (with y', y'' or dy/dx) and the value of y at x = 0. The wizard finds y(0), y′(0), y″(0), … by putting x = 0 and differentiating the equation, then writes the Maclaurin series of y. The equation is not solved.",
    fields: [
      expr('rel', 'The equation', "(1 + x) y' = y + e^x", "e.g.  y' = x + y^2,   y'' = x y' + y,   (1 + x) dy/dx = y + e^x"),
      expr('y0', 'y(0) =', '1'),
      opt(expr('y1', "y'(0) =  (second-order equations)", '0')),
      opt(expr('y2', "y''(0) =  (third-order equations)", '0')),
      expr('n', 'Expand up to the term in x^', '4'),
    ],
    examples: [{ rel: "(1+x)*y' = y+exp(x)", y0: '1', y1: '', y2: '', n: '4' }],
    build: macode,
  },
};

export const TESTS = [
  ['macode', { rel: "(1+x)*y' = y+exp(x)", y0: '1', y1: '', y2: '', n: '4' }],
  ['macode', { rel: "y'' = x*y'+y", y0: '1', y1: '0', y2: '', n: '5' }],
];

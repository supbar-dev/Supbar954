// Topic 11: a series built from the standard series, for a function that is typed as it is written, e.g.  sin(x^2)/(1 + x^2),  ln((1 + x)/(1 - x)),  sin(3x) cos(3x).
// The idea taught: every function is made of a few standard series (e^u, sin u, cos u, ln(1 + u), (1 + u)^n) with u replaced by an expression in x;
// each factor is expanded only as far as the power of x that is asked for; the factors are combined; then the series is used (a value, an integral, a limit).
import { BS, BLUE, ORANGE, GREEN, PURPLE, GRAY, color, text, wrap, isZ, E, giac, norm, texOf, lines, inRadians, numOf, expr, sel, opt } from './common.js';
import { giacToLatex, parseGiac, printGiac } from '../giactex.js';

const FACT = (k) => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
const hasX = (t) => /(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(t);
const bad = (t) => /undef|infinity|error|\?/i.test(t);
const cdotOff = (t) => t.replace(/([\da-z}])\s*\\cdot\s*(?=[a-z(]|\\left\()/g, '$1 ');
const T = async (g) => cdotOff(await texOf(g));
const negT = (t) => (t.startsWith(`${BS}frac{-`) ? `-${BS}frac{${t.slice(`${BS}frac{-`.length)}` : t);          // minus one over six becomes minus one sixth
/** u as tidy LaTeX: -x/2 as minus x over 2 */
const uTex = async (g) => {
  const n = await norm(`numer(${g})`), d = await norm(`denom(${g})`);
  if (d === '1' || /undef|error/i.test(n + d)) return negT(await T(g));
  const nT = await T(n), neg = nT.startsWith('-');
  return `${neg ? '-' : ''}${BS}frac{${neg ? nT.slice(1) : nT}}{${await T(d)}}`;
};
const strip = (n) => (n.t === 'paren' ? strip(n.x) : n);
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (k) => String(k).split('').map((c) => SUP[c] || c).join('');

/** a series as LaTeX:  c0 + c1 x + c2 x^2 + ...  (coefs are Giac strings) */
async function seriesTex(coefs, dots = true) {
  const parts = [];
  for (let k = 0; k < coefs.length; k++) {
    let c = coefs[k];
    if (isZ(c)) continue;
    let neg = false;
    if (/^-/.test(c) && !/[+-]/.test(c.slice(1).replace(/\(.*?\)/g, ''))) { neg = true; c = await norm(c.slice(1)); }
    const cT = c === '1' && k > 0 ? '' : await T(c);
    const body = k === 0 ? cT : `${cT}${cT && /\\frac/.test(cT) ? '' : ''}x${k === 1 ? '' : `^{${k}}`}`;
    parts.push({ neg, body });
  }
  if (!parts.length) return dots ? `0 + ${BS}cdots` : '0';
  const s = parts.map((p, i) => (i === 0 ? (p.neg ? '-' : '') + p.body : `${p.neg ? '-' : '+'} ${p.body}`)).join(' ');
  return dots ? `${s} + ${BS}cdots` : s;
}
const polyG = (coefs) => coefs.map((c, k) => `(${c})*x^${k}`).join('+') || '0';
const singleTerm = (c, k) => seriesTex([...Array(k).fill('0'), c], false);
const rowColors = [BLUE, ORANGE, PURPLE, '#0e8f8f'];

async function collectionTable(heading, labels, rows, totals, formatCell) {
  const columns = totals.map((_, k) => k).filter((k) => rows.some((row) => row[k]));
  if (!columns.length) return '';
  const header = [heading ? text(heading) : '', ...columns.map((k) => k === 0 ? text('Constant') : k === 1 ? 'x' : `x^{${k}}`)];
  const body = await Promise.all(rows.map(async (row, i) => [
    labels[i], ...await Promise.all(columns.map((k) => row[k] ? formatCell(row[k], k, i) : '')),
  ]));
  const sum = [text('Sum'), ...await Promise.all(columns.map(async (k) => color(GREEN, await singleTerm(totals[k], k))))];
  const grid = `|l|${'r|'.repeat(columns.length)}`;
  const rule = `${BS}hline `;
  const rowEnd = ` ${BS}${BS} ${rule}`;
  const padCell = (cell) => {
    if (!cell) return '';
    const math = `$${BS}textstyle ${cell}$`;
    const vertical = `${BS}vphantom{${BS}raisebox{0.35em}{${math}}${BS}raisebox{-0.35em}{${math}}}`;
    const horizontal = `${BS}hspace{0.25em}`;
    return `${horizontal}${vertical}${cell}${horizontal}`;
  };
  const contents = [header, ...body, sum].map((row) => row.map(padCell).join(' & ')).join(rowEnd);
  return `{${BS}large ${BS}begin{array}{${grid}}${rule}${contents}${rowEnd}${BS}end{array}}`;
}

// one pale colour for each power of x; the writing inside stays dark, so the cells read the same in both themes
const POWER_FILL = ['#bfdbfe', '#fde68a', '#fbcfe8', '#bbf7d0', '#ddd6fe', '#fed7aa', '#a5f3fc', '#d9f99d', '#fecaca', '#c7d2fe', '#99f6e4', '#f5d0fe', '#d6c7a1'];
const CELL_INK = '#111827';
const WAITING = '#e5e7eb';
/** a coloured cell of fixed size with its contents in the middle */
const cell = (fill, tex) => `${BS}colorbox{${fill}}{$${BS}color{${CELL_INK}}${BS}displaystyle ${BS}rule[-0.95em]{0pt}{2.4em}${BS}hspace{1.7em}${BS}mathclap{${tex}}${BS}hspace{1.7em}$}`;
/** a small coloured tag naming a power, for the lines under the grid */
const tag = (fill, tex) => `${BS}colorbox{${fill}}{$${BS}color{${CELL_INK}}${tex}$}`;
const powerName = (k) => (k === 0 ? text('constant') : k === 1 ? 'x' : `x^{${k}}`);

/** Multiplying two series: a grid (first series down the side, second along the top) with equal powers in one colour,
 *  then each power collected. `blocks` is the finished working; `stages` shows it one colour at a time. */
export async function productCollection(a, b, totals) {
  const N = totals.length - 1;
  const rows = a.map((c, i) => ({ c, i })).filter(({ c, i }) => !isZ(c) && b.some((d, j) => !isZ(d) && i + j <= N));
  const cols = b.map((d, j) => ({ d, j })).filter(({ d, j }) => !isZ(d) && a.some((c, i) => !isZ(c) && i + j <= N));
  if (!rows.length || !cols.length) return { blocks: [], stages: [] };
  const powers = [...new Set(rows.flatMap(({ i }) => cols.map(({ j }) => i + j)).filter((k) => k <= N))].sort((x, y) => x - y);
  const fill = (k) => POWER_FILL[powers.indexOf(k) % POWER_FILL.length];
  const left = await Promise.all(rows.map(({ c, i }) => singleTerm(c, i)));
  const top = await Promise.all(cols.map(({ d, j }) => singleTerm(d, j)));

  const products = [];                      // the simplified product for each cell that is needed
  for (const { c, i } of rows) products.push(await Promise.all(cols.map(async ({ d, j }) => (i + j <= N ? singleTerm(await norm(`(${c})*(${d})`), i + j) : ''))));
  const head = [`${BS}times`, ...top.map((t) => color(ORANGE, t))].join(' & ');
  const rowEnd = ` ${BS}${BS}[0.35em] `;
  /** the grid with the first `shown` colours filled in; the other cells that are needed wait with a question mark */
  const table = (shown) => {
    const body = rows.map(({ i }, r) => [color(BLUE, left[r]), ...cols.map(({ j }, q) => {
      const k = i + j;
      if (k > N) return color(GRAY, powerName(k));
      return powers.indexOf(k) < shown ? cell(fill(k), products[r][q]) : cell(WAITING, '?');
    })].join(' & '));
    return `${BS}def${BS}arraycolsep{0.2em} ${BS}begin{array}{c|${'c'.repeat(cols.length)}} ${head}${rowEnd}${BS}hline ${body.join(rowEnd)} ${BS}end{array}`;
  };

  const sums = [];
  for (const k of powers) {
    const parts = [];
    for (const [r, { i }] of rows.entries()) {
      for (const [q, { j }] of cols.entries()) if (i + j === k) parts.push(products[r][q]);
    }
    const added = parts.map((t, n) => (n === 0 ? t : t.startsWith('-') ? `- ${t.slice(1)}` : `+ ${t}`)).join(' ');
    const total = isZ(totals[k]) ? '0' : await singleTerm(totals[k], k);
    sums.push(`${tag(fill(k), powerName(k))} &: ${BS}quad ${parts.length > 1 ? `${added} = ` : ''}${color(GREEN, total)}`);
  }
  const collected = (shown) => `${BS}begin{aligned} ${sums.slice(0, shown).join(` ${BS}${BS}[0.4em] `)} ${BS}end{aligned}`;
  const stages = Array.from({ length: powers.length + 1 }, (_, n) => (n ? [table(n), collected(n)] : [table(0)]));
  return { blocks: stages[powers.length], stages };
}

export const seriesLimitFields = [
  opt(expr('k', 'Limit denominator power k', '1')),
  opt(expr('subtract', 'Polynomial to subtract from f(x)', '0', 'For (f(x) − P(x)) / x^k as x → 0. Leave empty for P(x) = 0.')),
  opt(expr('den', 'Other limit denominator g(x)', 'sin(2*x)', 'If entered, expand g(x) in place of using x^k.')),
];

export async function seriesLimit(coefs, v) {
  const g = v.den?.trim() ? E(v.den) : '';
  let gCoefs, leadingDen = '1';
  let k = Number(await norm(E(String(v.k || '1'))));
  if (g) {
    gCoefs = await Promise.all(coefs.map((_, i) => norm(`subst(diff((${g}),x,${i}),x=0)/${FACT(i)}`)));
    if (gCoefs.some(bad) || !isZ(gCoefs[0])) throw new Error('Use a denominator with a Maclaurin expansion and g(0) = 0.');
    k = gCoefs.findIndex((c) => !isZ(c));
    if (k < 0) throw new Error('Expand to a higher order to find the first nonzero denominator term.');
    leadingDen = gCoefs[k];
  }
  if (!Number.isInteger(k) || k < 1 || k >= coefs.length) {
    throw new Error(`Use a denominator power k from 1 to ${coefs.length - 1}, or expand the series to a higher power.`);
  }
  const p = await norm(`expand(${E(v.subtract?.trim() || '0')})`);
  const degree = isZ(p) ? 0 : Number(await norm(`degree(${p},x)`));
  if (!Number.isInteger(degree) || degree < 0 || degree >= coefs.length) {
    throw new Error('Enter a polynomial in x whose degree is within the expansion order.');
  }
  const coefficients = await Promise.all(Array.from({ length: degree + 1 }, (_, i) => norm(`coeff(${p},x,${i})`)));
  if (coefficients.some((c) => bad(c) || hasX(c)) || await norm(`normal((${p})-(${polyG(coefficients)}))`) !== '0') {
    throw new Error('Enter a polynomial in x to subtract.');
  }
  const numerator = await Promise.all(coefs.map((c, i) => norm(`(${c})-(${coefficients[i] || '0'})`)));
  const first = numerator.findIndex((c) => !isZ(c));
  const denominator = g ? 'g(x)' : k === 1 ? 'x' : `x^{${k}}`;
  const label = isZ(p) ? 'f(x)' : `f(x)-${wrap(await seriesTex(coefficients, false))}`;
  const quotient = `${BS}frac{${label}}{${denominator}}`;
  const blocks = [`${label} = ${await seriesTex(numerator)}`];
  if (g) blocks.push(`g(x) = ${await T(g)} = ${await seriesTex(gCoefs)}`);
  if (first >= 0 && first < k) {
    const power = k - first;
    const ratio = await norm(`(${numerator[first]})/(${leadingDen})`);
    const sign = await norm(`sign(${ratio})`);
    const leading = `${BS}frac{${await T(ratio)}}{${power === 1 ? 'x' : `x^{${power}}`}}`;
    blocks.push(`${quotient} ${BS}sim ${leading}`);
    if (sign !== '1' && sign !== '-1') {
      blocks.push(text('The limit depends on the sign of the leading coefficient.'));
    } else {
      const right = `${sign === '-1' ? '-' : ''}${BS}infty`;
      const left = power % 2 ? `${sign === '1' ? '-' : ''}${BS}infty` : right;
      blocks.push(`${BS}lim_{x${BS}to0^-}${quotient}=${left},${BS}quad ${BS}lim_{x${BS}to0^+}${quotient}=${right}`);
      blocks.push(left === right ? `${BS}lim_{x${BS}to0}${quotient}=${right}` : text('The two-sided limit does not exist.'));
    }
    return { title: 'Use the leading term to find the limit', link: 'A lower power remains in the numerator. After division it gives a negative power of x, so examine the two sides of zero.', blocks, text: 'divergent limit' };
  }
  const shiftedTop = await seriesTex(numerator.slice(k));
  blocks.push(`${quotient} = ${g ? `${BS}frac{${shiftedTop}}{${await seriesTex(gCoefs.slice(k))}}` : shiftedTop}`);
  const answer = await norm(`(${numerator[k]})/(${leadingDen})`);
  blocks.push(`${BS}lim_{x${BS}to0}${quotient} = ${g ? `${BS}frac{${await T(numerator[k])}}{${await T(leadingDen)}} = ` : ''}${color(GREEN, await T(answer))}`);
  return { title: 'Divide the series and find the limit', link: 'Divide the numerator and denominator by the leading power of x in the denominator. As x tends to zero, the constant terms determine the limit.', blocks, text: `limit ${answer}` };
}

// ---- the standard series -----------------------------------------------------------------------------------------------------
const STD = {
  exp: { name: 'eᵘ', tex: `e^{u} = 1 + u + ${BS}frac{u^{2}}{2!} + ${BS}frac{u^{3}}{3!} + ${BS}cdots`, valid: 'all u', coef: (k) => `1/${FACT(k)}` },
  sin: { name: 'sin u', tex: `${BS}sin u = u - ${BS}frac{u^{3}}{3!} + ${BS}frac{u^{5}}{5!} - ${BS}cdots`, valid: 'all u', coef: (k) => (k % 2 ? `${((k - 1) / 2) % 2 ? '-' : ''}1/${FACT(k)}` : '0') },
  cos: { name: 'cos u', tex: `${BS}cos u = 1 - ${BS}frac{u^{2}}{2!} + ${BS}frac{u^{4}}{4!} - ${BS}cdots`, valid: 'all u', coef: (k) => (k % 2 ? '0' : `${(k / 2) % 2 ? '-' : ''}1/${FACT(k)}`) },
  ln: { name: 'ln(1 + u)', tex: `${BS}ln(1+u) = u - ${BS}frac{u^{2}}{2} + ${BS}frac{u^{3}}{3} - ${BS}cdots`, valid: '−1 < u ≤ 1', coef: (k) => (k === 0 ? '0' : `${k % 2 ? '' : '-'}1/${k}`) },
  bin: { name: '(1 + u)ⁿ', tex: `(1+u)^{n} = 1 + nu + ${BS}frac{n(n-1)}{2!}u^{2} + ${BS}frac{n(n-1)(n-2)}{3!}u^{3} + ${BS}cdots`, valid: '|u| < 1 (for a fraction or negative n)', coef: null },
};

export async function autoSeries(v) {
  return inRadians(async () => {
    const rawF = E(v.f).trim();
    const N0 = Math.min(12, Math.max(1, parseInt(v.n, 10) || 5));
    let N = N0;
    const ast = parseGiac(rawF);
    if (!ast) throw new Error('Could not read this function.');
    const f = await norm(rawF);
    // a quotient by a power of x, such as ln(1/(1 - sin x))/x: expand the top, then divide each term by x^k (the top is taken one power further)
    let shift = 0, numNode = ast, numRaw = rawF;
    {
      const top = strip(ast);
      const den = top.t === 'bin' && top.op === '/' ? strip(top.r) : null;
      const isX = (q) => q && q.t === 'id' && q.v === 'x';
      const dm = !den ? null : isX(den) ? [null, null] : den.t === 'bin' && den.op === '^' && isX(strip(den.l)) && strip(den.r).t === 'num' && /^\d+$/.test(strip(den.r).v) ? [null, strip(den.r).v] : null;
      if (dm && hasX(printGiac(strip(top.l)))) { shift = dm[1] ? Number(dm[1]) : 1; numNode = top.l; numRaw = printGiac(strip(top.l)); N = N0 + shift; }
    }
    const used = [];                  // standard series used, in order: for the "which standard series?" step and the validity
    const events = [];                // the working, in order
    const Z = () => Array.from({ length: N + 1 }, () => '0');
    const konst = (c) => { const z = Z(); z[0] = c; return z; };

    // --- series arithmetic (coefficients are exact Giac values) ---
    const add = async (p, q, sg = 1) => { const o = []; for (let i = 0; i <= N; i++) o.push(await norm(`(${p[i]})${sg > 0 ? '+' : '-'}(${q[i]})`)); return o; };
    const scale = async (p, c) => { const o = []; for (let i = 0; i <= N; i++) o.push(await norm(`(${c})*(${p[i]})`)); return o; };
    const mul = async (p, q) => { const o = []; for (let m = 0; m <= N; m++) { const t = []; for (let i = 0; i <= m; i++) t.push(`(${p[i]})*(${q[m - i]})`); o.push(await norm(t.join('+'))); } return o; };
    const sub1 = async (p) => { const o = [...p]; o[0] = await norm(`(${p[0]})-1`); return o; };        // p - 1  (so that the constant term is 0)
    const order = (p) => { for (let i = 0; i <= N; i++) if (!isZ(p[i])) return i; return N + 1; };

    /** Σ c_k w^k for a series w with no constant term */
    const compose = async (coefOf, w) => {
      let res = Z(), pw = konst('1');
      for (let k = 0; k <= N; k++) {
        const c = await norm(coefOf(k));
        if (!isZ(c)) res = await add(res, await scale(pw, c));
        pw = await mul(pw, w);
        if (order(pw) > N) break;
      }
      return res;
    };
    const binCoef = (q) => (k) => { let num = '1'; for (let j = 0; j < k; j++) num += `*((${q})-${j})`; return `(${num})/${FACT(k)}`; };

    /** the series of an expression (node), recording the working */
    const ser = async (node) => {
      const n = strip(node);
      const G = printGiac(n);
      if (!hasX(G) && n.t !== 'call') return konst(await norm(G));
      if (n.t === 'id' && n.v === 'x') { const z = Z(); z[1] = '1'; return z; }
      if (n.t === 'num') return konst(n.v);
      if (n.t === 'neg') return scale(await ser(n.x), '-1');
      if (n.t === 'bin' && (n.op === '+' || n.op === '-')) return add(await ser(n.l), await ser(n.r), n.op === '+' ? 1 : -1);
      if (n.t === 'bin' && n.op === '*') {
        const [L, R] = [strip(n.l), strip(n.r)];
        if (!hasX(printGiac(L))) return scale(await ser(R), await norm(printGiac(L)));
        if (!hasX(printGiac(R))) return scale(await ser(L), await norm(printGiac(R)));
        const [p, q] = [await ser(L), await ser(R)];
        const prod = await mul(p, q);
        events.push({ kind: 'mul', a: p, b: q, res: prod, aT: await T(await norm(printGiac(L))), bT: await T(await norm(printGiac(R))) });
        return prod;
      }
      if (n.t === 'bin' && n.op === '/') {
        const [Nn, Dn] = [strip(n.l), strip(n.r)];
        if (!hasX(printGiac(Dn))) return scale(await ser(Nn), await norm(`1/(${printGiac(Dn)})`));
        const num = await ser(Nn);
        const rec = await reciprocal(Dn);
        const q = await mul(num, rec);
        if (!(Nn.t === 'num' && Nn.v === '1')) events.push({ kind: 'mul', a: num, b: rec, res: q, aT: await T(await norm(printGiac(Nn))), bT: `${BS}frac{1}{${await T(await norm(printGiac(Dn)))}}` });
        return q;
      }
      if (n.t === 'bin' && n.op === '^') {
        const e = await norm(printGiac(n.r));
        if (hasX(e)) throw new Error('The power must be a number, for example (1 + x)^(1/2).');
        return power(n.l, e);
      }
      if (n.t === 'call') {
        const nm = n.name, arg = n.args[0];
        const argG = printGiac(arg);
        if (nm === 'sqrt') return power(arg, '1/2');
        if (nm === 'exp') {
          const u = await ser(arg);
          if (!isZ(u[0])) throw new Error('For eᵘ the expression u must be 0 when x = 0.');
          const res = await compose(STD.exp.coef, u);
          used.push({ key: 'exp', uG: await norm(argG), argG }); events.push({ kind: 'std', key: 'exp', u, res, uG: await norm(argG), lhsT: `e^{${await T(await norm(argG))}}` });
          return res;
        }
        if (nm === 'sin' || nm === 'cos') {
          const u = await ser(arg);
          if (!isZ(u[0])) throw new Error(`For ${nm} u the expression u must be 0 when x = 0.`);
          const res = await compose(STD[nm].coef, u);
          used.push({ key: nm, uG: await norm(argG), argG }); events.push({ kind: 'std', key: nm, u, res, uG: await norm(argG), lhsT: `${BS}${nm}${BS}left(${await T(await norm(argG))}${BS}right)` });
          return res;
        }
        if (nm === 'tan') return ser({ t: 'bin', op: '/', l: { t: 'call', name: 'sin', args: [arg] }, r: { t: 'call', name: 'cos', args: [arg] } });
        if (nm === 'ln') {
          const a = strip(arg);
          if (a.t === 'bin' && a.op === '/') {                                  // log laws: ln(A/B) = ln A - ln B
            events.push({ kind: 'law', tex: `${BS}ln${BS}frac{A}{B} = ${BS}ln A - ${BS}ln B`, now: `${BS}ln${BS}left(${await T(await norm(printGiac(a)))}${BS}right) = ${BS}ln(${await T(await norm(printGiac(a.l)))}) - ${BS}ln(${await T(await norm(printGiac(a.r)))})` });
            return add(await ser({ t: 'call', name: 'ln', args: [a.l] }), await ser({ t: 'call', name: 'ln', args: [a.r] }), -1);
          }
          if (a.t === 'bin' && a.op === '*') {
            events.push({ kind: 'law', tex: `${BS}ln(AB) = ${BS}ln A + ${BS}ln B`, now: `${BS}ln${BS}left(${await T(await norm(printGiac(a)))}${BS}right) = ${BS}ln(${await T(await norm(printGiac(a.l)))}) + ${BS}ln(${await T(await norm(printGiac(a.r)))})` });
            return add(await ser({ t: 'call', name: 'ln', args: [a.l] }), await ser({ t: 'call', name: 'ln', args: [a.r] }));
          }
          const a1 = await ser(arg);
          if (!(await norm(`(${a1[0]})-1`) === '0')) throw new Error('For ln(…) the expression inside must be 1 when x = 0, so that it reads 1 + u.');
          const u = await sub1(a1);
          const res = await compose(STD.ln.coef, u);
          const uG = await norm(`(${argG})-1`);
          used.push({ key: 'ln', uG, argG }); events.push({ kind: 'std', key: 'ln', u, res, uG, lhsT: `${BS}ln${BS}left(${await T(await norm(argG))}${BS}right)` });
          return res;
        }
        throw new Error(`The function ${nm} is not one of the standard series (e^x, sin x, cos x, ln(1+x), (1+x)^n).`);
      }
      throw new Error('This expression is not built from the standard series.');
    };

    /** (base)^q with q a number */
    const power = async (baseNode, q) => {
      const bn = strip(baseNode);
      if (bn.t === 'id' && bn.v === 'x' && /^\d+$/.test(q)) { const z = Z(); if (Number(q) <= N) z[Number(q)] = '1'; return z; }      // x^k is already a single term
      const b = await ser(baseNode);
      if (/^\d+$/.test(q) && Number(q) <= 12) {                               // a whole-number power: multiply
        let r = konst('1');
        for (let i = 0; i < Number(q); i++) r = await mul(r, b);
        events.push({ kind: 'pow', b, res: r, qT: q, bT: await T(await norm(printGiac(baseNode))) });
        return r;
      }
      const b0 = b[0];
      if (isZ(b0)) throw new Error('The base must not be 0 when x = 0.');
      const w = await sub1(await scale(b, await norm(`1/(${b0})`)));         // base = b0 (1 + w)
      const res0 = await compose(binCoef(q), w);
      const res = await scale(res0, await norm(`(${b0})^(${q})`));
      const uG = await norm(`(${printGiac(baseNode)})/(${b0})-1`);
      used.push({ key: 'bin', uG, argG: printGiac(baseNode), q });
      events.push({ kind: 'std', key: 'bin', u: w, res, uG, q, b0, baseT: await T(await norm(printGiac(baseNode))), lhsT: `${BS}left(${await T(await norm(printGiac(baseNode)))}${BS}right)^{${await T(await norm(q))}}` });
      return res;
    };
    /** 1 / (denominator node) as a series: write the denominator as d0 (1 + w), then use (1 + w)^(-1) */
    const reciprocal = async (denNode) => {
      const d = await ser(denNode);
      const d0 = d[0];
      if (isZ(d0)) throw new Error('The denominator must not be 0 when x = 0.');
      const w = await sub1(await scale(d, await norm(`1/(${d0})`)));
      const res0 = await compose(binCoef('-1'), w);
      const res = await scale(res0, await norm(`1/(${d0})`));
      const uG = await norm(`(${printGiac(denNode)})/(${d0})-1`);
      used.push({ key: 'bin', uG, argG: printGiac(denNode), q: '-1', recip: true });
      events.push({ kind: 'std', key: 'bin', u: w, res, uG, q: '-1', b0: d0, recip: true, baseT: await T(await norm(printGiac(denNode))), lhsT: `${BS}frac{1}{${await T(await norm(printGiac(denNode)))}}` });
      return res;
    };

    let result = await ser(numNode);
    if (v.binomial && used.some((u) => u.key !== 'bin')) throw new Error('This wizard uses the binomial series only. Type powers and quotients, for example (1+2x)^(1/2)*(1-x)^(-1).');
    const fT = cdotOff(await texOf(rawF));
    const steps = [];

    // 1. what is being expanded, and which standard series it is made of
    const uniq = [];
    for (const u of used) if (!uniq.includes(u.key)) uniq.push(u.key);
    if (v.binomial) {
      steps.push({
        title: 'The binomial series', goal: `f(x) = ${fT}`,
        note: 'Expand each bracket separately, then multiply.',
        blocks: [`f(x) = ${fT}`, ...(uniq.length ? [STD.bin.tex] : []), text(`Expand up to the term in x${sup(N)}.`)], text: 'binomial series',
      });
    } else {
    steps.push({
      title: 'Which standard series?', goal: `f(x) = ${fT}`,
      note: 'Almost every function in this topic is built from the five standard series. Spot them, then replace u by the expression in x.',
      blocks: [`f(x) = ${fT}`, ...uniq.map((k) => STD[k].tex), text(shift ? `Expand the top up to the term in x${sup(N)}: one power more than the x${sup(N0)} wanted, because every power will be lowered by the division by x${shift === 1 ? '' : sup(shift)}.` : `Expand up to the term in x${sup(N)}.`)], text: `uses ${uniq.join(', ')}`,
    });
    steps.push({
      title: 'How far must each part be expanded?', link: 'The answer is wanted up to xⁿ. A power of x higher than n can never produce a term in xⁿ, so each part is expanded only up to xⁿ.',
      note: 'Where u = x³ (for example), a few terms of the standard series already reach x⁹: write out only the terms you need.',
      blocks: [`${text(`keep every term up to x${sup(N)}`)}`], text: `up to x^${N}`,
    });
    }

    // put u into the standard series: first with the brackets, then with each power of u worked out
    const substWork = async (ev, uT, lhs = ev.lhsT) => {
      const m = ev.u.findIndex((c) => !isZ(c));                    // the lowest power of x in u
      if (m < 1) return [];
      const cf = ev.key === 'bin' ? binCoef(ev.q) : STD[ev.key].coef;
      const uw = `${BS}left(${uT}${BS}right)`;
      const terms = [];
      for (let k = 0; k <= N && k * m <= N; k++) {
        const c = await norm(cf(k));
        if (isZ(c)) continue;
        terms.push({ k, c });
      }
      if (terms.length < 2) return [];
      const A = [], B = [];
      let okB = true;
      for (const { k, c } of terms) {
        const neg = c.startsWith('-'), ca = neg ? await norm(c.slice(1)) : c;
        const fac = ev.key === 'ln' ? String(k) : ev.key === 'bin' ? null : `${k}!`;       // the denominator of the standard term
        let a, b, flip = false;
        if (k === 0) { a = '1'; b = '1'; }
        else {
          const pw = await norm(`expand((${ev.uG})^${k})`);
          let pwT = negT(await T(pw));
          if (pwT.startsWith('-') && !/[+-]/.test(pwT.slice(1))) { pwT = pwT.slice(1); flip = true; }          // a negative single term: absorb its sign
          if ((pwT.match(/[+-]/g) || []).length > 3) okB = false;
          const num = k === 1 ? uw : `${uw}^{${k}}`, numB = k === 1 ? pwT : wrap2(pwT);
          if (fac && fac !== '1' && fac !== '1!') { a = `${BS}frac{${num}}{${fac}}`; b = `${BS}frac{${pwT}}{${ev.key === 'ln' ? k : FACT(k)}}`; }       // k! worked out in the second line
          else if (fac) { a = num; b = pwT; }
          else { const cT = await T(ca); a = `${ca === '1' ? '' : `${cT}${BS}cdot `}${num}`; b = `${ca === '1' ? '' : `${cT}${BS}cdot `}${numB}`; }
        }
        A.push({ neg, t: a }); B.push({ neg: flip ? !neg : neg, t: b });
      }
      const align = ev.u.filter((c) => !isZ(c)).length > 1 || await norm(`normal((${ev.uG})-(${polyG(ev.u)}))`) !== '0';
      const hasConstant = terms[0].k === 0;
      const tint = (i, term) => hasConstant && i === 0 ? term : color(rowColors[(i - Number(hasConstant)) % rowColors.length], term);
      const join = (arr) => arr.map(({ neg, t }, i) => {
        const term = align ? tint(i, t) : t;
        return i === 0 ? `${neg ? '-' : ''}${term}` : `${neg ? '-' : '+'} ${term}`;
      }).join(' ');
      const out = [`${lhs} = ${join(A)} + ${BS}cdots`];
      if (okB) out.push(`= ${join(B)} + ${BS}cdots`);
      if (align) {
        const inner = await seriesTex(ev.u, false);
        out.push(`u = ${inner} + ${BS}cdots`);
        const contributions = [];
        let power = konst('1');
        let previous = 0;
        const powerRows = [];
        for (const [i, { k, c }] of terms.entries()) {
          for (; previous < k; previous++) power = await mul(power, ev.u);
          contributions.push(await scale(power, c));
          if (k < 2) continue;
          const expanded = await seriesTex(power, false);
          powerRows.push(`${tint(i, `u^{${k}}`)} &= ${BS}left(${inner}+${BS}cdots${BS}right)^{${k}} = ${expanded}+${BS}cdots`);
        }
        if (powerRows.length) out.push(lines(powerRows));
        const labels = await Promise.all(terms.map(async ({ k, c }, i) => {
          const coefficient = negT(await T(c));
          const prefix = c === '1' ? '' : c === '-1' ? '-' : coefficient;
          const label = k === 0 ? coefficient : `${prefix}u${k === 1 ? '' : `^{${k}}`}`;
          return tint(i, label);
        }));
        const rows = contributions.map((row) => row.map((c) => isZ(c) ? '' : c));
        const totals = await Promise.all(ev.u.map((_, k) => norm(contributions.map((row) => `(${row[k]})`).join('+'))));
        const table = await collectionTable('Term in u', labels, rows, totals, async (c, k, i) =>
          tint(i, await singleTerm(c, k)));
        if (table) out.push(table);
      }
      return out;
    };
    const wrap2 = (t) => (/[+-]/.test(t) ? `${BS}left(${t}${BS}right)` : t);

    const seriesFactor = async (coefs, ink) => color(ink, `${BS}left(${await seriesTex(coefs)}${BS}right)`);

    /** the blocks of a standard-series step. When a constant was taken out of the bracket (1/(2 - x) = (1/2)(1 - x/2)^-1) show that first and put it back at the end. */
    const stdBlocks = async (ev, uT, formula, isBin) => {
      if (!(isBin && ev.b0 && ev.b0 !== '1')) return [formula, `u = ${uT}`, ...(await substWork(ev, uT)), `${ev.lhsT} = ${color(GREEN, await seriesTex(ev.res))}`];
      const b0T = await T(ev.b0), qT = await T(await norm(ev.q));
      const inner = `${BS}left(1 ${uT.startsWith('-') ? `- ${uT.slice(1)}` : `+ ${uT}`}${BS}right)`;
      const fac = ev.recip ? `${BS}frac{1}{${b0T}}` : await T(await norm(`(${ev.b0})^(${ev.q})`));
      const lead = [`${ev.baseT} = ${b0T}${inner}`, ev.recip ? `${ev.lhsT} = ${BS}frac{1}{${b0T}}${inner}^{-1}` : `${ev.lhsT} = ${b0T}^{${qT}}${inner}^{${qT}}`];
      const res0 = await scale(ev.res, await norm(`1/(${ev.recip ? `1/(${ev.b0})` : `(${ev.b0})^(${ev.q})`})`));
      return [...lead, formula, `u = ${uT}`, ...(await substWork(ev, uT, `${inner}^{${qT}}`)), `${ev.lhsT} = ${fac}${BS}left(${await seriesTex(res0)}${BS}right) = ${color(GREEN, await seriesTex(ev.res))}`];
    };

    // 2. the working, in the order it happened
    let lawStep = 0;
    for (const ev of events) {
      if (ev.kind === 'law') {
        steps.push({ title: 'Use a law of logarithms', link: 'The logarithm of a fraction is not a standard series, but ln A − ln B is made of two ln(1 + u) series.', blocks: [ev.tex, ev.now], text: 'log law' });
        lawStep++;
      } else if (ev.kind === 'std') {
        const uT = await uTex(ev.uG);
        const isBin = ev.key === 'bin';
        const formula = isBin ? (ev.q === '-1' ? `(1+u)^{-1} = 1 - u + u^{2} - u^{3} + ${BS}cdots` : `(1+u)^{n} = 1 + nu + ${BS}frac{n(n-1)}{2!}u^{2} + ${BS}cdots,${BS}quad n = ${await T(await norm(ev.q))}`) : STD[ev.key].tex;
        steps.push({
          title: isBin ? `${ev.recip ? 'Reciprocal' : 'Power'} with (1 + u)ⁿ,  u = ${plainTxt(uT)}` : `${STD[ev.key].name} with u = ${plainTxt(uT)}`,
          link: isBin ? `The constant is taken out so that the bracket reads 1 + u, then the binomial series is used${ev.recip ? ' with n = −1' : ''}.` : 'Put u into the standard series, expand, and keep the powers up to the one you need.',
          note: isBin && ev.b0 && ev.b0 !== '1' ? `The constant ${plainTxt(await T(ev.b0))} is taken out first, so that the bracket starts with 1.` : undefined,
          blocks: await stdBlocks(ev, uT, formula, isBin),
          text: `${ev.key} series`,
        });
      } else if (ev.kind === 'mul') {
        const factors = `${await seriesFactor(ev.a, BLUE)}${await seriesFactor(ev.b, ORANGE)}`;
        const grid = await productCollection(ev.a, ev.b, ev.res);
        steps.push({
          title: 'Multiply the two series',
          link: `Multiply the two series, keeping terms up to ${N === 1 ? 'x' : `x${sup(N)}`}`,
          blocks: [factors, ...grid.blocks, `= ${color(GREEN, await seriesTex(ev.res))}`],
          stages: grid.stages.map((shown) => [factors, ...shown]),
          text: 'product',
        });
      } else if (ev.kind === 'pow') {
        // a whole-number power is repeated multiplication: show each multiplication the same way (up to the fourth power)
        const q = Number(ev.qT);
        const baseS = `${BS}left(${await seriesTex(ev.b)}${BS}right)`;
        if (q >= 2 && q <= 4) {
          const blocks = [], stages = [];
          const right = await seriesFactor(ev.b, ORANGE);
          let cur = ev.b;
          for (let i = 2; i <= q; i++) {
            const nxt = await mul(cur, ev.b);
            const heading = `${BS}left(${ev.bT}${BS}right)^{${i}} = ${await seriesFactor(cur, BLUE)}${right}`;
            const grid = await productCollection(cur, ev.b, nxt);
            stages.push(...grid.stages.map((shown) => [...blocks, heading, ...shown]));
            blocks.push(heading, ...grid.blocks);
            blocks.push(`= ${color(GREEN, await seriesTex(nxt))}`);
            cur = nxt;
          }
          steps.push({
            title: `Multiply out the power ${ev.qT}`,
            link: q === 2 ? 'A square is the series multiplied by itself: multiply the two copies, one power of x at a time.' : `A power is repeated multiplication: (…)^${q} is ${q - 1} multiplications of the series, done one after the other.`,
            note: 'Cells of one colour have the same power of x. Add them. Powers above the one wanted are not needed.',
            blocks, stages, text: 'power',
          });
        } else {
          steps.push({ title: `Multiply out the power ${ev.qT}`, blocks: [`${BS}left(${await seriesTex(ev.b)}${BS}right)^{${ev.qT}} = ${color(GREEN, await seriesTex(ev.res))}`], text: 'power' });
        }
      }
    }

    // 2b. a quotient by x^k: divide every term of the top by x^k
    if (shift) {
      for (let i = 0; i < shift; i++) if (!isZ(result[i])) throw new Error(`The top must start with a term in x${shift === 1 ? '' : sup(shift)}: otherwise f(x) is not defined at x = 0 and has no series.`);
      const xk = shift === 1 ? 'x' : `x^{${shift}}`;
      const top = await seriesTex(result.slice(0, N + 1));
      result = result.slice(shift);
      N = N0;
      steps.push({
        title: `Divide by ${xk}`, link: `The top has no constant term (nor a term below x${shift === 1 ? '' : sup(shift)}), so every term can be divided by ${xk}.`,
        note: `That is why the top was expanded one more power: dividing lowers every power by ${shift}.`,
        blocks: [`${BS}frac{${await texOf(numRaw)}}{${xk}} = ${BS}frac{${top}}{${xk}}`, `f(x) = ${color(GREEN, await seriesTex(result.slice(0, N + 1)))}`], text: `divide by x^${shift}`,
      });
    }

    // 3. the series
    const res = result.slice(0, N + 1);
    steps.push({ title: 'The series', link: 'Collect the result.', blocks: [`f(x) = ${color(GREEN, await seriesTex(res))}`], text: `f(x) = ${polyG(res)} + ...` });

    // 4. where it is valid (when every inner expression is a single power of x)
    const lim = [], radii = [];
    for (const u of used) {
      const uc = await norm(`(${u.uG})`);
      const m = uc.match(/^(-?[\d./*()a-z]*?)\*?x(?:\^(\d+))?$/);
      if (u.key === 'exp' || u.key === 'sin' || u.key === 'cos') continue;
      const coef = await norm(`subst(${uc},x=1)`), deg = await norm(`degree(${uc},x)`);
      const mono = (await norm(`expand(${uc})`)) === (await norm(`(${coef})*x^${deg}`));
      if (mono && Number.isFinite(await numOf(coef))) {
        const r = await norm(`(1/abs(${coef}))^(1/${deg})`);
        lim.push(`|${plainTxt(await T(uc))}| < 1 ${BS}Rightarrow |x| < ${await T(r)}`);
        radii.push({ g: r, n: await numOf(r) });
      }
      void m;
    }
    if (radii.length > 1) {
      const least = radii.reduce((a, b) => (b.n < a.n ? b : a));
      lim.push(`${text('All must hold, so the expansion is valid for ')}|x| < ${color(GREEN, await T(least.g))}`);
    }
    if (lim.length) {
      steps.push({
        title: 'Where is the series valid?', link: v.binomial ? 'The binomial series (1 + u)ⁿ is valid only for |u| < 1.' : 'A standard series for ln(1 + u) or (1 + u)ⁿ works only for |u| < 1.',
        note: used.some((u) => ['exp', 'sin', 'cos'].includes(u.key)) ? 'e^u, sin u and cos u work for every u.' : undefined, blocks: lim, text: 'validity',
      });
    }

    // 5. check against Giac's own series
    let ok = true;
    for (let k = 0; k <= N && ok; k++) {
      const want = await norm(`subst(diff(${numRaw},x,${k + shift}),x=0)/${FACT(k + shift)}`);
      if (!bad(want) && (await norm(`normal((${want})-(${res[k]}))`)) === '0') continue;
      // roots such as 1^(1/3) are not always simplified: compare the numbers
      const gap = bad(want) ? NaN : Math.abs((await numOf(want)) - (await numOf(res[k])));
      if (!(gap < 1e-8)) ok = false;
    }
    steps.push({
      title: 'Check', link: 'Finally, compare with the coefficients found by differentiating the function repeatedly at x = 0.',
      blocks: [ok ? `${text('The coefficients agree with repeated differentiation ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')], text: ok ? 'check ok' : 'check failed',
    });

    // 6. "hence": a value, an integral or a limit
    const use = v.use || 'none';
    const poly = res.map((c, k) => `(${c})*x^${k}`).join('+');
    if (use === 'value' && (v.c || '').trim()) {
      const c = await norm(E(v.c)), cT = await T(c);
      const approx = await norm(`evalf(subst(${poly},x=${c}))`), exact = await norm(`evalf(subst(${rawF},x=${await numOf(c)}))`);
      const est = (v.est || '').trim();
      if (est) {
        // how the chosen x leads to the root: f(c) = root / k, or f(c) = k / root, with k a simple fraction
        const target = await numOf(E(est)), value = await numOf(`evalf(subst(${rawF},x=${await numOf(c)}))`);
        const simple = (z) => { for (let d = 1; d <= 400; d++) { const m = Math.round(z * d); if (m !== 0 && Math.abs(z * d - m) < 1e-9 * Math.abs(m)) return { n: m, d }; } return null; };
        const times = simple(target / value), product = times ? null : simple(target * value);
        const k = times || product;
        if (!k) throw new Error('This value of x does not lead to that number. Choose x so that f(x) is a simple multiple of it.');
        const kT = k.d === 1 ? String(k.n) : `${BS}frac{${k.n}}{${k.d}}`;
        const rootT = giacToLatex(E(est)) || est;
        const S = await norm(res.map((co, i) => `(${co})*(${c})^${i}`).join('+'));
        const found = await norm(times ? `(${k.n}/${k.d})*(${S})` : `(${k.n}/${k.d})/(${S})`);
        const inF = giacToLatex(rawF.replace(/(?<![A-Za-z_])x(?![A-Za-z_(])/g, `(${c})`));
        // f(c) = (d/n) root  when root = (n/d) f(c)
        const scaled = `${k.d === 1 ? '' : k.d}${rootT}`;
        const relation = times ? (k.n === 1 ? scaled : `${BS}frac{${scaled}}{${k.n}}`) : `${BS}frac{${kT}}{${rootT}}`;
        const brackets = [];
        let productValue = 1;
        for (const u of used) {
          if (u.key !== 'bin') { productValue = NaN; break; }
          const base = await norm(`subst(${u.argG},x=${c})`);
          productValue *= (await numOf(base)) ** (await numOf(u.q));
          brackets.push(`${BS}left(${await T(base)}${BS}right)^{${await T(await norm(u.q))}}`);
        }
        const valueLine = brackets.length && Math.abs(productValue - value) < 1e-9 ? [`f(${cT}) = ${brackets.join('')}`] : [];
        steps.push({ title: `Put x = ${plainTxt(cT)} into the function`, link: 'Simplify the left side until the number wanted appears.', blocks: [`f(${cT}) = ${inF || `f(${cT})`}`, ...valueLine, `f(${cT}) = ${relation}`], text: 'relation' });
        steps.push({ title: `Put x = ${plainTxt(cT)} into the series`, blocks: [`f(${cT}) ${BS}approx ${await T(S)}`], text: `series ${S}` });
        steps.push({ title: 'Make the number wanted the subject', blocks: [`${relation} ${BS}approx ${await T(S)}`, `${rootT} ${BS}approx ${color(GREEN, await T(found))} ${BS}approx ${color(GREEN, fmt(await numOf(found), 6))}`, text(`Calculator value: ${fmt(target, 6)}`)], text: `estimate ${fmt(await numOf(found), 7)}` });
      } else {
      steps.push({
        title: `Use the series to estimate f(${plainTxt(cT)})`, link: `The series is a polynomial: put x = ${plainTxt(cT)} into it. A small x makes the omitted terms very small, so the estimate is good.`,
        blocks: [`f(${cT}) ${BS}approx ${await seriesTex(res, false).then((s) => s.replace(/x/g, `(${cT})`))}`, `${BS}approx ${color(GREEN, fmt(await numOf(approx), 7))}`, text(`Calculator value: ${fmt(await numOf(exact), 7)}`)], text: `estimate ${fmt(await numOf(approx), 7)}`,
      });
      }
    } else if (use === 'integral' && (v.a || '').trim() && (v.b || '').trim()) {
      const a = await norm(E(v.a)), b = await norm(E(v.b));
      const [aT, bT] = [await T(a), await T(b)];
      const anti = []; for (let k = 0; k <= N; k++) anti.push(await norm(`(${res[k]})/${k + 1}`));
      const antiPoly = anti.map((c, k) => `(${c})*x^${k + 1}`).join('+');
      const val = await norm(`evalf(subst(${antiPoly},x=${b})-subst(${antiPoly},x=${a}))`);
      // Giac sometimes answers with two close estimates [a, b] (after other work in the same session): take the first
      const exact = parseFloat(String(await giac(`gaussquad(${f},x,${a},${b})`)).replace(/^\[/, ''));
      steps.push({
        title: 'Integrate the series term by term', link: 'The series is a polynomial, so it can be integrated term by term: the integral of c·xᵏ is c·xᵏ⁺¹/(k + 1).',
        blocks: [`${BS}int_{${aT}}^{${bT}} f(x)${BS},dx ${BS}approx ${BS}int_{${aT}}^{${bT}} ${wrap(await seriesTex(res, false))}${BS},dx`, `= ${BS}left[${await seriesTex(anti.map((c, k) => c).reduce((acc, c, k) => { acc[k + 1] = c; return acc; }, Array.from({ length: N + 2 }, () => '0')), false)}${BS}right]_{${aT}}^{${bT}}`, `${BS}approx ${color(GREEN, fmt(await numOf(val), 6))}`, text(`Calculator value: ${fmt(exact, 6)}`)], text: `integral ${fmt(await numOf(val), 7)}`,
      });
    } else if (use === 'limit') {
      steps.push(await seriesLimit(res, v));
    }
    return steps;
  });
}
const fmt = (n, d) => (Number.isFinite(n) ? String(Math.round(n * 10 ** d) / 10 ** d) : 'undefined');
const plainTxt = (t) => String(t).replace(/\^\{(\d)\}/g, (m, d) => SUP[d]).replace(/\^(\d)/g, (m, d) => SUP[d]).replace(/\\left|\\right/g, '').replace(/\\cdot/g, '').replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '$1/$2').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\^\{([^{}]*)\}/g, '^$1').replace(/[{}\\]/g, '');

export const AUTOSERIES_SPEC = {
  title: 'Series from the standard series  (type the function)',
  intro: 'Type the function as it is written. The wizard finds the standard series it is made of (e^u, sin u, cos u, ln(1 + u), (1 + u)ⁿ), puts the expressions in, expands each part only as far as needed, multiplies, and can then use the series for a value, an integral or a limit.',
  fields: [
    expr('f', 'f(x) =', 'sin(x^2)/(1 + x^2)', 'e.g. e^x sin x,  ln((1 + x)/(1 - x)),  sin(3x)cos(3x),  sqrt(1 + 2x),  sin(x)/x'),
    sel('n', 'Expand up to the term in x^', Array.from({ length: 12 }, (_, i) => [String(i + 1), `x^${i + 1}`]), '5'),
    sel('use', 'Then use the series to', [['none', 'nothing more'], ['value', 'estimate a value  f(c)'], ['integral', 'estimate an integral'], ['limit', 'find a limit as x → 0']], 'none'),
    opt(expr('c', 'Value of x  (estimate)', '1/10')), opt(expr('a', 'Integral from', '0')), opt(expr('b', 'to', '0.4')), ...seriesLimitFields,
  ],
  examples: [
    { f: 'sin(x^2)/(1+x^2)', n: '9', use: 'integral', c: '', a: '0', b: '0.4', k: '' },
    { f: 'ln((1+x)/(1-x))', n: '5', use: 'value', c: '1/10', a: '', b: '', k: '' },
    { f: 'ln((1+x)/(1-x))', n: '5', use: 'limit', c: '', a: '', b: '', k: '1' },
    { f: 'sin(3*x)*cos(3*x)', n: '5', use: 'none', c: '', a: '', b: '', k: '' },
    { f: 'exp(x)*sin(x)', n: '4', use: 'none', c: '', a: '', b: '', k: '' },
    { f: 'sqrt(1+2*x)', n: '4', use: 'value', c: '0.1', a: '', b: '', k: '' },
    { f: 'exp(x)/(1+x)', n: '4', use: 'none', c: '', a: '', b: '', k: '' },
    { f: 'ln(1+x+x^2)', n: '5', use: 'none', c: '', a: '', b: '', k: '' },
    { f: 'cos(x)/(1-x)', n: '5', use: 'none', c: '', a: '', b: '', k: '' },
  ],
  build: autoSeries,
};
// Term 1: the same working with the binomial series only (no other standard series, integrals or limits)
export const BINOMQUOT_SPEC = {
  title: 'Series of a quotient or product  (binomial)',
  intro: 'Type the function as it is written. The wizard expands each bracket with the binomial series, multiplies them, states where the expansion is valid, and can then use it to estimate a number.',
  fields: [
    expr('f', 'f(x) =', '(1+2x)^(1/2)*(1-x)^(-1/2)', 'write a quotient as a product: the bottom has a negative power'),
    sel('n', 'Expand up to the term in x^', Array.from({ length: 6 }, (_, i) => [String(i + 1), `x^${i + 1}`]), '3'),
    sel('use', 'Then use the series to', [['none', 'nothing more'], ['value', 'estimate a number']], 'none'),
    opt(expr('c', 'Value of x  (estimate)', '1/10')), opt(expr('est', 'Number to estimate, e.g. sqrt(7)', 'sqrt(7)')),
  ],
  examples: [{ f: '(1+2*x)^(1/2)*(1-x)^(-1/2)', n: '2', use: 'none', c: '', est: '' }],
  build: (v) => autoSeries({ ...v, binomial: true }),
};
export const AUTOSERIES_TESTS = [
  ['autoseries', { f: 'cos(3*x)', n: '4', use: 'limit', subtract: '1', den: '1-cos(2*x)' }],
  ['autoseries', { f: 'exp(sin(x))', n: '4', use: 'none' }],
  ['autoseries', { f: 'sin(x)^2', n: '5', use: 'none' }], ['autoseries', { f: '(exp(x)-1)^3', n: '5', use: 'none' }], ['autoseries', { f: 'exp(x)/(2-x)', n: '4', use: 'none' }], ['autoseries', { f: 'sqrt(4+x)', n: '3', use: 'none' }], ['autoseries', { f: '1/(2+3*x)', n: '3', use: 'none' }],
  ['autoseries', { f: 'sin(x^2)/(1+x^2)', n: '9', use: 'integral', a: '0', b: '0.4' }], ['autoseries', { f: 'ln((1+x)/(1-x))', n: '5', use: 'value', c: '1/10' }],
  ['autoseries', { f: 'ln((1+x)/(1-x))', n: '5', use: 'limit', k: '1' }], ['autoseries', { f: 'sin(3*x)*cos(3*x)', n: '5', use: 'none' }],
  ['autoseries', { f: 'cos(3*x)', n: '4', use: 'limit', k: '4', subtract: '1-9*x^2/2' }],
  ['autoseries', { f: 'sin(x)', n: '3', use: 'limit', k: '2' }],
  ['autoseries', { f: 'cos(x)', n: '3', use: 'limit', k: '2' }],
  ['autoseries', { f: 'exp(x)*sin(x)', n: '4', use: 'none' }], ['autoseries', { f: 'sqrt(1+2*x)', n: '4', use: 'value', c: '0.1' }],
  ['autoseries', { f: 'exp(x)/(1+x)', n: '4', use: 'none' }], ['autoseries', { f: 'ln(1+x+x^2)', n: '5', use: 'none' }], ['autoseries', { f: 'cos(x)/(1-x)', n: '5', use: 'none' }],
];
void lines;
export const SPECS = { autoseries: AUTOSERIES_SPEC, binomquot: BINOMQUOT_SPEC };
export const TESTS = [...AUTOSERIES_TESTS,
  ['binomquot', { f: '(1+2*x)^(1/2)*(1-x)^(-1/2)', n: '2', use: 'value', c: '1/10', est: 'sqrt(3)' }], ['binomquot', { f: '3/((1-x)*(2+x))', n: '3', use: 'none' }],
];

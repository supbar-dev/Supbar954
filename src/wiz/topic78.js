// Topics 7 and 8: limits, continuity, differentiation (rules, implicit, first principles, tangent and normal,
// stationary points with the graph).
import { firstPrinciples } from './firstp.js';
import { implicitStationary, implicitSecond } from './implicitstat.js';
import {
  BS, GREEN, ORANGE, BLUE, PURPLE, color, text, wrap, isZ, E, giac, norm, texOf, listItems, expr, sel, opt, lines, inRadians, numOf, joinTerms, splitTop,
} from './common.js';
import { hooks } from './hooks.js';
import { parseGiac, printGiac } from '../giactex.js';
import { handForm } from '../handform.js';
import { createPlot2D } from '../plot2d.js';
import { toFunction } from '../tofn.js';
import { signAnalysis, realRoots, setTex, member } from './topic1b.js';

const fx = (n, d = 3) => String(Math.round(n * 10 ** d) / 10 ** d);
const plot = (scene) => (box) => { createPlot2D(box).setScene(scene); };
const INFTY = BS + 'infty';
const limTex = async (s) => {
  const t = String(s).trim();
  if (/^\+?infinity$|^\+?inf$/.test(t)) return INFTY;
  if (/^-infinity$|^-inf$/.test(t)) return `-${INFTY}`;
  if (/undef/.test(t)) return text('does not exist');
  return texOf(await norm(t));
};
const aTex = async (a) => (a === 'inf' ? INFTY : a === '-inf' ? `-${INFTY}` : texOf(a));
const hasFn = (s, names) => new RegExp(`(^|[^A-Za-z_])(${names.join('|')})\\(`).test(s);

// ---- limits ---------------------------------------------------------------------------------------------------------------------------
// ---- limits of sin kx, tan kx, 1 - cos kx over powers of x as x -> 0: the standard limits with the angle matched --------------------------------------
/** one factor of the numerator / denominator:  { c, kind, k, order }  or null.  kinds: sin, tan, 1-cos (order 2), x, x^p */
async function trigFactor(node) {
  const m = node.t === 'paren' ? await trigFactor(node.x) : null;
  if (m) return m;
  if (node.t === 'neg') { const q = await trigFactor(node.x); return q ? { ...q, c: await norm(`-(${q.c})`) } : null; }
  if (node.t === 'bin' && node.op === '*') {
    const [l, r2] = [await trigFactor(node.l), await trigFactor(node.r)];
    const isK = (n) => !/(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(printGiac(n));
    if (isK(node.l) && r2) return { ...r2, c: await norm(`(${printGiac(node.l)})*(${r2.c})`) };
    if (isK(node.r) && l) return { ...l, c: await norm(`(${printGiac(node.r)})*(${l.c})`) };
    return null;
  }
  if (node.t === 'id' && node.v === 'x') return { c: '1', kind: 'x', k: '1', order: 1 };
  if (node.t === 'bin' && node.op === '^' && node.l.t === 'id' && node.l.v === 'x' && node.r.t === 'num') return { c: '1', kind: 'x', k: '1', order: Number(node.r.v) };
  if (node.t === 'call' && (node.name === 'sin' || node.name === 'tan') && node.args.length === 1) {
    const k = await norm(`simplify((${printGiac(node.args[0])})/x)`);
    if (/(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(k) || /undef|error/.test(k)) return null;
    return { c: '1', kind: node.name, k, order: 1 };
  }
  if (node.t === 'bin' && node.op === '-' && node.l.t === 'num' && node.l.v === '1' && node.r.t === 'call' && node.r.name === 'cos') {
    const k = await norm(`simplify((${printGiac(node.r.args[0])})/x)`);
    if (/(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(k) || /undef|error/.test(k)) return null;
    return { c: '1', kind: '1-cos', k, order: 2 };
  }
  return null;
}
const trigLimit = async (rawF) => {
  const ast = parseGiac(rawF);
  if (!ast) return null;
  const top = (n) => (n.t === 'paren' ? top(n.x) : n);
  const q = top(ast);
  if (!(q.t === 'bin' && q.op === '/')) return null;
  const [N, D] = [await trigFactor(q.l), await trigFactor(q.r)];
  if (!N || !D || N.order !== D.order) return null;
  if (![N, D].some((z) => z.kind !== 'x')) return null;
  const T2 = async (g) => cdotOff(await texOf(g));
  // theta: the matching "angle" for each factor, and the standard-limit form
  const form = async (z) => {
    const kT = await T2(z.k), kx = z.k === '1' ? 'x' : `${wrap(kT)}x`;
    if (z.kind === 'sin') return { whole: `${BS}sin ${kx}`, theta: kx, std: `${BS}frac{${BS}sin ${kx}}{${kx}}`, lead: z.k, power: 1 };
    if (z.kind === 'tan') return { whole: `${BS}tan ${kx}`, theta: kx, std: `${BS}frac{${BS}tan ${kx}}{${kx}}`, lead: z.k, power: 1 };
    if (z.kind === '1-cos') return { whole: `1 - ${BS}cos ${kx}`, theta: `${BS}frac{(${kx})^{2}}{2}`, std: `${BS}frac{1 - ${BS}cos ${kx}}{(${kx})^{2}/2}`, lead: `(${z.k})^2/2`, power: 2 };
    return { whole: z.order === 1 ? 'x' : `x^{${z.order}}`, theta: z.order === 1 ? 'x' : `x^{${z.order}}`, std: '1', lead: '1', power: z.order };
  };
  const [fN, fD] = [await form(N), await form(D)];
  const ratio = await norm(`((${N.c})*(${fN.lead}))/((${D.c})*(${fD.lead}))`);
  const cNcD = await norm(`(${N.c})/(${D.c})`);
  const lim = ratio;
  const steps = [];
  const nonTrivial = (z, fz) => z.kind !== 'x';
  steps.push({
    title: 'The standard limits', link: 'Both the top and the bottom tend to 0, so it is a 0/0 form. Match it to the standard limits.',
    note: 'The standard limits hold when the angle θ → 0, with θ in radians.',
    blocks: [`${BS}lim_{${BS}theta ${BS}to 0}${BS}frac{${BS}sin ${BS}theta}{${BS}theta} = 1,${BS}qquad ${BS}lim_{${BS}theta ${BS}to 0}${BS}frac{${BS}tan ${BS}theta}{${BS}theta} = 1,${BS}qquad ${BS}lim_{${BS}theta ${BS}to 0}${BS}frac{1 - ${BS}cos ${BS}theta}{${BS}theta^{2}} = ${BS}frac{1}{2}`], text: 'standard trig limits',
  });
  const topStd = nonTrivial(N, fN) ? fN.std : '1';
  const botStd = nonTrivial(D, fD) ? fD.std : '1';
  const cT = cNcD === '1' ? '' : `${wrap(await T2(cNcD))}${BS}cdot `;
  steps.push({
    title: 'Put the angle under each trigonometric function', link: 'Each standard limit needs the same angle on the top and on the bottom. Multiply and divide by what is missing.',
    note: 'For example  sin 3x / x  =  3 · sin 3x / (3x).',
    blocks: [
      `${BS}frac{${fN.whole}}{${fD.whole}} = ${cT}${botStd === '1' ? topStd : topStd === '1' ? `${BS}frac{1}{${botStd}}` : `${BS}frac{${topStd}}{${botStd}}`}${BS}cdot ${BS}frac{${fN.theta}}{${fD.theta}}`,
      `${BS}frac{${fN.theta}}{${fD.theta}} = ${await T2(await norm(`(${fN.lead})/(${fD.lead})`))}`,
    ], text: 'match the angles',
  });
  steps.push({
    title: 'Let x → 0', link: 'As x → 0 the angle tends to 0, so every standard limit tends to 1 and what is left is a number.',
    blocks: [`${BS}lim_{x ${BS}to 0} f(x) = ${cT}${nonTrivial(N, fN) ? '1' : '1'}${BS}cdot ${await T2(await norm(`(${fN.lead})/(${fD.lead})`))} = ${color(GREEN, await T2(lim))}`], text: `limit ${lim}`,
  });
  return { steps, lim };
};

async function limit(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f));
    const aRaw = String(E(v.a || '0')).trim();
    const a = /^(inf|infinity|\+inf|\+infinity|∞)$/.test(aRaw) ? 'inf' : /^(-inf|-infinity|-∞)$/.test(aRaw) ? '-inf' : await norm(aRaw);
    const side = v.side || 'both';
    const infinite = a === 'inf' || a === '-inf';
    const fT = await texOf(f), aT = await aTex(a);
    const dirTex = side === 'left' ? '^{-}' : side === 'right' ? '^{+}' : '';
    const dirArg = side === 'left' ? ',-1' : side === 'right' ? ',1' : '';
    const steps = [];
    steps.push({ title: 'The limit', blocks: [`${BS}lim_{x ${BS}to ${aT}${infinite ? '' : dirTex}} ${wrap(fT)}`], text: `lim x->${a} of ${f}` });

    let dne = false;
    let result = (await giac(`limit(${f},x,${a}${dirArg})`)).trim();
    if (!infinite && side === 'both') {
      // the two-sided limit exists only when the two one-sided limits agree
      const l0 = (await giac(`limit(${f},x,${a},-1)`)).trim(), r0 = (await giac(`limit(${f},x,${a},1)`)).trim();
      if (l0 !== r0) { result = 'undef'; dne = true; }
    }
    if (!/undef|inf/i.test(result)) result = await norm(result);
    const resT = dne ? `${BS}text{does not exist}` : await limTex(result);
    const gn = await norm(`normal(${f})`);
    const num = await norm(`numer(${gn})`), den = await norm(`denom(${gn})`);
    const hasDen = (await giac(`degree(${den},x)`)).trim() !== '0';
    let technique = '';

    if (!infinite) {
      const direct = (await giac(`subst(${f},x=${a})`)).trim();
      const ok = !/undef|inf|error/i.test(direct) && !/^\s*$/.test(direct);
      if (ok) {
        steps.push({ title: 'Direct substitution', note: 'If f(x) is defined at x = a and continuous there, the limit is just f(a).', blocks: [`f(${await texOf(a)}) = ${await limTex(direct)}`], text: `f(a)=${direct}` });
        technique = 'substitution';
      } else {
        const [n0, d0] = await Promise.all([giac(`subst(${num},x=${a})`), giac(`subst(${den},x=${a})`)]);
        const form = /^0$/.test(String(n0).trim()) && /^0$/.test(String(d0).trim()) ? '0/0' : (/inf|undef/.test(String(n0)) ? '∞/∞' : 'k/0');
        steps.push({ title: 'Try direct substitution', note: 'Putting x = a gives an indeterminate or undefined form, so a technique is needed.', blocks: [`${BS}text{numerator} ${BS}to ${await limTex(String(n0).trim())},${BS}quad ${BS}text{denominator} ${BS}to ${await limTex(String(d0).trim())}`, text(`form: ${form}`)], text: `form ${form}` });
        const ast = parseGiac(f);
        const sqrtInside = hasFn(f, ['sqrt']);
        if (form === '0/0' && sqrtInside && ast && ast.t === 'bin' && ast.op === '/') {
          const strip = (n) => (n.t === 'paren' ? strip(n.x) : n);
          const tryConj = (n) => { const m = strip(n); return m.t === 'bin' && (m.op === '+' || m.op === '-') ? { ...m, op: m.op === '+' ? '-' : '+' } : null; };
          let side2 = 'num', conj = tryConj(ast.l);
          if (!conj || !hasFn(printGiac(ast.l), ['sqrt'])) { conj = tryConj(ast.r); side2 = 'den'; }
          if (conj) {
            const cs = printGiac(conj), cT = await texOf(await norm(cs));
            steps.push({ title: 'Multiply by the conjugate', note: `The ${side2 === 'num' ? 'numerator' : 'denominator'} has a square root. Multiply top and bottom by its conjugate: (A − B)(A + B) = A² − B².`, blocks: [`${wrap(fT)} = ${wrap(fT)}${BS}cdot ${BS}frac{${cT}}{${cT}}`], text: `multiply by conjugate ${cs}` });
            const simp = await norm(`simplify(${f})`);
            steps.push({ title: 'Simplify and cancel', note: 'After the difference of two squares, a common factor (x − a) appears and cancels.', blocks: [`${wrap(fT)} = ${await texOf(simp)}${BS}quad (x ${BS}neq ${await texOf(a)})`], text: `simplified ${simp}` });
            technique = 'conjugate';
          }
        }
        if (!technique && form === '0/0' && /abs\(/.test(f)) {
          // the modulus means something different on each side of a: rewrite it without the bars, side by side
          const absIn = (str) => { const out = []; let i = 0; while ((i = str.indexOf('abs(', i)) >= 0) { let d = 0, j = i + 3; for (; j < str.length; j++) { if (str[j] === '(') d++; else if (str[j] === ')' && --d === 0) break; } out.push({ at: i, end: j, u: str.slice(i + 4, j) }); i = j; } return out; };
          const bars = absIn(f);
          const an = await numOf(a);
          const rewrite = async (dir) => {
            let g = f, shift = 0;
            for (const b of bars) {
              const sgn = (await numOf(`subst(${b.u},x=${an + dir * 1e-3})`)) > 0 ? 1 : -1;
              const rep = sgn > 0 ? `(${b.u})` : `(-(${b.u}))`;
              g = g.slice(0, b.at + shift) + rep + g.slice(b.end + 1 + shift); shift += rep.length - (b.end + 1 - b.at);
            }
            return g;
          };
          // the typed function with each |u| replaced by u or by -(u): shown before anything is simplified
          const typedTex = await texOf(E(v.f));
          const withoutBars = async (dir) => {
            let k = 0;
            const signs = [];
            for (const b of bars) signs.push((await numOf(`subst(${b.u},x=${an + dir * 1e-3})`)) > 0 ? 1 : -1);
            return typedTex.replace(/\\left\|((?:(?!\\right\|).)*)\\right\|/g, (mm, inner) => (signs[k++] > 0 ? `${BS}left(${inner}${BS}right)` : `-${BS}left(${inner}${BS}right)`));
          };
          const u0T = await texOf(await norm(bars[0].u));
          steps.push({
            title: 'The modulus depends on the side', link: 'The bars |…| mean "make it positive". That is a different rule on the two sides of x = a, so look at each side separately.',
            note: '|u| = u when u ≥ 0 and |u| = −u when u < 0.',
            blocks: [`${BS}left|${u0T}${BS}right| = ${BS}begin{cases}${u0T} & ${u0T} ${BS}ge 0 ${BS}${BS} -(${u0T}) & ${u0T} < 0${BS}end{cases}`], text: 'modulus cases',
          });
          for (const [dir, nm, tex] of [[-1, 'left', `${aT}^{-}`], [1, 'right', `${aT}^{+}`]]) {
            if ((side === 'left' && dir === 1) || (side === 'right' && dir === -1)) continue;
            const g = await rewrite(dir);
            const gs = await norm(`normal(${g})`);
            const lim = (await giac(`limit(${f},x,${a},${dir})`)).trim();
            steps.push({
              title: `The ${nm} side:  x → ${plainA(a)}${dir < 0 ? '⁻' : '⁺'}`,
              link: dir < 0 ? `A little to the left of ${plainA(a)}, ${plainA(bars[0].u)} is ${(await numOf(`subst(${bars[0].u},x=${an - 1e-3})`)) > 0 ? 'positive' : 'negative'}, so the bars give ${(await numOf(`subst(${bars[0].u},x=${an - 1e-3})`)) > 0 ? 'the same' : 'the opposite'}.` : `A little to the right of ${plainA(a)}, ${plainA(bars[0].u)} is ${(await numOf(`subst(${bars[0].u},x=${an + 1e-3})`)) > 0 ? 'positive' : 'negative'}, so the bars give ${(await numOf(`subst(${bars[0].u},x=${an + 1e-3})`)) > 0 ? 'the same' : 'the opposite'}.`,
              blocks: [`f(x) = ${await withoutBars(dir)} = ${await texOf(gs)}`, `${BS}lim_{x ${BS}to ${tex}} f(x) = ${color(GREEN, await limTex(await norm(lim)))}`],
              text: `${nm} limit ${lim}`,
            });
          }
          technique = 'modulus';
        }
        if (!technique && form === '0/0' && hasDen && !/sin|cos|tan/.test(f)) {
          const nF = await norm(`factor(${num})`), dF = await norm(`factor(${den})`);
          steps.push({ title: 'Factorise the numerator and the denominator', note: 'Both are 0 at x = a, so (x − a) is a factor of each.', blocks: [`${wrap(fT)} = ${BS}frac{${await texOf(nF)}}{${await texOf(dF)}}`], text: `factorised ${nF} / ${dF}` });
          const canc = await norm(`normal(${f})`);
          steps.push({ title: 'Cancel the common factor', note: 'We are interested in x → a, x ≠ a, so the common factor can be cancelled.', blocks: [`${BS}frac{${await texOf(nF)}}{${await texOf(dF)}} = ${await texOf(canc)}`], text: `cancelled ${canc}` });
          const again = (await giac(`subst(${canc},x=${a})`)).trim();
          steps.push({ title: 'Substitute again', blocks: [`${BS}lim_{x ${BS}to ${await texOf(a)}} ${await texOf(canc)} = ${color(GREEN, await limTex(again))}`], text: `value ${again}` });
          technique = 'factor';
        }
        if (!technique && /sin|cos|tan/.test(f) && a === '0') {
          const tl = await trigLimit(E(v.f)).catch(() => null);
          if (tl) { steps.push(...tl.steps); technique = 'trig'; }
        }
        if (!technique && /sin|cos|tan/.test(f) && a === '0') {
          steps.push({ title: 'Use the standard trigonometric limits', note: 'lim sin x / x = 1,  lim tan x / x = 1,  lim (1 − cos x) / x² = 1/2   (x → 0, x in radians). Rewrite the expression so that these forms appear.', blocks: [`${BS}lim_{x ${BS}to 0}${BS}frac{${BS}sin x}{x} = 1,${BS}quad ${BS}lim_{x ${BS}to 0}${BS}frac{1 - ${BS}cos x}{x^{2}} = ${BS}frac{1}{2}`], text: 'standard trig limits' });
          technique = 'trig';
        }
        if (!technique && ['1/0', 'k/0'].includes(form)) {
          const l = (await giac(`limit(${f},x,${a},-1)`)).trim(), r = (await giac(`limit(${f},x,${a},1)`)).trim();
          steps.push({ title: 'The denominator tends to 0: look from each side', blocks: [`${BS}lim_{x ${BS}to ${await texOf(a)}^{-}} f = ${await limTex(l)},${BS}quad ${BS}lim_{x ${BS}to ${await texOf(a)}^{+}} f = ${await limTex(r)}`], text: `left ${l}, right ${r}` });
          technique = 'sides';
        }
      }
    } else {
      // limits at infinity
      if (hasDen && /^-?\d/.test('0')) {
        const dn = Number((await giac(`degree(${num},x)`)).trim()), dd = Number((await giac(`degree(${den},x)`)).trim());
        const k = Math.max(dn, dd);
        steps.push({ title: 'Divide the top and the bottom by the highest power of x', note: `The highest power in the fraction is x^${k}. Terms like 1/x, 1/x² tend to 0 as x → ∞.`, blocks: [`${wrap(fT)} = ${BS}frac{${await texOf(await norm(`expand((${num})/x^${k})`))}}{${await texOf(await norm(`expand((${den})/x^${k})`))}}`], text: `divide by x^${k}` });
        const lead = async (p, d) => norm(`coeff(${p},x,${d})`);
        const rule = dn < dd ? 'The degree of the numerator is less than the degree of the denominator, so the limit is 0.' : dn === dd ? `The degrees are equal, so the limit is the ratio of the leading coefficients ${await texOf(await lead(num, dn))} ÷ ${await texOf(await lead(den, dd))}.` : 'The numerator has the higher degree, so the fraction grows without bound.';
        steps.push({ title: 'Compare the degrees', blocks: [`${BS}deg(${BS}text{num}) = ${dn},${BS}quad ${BS}deg(${BS}text{den}) = ${dd}`, text(rule)], text: rule });
        technique = 'infinity';
      } else {
        steps.push({ title: 'What happens as x grows', note: 'Look at the dominant term in the expression (exponentials beat powers, powers beat logarithms).', blocks: [`${wrap(fT)}`], text: 'dominant term' });
      }
    }

    // each side
    if (!infinite && side === 'both') {
      const l = (await giac(`limit(${f},x,${a},-1)`)).trim(), r = (await giac(`limit(${f},x,${a},1)`)).trim();
      const same = l === r;
      steps.push({ title: 'Check from the left and from the right', note: 'The limit exists only when both one-sided limits exist and are equal.', blocks: [`${BS}lim_{x ${BS}to ${await texOf(a)}^{-}} f(x) = ${await limTex(l)},${BS}quad ${BS}lim_{x ${BS}to ${await texOf(a)}^{+}} f(x) = ${await limTex(r)}`, same ? text('The two sides agree.') : text('The two sides disagree, so the limit does not exist.')], text: same ? 'sides agree' : 'sides differ' });
    }
    // numeric table
    const fn = toFunction(f, 'x');
    const xs = infinite ? [10, 100, 1000, 10000].map((q) => (a === 'inf' ? q : -q)) : (async () => { const an = await numOf(a); return side === 'left' ? [-0.1, -0.01, -0.001, -0.0001].map((d) => an + d) : side === 'right' ? [0.1, 0.01, 0.001, 0.0001].map((d) => an + d) : [-0.1, 0.1, -0.01, 0.01, -0.001, 0.001].map((d) => an + d); })();
    const pts = await xs;
    const rows = pts.map((x) => `${fx(x, 4)} & ${Number.isFinite(fn(x)) ? fx(fn(x), 6) : text('undefined')}`);
    steps.push({ title: 'A table of values', note: 'The values of f(x) as x gets closer to the point support the answer.', blocks: [`${BS}begin{array}{c|c}x & f(x) ${BS}${BS} ${BS}hline ${rows.join(` ${BS}${BS} `)}${BS}end{array}`], text: 'table of values' });
    steps.push({ title: 'The limit', blocks: [`${BS}lim_{x ${BS}to ${aT}${infinite ? '' : dirTex}} ${wrap(fT)} = ${color(GREEN, resT)}`], text: dne ? 'limit does not exist' : `limit = ${result}` });
    return steps;
  });
}

// ---- continuity ------------------------------------------------------------------------------------------------------------------------
// The idea taught: f is continuous at a point when three things agree: the left-hand limit, the right-hand limit and the value f(a).
// Two or three pieces; an unknown constant k can be found at a join.
async function continuity(v) {
  return inRadians(async () => {
    const pieces = [await norm(E(v.f1)), await norm(E(v.f2))];
    const joins = [await norm(E(v.a))];
    if ((v.f3 || '').trim() && (v.b || '').trim()) { pieces.push(await norm(E(v.f3))); joins.push(await norm(E(v.b))); }
    // does the join point belong to the piece on its left or on its right?
    const owner = [v.ina === 'f1' ? 0 : 1, v.inb === 'f2' ? 1 : 2];
    const unknown = (v.k || '').trim() ? (v.k || '').trim() : /(^|[^A-Za-z_])k([^A-Za-z_]|$)/.test(pieces.join(' ')) ? 'k' : '';
    const T = async (g) => cdotOff(await texOf(g));
    const [pT, jT] = [await Promise.all(pieces.map(T)), await Promise.all(joins.map(T))];
    const steps = [];

    // 1. the function
    const cond = (i) => {                                              // the condition on piece i
      const lo = i === 0 ? null : { x: jT[i - 1], inc: owner[i - 1] === i };
      const hi = i === pieces.length - 1 ? null : { x: jT[i], inc: owner[i] === i };
      const l = lo ? `${lo.x} ${lo.inc ? BS + 'le' : '<'} x` : '';
      const h = hi ? `x ${hi.inc ? BS + 'le' : '<'} ${hi.x}` : '';
      return lo && hi ? `${l} ${hi.inc ? BS + 'le' : '<'} ${hi.x}` : lo ? l : h;
    };
    steps.push({
      title: 'The function', goal: `f(x)`,
      note: 'A function defined in pieces can break where one piece ends and the next begins. Each join has to be tested.',
      blocks: [`f(x) = ${BS}begin{cases}${pT.map((t, i) => `${t} & ${cond(i)}`).join(` ${BS}${BS} `)}${BS}end{cases}`], text: `f in ${pieces.length} pieces`,
    });
    steps.push({
      title: 'What "continuous" means', link: 'To test a join, compare what the function does just before it, just after it, and at it.',
      note: 'f is continuous at x = a when the left-hand limit, the right-hand limit and f(a) are all equal.',
      blocks: [`${BS}lim_{x ${BS}to a^{-}} f(x) = ${BS}lim_{x ${BS}to a^{+}} f(x) = f(a)`], text: 'three things agree',
    });

    // 2. each join
    const results = [];
    let kSol = null;
    for (let j = 0; j < joins.length; j++) {
      const aJ = joins[j], aT = jT[j];
      const left = pieces[j], right = pieces[j + 1], atP = pieces[owner[j]];
      const oneSide = async (expr, side, name) => {
        const lim = (await giac(`limit(${expr},x,${aJ},${side === 'left' ? -1 : 1})`)).trim();
        const direct = (await giac(`subst(${expr},x=${aJ})`)).trim();
        const okDirect = !/undef|inf|error/i.test(direct) && direct;
        steps.push({
          title: `${name}: x → ${plainP(aJ)}${side === 'left' ? '⁻' : '⁺'}`,
          link: side === 'left' ? 'Just before the join the function is given by the left piece.' : 'Just after the join the function is given by the right piece.',
          blocks: [`${BS}lim_{x ${BS}to ${aT}^{${side === 'left' ? '-' : '+'}}} ${wrap(await T(expr))} = ${okDirect ? `${atX(await T(expr), aT)} = ` : ''}${color(GREEN, await limTex(await norm(lim)))}`],
          text: `${name} limit ${lim}`,
        });
        if (!okDirect) {
          // the working for the limit (factorise, conjugate, ...): the limit wizard's own steps
          const sub = await limit({ f: expr, a: aJ, side });
          const at = sub.findIndex((st) => /direct substitution/i.test(st.title));
          steps[steps.length - 1].blocks.unshift(text('Direct substitution gives 0/0: work on the fraction first.'));
          for (const st of sub.slice(at + 1, sub.length - 2)) steps.push({ ...st, title: `${name}: ${st.title}`, widget: undefined });
        }
        return await norm(lim);
      };
      const L = await oneSide(left, 'left', `Left-hand limit at x = ${plainP(aJ)}`);
      const R = await oneSide(right, 'right', `Right-hand limit at x = ${plainP(aJ)}`);
      const val = await norm(`subst(${atP},x=${aJ})`);
      steps.push({
        title: `The value f(${plainP(aJ)})`, link: `At the join itself the function takes the value of the piece that includes x = ${plainP(aJ)}.`,
        blocks: [`f(${aT}) = ${atX(await T(atP), aT)} = ${color(GREEN, await limTex(val))}`], text: `f(a)=${val}`,
      });
      const unk = unknown && (hasSym(L, unknown) || hasSym(R, unknown) || hasSym(val, unknown));
      if (unk && !kSol) {
        // two of the three are equal: make the third equal too
        const eq = await norm(`normal((${L})-(${R}))`);
        let sol = listItems((await giac(`solve(${eq}=0,${unknown})`)).trim()).filter((q) => q && !/error/i.test(q));
        if (!sol.length) sol = listItems((await giac(`solve((${R})-(${val})=0,${unknown})`)).trim()).filter((q) => q && !/error/i.test(q));
        const ks = [];
        for (const q of sol) ks.push(await norm(q.replace(new RegExp(`^${unknown}=`), '')));
        steps.push({
          title: `Choose ${unknown} so that f is continuous at x = ${plainP(aJ)}`, link: 'All three must be equal. Make the left-hand limit equal to the right-hand limit (and f(a)), and solve.',
          blocks: [`${await T(L)} = ${await T(R)}${isZ(await norm(`(${R})-(${val})`)) || hasSym(val, unknown) ? '' : ` = ${await T(val)}`}`, ks.length ? `${unknown} = ${color(GREEN, (await Promise.all(ks.map(T))).join(`${BS}quad ${text('or')}${BS}quad `))}` : text('no value of the constant makes it continuous')],
          text: ks.length ? ks.map((q) => `${unknown}=${q}`).join(' or ') : 'none',
        });
        if (ks.length) kSol = ks[0];
        results.push({ aJ, L, R, val, solved: true });
      } else {
        const Lv = kSol ? await norm(`subst(${L},${unknown}=${kSol})`) : L, Rv = kSol ? await norm(`subst(${R},${unknown}=${kSol})`) : R, vv = kSol ? await norm(`subst(${val},${unknown}=${kSol})`) : val;
        const same = isZ(await norm(`simplify((${Lv})-(${Rv}))`)) && isZ(await norm(`simplify((${Rv})-(${vv}))`));
        steps.push({
          title: `Compare at x = ${plainP(aJ)}`, link: 'Are the three values equal?',
          blocks: [`${await limTex(Lv)} ${isZ(await norm(`(${Lv})-(${Rv})`)) ? '=' : BS + 'neq'} ${await limTex(Rv)} ${isZ(await norm(`(${Rv})-(${vv})`)) ? '=' : BS + 'neq'} ${await limTex(vv)}`, same ? `${text(`left = right = f(${plainP(aJ)}), so f is continuous at x = ${plainP(aJ)} `)}${color(GREEN, BS + 'checkmark')}` : text(`The values are not all equal, so f is not continuous at x = ${plainP(aJ)}.`)],
          text: same ? 'continuous' : 'not continuous',
        });
        results.push({ aJ, L, R, val, same });
      }
    }
    return steps;
  });
}
const hasSym = (g, k) => new RegExp(`(^|[^A-Za-z_])${k}([^A-Za-z_]|$)`).test(g);

// ---- derivative with the rules --------------------------------------------------------------------------------------------------------
const PRIME = { sin: (u) => `cos(${u})`, cos: (u) => `-sin(${u})`, tan: (u) => `1/cos(${u})^2`, exp: (u) => `exp(${u})`, ln: (u) => `1/(${u})`, sqrt: (u) => `1/(2*sqrt(${u}))`, asin: (u) => `1/sqrt(1-(${u})^2)`, acos: (u) => `-1/sqrt(1-(${u})^2)`, atan: (u) => `1/(1+(${u})^2)`, sinh: (u) => `cosh(${u})`, cosh: (u) => `sinh(${u})`, tanh: (u) => `1-tanh(${u})^2`, log10: (u) => `1/((${u})*ln(10))`, abs: (u) => `(${u})/abs(${u})` };
const strip = (n) => (n.t === 'paren' ? strip(n.x) : n);

// the working as it is written by hand: no "+ 0", no factor 1, no x^(2-1)
const addD = (a, op, b) => (b === '0' ? a : a === '0' ? (op === '-' ? `-(${b})` : b) : `(${a})${op}(${b})`);
const timesD = (f, d) => (d === '1' ? f : d === '0' ? '0' : `(${f})*(${d})`);
/** n u^(n-1) with the new power worked out, when n is a whole number or a fraction */
const powerD = (n, u) => {
  const m = /^(-?\d+)(?:\/(\d+))?$/.exec(n.replace(/[()\s]/g, ''));
  if (!m) return `(${n})*(${u})^((${n})-1)`;
  const q = Number(m[2] || 1), top = Number(m[1]) - q;
  if (top === 0) return `${n}`;
  if (top === q) return `(${n})*(${u})`;
  return `(${n})*(${u})^(${q === 1 ? top : `${top}/${q}`})`;
};

/** derivative of an AST with respect to v; `log` collects the rules used. In implicit mode y is a function of x (dy/dx = yp). */
function diffAst(n, v, log, implicit = false) {
  const S = printGiac;
  const dep = (m) => {
    if (m.t === 'id') return m.v === v || (implicit && m.v === 'y');
    if (m.t === 'num') return false;
    if (m.t === 'paren' || m.t === 'neg' || m.t === 'fact') return dep(m.x);
    if (m.t === 'bin') return dep(m.l) || dep(m.r);
    if (m.t === 'call') return m.args.some(dep);
    if (m.t === 'list') return m.items.some(dep);
    return false;
  };
  const D = (m) => {
    if (!dep(m)) return '0';
    switch (m.t) {
      case 'id': return m.v === v ? '1' : 'yp';
      case 'paren': return D(m.x);
      case 'neg': return `-(${D(m.x)})`;
      case 'bin': {
        const { op, l, r } = m;
        if (op === '+' || op === '-') { const d1 = D(l), d2 = D(r); log.push({ rule: 'Sum / difference rule', node: S(m), note: 'Differentiate term by term.' }); return addD(d1, op, d2); }
        if (op === '*') {
          if (!dep(l)) { log.push({ rule: 'Constant multiple', node: S(m), note: `${S(l)} is a constant factor.` }); return timesD(S(l), D(r)); }
          if (!dep(r)) { log.push({ rule: 'Constant multiple', node: S(m), note: `${S(r)} is a constant factor.` }); return timesD(S(r), D(l)); }
          const du = D(l), dv = D(r);
          log.push({ rule: 'Product rule', node: S(m), note: `u = ${S(strip(l))},  v = ${S(strip(r))}:  (uv)′ = u′v + uv′`, parts: [`u = ${S(strip(l))}`, `v = ${S(strip(r))}`, `u′ = ${du}`, `v′ = ${dv}`] });
          return `(${du})*(${S(r)})+(${S(l)})*(${dv})`;
        }
        if (op === '/') {
          if (!dep(r)) { log.push({ rule: 'Constant divisor', node: S(m), note: `Divide by the constant ${S(r)} after differentiating.` }); return `(${D(l)})/(${S(r)})`; }
          const rr = strip(r);
          const pw = rr.t === 'id' && rr.v === v ? '1' : (rr.t === 'bin' && rr.op === '^' && strip(rr.l).t === 'id' && strip(rr.l).v === v && !dep(rr.r) ? S(rr.r) : null);
          if (!dep(l) && pw) { log.push({ rule: 'Power rule', node: S(m), note: 'Write c/xⁿ as c xⁿ⁻ⁿ and use the power rule.' }); const c = S(l).replace(/[()]/g, ''), whole = /^\d+$/;
            const k = pw.replace(/[()]/g, '');
            return whole.test(c) && whole.test(k) ? `-${c * k}*(${v})^(-${Number(k) + 1})` : `-(${S(l)})*(${pw})*(${v})^(-(${pw})-1)`; }
          const du = D(l), dv = D(r);
          log.push({ rule: 'Quotient rule', node: S(m), note: `u = ${S(strip(l))},  v = ${S(strip(r))}:  (u/v)′ = (u′v − uv′) / v²`, parts: [`u = ${S(strip(l))}`, `v = ${S(strip(r))}`, `u′ = ${du}`, `v′ = ${dv}`] });
          return `((${du})*(${S(r)})-(${S(l)})*(${dv}))/(${S(r)})^2`;
        }
        if (op === '^') {
          if (!dep(r)) {
            const d = D(l);
            const simple = strip(l).t === 'id' && strip(l).v === v;
            log.push({ rule: simple ? 'Power rule' : 'Power rule with the chain rule', node: S(m), note: simple ? 'd/dx (xⁿ) = n xⁿ⁻¹' : 'd/dx (uⁿ) = n uⁿ⁻¹ · u′', parts: simple ? undefined : [`u = ${S(strip(l))}`, `u′ = ${d}`] });
            return simple ? powerD(S(r), S(l)) : timesD(powerD(S(r), S(l)), d);
          }
          if (!dep(l)) {
            const d = D(r);
            const isE = strip(l).t === 'id' && strip(l).v === 'e';
            const xOnly = strip(r).t === 'id' && strip(r).v === v;
            log.push({ rule: xOnly ? 'Standard derivative' : 'Exponential', node: S(m), note: isE ? 'd/dx (e^u) = e^u · u′' : 'd/dx (aᵘ) = aᵘ ln a · u′', parts: xOnly ? undefined : [`u = ${S(strip(r))}`, `u′ = ${d}`] });
            return isE ? timesD(S(m), d) : timesD(`(${S(m)})*ln(${S(l)})`, d);
          }
          const dl = D(l), dr = D(r);
          log.push({ rule: 'Logarithmic differentiation', node: S(m), note: 'For uᵛ: (uᵛ)′ = uᵛ (v′ ln u + v u′/u)' });
          return `(${S(m)})*((${dr})*ln(${S(l)})+(${S(r)})*(${dl})/(${S(l)}))`;
        }
        throw new Error('This wizard handles + − × ÷ and powers.');
      }
      case 'call': {
        if (m.args.length === 1 && PRIME[m.name]) {
          const u = m.args[0], d = D(u), outer = PRIME[m.name](S(u));
          const simple = strip(u).t === 'id' && strip(u).v === v;
          log.push({ rule: simple ? 'Standard derivative' : 'Chain rule', node: S(m), note: simple ? `d/dx ${m.name}(x) = ${PRIME[m.name]('x')}` : `d/dx ${m.name}(u) = ${PRIME[m.name]('u')} · u′  with u = ${S(strip(u))}`, parts: simple ? undefined : [`u = ${S(strip(u))}`, `u′ = ${d}`] });
          return simple ? outer : timesD(outer, d);
        }
        throw new Error(`The function ${m.name} is not supported by this wizard.`);
      }
      default: throw new Error('Could not differentiate this expression.');
    }
  };
  return D(n);
}

// ---- differentiation, term by term (like the integrals): split the sum, simple terms together, every other term with its own working
const SIMPLE_RULES = new Set(['Constant multiple', 'Power rule', 'Standard derivative', 'Constant divisor']);
const cdotOff = (t) => t.replace(/([\da-z}])\s*\\cdot\s*(?=[a-z]|\\left\()/g, '$1 ');          // 3x, not 3·x
const D_U = '#1769c9', D_V = '#0e8f8f', D_U1 = '#7b3fc4', D_V1 = '#d9731a';                       // u blue, v teal, u′ purple, v′ amber
const RULE_TEX = {
  'Product rule': `${BS}frac{d}{dx}(uv) = u'v + uv'`,
  'Quotient rule': `${BS}frac{d}{dx}${BS}left(${BS}frac{u}{v}${BS}right) = ${BS}frac{u'v - uv'}{v^{2}}`,
  'Chain rule': `${BS}frac{d}{dx}f(u) = f'(u)${BS}cdot u'`,
  'Power rule with the chain rule': `${BS}frac{d}{dx}u^{n} = n u^{n-1}${BS}cdot u'`,
  Exponential: `${BS}frac{d}{dx}e^{u} = e^{u}${BS}cdot u'`,
  'Logarithmic differentiation': `(u^{v})' = u^{v}${BS}left(v'${BS}ln u + ${BS}frac{v u'}{u}${BS}right)`,
};
const sumTerms = (n, sign = 1, out = []) => {
  const m = n.t === 'paren' ? n.x : n;
  if (m.t === 'bin' && m.op === '+') { sumTerms(m.l, sign, out); sumTerms(m.r, sign, out); }
  else if (m.t === 'bin' && m.op === '-') { sumTerms(m.l, sign, out); sumTerms(m.r, -sign, out); }
  else if (m.t === 'neg') sumTerms(m.x, -sign, out);
  else out.push({ n: m, sign });
  return out;
};
const signedG = (g) => {                          // "-1/x^2" -> { neg: true, pos: "1/x^2" }
  const a = parseGiac(g);
  if (a && a.t === 'neg') return { neg: true, pos: printGiac(a.x) };
  if (a && a.t === 'bin' && (a.op === '*' || a.op === '/') && a.l.t === 'neg') return { neg: true, pos: printGiac({ ...a, l: a.l.x }) };
  return { neg: false, pos: g };
};
const plainP = (g) => String(g).replace(/\*/g, '');
const plainA = (g) => String(g).replace(/\*/g, '');
const atX = (tex, valT) => tex.replace(/(^|[^A-Za-z\\])x(?![A-Za-z])/g, (m, pre) => `${pre}(${valT})`);   // x -> (value), left unevaluated

// the top line of a quotient rule: expanded when it is a polynomial, otherwise the shorter way of writing it
const hasCall = (g) => /[A-Za-z_]\w*\(/.test(g) || /\^\(?\(?[^0-9()]/.test(g);
const ask = async (cmd) => String(await giac(cmd)).split('=')[0].trim();              // "1/2=0.5" -> "1/2"
const unwrap = (n) => (n.t === 'paren' ? unwrap(n.x) : n);

/** top / v^2  ->  { n, base, e }: the tidied top line over base^e, repeated factors cancelled */
async function tidyQuotient(top, v, x) {
  const vv = unwrap(v), g = printGiac(top);
  if (vv.t === 'call' && vv.name === 'sqrt') {                       // v = √w: everything goes over w^(3/2)
    const w = printGiac(unwrap(vv.args[0]));
    let t = await ask(`simplify((${g})*sqrt(${w}))`);
    if (/sqrt/.test(t)) t = await ask(`simplify(normal(${t}))`);
    if (/sqrt|\^\(?-?\d+\//.test(t)) throw new Error('keep the CAS form');
    return { n: t, base: w, e: [3, 2] };
  }
  let base = vv, k = 1;
  if (vv.t === 'bin' && vv.op === '^' && /^\d+$/.test(printGiac(unwrap(vv.r)))) { base = unwrap(vv.l); k = Number(printGiac(unwrap(vv.r))); }
  const b = printGiac(base);
  const written = await handForm(top, (t, w) => tidyQuotient(t, w, x));
  if (/sqrt/.test(written)) throw new Error('keep the CAS form');
  const poly = !hasCall(g) && !hasCall(b);
  let n = written;
  if (!hasCall(g)) n = await ask(`normal(${g})`);
  else {
    for (const c of [await norm(g), await ask(`simplify(${g})`)]) if (c.length < 0.7 * written.length && c.length < n.length) n = c;
  }
  let m = 2 * k;
  while (m > 0 && n !== '0') {
    if (poly) {
      if (await ask(`rem(${n},${b},${x})`) !== '0') break;
      n = await ask(`quo(${n},${b},${x})`);
    } else {
      const t = await ask(`simplify((${n})/(${b}))`);
      if (t.includes('/') || t.length >= n.length) break;
      n = t;
    }
    m -= 1;
  }
  if (poly && m > 0 && await ask(`gcd(${n},${b})`) !== '1') throw new Error('part of a factor cancels');
  return { n, base: b, e: [m, 1] };
}

/** the derivative as written by hand, or the CAS form when that does not work out (or does not have the same values) */
async function neat(raw, v) {
  const cas = async () => (/sin|cos|tan/.test(raw) ? norm(raw) : ask(`simplify(${raw})`));
  try {
    const hand = await handForm(parseGiac(raw), (t, w) => tidyQuotient(t, w, v));
    let seen = 0;
    for (const x of [0.37, 0.71, 1.3, 0.12]) {
      const at = `[${v},y,yp]=[${x},${x + 0.4},0.9]`;
      const p = await numOf(`subst(${hand},${at})`), q = await numOf(`subst(${raw},${at})`);
      if (!Number.isFinite(p) || !Number.isFinite(q)) continue;              // outside the domain
      if (Math.abs(p - q) > 1e-7 * Math.max(1, Math.abs(q))) return cas();
      seen++;
    }
    return seen ? hand : cas();
  } catch { return cas(); }
}

/** d/dx of every term of an expression: [{ sign, side, posT, termT, rawT, simpT, simpG, raw, uniq, simple }] */
async function termParts(termList, { implicit = false, fix = (t) => t, v = 'x' } = {}) {
  const T = async (g) => fix(cdotOff(await texOf(g)));
  const parts = [];
  for (const t of termList) {
    const log = [];
    const raw0 = diffAst(t.n, v, log, implicit);
    const raw = t.sign < 0 ? `-(${raw0})` : raw0;
    const termG = t.sign < 0 ? `-(${printGiac(t.n)})` : printGiac(t.n);
    const uniq = [];
    for (const l of log) if (!uniq.some((q) => q.node === l.node && q.rule === l.rule)) uniq.push(l);
    const simple = uniq.every((l) => SIMPLE_RULES.has(l.rule)) && !uniq.some((l) => l.parts);
    const simpG = await neat(raw, v);
    parts.push({ sign: t.sign, side: t.side, raw, termG, uniq, simple, simpG, posT: await T(printGiac(t.n)), termT: await T(termG), rawT: await T(raw), simpT: await T(simpG) });
  }
  return parts;
}

/** the simple terms together, then every other term with its rule, u, v, u′, v′ and result */
async function partsSteps(parts, { many, tag = '', fix = (t) => t, v = 'x' } = {}) {
  const T = async (g) => fix(cdotOff(await texOf(g)));
  const steps = [];
  const dOf = (p) => `${BS}frac{d}{d${v}}${BS}left[${p.termT}${BS}right]`;
  const rtex = (rule) => (RULE_TEX[rule] || '').replace(/frac\{d\}\{dx\}/g, `frac{d}{d${v}}`);
  const simples = parts.filter((p) => p.simple);
  if (simples.length) {
    steps.push({
      title: `${many ? 'Differentiate the simple terms' : 'Differentiate'}${tag}`,
      note: 'A constant factor stays; d/dx (xⁿ) = n xⁿ⁻¹; d/dx (constant) = 0; d/dx (sin x) = cos x and so on.',
      blocks: [lines(simples.map((p) => `${dOf(p)} &= ${p.rawT}${p.rawT === p.simpT ? '' : ` = ${p.simpT}`}`))], text: 'simple terms',
    });
  }
  let k = 0;
  for (const p of parts) {
    k++;
    if (p.simple) continue;
    const outer = [...p.uniq].reverse().filter((l) => RULE_TEX[l.rule] || l.parts).slice(0, 4);
    const blocksC = [];
    for (const l of outer) {
      blocksC.push(`${text(l.rule)}:${BS}quad ${rtex(l.rule)}`);
      if (l.parts) {
        const items = [];
        for (const pt of l.parts) {
          const [lab, ...rest] = pt.split(' = ');
          const key = lab.replace('′', "'");
          const col = key === 'u' ? D_U : key === 'v' ? D_V : key === "u'" ? D_U1 : D_V1;
          items.push(`${color(col, key)} = ${color(col, await T(await norm(rest.join(' = '))))}`);
        }
        const rowsP = [];
        for (let i = 0; i < items.length; i += 2) rowsP.push(items.slice(i, i + 2).join(`,${BS}quad `));
        blocksC.push(`${BS}begin{array}{l}${rowsP.join(`${BS}${BS}[4pt]`)}${BS}end{array}`);
      }
    }
    steps.push({
      title: `Term ${k}: ${[...new Set([...p.uniq].reverse().map((l) => l.rule.toLowerCase()))].filter((r) => !/constant|standard|sum/.test(r)).slice(0, 2).join(' and ') || 'derivative'}${tag}`,
      note: 'Work from the outside in: name the rule for the whole term, find its parts u and v and their derivatives u′ and v′, then put them into the rule.',
      blocks: [dOf(p), ...blocksC, lines([`${dOf(p)} &= ${p.rawT}`, ...(p.rawT === p.simpT ? [] : [`&= ${p.simpT}`])])], text: `term ${k}`,
    });
  }
  return steps;
}

/** d/dx of the terms joined with their signs:  a + b − c  (the simplified term derivatives, as LaTeX) */
async function collectTex(parts, fix = (t) => t) {
  const pieces = [];
  for (const p of parts) { const sg = signedG(p.simpG); const a = unwrap(parseGiac(sg.pos) || { t: 'id' }); pieces.push({ neg: sg.neg, sum: a.t === 'bin' && (a.op === '+' || a.op === '-'), tex: fix(cdotOff(await texOf(sg.pos))) }); }
  return pieces.map((q, i) => `${i === 0 ? (q.neg ? '-' : '') : q.neg ? '- ' : '+ '}${q.neg && q.sum ? wrap(q.tex) : q.tex}`).join(' ');
}

/**
 * The whole working for dy/dx of one typed expression:  split the sum, simple terms, other terms, collect.
 * -> { steps, sumRaw (Giac, unsimplified), sumG (Giac, simplified terms), sumT (LaTeX of the collected answer), parts }
 */
async function derivWorking(rawF, { tag = '', final = 'The derivative', lhs = `${BS}frac{dy}{dx}`, v = 'x' } = {}) {
  const ast = parseGiac(rawF);
  if (!ast) throw new Error('Could not read this expression.');
  const parts = await termParts(sumTerms(ast), { v });
  const many = parts.length > 1;
  const steps = [];
  if (many) {
    steps.push({
      title: `Differentiate term by term${tag}`, note: 'The derivative of a sum is the sum of the derivatives: differentiate each term separately.',
      blocks: [`${lhs} = ${parts.map((p, i) => `${i === 0 ? (p.sign < 0 ? '-' : '') : p.sign < 0 ? '- ' : '+ '}${BS}frac{d}{d${v}}${BS}left[${p.posT}${BS}right]`).join(' ')}`], text: 'term by term',
    });
  }
  steps.push(...(await partsSteps(parts, { many, tag, v })));
  // a term whose derivative is 0 (a constant) adds nothing: leave it out of the collected sum
  const kept = parts.filter((p) => p.simpG !== '0');
  const useP = kept.length ? kept : parts;
  const dropped = useP.length < parts.length;
  const sumRaw = useP.length === 1 ? useP[0].raw : useP.map((p) => `(${p.raw})`).join('+');
  const sumG = useP.length === 1 ? useP[0].simpG : useP.map((p) => `(${p.simpG})`).join('+');
  const sumT = await collectTex(useP);
  steps.push({ title: many ? `Collect the derivatives${tag}` : `${final}${tag}`, note: many ? `Add the derivatives of the terms.${dropped ? ' A constant has derivative 0, so it adds nothing.' : ''}` : '', blocks: [`${lhs} = ${color(GREEN, sumT)}`], text: `dy/dx = ${sumRaw}` });
  return { steps, sumRaw, sumG, sumT, parts };
}

async function deriv(v) {
  return inRadians(async () => {
    const rawF = E(v.f).trim();
    const f = await norm(rawF);
    const fT = cdotOff(await texOf(rawF));
    const steps = [{ title: 'The function', blocks: [`y = ${fT}`], text: `y=${f}` }];
    const w = await derivWorking(rawF);
    steps.push(...w.steps);
    // check: the rule-based expression and the CAS derivative must have the same values
    const dg = await norm(`diff(${f},x)`);
    let ok = true;
    for (const x of [0.37, 0.71, 1.3, -0.45, 2.2]) {
      const q = await numOf(`subst(${dg},x=${x})`);
      for (const g of [w.sumRaw, w.sumG]) {
        const p = await numOf(`subst(${g},x=${x})`);
        if (Number.isFinite(p) && Number.isFinite(q) && Math.abs(p - q) > 1e-7 * Math.max(1, Math.abs(q))) ok = false;
      }
    }
    steps.push({ title: 'Check', note: 'The answer is compared with the CAS derivative at several values of x.', blocks: [ok ? `${text('Agrees with the CAS ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree.')], text: ok ? 'check ok' : 'check failed' });
    return steps;
  });
}

// ---- implicit differentiation -------------------------------------------------------------------------
async function implicit(v) {
  return inRadians(async () => {
    const src = E(v.eq).trim();
    const i = src.indexOf('=');
    if (i < 0) throw new Error('Type an equation in x and y, for example x^2 + y^2 = 25.');
    const Lr = src.slice(0, i).trim(), Rr = src.slice(i + 1).trim() || '0';
    const L = await norm(Lr), R = await norm(Rr);
    const fix = (t) => t.replace(/(?<![A-Za-z\\])yp(?![A-Za-z])/g, `${BS}frac{dy}{dx}`);
    const T = async (g) => fix(cdotOff(await texOf(g)));
    const steps = [];
    steps.push({ title: 'The equation', blocks: [`${cdotOff(await texOf(Lr))} = ${cdotOff(await texOf(Rr))}`], text: `${L} = ${R}` });
    const la = parseGiac(Lr), ra = parseGiac(Rr);
    if (!la || !ra) throw new Error('Could not read this equation.');
    const list = [...sumTerms(la).map((t) => ({ ...t, side: 'L' })), ...sumTerms(ra).map((t) => ({ ...t, side: 'R' }))];
    const parts = await termParts(list, { implicit: true, fix });
    const side = (s) => parts.filter((p) => p.side === s).map((p, k) => `${k === 0 ? (p.sign < 0 ? '-' : '') : p.sign < 0 ? '- ' : '+ '}${BS}frac{d}{dx}${BS}left[${p.posT}${BS}right]`).join(' ');
    steps.push({
      title: 'Differentiate both sides term by term',
      note: 'Treat y as a function of x: differentiating a y term uses the chain rule, so it brings a factor dy/dx.',
      blocks: [`${side('L')} = ${side('R')}`], text: 'both sides term by term',
    });
    steps.push(...(await partsSteps(parts, { many: parts.length > 1, fix })));
    const sideG = (s) => parts.filter((p) => p.side === s).map((p) => `(${p.simpG})`).join('+') || '0';
    const Lp = sideG('L'), Rp = sideG('R');
    const sideT = async (s) => collectTex(parts.filter((p) => p.side === s), fix);
    steps.push({ title: 'Put the derivatives together', blocks: [`${await sideT('L') || '0'} = ${await sideT('R') || '0'}`], text: `${Lp} = ${Rp}` });
    // A·y′ + B = 0  with y′ = dy/dx
    const diffG = `(${Lp})-(${Rp})`;
    const A = await norm(`diff(${diffG},yp)`), B = await norm(`subst(${diffG},yp=0)`);
    if (isZ(A)) throw new Error('dy/dx does not appear: check that the equation has y in it.');
    const negB = await norm(`-(${B})`);
    steps.push({
      title: 'Collect the dy/dx terms', note: 'Move every term that has no dy/dx to the right-hand side.',
      blocks: [`${wrap(await T(A))}${BS},${BS}frac{dy}{dx} = ${await T(negB)}`], text: `${A}*dy/dx = ${negB}`,
    });
    const dydx = await norm(`factor((${negB})/(${A}))`);
    steps.push({ title: 'Divide to solve for dy/dx', blocks: [`${BS}frac{dy}{dx} = ${BS}frac{${await T(negB)}}{${await T(A)}} = ${color(GREEN, await T(dydx))}`], text: `dy/dx = ${dydx}` });
    // check against the partial-derivative formula  dy/dx = −F_x / F_y  at a few points
    {
      const Fg = `(${L})-(${R})`;
      let agree = true, seen = 0;
      for (const [px, py] of [[0.7, 1.3], [1.9, 0.4], [-0.8, 2.1]]) {
        const p = await numOf(`subst(${dydx},[x,y]=[${px},${py}])`), q = await numOf(`subst(-diff(${Fg},x)/diff(${Fg},y),[x,y]=[${px},${py}])`);
        if (Number.isFinite(p) && Number.isFinite(q)) { seen++; if (Math.abs(p - q) > 1e-7 * Math.max(1, Math.abs(q))) agree = false; }
      }
      if (seen) steps.push({ title: 'Check', link: 'A quick check of dy/dx at a few values of x and y.', note: 'The result is compared with −Fx/Fy, the formula with partial derivatives.', blocks: [agree ? `${text('Agrees with the CAS ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')], text: agree ? 'check ok' : 'check failed' });
    }
    steps.rel = { A, B, L, R, dydx, Lr, Rr };
    if (v.second === 'yes') steps.push(...(await implicitSecond(steps)));
    if ((v.x0 || '').trim() && (v.y0 || '').trim()) {
      const x0 = await norm(E(v.x0)), y0 = await norm(E(v.y0));
      const onC = await norm(`simplify(subst((${L})-(${R}),[x,y]=[${x0},${y0}]))`);
      if (onC !== '0') throw new Error('The point is not on the curve.');
      const [x0T, y0T] = [await T(x0), await T(y0)];
      const m = await norm(`subst(${dydx},[x,y]=[${x0},${y0}])`);
      const dydxT = await T(dydx);
      const atXY = (tex) => tex.replace(/(^|[^A-Za-z\\])x(?![A-Za-z])/g, (mm, pre) => `${pre}(${x0T})`).replace(/(^|[^A-Za-z\\])y(?![A-Za-z])/g, (mm, pre) => `${pre}(${y0T})`);
      const vertical = /undef|inf/.test(m);
      steps.push({
        title: `The gradient at (${plainP(x0)}, ${plainP(y0)})`, link: `The gradient of the tangent at the point is dy/dx there: put x = ${plainP(x0)} and y = ${plainP(y0)} into dy/dx.`,
        blocks: vertical
          ? [`${BS}frac{dy}{dx} = ${dydxT}`, text('The denominator is 0 at this point, so the gradient is not defined: the tangent is vertical.')]
          : [`${BS}frac{dy}{dx} = ${dydxT}`, `m = ${BS}left.${BS}frac{dy}{dx}${BS}right|_{(${x0T},${y0T})} = ${atXY(dydxT)} = ${color(GREEN, await T(m))}`],
        text: `m=${m}`,
      });
      steps.push(...(await tnLines(x0, y0, m)).steps);
    }
    steps.rel = { A, B, L, R, dydx, Lr, Rr };
    return steps;
  });
}


// ---- parametric differentiation:  dy/dx = (dy/dt) / (dx/dt) --------------------------------------------------
async function parametricDiff(v) {
  return inRadians(async () => {
    const xr = E(v.x).trim(), yr = E(v.y).trim();
    if (!/(^|[^A-Za-z])t([^A-Za-z]|$)/.test(`${xr} ${yr}`)) throw new Error('Write x and y in terms of t, for example  x = t^2,  y = t^3 − 3t.');
    const xN = await norm(xr), yN = await norm(yr);
    const steps = [];
    steps.push({ title: 'The curve', note: 'x and y are both given in terms of a parameter t.', goal: `x = ${cdotOff(await texOf(xr))},${BS}quad y = ${cdotOff(await texOf(yr))}`, blocks: [`x = ${cdotOff(await texOf(xr))}`, `y = ${cdotOff(await texOf(yr))}`], text: `x=${xN}, y=${yN}` });
    const wx = await derivWorking(xr, { tag: '  (for dx/dt)', lhs: `${BS}frac{dx}{dt}`, v: 't' });
    steps.push(...wx.steps);
    const wy = await derivWorking(yr, { tag: '  (for dy/dt)', lhs: `${BS}frac{dy}{dt}`, v: 't' });
    steps.push(...wy.steps);
    // dy/dx
    const quoG = `(${wy.sumG})/(${wx.sumG})`;
    const dydx = /sin|cos|tan/.test(quoG) ? await norm(quoG) : String(await giac(`simplify(${quoG})`)).trim();
    const dydxT = cdotOff(await texOf(dydx));
    steps.push({
      title: 'dy/dx = (dy/dt) ÷ (dx/dt)', note: 'The chain rule: dy/dx = dy/dt × dt/dx, and dt/dx = 1 ÷ (dx/dt).',
      blocks: [`${BS}frac{dy}{dx} = ${BS}frac{${BS}frac{dy}{dt}}{${BS}frac{dx}{dt}} = ${BS}frac{${wy.sumT}}{${wx.sumT}}`, `${BS}frac{dy}{dx} = ${color(GREEN, dydxT)}`], text: `dy/dx = ${dydx}`,
    });
    // d2y/dx2:  d/dt (dy/dx) ÷ dx/dt
    let d2 = null;
    if (v.second === 'yes') {
      const wd = await derivWorking(dydx, { tag: '  (for d/dt of dy/dx)', lhs: `${BS}frac{d}{dt}${BS}left(${BS}frac{dy}{dx}${BS}right)`, v: 't' });
      steps.push(...wd.steps);
      const q2 = `(${wd.sumG})/(${wx.sumG})`;
      d2 = /sin|cos|tan/.test(q2) ? await norm(q2) : String(await giac(`simplify(${q2})`)).trim();
      steps.push({
        title: 'The second derivative', note: 'd²y/dx² is the derivative of dy/dx with respect to x, so differentiate it with respect to t and divide by dx/dt again.',
        blocks: [`${BS}frac{d^{2}y}{dx^{2}} = ${BS}frac{${BS}frac{d}{dt}${BS}left(${BS}frac{dy}{dx}${BS}right)}{${BS}frac{dx}{dt}} = ${BS}frac{${wd.sumT}}{${wx.sumT}}`, `${BS}frac{d^{2}y}{dx^{2}} = ${color(GREEN, cdotOff(await texOf(d2)))}`], text: `d2y/dx2 = ${d2}`,
      });
    }
    // a point on the curve: gradient, tangent and normal
    if ((v.t0 || '').trim()) {
      const t0 = await norm(E(v.t0)), t0T = await texOf(t0);
      const x0 = await norm(`subst(${xN},t=${t0})`), y0 = await norm(`subst(${yN},t=${t0})`);
      const dxt = await norm(`subst(${wx.sumG},t=${t0})`), dyt = await norm(`subst(${wy.sumG},t=${t0})`);
      const [x0T, y0T] = [await texOf(x0), await texOf(y0)];
      steps.push({
        title: `The point and the gradient at t = ${t0}`, note: 'Put the value of t into x, y, dx/dt and dy/dt.',
        blocks: [`x = ${atVar(cdotOff(await texOf(xr)), 't', t0T)} = ${x0T},${BS}quad y = ${atVar(cdotOff(await texOf(yr)), 't', t0T)} = ${y0T}`, `${BS}frac{dx}{dt} = ${await texOf(dxt)},${BS}quad ${BS}frac{dy}{dt} = ${await texOf(dyt)}`],
        text: `P=(${x0}, ${y0})`,
      });
      if (isZ(dxt)) {
        steps.push({ title: 'The tangent and the normal', note: isZ(dyt) ? 'Both dx/dt and dy/dt are 0 here, so the gradient is not defined by this method.' : 'dx/dt = 0 and dy/dt ≠ 0: the tangent is vertical and the normal is horizontal.', blocks: isZ(dyt) ? [text('No tangent can be found from dy/dx here.')] : [color(GREEN, `x = ${x0T}`) + `${BS}quad ${text('(tangent)')}`, color(GREEN, `y = ${y0T}`) + `${BS}quad ${text('(normal)')}`], text: 'vertical tangent' });
      } else {
        const m = await norm(`(${dyt})/(${dxt})`), mT = await texOf(m);
        steps.push({
          title: 'The gradient at this point', link: 'The gradient of the tangent is dy/dx = (dy/dt) ÷ (dx/dt), now with the value of t put in.',
          blocks: [`m = ${BS}frac{dy/dt}{dx/dt} = ${BS}frac{${await texOf(dyt)}}{${await texOf(dxt)}} = ${color(GREEN, mT)}`], text: `m=${m}`,
        });
        steps.push(...(await tnLines(x0, y0, m)).steps);
      }
    }
    // check against the CAS: d/dt(y) / d/dt(x)
    const cas = `diff(${yN},t)/diff(${xN},t)`;
    let ok = true;
    for (const t of [0.37, 0.71, 1.3, -0.45, 2.2]) {
      const p = await numOf(`subst(${dydx},t=${t})`), q = await numOf(`subst(${cas},t=${t})`);
      if (Number.isFinite(p) && Number.isFinite(q) && Math.abs(p - q) > 1e-7 * Math.max(1, Math.abs(q))) ok = false;
    }
    steps.push({ title: 'Check', note: 'dy/dx is compared with the CAS value of (dy/dt) ÷ (dx/dt) at several values of t.', blocks: [ok ? `${text('Agrees with the CAS ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree.')], text: ok ? 'check ok' : 'check failed' });
    return steps;
  });
}
const atVar = (tex, name, valT) => tex.replace(new RegExp(`(^|[^A-Za-z\\\\])${name}(?![A-Za-z])`, 'g'), (m, pre) => `${pre}(${valT})`);

// ---- "What are you differentiating?": recognise the kind of problem and open the right wizard -------------------------------------------------
function classifyDiff(raw) {
  const parts = splitTop(raw);
  const side = (s, name) => { const m = s.trim().match(new RegExp(`^${name}\\s*=\\s*(.+)$`)); return m ? m[1].trim() : null; };
  if (parts.length === 2) {
    const [a, b] = parts;
    const xs = side(a, 'x') ?? side(b, 'x'), ys = side(a, 'y') ?? side(b, 'y');
    if (xs && ys && /(^|[^A-Za-z])t([^A-Za-z]|$)/.test(`${xs} ${ys}`)) return { kind: 'parametric', x: xs, y: ys };
  }
  const i = raw.indexOf('=');
  if (i >= 0) {
    const l = raw.slice(0, i).trim(), r = raw.slice(i + 1).trim();
    if (l === 'y' && !/(^|[^A-Za-z])y([^A-Za-z]|$)/.test(r)) return { kind: 'explicit', f: r };
    if (/(^|[^A-Za-z])x([^A-Za-z]|$)/.test(raw) && /(^|[^A-Za-z])y([^A-Za-z]|$)/.test(raw)) return { kind: 'implicit', eq: raw };
    return { kind: 'unknown' };
  }
  if (/(^|[^A-Za-z])x([^A-Za-z]|$)/.test(raw) && !/(^|[^A-Za-z])y([^A-Za-z]|$)/.test(raw)) return { kind: 'explicit', f: raw };
  return { kind: 'unknown' };
}

async function diffRouter(v) {
  const raw = E(v.q).trim();
  const c = classifyDiff(raw);
  if (c.kind === 'unknown') throw new Error('Type a function of x, an equation in x and y, or  x = …, y = …  in terms of t.');
  const steps = [];
  const shown = c.kind === 'parametric' ? `x = ${cdotOff(await texOf(c.x))},${BS}quad y = ${cdotOff(await texOf(c.y))}` : c.kind === 'implicit' ? cdotOff(await texOf(raw.slice(0, raw.indexOf('=')))) + ' = ' + cdotOff(await texOf(raw.slice(raw.indexOf('=') + 1))) : `y = ${cdotOff(await texOf(c.f))}`;
  steps.push({ title: 'What you typed', blocks: [shown], text: raw });
  const kinds = [
    { id: 'explicit', name: 'Differentiation with the rules', is: c.kind === 'explicit', why: c.kind === 'explicit' ? 'y is given directly as a function of x' : 'y is not given directly as a function of x' },
    { id: 'implicit', name: 'Implicit differentiation', is: c.kind === 'implicit', why: c.kind === 'implicit' ? 'x and y are mixed in one equation' : 'x and y are not mixed in one equation' },
    { id: 'parametric', name: 'Parametric differentiation', is: c.kind === 'parametric', why: c.kind === 'parametric' ? 'x and y are both given in terms of a parameter t' : 'there is no parameter t' },
  ];
  steps.push({
    title: 'What kind of problem is it?', note: 'The form of the expression decides the method.', blocks: [],
    widget: (w) => {
      w.classList.add('advlist');
      for (const k of kinds) {
        const row = document.createElement('div'); row.className = `advrow ${k.is ? 'yes' : 'no'}`;
        const mark = document.createElement('span'); mark.className = 'advmark'; mark.textContent = k.is ? '✓' : '✗';
        const body = document.createElement('div'); body.className = 'advbody';
        const nm = document.createElement('b'); nm.textContent = k.name;
        const ds = document.createElement('span'); ds.textContent = `  ${k.why}`;
        body.append(nm, ds); row.append(mark, body); w.append(row);
      }
    }, text: 'kind of problem',
  });
  const targets = [];
  if (c.kind === 'explicit') {
    targets.push({ label: 'Differentiate with the rules', id: 'deriv', preset: { f: c.f }, primary: true });
    targets.push({ label: 'From first principles', id: 'firstprinciples', preset: { f: c.f } });
    targets.push({ label: 'Tangent and normal at a point', id: 'tangent', preset: { f: c.f } });
    targets.push({ label: 'Stationary points and curve sketching', id: 'stationary', preset: { f: c.f } });
  } else if (c.kind === 'implicit') {
    targets.push({ label: 'Implicit differentiation', id: 'implicit', preset: { eq: c.eq }, primary: true });
  } else {
    targets.push({ label: 'Parametric differentiation', id: 'parametricdiff', preset: { x: c.x, y: c.y }, primary: true });
  }
  steps.push({
    title: 'Recommendation', note: c.kind === 'explicit' ? 'Use the rules for dy/dx. If the question says “from first principles”, or asks for a tangent or stationary points, choose that wizard below.' : c.kind === 'implicit' ? 'Differentiate both sides with respect to x, treating y as a function of x.' : 'Find dx/dt and dy/dt, then dy/dx = (dy/dt) ÷ (dx/dt).',
    blocks: [text(`Use:  ${targets[0].label}`)],
    widget: (w) => {
      w.classList.add('advwrap');
      for (const t of targets) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'advbtn' + (t.primary ? ' primary' : '');
        b.textContent = `${t.primary ? 'Open  ' : 'Or try  '}${t.label}  ▸`;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (hooks.openWizard) hooks.openWizard(t.id, t.preset); });
        w.append(b);
      }
    }, text: `use ${targets[0].label}`,
  });
  return steps;
}

// ---- the tangent and the normal at a point, from the gradient m: used by y = f(x), F(x, y) = 0 and parametric curves ---------------------------
/** [tangent step, normal step] for the point (x0, y0) and gradient m (Giac text; "undef"/inf means a vertical tangent) -> { steps, tang, norml } */
async function tnLines(x0, y0, m) {
  const T = async (g) => cdotOff(await texOf(g));
  const [x0T, y0T] = [await T(x0), await T(y0)];
  const P = `(${plainA(x0)}, ${plainA(y0)})`;
  const steps = [];
  if (/undef|inf/.test(m)) {
    steps.push({ title: 'The tangent', link: 'The gradient is not defined, so the tangent is vertical: a vertical line has the equation x = constant.', blocks: [color(GREEN, `x = ${x0T}`)], text: 'tangent vertical' });
    steps.push({ title: 'The normal', link: 'The normal is perpendicular to a vertical tangent, so it is horizontal.', blocks: [color(GREEN, `y = ${y0T}`)], text: 'normal horizontal' });
    return { steps, tang: null, norml: null };
  }
  const mT = await T(m);
  const mx = await norm(`expand((${m})*(x-(${x0})))`), tang = await norm(`expand((${m})*(x-(${x0}))+(${y0}))`);
  steps.push({
    title: 'The tangent', link: `A line through ${P} with gradient m has the equation y − y₁ = m(x − x₁).`,
    blocks: [`y - y_{1} = m(x - x_{1})`, `y - ${wrap(y0T)} = ${wrap(mT)}(x - ${wrap(x0T)})`, `y - ${wrap(y0T)} = ${await T(mx)}`, color(GREEN, `y = ${await T(tang)}`)], text: `tangent y=${tang}`,
  });
  if (isZ(m)) { steps.push({ title: 'The normal', link: 'The gradient is 0, so the tangent is horizontal and the normal is vertical.', blocks: [color(GREEN, `x = ${x0T}`)], text: `normal x=${x0}` }); return { steps, tang, norml: null }; }
  const nm = await norm(`-1/(${m})`), nmT = await T(nm);
  const nx = await norm(`expand((${nm})*(x-(${x0})))`), norml = await norm(`expand((${nm})*(x-(${x0}))+(${y0}))`);
  steps.push({
    title: 'The normal', link: 'The normal is perpendicular to the tangent, so the two gradients multiply to −1: m × m_normal = −1.',
    blocks: [`m_{normal} = -${BS}frac{1}{m} = -${BS}frac{1}{${wrap(mT)}} = ${nmT}`, `y - ${wrap(y0T)} = ${wrap(nmT)}(x - ${wrap(x0T)})`, `y - ${wrap(y0T)} = ${await T(nx)}`, color(GREEN, `y = ${await T(norml)}`)], text: `normal y=${norml}`,
  });
  return { steps, tang, norml };
}

// ---- tangent and normal to y = f(x) -------------------------------------------------------------------------------------------------------------
async function tangentNormal(v) {
  return inRadians(async () => {
    const rawF = E(v.f).trim();
    const f = await norm(rawF), a = await norm(E(v.a));
    const T = async (g) => cdotOff(await texOf(g));
    const fT = await T(f), aT = await T(a);
    const steps = [];
    const y0 = await norm(`subst(${f},x=${a})`);
    const [y0T] = [await T(y0)];
    steps.push({
      title: 'The point on the curve', goal: `y = ${fT}${BS},${BS}quad x = ${aT}`,
      note: 'The tangent touches the curve at x = a. Its y-coordinate comes from the curve.',
      blocks: [`y = ${atX(cdotOff(await texOf(rawF)), aT)} = ${y0T}`, `P(${aT}, ${y0T})`], text: `P=(${a}, ${y0})`,
    });
    const d = await norm(`diff(${f},x)`), m = await norm(`subst(${d},x=${a})`);
    const [dT, mT] = [await T(d), await T(m)];
    const w = await derivWorking(rawF);
    steps.push(...w.steps);
    steps.push({
      title: 'The gradient of the tangent', link: 'The gradient of the tangent at P is dy/dx there: put x = ' + plainA(a) + ' into dy/dx.',
      blocks: [`${BS}frac{dy}{dx} = ${dT}`, `m = ${BS}left.${BS}frac{dy}{dx}${BS}right|_{x=${aT}} = ${atX(dT, aT)} = ${color(GREEN, mT)}`], text: `m=${m}`,
    });
    const tn = await tnLines(a, y0, m);
    steps.push(...tn.steps);
    const tang = tn.tang, norml = tn.norml;
    const [an, yn, mn] = await Promise.all([a, y0, m].map(numOf));
    if ([an, yn, mn].every(Number.isFinite)) {
      const ff = toFunction(f, 'x'), tf = toFunction(tang, 'x');
      const w = Math.max(2, Math.abs(an) * 0.9 + 2);
      const scene = { curves: [{ f: ff, color: '#1769c9', label: 'y = f(x)' }, { f: tf, color: '#e8590c', label: 'tangent' }], points: [{ p: [an, yn], label: `P(${fx(an, 2)}, ${fx(yn, 2)})`, color: '#d6342b' }], view: { xmin: an - w * 1.6, xmax: an + w * 1.6, ymin: yn - w, ymax: yn + w } };
      if (norml) { const nf = toFunction(norml, 'x'); scene.curves.push({ f: nf, color: '#1e8e3e', label: 'normal', dash: [6, 4] }); }
      steps.push({ title: 'Graph', note: 'Blue: the curve. Orange: the tangent. Green dashed: the normal.', blocks: [`y = ${fT}`], widget: plot(scene), text: 'graph' });
    }
    return steps;
  });
}

// ---- stationary points and curve sketching -------------------------------------------------------------------------------------------------------
async function stationary(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f));
    const fT = cdotOff(await texOf(E(v.f).trim()));           // as typed
    const steps = [];
    steps.push({ title: 'The function', goal: `y = ${fT}`, note: 'A stationary point is where the gradient is zero. Find y′, solve y′ = 0, then use y″ to decide what kind of point each one is.', blocks: [`y = ${fT}`], text: `y=${f}` });
    const w1 = await derivWorking(E(v.f).trim(), { tag: '  (for y′)', lhs: "y'" });
    steps.push(...w1.steps);
    const w2 = await derivWorking(w1.sumG, { tag: '  (for y″)', lhs: "y''" });
    steps.push(...w2.steps);
    const d1 = await norm(`diff(${f},x)`), d2 = await norm(`diff(${f},x,2)`);
    steps.push({ title: 'The first and second derivatives', blocks: [`y' = ${cdotOff(await texOf(d1))}`, `y'' = ${cdotOff(await texOf(d2))}`], text: `y'=${d1}, y''=${d2}` });
    const roots = await realRoots(await norm(`numer(normal(${d1}))`));
    const stationary = [];
    for (const r of roots) { const y = await norm(`subst(${f},x=${r.s})`); if (!/undef|inf/.test(y)) stationary.push({ ...r, y }); }
    const fac = String(await giac(`factor(${d1})`)).trim();
    const d1T = cdotOff(await texOf(d1)), facT = cdotOff(await texOf(fac)).replace(/\\cdot\s*(?=\()/g, ' ');
    const rawFT = cdotOff(await texOf(E(v.f).trim()));
    const sT = async (r) => cdotOff(await texOf(r.s));
    steps.push({
      title: 'Solve  y′ = 0', link: 'At a stationary point the tangent is horizontal, so the gradient y′ is 0: solve y′ = 0 for x.',
      blocks: [`${d1T} = 0`, ...(facT !== d1T && !/error|undef/i.test(fac) ? [`${facT} = 0`] : []), stationary.length ? (await Promise.all(stationary.map(async (s2) => `x = ${await sT(s2)}`))).join(`${BS}quad ${text('or')}${BS}quad `) : text('There is no real solution, so there are no stationary points.')],
      text: stationary.map((s2) => `x=${s2.s}`).join(' ') || 'none',
    });
    if (stationary.length) {
      steps.push({
        title: 'The y-coordinates', link: 'Put each value of x back into y = f(x) to get the point.',
        blocks: [lines(await Promise.all(stationary.map(async (s2) => `x = ${await sT(s2)}:${BS}quad y &= ${atX(rawFT, await sT(s2))} = ${cdotOff(await texOf(s2.y))}`))), `${text('Stationary points: ')}${(await Promise.all(stationary.map(async (s2) => `(${await sT(s2)}, ${cdotOff(await texOf(s2.y))})`))).join(',')}`],
        text: stationary.map((s2) => `(${s2.s}, ${s2.y})`).join(' '),
      });
    }
    const nature = [];
    for (const s of stationary) {
      const sv = await norm(`subst(${d2},x=${s.s})`), sn = await numOf(sv);
      let kind;
      if (!Number.isFinite(sn) || Math.abs(sn) < 1e-12) {
        // second derivative test fails: look at the sign of y' on either side
        const l = await numOf(`subst(${d1},x=(${s.s})-0.01)`), r = await numOf(`subst(${d1},x=(${s.s})+0.01)`);
        kind = l < 0 && r > 0 ? 'minimum' : l > 0 && r < 0 ? 'maximum' : 'point of inflexion';
        nature.push({ ...s, kind, why: `y″ = 0, so look at y′ on either side: ${l < 0 ? '−' : '+'} then ${r < 0 ? '−' : '+'}` });
      } else { kind = sn > 0 ? 'minimum' : 'maximum'; nature.push({ ...s, kind, why: `y″ = ${sv} ${sn > 0 ? '> 0' : '< 0'}` }); }
    }
    steps.push({ title: 'The nature of each stationary point', link: 'To tell a maximum from a minimum, test each stationary point with the second derivative y″.', note: 'y″ > 0: minimum.  y″ < 0: maximum.  y″ = 0: the test fails, so look at the sign of y′ on both sides.', blocks: [nature.length ? lines(await Promise.all(nature.map(async (s) => `${text(`x = ${s.s}:  ${s.why}`)} ${BS}Rightarrow ${color(s.kind === 'minimum' ? BLUE : s.kind === 'maximum' ? ORANGE : PURPLE, text(`${s.kind} at (${s.s}, ${s.y})`))}`))) : text('There are no stationary points.')], text: nature.map((s) => `${s.kind} at (${s.s}, ${s.y})`).join('; ') || 'none' });
    let sa = null;
    try { sa = await signAnalysis(d1, '>'); } catch { sa = null; }
    if (sa) {
      const dec = await signAnalysis(d1, '<');
      steps.push({ title: 'Where is the function increasing or decreasing?', note: 'y′ > 0: increasing.  y′ < 0: decreasing.', blocks: [`${text('increasing for ')}x ${BS}in ${setTex(sa.set)}`, `${text('decreasing for ')}x ${BS}in ${setTex(dec.set)}`], text: `increasing ${setTex(sa.set)}; decreasing ${setTex(dec.set)}` });
    }
    // points of inflexion: y'' = 0 with a sign change
    const infl = [];
    try {
      const r2 = await realRoots(await norm(`numer(normal(${d2}))`));
      for (const r of r2) {
        const l = await numOf(`subst(${d2},x=(${r.s})-0.01)`), rr = await numOf(`subst(${d2},x=(${r.s})+0.01)`);
        if (l * rr < 0) infl.push({ ...r, y: await norm(`subst(${f},x=${r.s})`) });
      }
    } catch { /* ignore */ }
    steps.push({ title: 'Points of inflexion', note: 'The curve changes between concave up and concave down where y″ = 0 and changes sign.', blocks: [infl.length ? lines(await Promise.all(infl.map(async (s) => `x = ${await texOf(s.s)}: (${await texOf(s.s)}, ${await texOf(s.y)})`))) : text('No point of inflexion.')], text: infl.map((s) => `(${s.s}, ${s.y})`).join(' ') || 'none' });
    // graph
    const ff = toFunction(f, 'x');
    const keyPts = [...stationary, ...infl];
    const xsn = await Promise.all(keyPts.map((p) => numOf(p.s))), ysn = await Promise.all(keyPts.map((p) => numOf(p.y)));
    const xc = xsn.length ? (Math.min(...xsn) + Math.max(...xsn)) / 2 : 0, xw = xsn.length ? Math.max(Math.max(...xsn) - Math.min(...xsn), 4) : 6;
    const sample = []; for (let i = 0; i <= 80; i++) { const y = ff(xc - xw + (2 * xw * i) / 80); if (Number.isFinite(y) && Math.abs(y) < 1e4) sample.push(y); }
    const pool = ysn.length ? ysn : sample;
    const ylo = Math.min(...pool), yhi = Math.max(...pool), yc = (ylo + yhi) / 2, yh = Math.max((yhi - ylo) / 2, 1.5) * 1.5;
    steps.push({
      title: 'Graph', note: 'Orange: stationary points. Purple: points of inflexion.', blocks: [`y = ${fT}`],
      widget: plot({ curves: [{ f: ff, color: '#1769c9', label: 'y = f(x)' }], points: [...stationary.map((s, i) => ({ p: [xsn[i], ysn[i]], label: `(${fx(xsn[i], 2)}, ${fx(ysn[i], 2)})`, color: '#e8590c' })), ...infl.map((s, i) => ({ p: [xsn[stationary.length + i], ysn[stationary.length + i]], label: 'inflexion', color: '#7b3fc4' }))], view: { xmin: xc - xw * 1.4, xmax: xc + xw * 1.4, ymin: yc - yh * 1.4, ymax: yc + yh * 1.4 } }), text: 'graph',
    });
    void member; void joinTerms; void opt; void sel; void listItems;
    return steps;
  });
}

export const SPECS = {
  limit: {
    title: 'Limit',
    intro: 'Direct substitution, then factorising, rationalising (conjugate), dividing by the highest power (at infinity) or the standard trigonometric limits; one-sided limits and a table of values.',
    fields: [expr('f', 'f(x) =', '(x^2 - 4)/(x - 2)'), expr('a', 'x → ', '2', 'a number, or inf / -inf'), sel('side', 'From', [['both', 'both sides'], ['left', 'the left'], ['right', 'the right']], 'both')],
    examples: [
      { f: '(x^2-4)/(x-2)', a: '2', side: 'both' }, { f: '(x-2)/(sqrt(x+2)-2)', a: '2', side: 'both' }, { f: '(x^2-9)/abs(x-3)', a: '3', side: 'both' }, { f: 'abs(x)/x', a: '0', side: 'both' },
      { f: '3/(2*x)-3/(2*x*sqrt(1+x))', a: '0', side: 'both' }, { f: '4*(1+x^2)/(9+x^2)', a: 'inf', side: 'both' }, { f: 'sin(3*x)/x', a: '0', side: 'both' }, { f: 'tan(2*x)/sin(5*x)', a: '0', side: 'both' }, { f: '(1-cos(2*x))/x^2', a: '0', side: 'both' }, { f: 'sin(4*x)/(3*x)', a: '0', side: 'both' }, { f: '(2*x+1)/(x-3)', a: '3', side: 'right' },
    ],
    build: limit,
  },
  continuity: {
    title: 'Continuity of a function in pieces',
    intro: 'Tests each join of a function defined in two or three pieces: the left-hand limit, the right-hand limit and the value f(a), with the working for any limit that is 0/0; or finds the constant k that makes the function continuous.',
    fields: [
      expr('f1', 'First piece  f(x) =', 'x^2 + k'), expr('a', 'Join at x = a', '0'), expr('f2', 'Second piece  f(x) =', '3x - 1'),
      sel('ina', 'x = a belongs to', [['f2', 'the second piece (x ≥ a)'], ['f1', 'the first piece (x ≤ a)']], 'f2'),
      opt(expr('b', 'Second join at x = b  (optional)', '3')), opt(expr('f3', 'Third piece  f(x) =  (optional)', 'x + 4')),
      sel('inb', 'x = b belongs to', [['f3', 'the third piece (x ≥ b)'], ['f2', 'the second piece (x ≤ b)']], 'f3'),
      opt(expr('k', 'Constant to find (optional)', 'k')),
    ],
    examples: [
      { f1: 'x^2+2*x+5', a: '0', f2: '3*exp(x)+k', ina: 'f2', b: '', f3: '', inb: 'f3', k: 'k' },
      { f1: 'exp(-x)+k', a: '0', f2: '(1-sqrt(1+x))/x', ina: 'f1', b: '3', f3: '(x^2-4*x+3)/(x-3)', inb: 'f2', k: 'k' },
      { f1: 'x^2+k', a: '2', f2: '3*x-1', ina: 'f2', b: '', f3: '', inb: 'f3', k: 'k' },
      { f1: '(x^2-4)/(x-2)', a: '2', f2: '4', ina: 'f2', b: '', f3: '', inb: 'f3', k: '' },
      { f1: 'sin(x)/x', a: '0', f2: '1', ina: 'f2', b: '', f3: '', inb: 'f3', k: '' },
      { f1: 'x+1', a: '1', f2: '3-x', ina: 'f2', b: '', f3: '', inb: 'f3', k: '' },
    ],
    build: continuity,
  },

  deriv: {
    title: 'Differentiation  (rules)',
    intro: 'Finds dy/dx term by term: the sum is split, simple terms use the power rule, and every other term gets its own working (product, quotient, chain, exponential, logarithmic, trigonometric rules), then the derivatives are collected.',
    fields: [expr('f', 'y =', 'x^2 sin(3x)', 'e.g. x^3 e^(2x),  (x^2+1)/(x-1),  ln(1 + x^2),  sqrt(1 - x^2)')],
    examples: [
      { f: '3*x^2*sin(2*x) - 4*x + 1/x' }, { f: 'x^3*exp(2*x)' }, { f: '(x^2+1)/(x-1)' }, { f: 'ln(1+x^2)' }, { f: 'sqrt(1-x^2)' },
      { f: 'x^2*ln(x)' }, { f: 'exp(x^2)*cos(x)' }, { f: 'tan(2*x)+1/x^2' }, { f: '(2*x+1)^5' }, { f: 'sin(x)/x' },
    ],
    build: deriv,
  },
  diffrouter: {
    title: 'Differentiation  (what are you differentiating?)',
    intro: 'Type the problem as it is written: a function of x, an equation in x and y, or x = …, y = … in terms of t. The wizard recognises the form, says which method fits, and opens that wizard with the values filled in.',
    fields: [expr('q', 'The problem', 'x = t^2, y = t^3 - 3t', 'e.g. x^2 sin(3x),   x^2 + y^2 = 25,   x = t^2, y = t^3 - 3t')],
    example: { q: 'x = t^2, y = t^3 - 3*t' },
    board: false,
    build: diffRouter,
  },
  parametricdiff: {
    title: 'Parametric differentiation',
    intro: 'dy/dx = (dy/dt) ÷ (dx/dt), with dx/dt and dy/dt worked out term by term; optionally d²y/dx² and the tangent and normal at a value of t.',
    fields: [expr('x', 'x =', 't^2', 'in terms of t'), expr('y', 'y =', 't^3 - 3t', 'in terms of t'), opt(expr('t0', 'Value of t for a point (optional)', '2')), sel('second', 'Also find d²y/dx²?', [['no', 'No'], ['yes', 'Yes']], 'no')],
    examples: [
      { x: 't^2', y: 't^3-3*t', t0: '2' }, { x: '3*t', y: 't^2', t0: '1' }, { x: 'cos(t)', y: 'sin(t)', t0: 'pi/4' }, { x: 't+1/t', y: 't-1/t', t0: '2' },
      { x: 'exp(t)', y: 'exp(-t)', t0: '0' }, { x: 't^2', y: '2*t', t0: '1' },
    ],
    build: parametricDiff,
  },
  implicit: {
    title: 'Implicit differentiation',
    intro: 'Differentiates both sides of an equation in x and y, solves for dy/dx and (optionally) finds the tangent and normal at a point.',
    fields: [expr('eq', 'Equation', 'x^2 + y^2 = 25'), opt(expr('x0', 'x of a point (optional)', '3')), opt(expr('y0', 'y of the point (optional)', '4')), sel('second', 'Also differentiate again (the relation with d²y/dx²)?', [['no', 'No'], ['yes', 'Yes']], 'no')],
    examples: [
      { eq: 'x^2+y^2=25', x0: '3', y0: '4' }, { eq: 'x^2+x*y+y^2=7', x0: '', y0: '' }, { eq: 'y^2=4*x', x0: '1', y0: '2' }, { eq: 'x^3+y^3=9*x*y', x0: '2', y0: '4' },
      { eq: 'x^2/4+y^2=2', x0: '2', y0: '1' }, { eq: 'x*exp(y)=3', x0: '', y0: '' }, { eq: 'sin(x)+cos(y)=1', x0: '', y0: '' },
    ],
    build: implicit,
  },
  implicitstat: {
    title: 'Stationary points of a curve  F(x, y) = 0',
    intro: 'Differentiates the equation, then differentiates again to get the relation with d²y/dx², finds the stationary points (dy/dx = 0 put into the curve) and decides their nature from the second derivative.',
    fields: [expr('eq', 'Equation of the curve', 'x^2 + x y + y^2 = 3')],
    examples: [
      { eq: 'x^2+x*y+y^2=3' }, { eq: 'x^2+y^2-4*x+6*y-3=0' }, { eq: 'x^2/4+y^2=1' }, { eq: 'x^3+y^3=3*x*y' }, { eq: 'x^2-x*y+y^2=3' }, { eq: 'x^2+2*x*y+3*y^2=6' },
    ],
    build: (v) => implicitStationary(v, implicit),
  },
  implicittn: {
    title: 'Tangent and normal to a curve  F(x, y) = 0',
    intro: 'Differentiates the equation implicitly, finds the gradient at the given point, then the equations of the tangent and the normal there.',
    fields: [expr('eq', 'Equation of the curve', 'x^2 + y^2 - 4x + 6y - 3 = 0'), expr('x0', 'x of the point', '2'), expr('y0', 'y of the point', '1')],
    examples: [
      { eq: 'x^2+y^2-4*x+6*y-3=0', x0: '2', y0: '1' }, { eq: 'x^2+x*y+y^2=7', x0: '1', y0: '2' }, { eq: 'y^2=4*x', x0: '1', y0: '2' }, { eq: 'x^3+y^3=9*x*y', x0: '2', y0: '4' },
      { eq: 'x^2/4+y^2=2', x0: '2', y0: '1' }, { eq: 'x^2+y^2=25', x0: '5', y0: '0' },
    ],
    build: implicit,
  },
  firstprinciples: {
    title: 'Differentiation from first principles',
    intro: 'f′(x) = lim (f(x + h) − f(x)) / h, with the algebra written out for polynomials, fractions (1/x, 1/(x + 1)), square roots and sin or cos of kx.',
    fields: [expr('f', 'f(x) =', 'x^3 - 2x', 'a polynomial, a fraction such as 1/(x+1), sqrt(2x + 1), or sin(2x), cos(x)')],
    examples: [
      { f: 'x^3-2*x' }, { f: '1/x' }, { f: 'sqrt(x)' }, { f: 'sin(x)' }, { f: '1/(x+1)' }, { f: '3*x^2-5*x+2' }, { f: 'sqrt(2*x+1)' }, { f: 'cos(2*x)' }, { f: 'x/(x+1)' }, { f: '1/x^2' },
    ],
    build: firstPrinciples,
  },
  tangent: {
    title: 'Tangent and normal to y = f(x)',
    intro: 'The gradient at x = a, the equations of the tangent and the normal, and a graph.',
    fields: [expr('f', 'y =', 'x^3 - 3x + 1'), expr('a', 'x =', '2')],
    examples: [
      { f: 'x^3-3*x+1', a: '2' }, { f: 'x*exp(x)', a: '0' }, { f: 'ln(x)/x', a: '1' }, { f: 'sin(x)+cos(x)', a: 'pi/4' },
      { f: 'x^2*(x-3)', a: '1' }, { f: 'sqrt(x)+1/x', a: '4' }, { f: '(x+1)/(x-1)', a: '2' },
    ],
    build: tangentNormal,
  },
  stationary: {
    title: 'Stationary points and curve sketching',
    intro: 'Stationary points, their nature (second derivative test), where the function increases or decreases, points of inflexion, and a graph.',
    fields: [expr('f', 'y =', 'x^3 - 3x + 1')],
    examples: [
      { f: 'x^3-3*x+1' }, { f: 'x^4-4*x^3' }, { f: 'x*exp(-x)' }, { f: 'x^3-6*x^2+9*x+1' }, { f: 'x+4/x' }, { f: 'ln(x)/x' }, { f: '2*x^3-9*x^2+12*x' },
    ],
    build: stationary,
  },
};

export const TESTS = [
  ['limit', { f: '(x^2-4)/(x-2)', a: '2', side: 'both' }], ['limit', { f: '(sqrt(x+1)-1)/x', a: '0', side: 'both' }], ['limit', { f: '(3*x^2+1)/(2*x^2-x)', a: 'inf', side: 'both' }], ['limit', { f: 'sin(3*x)/x', a: '0', side: 'both' }],
  ['limit', { f: '1/x', a: '0', side: 'both' }], ['limit', { f: '(x^2-9)/abs(x-3)', a: '3', side: 'both' }], ['limit', { f: 'sin(3*x)/x', a: '0', side: 'both' }], ['limit', { f: 'tan(2*x)/sin(5*x)', a: '0', side: 'both' }], ['limit', { f: '(1-cos(2*x))/x^2', a: '0', side: 'both' }], ['limit', { f: 'sin(4*x)/(3*x)', a: '0', side: 'both' }], ['limit', { f: 'abs(x)/x', a: '0', side: 'both' }], ['limit', { f: 'abs(x-2)/(x-2)', a: '2', side: 'right' }], ['limit', { f: '3/(2*x)-3/(2*x*sqrt(1+x))', a: '0', side: 'both' }], ['limit', { f: 'x^2+3*x', a: '2', side: 'both' }], ['limit', { f: '(2*x+1)/(x-3)', a: '3', side: 'right' }], ['limit', { f: 'exp(-x)', a: 'inf', side: 'both' }],
  ['continuity', { f1: 'x^2+k', f2: '3*x-1', a: '2', k: '' }], ['continuity', { f1: 'x^2', f2: '2*x', a: '2', k: '' }], ['continuity', { f1: 'x^2+2*x+5', a: '0', f2: '3*exp(x)+k', ina: 'f2', k: 'k' }], ['continuity', { f1: 'exp(-x)+k', a: '0', f2: '(1-sqrt(1+x))/x', ina: 'f1', b: '3', f3: '(x^2-4*x+3)/(x-3)', inb: 'f2', k: 'k' }], ['continuity', { f1: '(x^2-4)/(x-2)', a: '2', f2: '4', ina: 'f2', k: '' }], ['continuity', { f1: 'x+1', a: '1', f2: '3-x', ina: 'f2', k: '' }],
  ['deriv', { f: 'x^2*sin(3*x)' }], ['parametricdiff', { x: 't^2', y: 't^3-3*t', t0: '2', second: 'yes' }], ['parametricdiff', { x: '2*cos(t)', y: '3*sin(t)', t0: 'pi/3' }], ['parametricdiff', { x: 't+1/t', y: 't-1/t', t0: '', second: 'no' }], ['diffrouter', { q: 'x = t^2, y = t^3 - 3*t' }], ['diffrouter', { q: 'x^2 + y^2 = 25' }], ['diffrouter', { q: 'x^2*sin(3*x)' }], ['diffrouter', { q: 'y = x^3 - 2*x' }], ['deriv', { f: '3*x^2-4*x+5+2/x' }], ['deriv', { f: '3*x^2*sin(2*x) - 4*x + 1/x' }], ['deriv', { f: 'exp(2*x)+sin(x)-7' }], ['deriv', { f: '(2*x+1)^5' }], ['deriv', { f: '(x^2+1)/(x-1)' }], ['deriv', { f: 'ln(1+x^2)' }], ['deriv', { f: 'sqrt(1-x^2)' }], ['deriv', { f: 'x^3*exp(2*x)' }], ['deriv', { f: 'x^x' }], ['deriv', { f: '3*x^4-5*x+2' }],
  ['implicit', { eq: 'x^2+y^2=25', x0: '3', y0: '4' }], ['implicit', { eq: 'x^2+x*y+y^2=3', x0: '', y0: '', second: 'yes' }], ['implicitstat', { eq: 'x^2+x*y+y^2=3' }], ['implicitstat', { eq: 'x^2+y^2-4*x+6*y-3=0' }], ['implicitstat', { eq: 'x^2/4+y^2=1' }], ['implicitstat', { eq: 'x^3+y^3=3*x*y' }], ['implicitstat', { eq: 'x^2+2*x*y+3*y^2=6' }], ['implicittn', { eq: 'x^2+y^2-4*x+6*y-3=0', x0: '2', y0: '1' }], ['tangent', { f: 'x*exp(x)', a: '0' }], ['tangent', { f: 'ln(x)/x', a: '1' }], ['tangent', { f: 'sin(x)+cos(x)', a: 'pi/4' }], ['stationary', { f: 'x^4-4*x^3' }], ['stationary', { f: 'x+4/x' }], ['stationary', { f: 'x*exp(-x)' }], ['implicittn', { eq: 'x^2+y^2=25', x0: '5', y0: '0' }], ['implicittn', { eq: 'x^3+y^3=9*x*y', x0: '2', y0: '4' }], ['implicittn', { eq: 'y^2=4*x', x0: '1', y0: '2' }], ['implicit', { eq: 'x*y+y^2=x^3', x0: '', y0: '' }],
  ['parametricdiff', { x: 'cos(t)', y: 'sin(t)', t0: 'pi/4' }], ['parametricdiff', { x: 't+1/t', y: 't-1/t', t0: '2' }], ['parametricdiff', { x: 'exp(t)', y: 'exp(-t)', t0: '0' }], ['deriv', { f: 'sin(x)/x' }], ['deriv', { f: 'exp(x^2)*cos(x)' }], ['deriv', { f: 'tan(2*x)+1/x^2' }], ['deriv', { f: '(2*x+1)^5' }], ['deriv', { f: 'x^2*ln(x)' }], ['firstprinciples', { f: 'x^3-2*x' }], ['firstprinciples', { f: '1/x' }], ['firstprinciples', { f: 'sqrt(x)' }], ['firstprinciples', { f: 'sin(x)' }], ['firstprinciples', { f: 'cos(2*x)' }], ['firstprinciples', { f: '1/(x+1)' }], ['firstprinciples', { f: 'sqrt(2*x+1)' }], ['firstprinciples', { f: 'x/(x+1)' }], ['firstprinciples', { f: '1/x^2' }], ['firstprinciples', { f: '3*x^2-5*x+2' }],
  ['tangent', { f: 'x^3-3*x+1', a: '2' }], ['tangent', { f: 'x^2-4*x+3', a: '2' }],
  ['stationary', { f: 'x^3-3*x+1' }], ['stationary', { f: 'x^4-2*x^2' }], ['stationary', { f: 'x^3' }],
];

// Term 1 concept wizards (from the new-syllabus Sem 1 papers): inverse function with domain, range and graph,
// proof by induction, unknown constants from the remainder / factor theorem, and the section formula for vectors.
// Colour code: green = an answer, blue = f / the first thing, orange = f^-1 / the second thing, purple = the link between them.
import {
  BS, GREEN, ORANGE, BLUE, PURPLE, color, text, wrap, isZ, E, giac, norm, texOf, listItems, expr, sel, opt, lines, inRadians, numOf, vec3, parseVec, col3, subTex,
} from './common.js';
import { createPlot2D } from '../plot2d.js';
import { createGraph3D } from '../graph3d.js';
import { toFunction } from '../tofn.js';
import { realRoots } from './topic1b.js';

const r4 = (x) => String(Math.round(x * 1e4) / 1e4);
const plot = (scene) => (box) => { createPlot2D(box).setScene(scene); };
const isInf = (s) => /inf/i.test(String(s));

// =====================================================================================================================
// 1. Inverse function: domain, range, one-to-one, graph
// =====================================================================================================================
async function parseDomain(raw) {
  const s = E(raw || '').replace(/\s/g, '').replace(/≥/g, '>=').replace(/≤/g, '<=');
  if (!s) return null;
  let m;
  if ((m = s.match(/^x(>=|<=|>|<)(.+)$/))) {
    const a = await norm(m[2]);
    return m[1][0] === '>' ? { lo: a, loC: m[1] === '>=', hi: null } : { lo: null, hi: a, hiC: m[1] === '<=' };
  }
  if ((m = s.match(/^(.+?)(<=|<)x(<=|<)(.+)$/))) return { lo: await norm(m[1]), loC: m[2] === '<=', hi: await norm(m[4]), hiC: m[3] === '<=' };
  throw new Error('Write the domain as x > a, x ≥ a, x < b, x ≤ b or a < x < b.');
}
/** an interval as an inequality in the variable name `name` (LaTeX) */
async function ivlTex(name, lo, loC, hi, hiC) {
  const L = lo === null ? null : await texOf(lo), H = hi === null ? null : await texOf(hi);
  if (L === null && H === null) return `${name} ${BS}in ${BS}mathbb{R}`;
  if (L === null) return `${name} ${hiC ? BS + 'le' : '<'} ${H}`;
  if (H === null) return `${name} ${loC ? BS + 'ge' : '>'} ${L}`;
  return `${L} ${loC ? BS + 'le' : '<'} ${name} ${hiC ? BS + 'le' : '<'} ${H}`;
}

async function inverse2(v) {
  const f = await norm(E(v.f)), fT = await texOf(f);
  const dom = await parseDomain(v.dom);
  const steps = [];
  const domTex = dom ? await ivlTex('x', dom.lo, dom.loC, dom.hi, dom.hiC) : null;
  const inDom = (x) => !dom || ((dom.lo === null || x > domLoN || (dom.loC && x >= domLoN)) && (dom.hi === null || x < domHiN || (dom.hiC && x <= domHiN)));
  const domLoN = dom && dom.lo !== null ? await numOf(dom.lo) : -Infinity, domHiN = dom && dom.hi !== null ? await numOf(dom.hi) : Infinity;
  let incr = null, ran = null;
  steps.push({
    title: dom ? 'The function and its domain' : 'The function', link: 'An inverse undoes f: for that, each output must come from only one input',
    note: dom ? 'The domain is part of the function. The inverse exists only if f is one-to-one on that domain, and the domain of f becomes the range of f⁻¹.' : 'f⁻¹ undoes f: if f turns x into y, then f⁻¹ turns y back into x.',
    blocks: [dom ? `f(x) = ${color(BLUE, fT)},${BS}quad ${color(BLUE, domTex)}` : `y = f(x) = ${fT}`], text: `f=${f}${dom ? ', ' + v.dom : ''}`,
  });
  if (dom) {
    // one-to-one: f' keeps one sign on the domain
    await inRadians(async () => {
      const fp = await norm(`diff(${f},x)`);
      const lo = Number.isFinite(domLoN) ? domLoN : (Number.isFinite(domHiN) ? domHiN - 12 : -6), hi = Number.isFinite(domHiN) ? domHiN : lo + 12;
      const signs = [];
      for (let i = 1; i <= 12; i++) { const t = lo + ((hi - lo) * i) / 13; const val = await numOf(`subst(${fp},x=${t})`); if (Number.isFinite(val) && Math.abs(val) > 1e-12) signs.push(Math.sign(val)); }
      if (!signs.length || signs.some((s) => s !== signs[0])) throw new Error(`f is not one-to-one on this domain (f′(x) changes sign), so it has no inverse there. Choose a smaller domain, for example one side of the turning point.`);
      incr = signs[0] > 0;
      steps.push({
        title: 'Is f one-to-one on this domain?', link: 'A one-to-one function passes the horizontal line test: no output is used twice',
        note: 'If f′(x) has one sign for every x in the domain, f is always increasing (or always decreasing), so every y comes from exactly one x.',
        blocks: [`f${BS}prime(x) = ${await texOf(fp)}`, `${text(incr ? 'f′(x) > 0 on the whole domain: f is strictly increasing' : 'f′(x) < 0 on the whole domain: f is strictly decreasing')},${BS}; ${text('so it is one-to-one')} ${color(GREEN, BS + 'checkmark')}`], text: incr ? 'increasing, one-to-one' : 'decreasing, one-to-one',
      });
      // range from the values at the two ends of the domain
      const val = async (at, dir) => {
        const res = String(at === '+inf' ? await giac(`limit(${f},x,+infinity)`) : at === '-inf' ? await giac(`limit(${f},x,-infinity)`) : await giac(`limit(${f},x,${at},${dir})`)).trim();
        if (/error|undef/i.test(res)) throw new Error('Could not find the range: the limits at the ends of the domain are not defined.');
        if (isInf(res)) return { inf: /^-/.test(res) ? -1 : 1 };
        const s = await norm(res); return { s, n: await numOf(s) };
      };
      const left = await val(dom.lo === null ? '-inf' : dom.lo, 1), right = await val(dom.hi === null ? '+inf' : dom.hi, -1);
      const lowEnd = incr ? left : right, highEnd = incr ? right : left;
      const lowClosed = (incr ? dom.loC : dom.hiC) && !lowEnd.inf, highClosed = (incr ? dom.hiC : dom.loC) && !highEnd.inf;
      ran = { lo: lowEnd.inf ? null : lowEnd.s, loC: lowClosed, hi: highEnd.inf ? null : highEnd.s, hiC: highClosed };
      const endTex = async (e, at) => (e.inf ? (e.inf > 0 ? BS + 'infty' : '-' + BS + 'infty') : await texOf(e.s));
      const atTex = async (a, side) => (a === null ? (side === 'l' ? '-' + BS + 'infty' : BS + 'infty') : `${await texOf(a)}^{${side === 'l' ? '+' : '-'}}`);
      steps.push({
        title: 'The range of f', link: 'The range is where f goes between the two ends of the domain',
        note: 'Because f is always increasing (or decreasing), its values run from one end of the domain to the other. Look at what f(x) tends to at each end.',
        blocks: [`x ${BS}to ${await atTex(dom.lo, 'l')}:${BS}quad f(x) ${BS}to ${await endTex(left)}`, `x ${BS}to ${await atTex(dom.hi, 'r')}:${BS}quad f(x) ${BS}to ${await endTex(right)}`, `${text('Range of f')}:${BS}quad ${color(BLUE, await ivlTex('f(x)', ran.lo, ran.loC, ran.hi, ran.hiC))}`],
        text: `range of f: ${await ivlTex('y', ran.lo, ran.loC, ran.hi, ran.hiC)}`,
      });
    });
  }
  const fy = await norm(`subst(${f},x=y)`), fyT = await texOf(fy);
  steps.push({ title: 'Swap x and y', link: 'The inverse exchanges input and output', note: 'The inverse undoes f, so exchange the roles of x and y.', blocks: [`x = ${fyT}`], text: `x=${fy}` });
  const sol = listItems(await giac(`solve(x=${fy},y)`));
  if (!sol.length || /error/i.test(sol[0])) throw new Error('Could not solve for y. Check the function.');
  const invs = await Promise.all(sol.map((s) => norm(s)));
  const invTs = await Promise.all(invs.map(texOf));
  // with a domain, choose the branch that lands back inside the domain
  let pick = 0;
  if (invs.length > 1 && dom && ran) {
    const rl = ran.lo === null ? null : await numOf(ran.lo), rh = ran.hi === null ? null : await numOf(ran.hi);
    const t = rl !== null && rh !== null ? (rl + rh) / 2 : rl !== null ? rl + 1 : rh !== null ? rh - 1 : 0.5;
    for (let i = 0; i < invs.length; i++) { const yv = await numOf(`subst(${invs[i]},x=${t})`); if (Number.isFinite(yv) && inDom(yv)) { pick = i; break; } }
  }
  steps.push({
    title: 'Make y the subject', link: 'Solve for y: that is the inverse',
    note: invs.length > 1 ? (dom ? 'There are several solutions. Keep the one whose values lie in the domain of f (they become the range of f⁻¹).' : 'More than one value of y for each x: f is not one-to-one on all of ℝ, so it needs a restricted domain before it has an inverse.') : '',
    blocks: invs.length === 1 ? [`y = ${color(GREEN, invTs[0])}`] : invTs.map((t, k) => `y_{${k + 1}} = ${k === pick && dom ? color(GREEN, t) : t}`),
    text: `y=${invs.join(' or ')}`,
  });
  if (invs.length > 1 && !dom) return steps;
  const inv = invs[pick], invT = invTs[pick];
  const invDomTex = dom && ran ? await ivlTex('x', ran.lo, ran.loC, ran.hi, ran.hiC) : null, invRanTex = dom ? await ivlTex('f^{-1}(x)', dom.lo, dom.loC, dom.hi, dom.hiC) : null;
  steps.push({
    title: 'The inverse function', link: 'Write it with its own domain and range: they are f\'s range and domain swapped',
    note: dom ? 'Swapping x and y swaps the domain and range: the domain of f⁻¹ is the range of f, and the range of f⁻¹ is the domain of f.' : '',
    blocks: dom ? [`f^{-1}(x) = ${color(ORANGE, invT)}`, `${text('Domain of')}${BS}; f^{-1}:${BS}quad ${color(ORANGE, invDomTex)}${BS}qquad ${text('Range of')} f^{-1}:${BS}quad ${color(ORANGE, invRanTex)}`] : [`f^{-1}(x) = ${color(GREEN, invT)}`],
    text: `f⁻¹(x)=${inv}`,
  });
  const check = await norm(`normal(subst(${f},x=${inv}))`);
  steps.push({
    title: 'Check  f(f⁻¹(x)) = x', link: 'If f⁻¹ undoes f, then f of f⁻¹(x) gives back x', note: 'Substituting the inverse back into f must give x.',
    blocks: [`f${BS}left(f^{-1}(x)${BS}right) = ${await texOf(check)} ${check === 'x' ? color(GREEN, BS + 'checkmark') : ''}`], text: `f(f⁻¹(x))=${check}`,
  });
  if (!dom) return steps;
  // axes: the reflection in y = x swaps the coordinates
  await inRadians(async () => {
    const pts = [], rows = [];
    const pair = (aF, ptF, aG, ptG) => `f${BS}; ${text(`cuts the ${aF}-axis at`)}${BS}; ${ptF}${BS}quad ${BS}Longleftrightarrow ${BS}quad f^{-1}${BS}; ${text(`cuts the ${aG}-axis at`)}${BS}; ${ptG}`;
    const rts = listItems(await giac(`solve(${f}=0,x)`)).filter((s) => s && !/error|i\b/.test(s));
    for (const s of rts) { const ex = await norm(s.replace(/^x=/, '')), n = await numOf(ex); if (Number.isFinite(n) && inDom(n)) { pts.push({ p: [n, 0], label: 'A', c: BLUE }, { p: [0, n], label: 'A′', c: ORANGE }); rows.push(pair('x', `(${await texOf(ex)}${BS},0)`, 'y', `(0${BS},${await texOf(ex)})`)); break; } }
    const y0 = inDom(0) ? await norm(`subst(${f},x=0)`) : null;
    if (y0 !== null && !/undef|inf|error/i.test(y0)) { const n = await numOf(y0); if (Number.isFinite(n)) { pts.push({ p: [0, n], label: 'B', c: BLUE }, { p: [n, 0], label: 'B′', c: ORANGE }); rows.push(pair('y', `(0${BS},${await texOf(y0)})`, 'x', `(${await texOf(y0)}${BS},0)`)); } }
    steps.push({
      title: 'Where the two graphs meet the axes', link: 'f⁻¹ is the mirror image of f in the line y = x: every point (a, b) of f becomes (b, a)',
      note: 'Reflecting in y = x swaps the coordinates. So the point where f cuts the x-axis is the point where f⁻¹ cuts the y-axis, with the same number.',
      blocks: rows.length ? rows.map((x) => x.split('\\;').join(BS + ';').split('\\,').join(BS + ',')) : [text('Neither graph meets an axis in the domain shown.')], text: rows.length ? 'intercepts swap' : 'no intercepts',
    });
    // the graph
    const ff = toFunction(f, 'x'), gg = toFunction(inv, 'x');
    const ranLoN = ran.lo === null ? -Infinity : await numOf(ran.lo), ranHiN = ran.hi === null ? Infinity : await numOf(ran.hi);
    const inRan = (x) => x > ranLoN - 1e-9 && x < ranHiN + 1e-9;
    let R = 4; for (const q of pts) R = Math.max(R, Math.abs(q.p[0]) * 1.5, Math.abs(q.p[1]) * 1.5); R = Math.min(R, 12);
    steps.push({
      title: 'Sketch f and f⁻¹ together', link: 'Two curves, mirror images in the line y = x',
      note: 'Blue: f. Orange: f⁻¹. Dashed grey: y = x, the mirror. Check that a point and its mirror image lie on the two curves.',
      blocks: [`${color(BLUE, 'f')}: ${text('domain')}${BS}; ${domTex},${BS}quad ${color(ORANGE, 'f^{-1}')}: ${text('domain')}${BS}; ${invDomTex}`],
      widget: plot({ equal: true, curves: [{ f: (x) => (inDom(x) ? ff(x) : NaN), color: BLUE, label: 'f' }, { f: (x) => (inRan(x) ? gg(x) : NaN), color: ORANGE, label: 'f⁻¹' }, { f: (x) => x, color: '#8a8f98', dash: [6, 4], label: 'y = x' }], points: pts.map((q) => ({ p: q.p, label: q.label, color: q.c })), view: { xmin: -R * 1.8, xmax: R * 1.8, ymin: -R, ymax: R } }), text: 'graph of f and the inverse',
    });
  });
  return steps;
}

// =====================================================================================================================
// 2. Proof by mathematical induction (sums and divisibility)
// =====================================================================================================================
/** factor() through the CAS without re-expanding it (norm() would multiply the factors out again) */
const factorG = async (e) => String(await giac(`factor(${e})`)).trim();

/** is the expression identically 0 in the variable? (simplify first; for exponentials, fall back on exact values at k = 1..8) */
async function isZeroIn(e, vr) {
  if ((await norm(`simplify(${e})`)) === '0') return true;
  for (let i = 1; i <= 8; i++) if ((await norm(`subst(${e},${vr}=${i})`)) !== '0') return false;
  return true;
}
const STATEMENT = (n) => `${text('Since')} P(1) ${text('is true, and')} P(k) ${BS}Rightarrow P(k+1)${BS}; ${text('(true for')} n = k ${text('implies true for')} n = k+1${text('), by mathematical induction')} P(n) ${text('is true for all positive integers')} n.`;
const DOMINO = 'Think of dominoes: if the first one falls, and every domino that falls knocks over the next, then they all fall. Induction does the same: prove the first case, then prove that any case leads to the next.';

async function induction(v) {
  const kind = v.kind || 'sum';
  const steps = [];
  if (kind === 'div') {
    const f = await norm(E(v.f).split(/\bn\b/).join('n')), m = Math.round(await numOf(await norm(E(v.m))));
    if (!(m >= 2)) throw new Error('The divisor must be a whole number from 2 up.');
    const fn = (k) => norm(`subst(${f},n=${k})`);
    const fT = await texOf(f), mT = String(m);
    steps.push({ title: 'The statement to prove', link: 'A claim about every positive integer n', note: DOMINO, blocks: [`P(n):${BS}quad ${fT} ${text(`is divisible by ${m}, for all positive integers`)} n`], text: `P(n): ${f} divisible by ${m}` });
    const big = async (k) => { const s = String(await fn(k)).split('=')[0].trim(); if (!/^-?\d+$/.test(s)) throw new Error('The values of f(n) must be whole numbers.'); return BigInt(s); };   // exact integers: decimals lose digits
    const M = BigInt(m), f1b = await big(1), f1 = String(f1b), f1n = Number(f1b);
    if (f1b % M !== 0n) throw new Error(`The statement is false: for n = 1 the value is ${f1}, which is not divisible by ${m}.`);
    steps.push({ title: 'Basis step: n = 1', link: 'The first domino: check the smallest case', blocks: [`n = 1:${BS}quad ${await texOf(f1)} = ${m} ${BS}times ${f1n / m} ${color(GREEN, BS + 'checkmark')}`, text(`So P(1) is true.`)], text: `n=1: ${f1} = ${m} x ${f1n / m}` });
    steps.push({ title: 'Assume P(k) is true', link: 'Suppose some domino k falls', note: '"Divisible by m" means "a multiple of m": write it with an integer A.', blocks: [`${text('Assume')} ${await texOf(await fn('k'))} = ${m}A ${text('for some integer')} A,${BS}quad k ${text('a positive integer')}`], text: `assume f(k) = ${m}A` });
    // find c so that f(k+1) - c f(k) is a multiple of m
    const fk = await fn('k'), fk1 = await fn('(k+1)');
    const vals = []; for (let k = 1; k <= 12; k++) vals.push([await big(k), await big(k + 1)]);
    const ratio = vals[0][0] !== 0n && vals[1][0] % vals[0][0] === 0n ? vals[1][0] / vals[0][0] : null;
    const cands = [1n, ...(ratio !== null ? [ratio] : []), -1n, 2n, 3n, 4n, 5n, 6n, 7n, 8n, 9n, 10n];
    let c = null;
    for (const cc of cands) if (vals.every(([a, b]) => (b - cc * a) % M === 0n)) { c = Number(cc); break; }
    if (c === null) throw new Error('Could not link f(k+1) to f(k) automatically for this expression. Try a simpler form, such as 7^n − 1 or n^3 + 2n.');
    const d = String(await giac(`simplify(expand(${fk1}-(${c})*(${fk})))`)).trim(), g = String(await giac(`simplify((${d})/${m})`)).trim();
    steps.push({
      title: 'Inductive step: link f(k + 1) to f(k)', link: 'Show that when domino k falls, domino k + 1 falls too',
      note: `The trick: write f(k + 1) as ${c === 1 ? '' : c + ' × '}f(k) plus something that is clearly a multiple of ${m}. Then the assumption f(k) = ${m}A can be used.`,
      blocks: [lines([`f(k+1) - ${c === 1 ? '' : c}f(k) &= ${await texOf(fk1)} - ${c === 1 ? '' : c + BS + 'left('}${await texOf(fk)}${c === 1 ? '' : BS + 'right)'}`, `&= ${await texOf(d)} = ${color(PURPLE, `${m}${BS}left(${await texOf(g)}${BS}right)`)}`]), `${text('so')}${BS}; f(k+1) = ${c === 1 ? '' : c}f(k) + ${m}(${await texOf(g)}) = ${c === 1 ? '' : `${c}(${m}A)`}${c === 1 ? `${m}A` : ''} + ${m}(${await texOf(g)}) = ${color(GREEN, `${m}${BS}left(${c === 1 ? 'A' : c + 'A'} + ${await texOf(g)}${BS}right)`)}`], text: `f(k+1) = ${c === 1 ? '' : c + ' '}f(k) + ${m}(${g})`,
    });
    steps.push({ title: 'Conclusion', link: 'Put the two parts together', blocks: [`${text('The expression in brackets is an integer, so')} f(k+1) ${text(`is divisible by ${m}`)}.`, STATEMENT()], text: 'conclusion' });
    return steps;
  }
  // sums: sum_{r=1}^{n} T(r) = F(n). The working keeps the form the student typed (factored stays factored); the CAS only checks.
  const Traw = E(v.term).trim(), Fraw = E(v.formula).trim();
  const T = await norm(Traw), F = await norm(Fraw);
  const Tr = (x) => norm(`subst(${T},r=${x})`), Fn = (x) => norm(`subst(${F},n=${x})`);
  const Tt = await texOf(Traw), Ft = await texOf(Fraw);                      // as typed
  const ren = (tex, from, to) => tex.replace(new RegExp(`(?<![A-Za-z${BS}${BS}])${from}(?![A-Za-z])`, 'g'), to);
  const inK = (tex, from) => ren(tex, from, 'k'), inK1 = (tex, from) => ren(tex, from, `${BS}left(k+1${BS}right)`);
  const sumTex = (top) => `${BS}sum_{r=1}^{${top}} ${wrap(Tt)}`;
  steps.push({
    title: 'The statement to prove', link: 'A claim about every positive integer n', note: DOMINO,
    blocks: [`P(n):${BS}quad ${sumTex('n')} = ${Ft}`], text: `P(n): sum r=1..n of ${T} = ${F}`,
  });
  const l1 = await Tr(1), r1 = await Fn(1);
  if ((await norm(`normal((${l1})-(${r1}))`)) !== '0') throw new Error(`The formula is false for n = 1 (left side ${l1}, right side ${r1}), so it cannot be proved.`);
  steps.push({
    title: 'Basis step: n = 1', link: 'The first domino: check the smallest case', note: 'Work out each side separately and show they are equal.',
    blocks: [lines([`${text('LHS')} &= ${BS}sum_{r=1}^{1} ${wrap(Tt)} = ${subTex(Tt, 'r', '1')} = ${await texOf(l1)}`, `${text('RHS')} &= ${subTex(Ft, 'n', '1')} = ${await texOf(r1)}`]), `${text('LHS = RHS, so')} P(1) ${text('is true')} ${color(GREEN, BS + 'checkmark')}`], text: `n=1: LHS ${l1} = RHS ${r1}`,
  });
  const FkT = inK(Ft, 'n'), Fk1T = inK1(Ft, 'n'), Tk1T = inK1(Tt, 'r');
  steps.push({
    title: 'Assume P(k) is true', link: 'Suppose some domino k falls', note: 'This is an assumption, not something we have shown: we use it in the next step.',
    blocks: [`${text('Assume that for some positive integer')} k:${BS}quad ${sumTex('k')} = ${FkT}`], text: 'assume P(k)',
  });
  const Fk = await Fn('k'), Tk1 = await Tr('(k+1)'), Fk1 = await Fn('(k+1)');
  const total = await norm(`${Fk}+${Tk1}`), sumN = await norm(`normal(${Fk}+${Tk1})`), fac = await factorG(total), facTarget = await factorG(Fk1);
  if (!(await isZeroIn(`${total}-(${Fk1})`, 'k'))) throw new Error('The formula is not correct: the induction step fails (F(k) + term(k+1) is not F(k+1)). Check the formula.');
  steps.push({
    title: 'Inductive step: show P(k + 1) is true', link: 'Show that when domino k falls, domino k + 1 falls too',
    note: 'The sum up to k + 1 is the sum up to k plus ONE more term. Replace the sum up to k using the assumption, then simplify and compare with the formula for n = k + 1.',
    blocks: [
      `${text('To show:')}${BS}quad ${sumTex('k+1')} = ${Fk1T}`,
      lines([`${text('LHS')} &= ${sumTex('k')} + ${color(BLUE, Tk1T)}`, `&= ${color(PURPLE, FkT)} + ${color(BLUE, Tk1T)}${BS}qquad ${text('(using the assumption)')}`, `&= ${await texOf(sumN)}`, `&= ${await texOf(fac)}`]),
      `${text('RHS')} = ${Fk1T} = ${await texOf(facTarget)}`, `${text('LHS = RHS, so')} P(k+1) ${text('is true')} ${color(GREEN, BS + 'checkmark')}`,
    ], text: `sum to k+1 = F(k)+T(k+1) = ${fac}`,
  });
  steps.push({ title: 'Conclusion', link: 'Put the two parts together', blocks: [STATEMENT()], text: 'conclusion' });
  return steps;
}

// =====================================================================================================================
// 3. Unknown constants from the remainder / factor theorem
// =====================================================================================================================
/** f(x) >= 0 (or <= 0): every root belongs to the answer, so neighbouring pieces join up.  holds[i] = true if interval i qualifies */
function closedRanges(roots, holds) {
  if (!roots.length) return holds[0] ? [`${BS}text{all } x`] : [];
  const le = `${BS}le`, ge = `${BS}ge`;
  const parts = [];
  let from = holds[0] ? null : 0;                      // index of the root where the current range starts (null: no lower end)
  for (let j = 0; j < roots.length; j++) {
    if (from === undefined) from = j;
    if (holds[j + 1]) continue;                        // the next interval joins on
    const to = roots[j].s;
    parts.push(from === null ? `x ${le} ${to}` : from === j ? `x = ${to}` : `${roots[from].s} ${le} x ${le} ${to}`);
    from = undefined;
  }
  if (from !== undefined) parts.push(from === null ? `${BS}text{all } x` : `x ${ge} ${roots[from].s}`);
  return parts;
}
async function remUnknown(v) {
  const f = await norm(E(v.f));
  const names = [...new Set((f.match(/(?<![A-Za-z_])[A-Za-z](?![A-Za-z_(])/g) || []).filter((c) => c !== 'x' && c !== 'e' && c !== 'i'))];
  if (!names.length) throw new Error('The polynomial needs unknown constants such as p and q, for example x^3 + p x^2 + 7x + q.');
  const conds = [];
  for (const k of ['1', '2', '3']) {
    if (!(v['d' + k] || '').trim()) continue;
    const dv = await norm(E(v['d' + k])), rem = (v['r' + k] || '').trim() ? await norm(E(v['r' + k])) : '0';
    const root = listItems(await giac(`solve(${dv}=0,x)`))[0];
    if (!root || /error/i.test(root)) throw new Error('Each divisor must be of the form x − a (or ax − b).');
    conds.push({ dv, rem, root: await norm(root.replace(/^x=/, '')) });
  }
  if (conds.length < names.length) throw new Error(`There are ${names.length} unknown constants (${names.join(', ')}), so give at least ${names.length} conditions (a divisor and its remainder; remainder 0 means it is a factor).`);
  const steps = [];
  const fT = await texOf(f);
  steps.push({
    title: 'What we know', link: 'Each condition about a remainder will give one equation',
    note: `There are ${names.length} unknown constants (${names.join(', ')}), so we need ${names.length} equations. The remainder theorem turns each condition into one.`,
    blocks: [`f(x) = ${fT}`, ...(await Promise.all(conds.map(async (c) => `${text('divisor')}\\; ${await texOf(c.dv)}: ${c.rem === '0' ? text('divides exactly (a factor)') : `${text('remainder')} ${await texOf(c.rem)}`}`.split('\\;').join(BS + ';'))))], text: `f=${f}; ${conds.map((c) => `÷(${c.dv}) rem ${c.rem}`).join('; ')}`,
  });
  const eqs = [], eqTex = [];
  for (const c of conds) {
    const lhs = await norm(`expand(subst(${f},x=${c.root}))`);
    eqs.push(`${lhs}=${c.rem}`);
    const rt = await texOf(c.root);
    eqTex.push(`f(${rt}) = ${await texOf(await norm(`subst(${f},x=${c.root})`))} = ${await texOf(lhs)} = ${await texOf(c.rem)}`);
  }
  steps.push({
    title: 'The remainder theorem gives an equation for each condition', link: 'f(a) is the remainder when f(x) is divided by (x − a): put x = a',
    note: 'Dividing f(x) by (x − a) leaves remainder f(a). If (x − a) is a factor the remainder is 0, so f(a) = 0 (the factor theorem).',
    blocks: [lines(eqTex.map((q, i) => `${i + 1}.${BS}quad ${q}`))], text: eqs.join('; '),
  });
  const solRaw = String(await giac(`solve([${eqs.join(',')}],[${names.join(',')}])`)).trim();
  if (/error|\[\]/.test(solRaw) && !/\[\[/.test(solRaw)) throw new Error('These conditions have no solution (or the equations are not linear in the unknowns).');
  const vals = listItems(solRaw.replace(/^list/, '').replace(/^\[\[/, '[').replace(/\]\]$/, ']'));
  const values = {}; names.forEach((n, i) => { values[n] = vals[i]; });
  const sols = []; for (const n of names) sols.push(`${n} = ${color(GREEN, await texOf(await norm(values[n])))}`);
  steps.push({ title: 'Solve the equations', link: `${names.length} equations in ${names.length} unknowns: solve them together (elimination or substitution)`, note: names.length > 1 ? 'Subtract or substitute to remove one unknown, then back-substitute for the other.' : '', blocks: [lines(sols)], text: names.map((n) => `${n}=${values[n]}`).join(', ') });
  const g = await norm(`subst(${f},[${names.join(',')}],[${names.map((n) => values[n]).join(',')}])`);
  const gE = await norm(`expand(${g})`);
  steps.push({ title: 'The polynomial', link: 'Put the values back', blocks: [`f(x) = ${color(GREEN, await texOf(gE))}`], text: `f=${gE}` });
  const checks = [];
  for (const c of conds) { const got = await norm(`subst(${g},x=${c.root})`); checks.push(`f(${await texOf(c.root)}) = ${await texOf(got)} ${(await norm(`${got}-(${c.rem})`)) === '0' ? color(GREEN, BS + 'checkmark') : text('check failed')}`); }
  steps.push({ title: 'Check', link: 'Test the polynomial against every condition', blocks: checks, text: checks.some((x) => /failed/.test(x)) ? 'check failed' : 'check ok' });
  const then = v.then || 'none';
  if (then === 'none') return steps;
  // factorise, count the real roots, and (optionally) the sign of f(x)
  await inRadians(async () => {
    const fac = await factorG(gE);
    steps.push({ title: 'Factorise f(x)', link: 'To count the real roots and to find the sign, factorise', note: 'A factor (x − a) comes from a root. A quadratic factor has real roots only if its discriminant b² − 4ac is positive.', blocks: [`f(x) = ${await texOf(fac)}`], text: `f=${fac}` });
    const quad = String(await giac(`factors(${gE})`)).replace(/^list/, '');
    const parts = listItems(quad);
    const rows = [];
    for (let i = 0; i + 1 < parts.length; i += 2) {
      const fct = await norm(parts[i]), deg = Number(await norm(`degree(${fct},x)`));
      if (deg === 2) {
        const a = await norm(`coeff(${fct},x,2)`), b = await norm(`coeff(${fct},x,1)`), c0 = await norm(`coeff(${fct},x,0)`), D = await norm(`(${b})^2-4*(${a})*(${c0})`);
        const Dn = await numOf(D);
        rows.push(`${await texOf(fct)}:${BS}quad b^{2}-4ac = ${await texOf(D)} ${Dn < 0 ? '< 0' : Dn > 0 ? '> 0' : '= 0'}${BS}; ${text(Dn < 0 ? '(no real roots)' : Dn > 0 ? '(two real roots)' : '(one repeated root)')}`);
      } else if (deg === 1) rows.push(`${await texOf(fct)}:${BS}quad ${text('one real root')}`);
    }
    const roots = await realRoots(gE);
    steps.push({ title: 'How many real roots?', link: 'Each linear factor gives a root; a quadratic factor gives roots only if D > 0', blocks: [...rows, `${text(`f(x) = 0 has ${roots.length === 0 ? 'no real root' : roots.length === 1 ? 'only one real root' : roots.length + ' real roots'}`)}${roots.length ? `:${BS}quad ${roots.map((q) => 'x = ' + q.s).join(',' + BS + 'quad ')}` : ''}`], text: `${roots.length} real root(s)` });
    if (then === 'sign') {
      const cmp = v.cmp || 'gt';
      const sym = { gt: '>', lt: '<', ge: BS + 'ge', le: BS + 'le' }[cmp], ok = { gt: (s) => s > 0, lt: (s) => s < 0, ge: (s) => s >= 0, le: (s) => s <= 0 }[cmp];
      const pts = roots.map((q) => q.n);
      const edges = [-Infinity, ...pts, Infinity];
      const info = []; const good = [];
      for (let i = 0; i < edges.length - 1; i++) {
        const a = edges[i], b = edges[i + 1];
        const t = a === -Infinity && b === Infinity ? 0 : a === -Infinity ? b - 1 : b === Infinity ? a + 1 : (a + b) / 2;
        const val = await numOf(`subst(${gE},x=${t})`), s = Math.sign(val);
        const lab = a === -Infinity && b === Infinity ? BS + 'text{all } x' : a === -Infinity ? `x < ${roots[i].s}` : b === Infinity ? `x > ${roots[i - 1].s}` : `${roots[i - 1].s} < x < ${roots[i].s}`;
        info.push([await (async () => lab)(), r4(t), s > 0 ? '+' : '-']);
        if (ok(s)) good.push(lab);
      }
      const tb = `${BS}begin{array}{ccc}${text('interval')} & ${text('test x')} & ${text('sign of')} f(x) ${BS}${BS} ${BS}hline ${info.map((q) => `${q[0]} & ${q[1]} & ${q[2]}`).join(` ${BS}${BS} `)}${BS}end{array}`;
      const ans = cmp === 'ge' || cmp === 'le' ? closedRanges(roots, info.map((q) => ok(q[2] === '+' ? 1 : -1))) : good;
      steps.push({
        title: `Solve f(x) ${sym === BS + 'ge' ? '≥' : sym === BS + 'le' ? '≤' : sym} 0`, link: 'The sign of f only changes at a root: test one point in each interval',
        note: 'Between two neighbouring roots f(x) keeps one sign. Pick a test value in each interval and see whether f is positive or negative there.',
        blocks: [tb, `${text('So')} f(x) ${sym} 0 ${text('when')}:${BS}quad ${color(GREEN, ans.length ? ans.join(`${BS}quad ${text('or')}${BS}quad `) : text('no x'))}`], text: `f(x) ${cmp} 0 when ${ans.join(' or ') || 'no x'}`,
      });
    }
  });
  return steps;
}

// =====================================================================================================================
// 4. Section formula: the point that divides AB in the ratio m : n
// =====================================================================================================================
async function vecRatio(v) {
  const A = await parseVec(v.a), B = await parseVec(v.b);
  const m = await norm(E(v.m || '1')), n = await norm(E(v.n || '1')), ext = v.kind === 'ext';
  const tot = ext ? await norm(`(${m})-(${n})`) : await norm(`(${m})+(${n})`);
  if (isZ(tot)) throw new Error(ext ? 'For an external division m and n must be different.' : 'm + n cannot be 0.');
  const P = await Promise.all(A.map((a, i) => norm(ext ? `((${m})*(${B[i]})-(${n})*(${a}))/(${tot})` : `((${n})*(${a})+(${m})*(${B[i]}))/(${tot})`)));
  const T = (c) => Promise.all(c.map(texOf));
  const [At, Bt, Pt] = await Promise.all([T(A), T(B), T(P)]);
  const ABc = await Promise.all(A.map((a, i) => norm(`(${B[i]})-(${a})`)));
  const [mT, nT, totT] = await Promise.all([texOf(m), texOf(n), texOf(tot)]);
  const steps = [];
  const numeric = async () => { const all = [...A, ...B, ...P]; const nums = []; for (const q of all) { const x = await numOf(q); if (!Number.isFinite(x) || /[a-zA-Z]/.test(q.replace(/e|pi|sqrt|exp/g, ''))) return null; nums.push(x); } return nums; };
  const nums = await numeric();
  const widget = nums ? (box) => {
    const [a, b, p] = [nums.slice(0, 3), nums.slice(3, 6), nums.slice(6, 9)];
    createGraph3D(box).setScene({ lines: [{ a, b: b.map((x, i) => x - a[i]), color: '#8a8f98', label: '' }], points: [{ p: a, label: 'A', color: BLUE }, { p: b, label: 'B', color: ORANGE }, { p, label: 'P', color: PURPLE }], vectors: [{ from: [0, 0, 0], to: a, color: BLUE, label: 'OA' }, { from: [0, 0, 0], to: b, color: ORANGE, label: 'OB' }, { from: [0, 0, 0], to: p, color: PURPLE, label: 'OP' }] });
  } : null;
  steps.push({
    title: 'The situation', link: ext ? 'P lies on the line AB but outside the segment' : 'P lies on the segment AB and cuts it in the ratio m : n',
    note: ext ? 'External division: P is on the line AB beyond A or B, with AP : PB = m : n.' : 'P is between A and B with AP : PB = m : n. So AP is m parts and PB is n parts: AP is m/(m + n) of the whole AB.',
    blocks: [`A: ${col3(At)},${BS}quad B: ${col3(Bt)},${BS}quad AP:PB = ${color(BLUE, mT)} : ${color(ORANGE, nT)}`], widget, text: `A=(${A.join(',')}), B=(${B.join(',')}), AP:PB=${m}:${n}`,
  });
  steps.push({
    title: 'Where the formula comes from', link: 'Start at A and travel a fraction of the way along AB',
    note: ext ? 'AP = (m/(m − n)) AB, since AP : AB = m : (m − n).' : 'Go from O to A, then a fraction m/(m + n) of the way along the vector AB.',
    blocks: ext
      ? [lines([`${BS}vec{OP} &= ${BS}vec{OA} + ${BS}frac{${mT}}{${totT}}${BS}vec{AB}`, `&= ${BS}vec{OA} + ${BS}frac{m}{m-n}(${BS}vec{OB} - ${BS}vec{OA})`]), `${BS}boxed{${BS}vec{OP} = ${BS}frac{m${BS}vec{OB} - n${BS}vec{OA}}{m - n}}`]
      : [lines([`${BS}vec{OP} &= ${BS}vec{OA} + ${BS}frac{m}{m+n}${BS}vec{AB}`, `&= ${BS}vec{OA} + ${BS}frac{m}{m+n}(${BS}vec{OB} - ${BS}vec{OA})`, `&= ${BS}frac{n${BS}vec{OA} + m${BS}vec{OB}}{m+n}`]), `${BS}boxed{${BS}vec{OP} = ${BS}frac{n${BS}vec{OA} + m${BS}vec{OB}}{m+n}}`, text('Check: if m = n (the midpoint) this is half of OA + OB.')],
    text: ext ? 'OP = (m OB − n OA)/(m − n)' : 'OP = (n OA + m OB)/(m + n)',
  });
  steps.push({
    title: 'Substitute', link: 'Put in the two position vectors and the ratio',
    blocks: [`${BS}vec{OP} = ${BS}frac{${ext ? `${mT}${col3(Bt)} - ${nT}${col3(At)}` : `${nT}${col3(At)} + ${mT}${col3(Bt)}`}}{${totT}} = ${color(GREEN, col3(Pt))}`], text: `OP=(${P.join(', ')})`,
  });
  if (nums) {
    const d1 = Math.hypot(...nums.slice(6, 9).map((x, i) => x - nums[i])), d2 = Math.hypot(...nums.slice(3, 6).map((x, i) => x - nums.slice(6, 9)[i]));
    const mn = (await numOf(m)) / (await numOf(n));
    steps.push({ title: 'Check the ratio', link: 'Measure AP and PB: their ratio must be m : n', blocks: [`|AP| = ${r4(d1)},${BS}quad |PB| = ${r4(d2)},${BS}quad ${BS}frac{|AP|}{|PB|} = ${r4(d1 / d2)} = ${r4(Math.abs(mn))} ${(Math.abs(d1 / d2 - Math.abs(mn)) < 1e-6) ? color(GREEN, BS + 'checkmark') : ''}`], text: 'ratio check' });
  }
  // optional: find the unknown in the ratio from a perpendicularity condition on OP and AB (e.g. OP perpendicular to CE)
  if (v.perp === 'ab') {
    const unk = (m + ' ' + n).match(/[A-Za-z]/g);
    if (unk) {
      const name = unk[0];
      const dotE = await norm(`expand((${P[0]})*(${ABc[0]})+(${P[1]})*(${ABc[1]})+(${P[2]})*(${ABc[2]}))`);
      const sol = listItems(await giac(`solve(${dotE}=0,${name})`));
      const val = sol.length ? await norm(sol[0].replace(new RegExp(`^${name}=`), '')) : null;
      steps.push({ title: 'When is OP perpendicular to AB?', link: 'Perpendicular vectors have dot product 0', note: 'Two vectors are perpendicular exactly when their dot product is 0. This gives an equation for the unknown ratio.', blocks: [`${BS}vec{OP}${BS}cdot ${BS}vec{AB} = 0`, `${col3(Pt)}${BS}cdot ${col3(await T(ABc))} = ${await texOf(dotE)} = 0`, val === null ? text('No value works.') : `${name} = ${color(GREEN, await texOf(val))}`], text: val === null ? 'no solution' : `${name}=${val}` });
    }
  }
  return steps;
}

// =====================================================================================================================
const num1 = (key, label, ph, hint) => expr(key, label, ph, hint);
export const SPECS = {
  inverse: {
    title: 'Inverse function  f⁻¹', intro: 'Swap x and y and make y the subject. With a domain, it also checks f is one-to-one, finds the range, gives the domain and range of f⁻¹, and sketches f and f⁻¹ as mirror images in y = x.',
    fields: [num1('f', 'f(x) =', 'ln(3x - 1) + 2'), opt(num1('dom', 'Domain of f', 'x > 1/3', 'for example x > 1/3, x ≥ 0, −2 < x < 5. Leave empty to use all real x'))],
    examples: [{ f: 'ln(3*x-1)+2', dom: 'x>1/3' }, { f: '(2*x+1)/(x-3)', dom: '' }, { f: 'x^2-4*x+1', dom: 'x>=2' }, { f: 'sqrt(x-1)+3', dom: 'x>=1' }, { f: 'exp(2*x)-1', dom: '' }],
    board: true, build: inverse2,
  },
  induction: {
    title: 'Proof by mathematical induction', intro: 'Prove a formula for a sum, or that an expression is divisible by a number, for every positive integer n: basis step, assumption, inductive step, conclusion.',
    fields: [sel('kind', 'Prove', [['sum', 'a sum formula   Σ term = formula'], ['div', 'divisibility   f(n) divisible by m']], 'sum'), opt(num1('term', 'Term  T(r) =  (sum)', 'r(r + 4)', 'the thing being added, using the letter r')), opt(num1('formula', 'Claimed formula F(n) =  (sum)', '(1/6) n (n + 1)(2n + 13)', 'the right-hand side, using the letter n')),
      opt(num1('f', 'f(n) =  (divisibility)', '7^n - 1')), opt(num1('m', 'divisible by  (divisibility)', '6'))],
    examples: [{ kind: 'sum', term: 'r*(r+4)', formula: '(1/6)*n*(n+1)*(2*n+13)', f: '', m: '' }, { kind: 'sum', term: '2^r', formula: '2^(n+1)-2', f: '', m: '' }, { kind: 'sum', term: '1/(r*(r+1))', formula: 'n/(n+1)', f: '', m: '' }, { kind: 'div', term: '', formula: '', f: '7^n-1', m: '6' }, { kind: 'div', term: '', formula: '', f: 'n^3+2*n', m: '3' }],
    board: true, build: induction,
  },
  remunknown: {
    title: 'Unknown constants: remainder and factor theorem', intro: 'Find constants such as p and q from conditions on the remainder, then (optionally) factorise, count the real roots, and solve f(x) > 0.',
    fields: [num1('f', 'f(x) =', 'x^3 + p x^2 + 7x + q', 'use letters for the unknown constants'), num1('d1', 'First divisor', 'x - 1'), num1('r1', 'its remainder  (0 if it is a factor)', '0'), opt(num1('d2', 'Second divisor', 'x + 2')), opt(num1('r2', 'its remainder', '-24')), opt(num1('d3', 'Third divisor (if 3 unknowns)', '')), opt(num1('r3', 'its remainder', '')),
      sel('then', 'Then', [['none', 'stop after finding the constants'], ['roots', 'factorise and count the real roots'], ['sign', 'also solve an inequality f(x) > 0']], 'sign'), opt(sel('cmp', 'Inequality', [['gt', 'f(x) > 0'], ['lt', 'f(x) < 0'], ['ge', 'f(x) ≥ 0'], ['le', 'f(x) ≤ 0']], 'gt'))],
    examples: [{ f: 'x^3+p*x^2+7*x+q', d1: 'x-1', r1: '0', d2: 'x+2', r2: '-24', d3: '', r3: '', then: 'sign', cmp: 'gt' }, { f: '2*x^3+a*x^2+b*x-6', d1: 'x-2', r1: '0', d2: 'x+1', r2: '-12', d3: '', r3: '', then: 'roots', cmp: 'gt' }, { f: 'x^3-k*x^2+x+3', d1: 'x+1', r1: '0', d2: '', r2: '', d3: '', r3: '', then: 'sign', cmp: 'lt' }],
    board: true, build: remUnknown,
  },
  vecratio: {
    title: 'Dividing a line in a ratio  (section formula)', intro: 'The position vector of the point P that divides AB in the ratio m : n (internally or externally), with the formula derived, a 3D picture, and optionally the value of an unknown ratio that makes OP perpendicular to AB.',
    fields: [vec3('a', 'A  (position vector)'), vec3('b', 'B  (position vector)'), num1('m', 'm  (AP : PB = m : n)', '2', 'may contain a letter, such as m'), num1('n', 'n', '1'), sel('kind', 'P is', [['int', 'between A and B (internal)'], ['ext', 'on the line AB, outside (external)']], 'int'), opt(sel('perp', 'Also', [['none', 'nothing more'], ['ab', 'find the letter so that OP ⊥ AB']], 'none'))],
    board: true, build: vecRatio,
  },
};

export const TESTS = [
  ['inverse', { f: 'ln(3*x-1)+2', dom: 'x>1/3' }], ['inverse', { f: 'x^2-4*x+1', dom: 'x>=2' }], ['inverse', { f: 'sqrt(x-1)+3', dom: 'x>=1' }], ['inverse', { f: '(2*x+1)/(x-3)', dom: '' }], ['inverse', { f: 'exp(2*x)-1', dom: '' }],
  ['induction', { kind: 'sum', term: 'r*(r+4)', formula: '(1/6)*n*(n+1)*(2*n+13)', f: '', m: '' }], ['induction', { kind: 'sum', term: '2^r', formula: '2^(n+1)-2', f: '', m: '' }], ['induction', { kind: 'sum', term: '1/(r*(r+1))', formula: 'n/(n+1)', f: '', m: '' }],
  ['induction', { kind: 'div', term: '', formula: '', f: '7^n-1', m: '6' }], ['induction', { kind: 'div', term: '', formula: '', f: 'n^3+2*n', m: '3' }],
  ['remunknown', { f: 'x^3+p*x^2+7*x+q', d1: 'x-1', r1: '0', d2: 'x+2', r2: '-24', d3: '', r3: '', then: 'sign', cmp: 'gt' }], ['remunknown', { f: '2*x^3+a*x^2+b*x-6', d1: 'x-2', r1: '0', d2: 'x+1', r2: '-12', d3: '', r3: '', then: 'roots', cmp: 'gt' }], ['remunknown', { f: 'x^3-k*x^2+x+3', d1: 'x+1', r1: '0', d2: '', r2: '', d3: '', r3: '', then: 'sign', cmp: 'lt' }],
  ['vecratio', { a: '[[1],[2],[3]]', b: '[[7],[5],[9]]', m: '2', n: '1', kind: 'int', perp: 'none' }], ['vecratio', { a: '[[1],[0],[0]]', b: '[[3],[4],[0]]', m: '3', n: '1', kind: 'ext', perp: 'none' }], ['vecratio', { a: '[[0],[5],[0]]', b: '[[1],[5],[5]]', m: 'k', n: '1', kind: 'int', perp: 'ab' }],
];

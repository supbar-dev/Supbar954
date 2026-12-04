// Topic 1 (continued): inequalities with a sign analysis, modulus equations and inequalities,
// exponential and logarithmic equations.
import {
  BS, GREEN, ORANGE, BLUE, PURPLE, GRAY, mainLine, sideStep, color, text, wrap, subTex, isRat, isZ, E, giac, norm, texOf, listItems, expr, sel, lines, joinTerms, numOf, degreeOf, sf4, approx4 } from './common.js';
import { numberLine } from './numline.js';
import { createPlot2D } from '../plot2d.js';
import { toFunction } from '../tofn.js';
import { exponentialSteps } from './expeq.js';

const cpx = (s) => /(^|[^A-Za-z_])i([^A-Za-z_]|$)/.test(s) || /undef|error/i.test(s);
const sortUniq = (rs) => {
  const out = [];
  for (const r of rs.sort((a, b) => a.n - b.n)) if (!out.length || Math.abs(out[out.length - 1].n - r.n) > 1e-9) out.push(r);
  return out;
};

/** real roots of a polynomial/expression in x:  [{ s: exact text, n: number }] sorted */
export async function realRoots(g) {
  const res = (await giac(`solve(${g}=0,x)`)).trim();
  if (/error/i.test(res)) throw new Error('Could not find the zeros of this expression.');
  const out = [];
  for (const s of listItems(res)) {
    if (!s || cpx(s)) continue;
    const ex = await norm(s.replace(/^x=/, ''));
    const n = await numOf(ex);
    if (Number.isFinite(n)) out.push({ s: ex, n });
  }
  return sortUniq(out);
}

// ---- interval sets (numbers with exact labels) -----------------------------------------------------------
const INF = { s: BS + 'infty' };
/** Giac text of an interval end point -> LaTeX (sqrt(a) and simple fractions a/b) */
const endTex = (t) => {
  let s = String(t);
  for (let guard = 0; guard < 6; guard++) {
    const i = s.indexOf('sqrt(');
    if (i < 0) break;
    let d = 0, j = i + 4;
    for (; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')') { d--; if (d === 0) break; } }
    s = `${s.slice(0, i)}${BS}sqrt{${s.slice(i + 5, j)}}${s.slice(j + 1)}`;
  }
  return s.replace(/(-?)(\d+)\/(\d+)/g, (_, n, a, b) => `${n}${BS}frac{${a}}{${b}}`);
};
const ivTex = (iv) => {
  if (iv.lo === iv.hi && iv.loC && iv.hiC) return `${BS}left{${endTex(iv.loT)}${BS}right}`;
  const l = iv.lo === -Infinity ? `(-${BS}infty` : `${iv.loC ? '[' : '('}${endTex(iv.loT)}`;
  const r = iv.hi === Infinity ? `${BS}infty)` : `${endTex(iv.hiT)}${iv.hiC ? ']' : ')'}`;
  return `${l}, ${r}`;
};
export const setTex = (set) => (set.length ? set.map(ivTex).join(` ${BS}cup `) : BS + 'varnothing');
/** the same set written as plain inequalities (x ≥ a, a < x < b, ... or ...): one notation only, no intervals */
export const ineqTex = (set) => (set.length ? set.map((iv) => {
  if (iv.lo === -Infinity && iv.hi === Infinity) return `${BS}text{every real } x`;
  if (iv.lo === -Infinity) return `x ${iv.hiC ? BS + 'le' : '<'} ${endTex(iv.hiT)}`;
  if (iv.hi === Infinity) return `x ${iv.loC ? BS + 'ge' : '>'} ${endTex(iv.loT)}`;
  if (iv.lo === iv.hi) return `x = ${endTex(iv.loT)}`;
  return `${endTex(iv.loT)} ${iv.loC ? BS + 'le' : '<'} x ${iv.hiC ? BS + 'le' : '<'} ${endTex(iv.hiT)}`;
}).join(`${BS}quad ${BS}text{or}${BS}quad `) : `${BS}text{no value of } x`);
export function intersect(A, B) {
  const out = [];
  for (const a of A) for (const b of B) {
    let lo, loC, loT, hi, hiC, hiT;
    if (a.lo > b.lo || (a.lo === b.lo && !a.loC)) ({ lo, loC, loT } = a); else ({ lo, loC, loT } = b);
    if (a.hi < b.hi || (a.hi === b.hi && !a.hiC)) ({ hi, hiC, hiT } = a); else ({ hi, hiC, hiT } = b);
    if (a.lo === b.lo) loC = a.loC && b.loC;
    if (a.hi === b.hi) hiC = a.hiC && b.hiC;
    if (lo < hi || (lo === hi && loC && hiC)) out.push({ lo, loC, loT, hi, hiC, hiT });
  }
  return out;
}
function union(sets) {
  const all = sets.flat().sort((a, b) => a.lo - b.lo || (b.loC ? 1 : 0) - (a.loC ? 1 : 0));
  const out = [];
  for (const iv of all) {
    const last = out[out.length - 1];
    if (last && (iv.lo < last.hi || (iv.lo === last.hi && (iv.loC || last.hiC)))) {
      if (iv.hi > last.hi || (iv.hi === last.hi && iv.hiC)) { last.hi = iv.hi; last.hiC = iv.hiC; last.hiT = iv.hiT; }
    } else out.push({ ...iv });
  }
  return out;
}
export const member = (set, x) => set.some((iv) => (x > iv.lo || (x === iv.lo && iv.loC)) && (x < iv.hi || (x === iv.hi && iv.hiC)));

/** Sign analysis of g(x) (a rational expression) for  g op 0 ,  op in < > <= >= */
export async function signAnalysis(g, op) {
  const gn = await norm(`normal(${g})`);
  const num = await norm(`numer(${gn})`), den = await norm(`denom(${gn})`);
  const zerosN = (await realRoots(num)).map((r) => ({ ...r, kind: 'zero' }));
  const poles = isZ(await norm(`degree(${den},x)`)) ? [] : (await realRoots(den)).map((r) => ({ ...r, kind: 'pole' }));
  // a root of the numerator that is also a root of the denominator is a hole: treat as a pole
  const crit = sortUniq([...zerosN, ...poles].sort((a) => (a.kind === 'pole' ? -1 : 1)));
  const pts = [{ n: -Infinity, s: '-' + INF.s }, ...crit, { n: Infinity, s: INF.s }];
  const pieces = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    let tp;
    if (a.n === -Infinity && b.n === Infinity) tp = '0';
    else if (a.n === -Infinity) tp = await norm(`(${b.s})-1`);
    else if (b.n === Infinity) tp = await norm(`(${a.s})+1`);
    else tp = await norm(`((${a.s})+(${b.s}))/2`);
    const sg = await norm(`sign(subst(${gn},x=${tp}))`);
    const val = await norm(`subst(${gn},x=${tp})`);
    pieces.push({ a, b, tp, tpN: await numOf(tp), sg: Number(sg), val });
  }
  const strict = op === '<' || op === '>';
  const want = op === '>' || op === '>=' ? 1 : -1;
  const ivs = [];
  const mk = (a, b, loC, hiC) => ({ lo: a.n, hi: b.n, loC, hiC, loT: a.s, hiT: b.s });
  pieces.forEach((p) => { if (p.sg === want) ivs.push(mk(p.a, p.b, false, false)); });
  // closed endpoints: zeros of the numerator when the inequality is not strict
  const sets = [ivs];
  if (!strict) for (const z of crit) if (z.kind === 'zero') sets.push([{ lo: z.n, hi: z.n, loC: true, hiC: true, loT: z.s, hiT: z.s }]);
  const set = union(sets.map((x) => x.map((iv) => ({ ...iv }))));
  // after merging, ends that are zeros become closed
  for (const iv of set) {
    for (const z of crit) if (z.kind === 'zero' && !strict) { if (Math.abs(iv.lo - z.n) < 1e-9) iv.loC = true; if (Math.abs(iv.hi - z.n) < 1e-9) iv.hiC = true; }
  }
  return { gn, num, den, zerosN, poles, crit, pieces, set };
}

function splitRel(s) {
  const m = s.match(/^(.*?)(<=|>=|<|>|=)(.*)$/);
  if (!m) throw new Error('Type an inequality such as (x+1)/(x-2) >= 3  or  x^2 - x - 6 < 0.');
  return { l: m[1].trim(), op: m[2], r: m[3].trim() };
}
const opTex = { '<': '<', '>': '>', '<=': BS + 'le', '>=': BS + 'ge', '=': '=' };
const opWord = { '<': 'negative', '>': 'positive', '<=': 'negative or zero', '>=': 'positive or zero' };

/** data for the number-line chart: one row per factor, a row for the whole expression, and the solution line */
async function buildChart(sa, g, op) {
  const want = op === '>' || op === '>=' ? 1 : -1;
  const crit = [];
  for (const c of sa.crit) crit.push({ tex: await texOf(c.s), kind: c.kind, n: c.n });
  const critIdx = (n) => crit.findIndex((c) => Math.abs(c.n - n) < 1e-9);
  const tps = [];
  for (const p of sa.pieces) tps.push(p.tp);
  const rows = [];
  const prod = sa.pieces.map(() => 1);
  for (const [poly, isDen] of [[sa.num, false], [sa.den, true]]) {
    if (isDen && isZ(await norm(`degree(${poly},x)`))) continue;
    const fl = listItems(await giac(`factors(${poly})`)).filter((_, i) => i % 2 === 0);
    for (const f0 of fl) {
      const f = await norm(f0);
      if (isZ(await norm(`degree(${f},x)`))) continue;
      const signs = [];
      for (const tp of tps) signs.push(Math.sign(await numOf(`subst(${f},x=${tp})`)));
      signs.forEach((s, j) => { prod[j] *= s; });
      const marks = {};
      for (const r of await realRoots(f)) { const i = critIdx(r.n); if (i >= 0) marks[i] = isDen ? 'x' : '0'; }
      rows.push({ tex: isDen ? `${BS}text{÷ }(${await texOf(f)})` : `(${await texOf(f)})`, signs, marks });
    }
  }
  // a constant factor (such as −2) flips every sign at once
  const flip = sa.pieces.map((p, j) => p.sg * prod[j]);
  if (flip.some((s) => s !== 1)) rows.unshift({ tex: BS + 'text{constant}', signs: flip, marks: {} });
  const marks = {};
  crit.forEach((c, i) => { marks[i] = c.kind === 'pole' ? 'x' : '0'; });
  const tpN = [];
  for (const tp of tps) tpN.push(await numOf(tp));
  return {
    crit, rows,
    result: { tex: await texOf(g), signs: sa.pieces.map((p) => p.sg), marks },
    solution: { tex: 'x', seg: tpN.map((x) => member(sa.set, x)), dot: crit.map((c) => c.kind === 'zero' && member(sa.set, c.n)) },
  };
}

/** why we do not cross-multiply: dropping the denominator gives a different set, shown with one value of x */
async function crossTrap(sa, g, op) {
  const naive = (await signAnalysis(sa.num, op)).set;
  const bad = sa.pieces.find((p) => member(naive, Number(p.tpN)) !== member(sa.set, Number(p.tpN)));
  if (!bad) return null;
  const inNaive = member(naive, bad.tpN);
  const [numT, denT, tpT, valT] = await Promise.all([sa.num, sa.den, bad.tp, bad.val].map(texOf));
  return {
    title: 'A trap: do not just multiply by the denominator',
    link: 'It is tempting to clear the fraction as we would in an equation. Test whether that is safe.',
    note: `Multiplying by a negative number reverses an inequality, and ${sa.den.replace(/-/g, "−")} is negative for some values of x.`,
    blocks: [
      `${text('Move everything left, then drop the denominator ')}${denT}`,
      `${numT} ${opTex[op]} 0 ${BS}quad ${BS}Rightarrow ${BS}quad x ${BS}in ${setTex(naive)} ${BS}quad ${color(ORANGE, text('Is this right?'))}`,
      `${text('Try ')}x = ${tpT}${text(inNaive ? ' (in that set):' : ' (not in that set):')}${BS}quad g(${tpT}) = ${valT} ${BS}quad ${color(ORANGE, text(inNaive ? 'does not satisfy the inequality' : 'does satisfy the inequality'))}`,
    ],
    text: `cross-multiplying fails at x=${bad.tp}`,
  };
}

/** y = g(x) with the part that answers the question shaded and marked on the x-axis */
async function signGraph(sa, g, op) {
  const gf = toFunction(g, 'x');
  const xs = sa.crit.map((c) => c.n);
  const lo = xs.length ? Math.min(...xs) : -2, hi = xs.length ? Math.max(...xs) : 2;
  const pad = Math.max(3, (hi - lo) * 0.7);
  const xmin = lo - pad, xmax = hi + pad;
  const sizes = sa.pieces.map((p) => Math.abs(gf(p.tpN))).filter(Number.isFinite);
  const reach = Math.min(20, Math.max(4, ...sizes.map((s) => s * 1.5)));
  const parts = sa.set.map((iv) => [Math.max(iv.lo, xmin), Math.min(iv.hi, xmax)]);
  const eps = (xmax - xmin) / 2000;
  const poleX = sa.crit.filter((c) => c.kind === 'pole').map((c) => c.n);
  const included = (n) => member(sa.set, n);
  return {
    title: 'Graph: the same answer as a picture',
    link: `The expression is ${opWord[op]} exactly where the curve y = g(x) is ${op[0] === '>' ? 'above' : 'below'} the x-axis${op.length > 1 ? ' or on it' : ''}.`,
    note: `Green marks the x-values in the answer.${poleX.length ? ' The dashed lines are where the denominator is 0: the sign can jump there without passing through 0.' : ''}`,
    blocks: [`y = g(x) = ${await texOf(g)}`], text: 'graph of g',
    widget: (box) => {
      createPlot2D(box).setScene({
        curves: [{ f: (x) => (poleX.some((q) => Math.abs(x - q) < eps * 3) ? NaN : gf(x)), color: BLUE, label: 'y = g(x)' }],
        fills: parts.filter(([a, b]) => b - a > 2 * eps).map(([a, b]) => ({ f1: gf, f2: () => 0, x0: a + eps, x1: b - eps, color: GREEN })),
        segments: [
          ...parts.filter(([a, b]) => b > a).map(([a, b]) => ({ a: [a, 0], b: [b, 0], color: GREEN })),
          ...poleX.map((q) => ({ a: [q, -reach * 3], b: [q, reach * 3], color: ORANGE, dash: [6, 5] })),
        ],
        points: sa.crit.filter((c) => c.kind === 'zero').map((c) => ({ p: [c.n, 0], color: included(c.n) ? GREEN : ORANGE, label: `${Math.round(c.n * 1000) / 1000}` })),
        view: { xmin, xmax, ymin: -reach, ymax: reach },
      });
    },
  };
}

async function ineq(v) {
  const { l, op, r } = splitRel(E(v.q));
  if (op === '=') throw new Error('Use < , > , ≤ or ≥. For an equation use the quadratic or equation wizards.');
  const L = await norm(l), R = await norm(r || '0');
  const [LT, RT] = await Promise.all([L, R].map(texOf));
  const steps = [];
  steps.push({ title: 'The inequality', blocks: [`${LT} ${opTex[op]} ${RT}`], text: `${L} ${op} ${R}` });
  const g = await norm(`normal((${L})-(${R}))`);
  const gT = await texOf(g);
  const sa = await signAnalysis(g, op);
  const trap = sa.poles.length ? await crossTrap(sa, g, op) : null;
  if (trap) steps.push(trap);
  steps.push({
    title: 'Bring everything to one side',
    link: trap ? 'So never multiply by something whose sign we do not know. Subtract instead.' : 'Compare with 0: then only the sign of one expression matters.',
    note: sa.poles.length ? 'Move all terms to the left and combine them into a single fraction.' : 'Move all terms to the left.',
    blocks: [R === '0' ? `${gT} ${opTex[op]} 0` : `${LT} - ${wrap(RT)} ${opTex[op]} 0 ${BS}Rightarrow ${gT} ${opTex[op]} 0`], text: `${g} ${op} 0`,
  });
  const numF = await norm(`factor(${sa.num})`), denF = isZ(await norm(`degree(${sa.den},x)`)) ? null : await norm(`factor(${sa.den})`);
  steps.push({
    title: denF ? 'Factorise the numerator and the denominator' : 'Factorise',
    link: 'The sign of a product or quotient follows from the signs of its factors, so find the factors.',
    blocks: [`${denF ? `${BS}frac{${await texOf(numF)}}{${await texOf(denF)}}` : await texOf(numF)} ${opTex[op]} 0`], text: `numerator ${numF}; denominator ${denF || '1'}`,
  });
  const critLines = [];
  for (const c of sa.crit) critLines.push(`x = ${await texOf(c.s)}${BS}quad ${c.kind === 'zero' ? text('(numerator = 0, the expression is 0)') : text('(denominator = 0, not allowed)')}`);
  steps.push({
    title: 'The critical values', link: 'A factor changes sign only where it is zero.', note: 'So the expression can only change sign where the numerator is 0 or the denominator is 0.',
    blocks: [sa.crit.length ? lines(critLines) : text('There are no real critical values, so the expression has the same sign for every x.')], text: `critical values ${sa.crit.map((c) => c.s).join(', ') || 'none'}`,
  });
  const line = v.method === 'line';
  let chart = null;
  if (line) {
    chart = await buildChart(sa, g, op);
    steps.push({
      title: 'Sign chart on the number line',
      link: 'Between two neighbouring critical values no factor changes sign.',
      note: 'Mark the critical values on a number line. For each factor write + or − in every interval (0 where the factor is 0, ✕ where the denominator is 0). Multiply the signs down each column to get the sign of the whole expression.',
      blocks: [], text: sa.pieces.map((p) => (p.sg > 0 ? '+' : '-')).join(' '),
      widget: (w) => numberLine(w, chart, { factors: true, solution: false }),
    });
  } else {
    const rows = [];
    for (const p of sa.pieces) {
      const lo = p.a.n === -Infinity ? `-${BS}infty` : await texOf(p.a.s), hi = p.b.n === Infinity ? BS + 'infty' : await texOf(p.b.s);
      const sgn = p.sg > 0 ? color(GREEN, '+') : p.sg < 0 ? color(ORANGE, '-') : '0';
      rows.push(`${lo} < x < ${hi}${BS}quad &${BS}text{try } x = ${await texOf(p.tp)}:${BS}quad g = ${await texOf(p.val)}${BS}quad ${sgn}`);
    }
    steps.push({
      title: 'Test a value in each interval', link: 'Between two neighbouring critical values the sign cannot change, so one test value speaks for the whole interval.', note: 'Choose any x inside each interval and look only at the sign of the result.',
      blocks: [`${BS}begin{aligned}${rows.map((x) => x.replace('&', '&')).join(` ${BS}${BS} `)}${BS}end{aligned}`], text: sa.pieces.map((p) => (p.sg > 0 ? '+' : '-')).join(' '),
    });
  }
  const setT = setTex(sa.set);
  const edgeNote = [];
  if (op === '<=' || op === '>=') edgeNote.push('Zeros of the numerator are included because the inequality allows equality.');
  if (sa.poles.length) edgeNote.push('Values that make the denominator 0 are never included.');
  steps.push({
    title: `Choose the intervals where the expression is ${opWord[op]}`, link: `The inequality asks where the expression is ${opWord[op]}.`, note: edgeNote.join(' '),
    blocks: [`x ${BS}in ${color(GREEN, setT)}`], text: `x in ${sa.set.map((iv) => `${iv.loC ? '[' : '('}${iv.loT},${iv.hiT}${iv.hiC ? ']' : ')'}`).join(' U ') || 'empty'}`,
    ...(line ? { widget: (w) => numberLine(w, chart, { factors: false, solution: true }) } : {}),
  });
  steps.push(await signGraph(sa, g, op));
  // check the original inequality at the test points and at the end points
  let ok = true;
  const probes = [...sa.pieces.map((p) => p.tp), ...sa.crit.map((c) => c.s)];
  for (const pr of probes) {
    const xn = await numOf(pr);
    const lhs = await numOf(`subst(${L},x=${pr})`), rhs = await numOf(`subst(${R},x=${pr})`);
    if (!Number.isFinite(lhs) || !Number.isFinite(rhs)) { if (member(sa.set, xn)) ok = false; continue; }
    const truth = op === '<' ? lhs < rhs - 1e-9 : op === '>' ? lhs > rhs + 1e-9 : op === '<=' ? lhs <= rhs + 1e-9 : lhs >= rhs - 1e-9;
    if (truth !== member(sa.set, xn)) ok = false;
  }
  steps.push({ title: 'Check', link: 'Test the answer against the inequality as it was first written.', note: 'The original inequality is tested at one value in every interval and at every critical value.', blocks: [ok ? `${text('The solution set agrees with the original inequality ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')], text: ok ? 'check ok' : 'check failed' });
  // two columns
  const find = (re) => steps.find((st) => re.test(st.title));
  const [given, trapStep, bring, factor, crit, signs, choose, graph, check] = [
    steps[0], find(/^A trap/), find(/^Bring/), find(/^Factorise/), find(/^The critical/), find(/^(Sign chart|Test a value)/), find(/^Choose/), find(/^Graph/), find(/^Check/)];
  return [
    mainLine('The inequality', given.blocks, '', given.text),
    ...(trapStep ? [sideStep(trapStep)] : []),
    sideStep(bring),
    mainLine('Compare with 0', [`${gT} ${opTex[op]} 0`], 'One expression, compared with 0', bring.text),
    // a second main line only when factorising changes what is written
    ...(factor.blocks[0] === `${gT} ${opTex[op]} 0` ? [] : [sideStep(factor),
    mainLine('In factors', factor.blocks, 'Now the signs of the factors decide', factor.text)]),
    sideStep(crit), sideStep(signs),
    mainLine('The solution set', choose.blocks, `Take where the expression is ${opWord[op]}`, choose.text),
    ...(choose.widget ? [sideStep({ title: 'On the number line', blocks: [], widget: choose.widget, text: choose.text })] : []),
    sideStep(graph), sideStep(check),
  ];
}

// ---- modulus ---------------------------------------------------------------------------------------------------
/** positions of abs(...) calls in Giac text */
function findAbs(s) {
  const out = [];
  for (let i = 0; i < s.length; i++) {
    if (s.startsWith('abs(', i) && (i === 0 || !/[A-Za-z_]/.test(s[i - 1]))) {
      let d = 0, j = i + 3;
      for (; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')') { d--; if (d === 0) break; } }
      out.push({ start: i, end: j + 1, inner: s.slice(i + 4, j) });
      i = j;
    }
  }
  return out;
}
const replaceAbs = (s, list, sign) => { let out = s; for (const a of [...list].sort((p, q) => q.start - p.start)) out = out.slice(0, a.start) + (sign > 0 ? `(${a.inner})` : `(-(${a.inner}))`) + out.slice(a.end); return out; };

async function modulus(v) {
  const { l, op, r } = splitRel(E(v.q));
  const whole = `${l}${op}${r}`;
  const found = findAbs(whole);
  if (!found.length) throw new Error('Put the expression inside modulus bars, for example |2x − 1| = x + 3.');
  const inners = [...new Set(found.map((a) => a.inner))];
  if (inners.length > 1) throw new Error('This wizard handles one modulus expression at a time.');
  const A = await norm(inners[0]);
  const AT = await texOf(A);
  const [lAbs, rAbs] = [findAbs(l), findAbs(r)];
  const case1 = { L: await norm(replaceAbs(l, lAbs, 1)), R: await norm(replaceAbs(r, rAbs, 1)) };
  const case2 = { L: await norm(replaceAbs(l, lAbs, -1)), R: await norm(replaceAbs(r, rAbs, -1)) };
  const origL = await norm(l), origR = await norm(r || '0');
  const steps = [];
  steps.push({ title: 'The relation', blocks: [`${await texOf(origL)} ${opTex[op]} ${await texOf(origR)}`], text: `${origL} ${op} ${origR}` });
  steps.push({
    title: 'Split into two cases', note: `|A| = A when A ≥ 0 and |A| = −A when A < 0. Here A = ${A.replace(/\*/g, '')}.`,
    blocks: [`${BS}left|${AT}${BS}right| = ${BS}begin{cases}${AT} & ${BS}text{if } ${AT} ${BS}ge 0 ${BS}${BS} -${wrap(AT)} & ${BS}text{if } ${AT} < 0${BS}end{cases}`], text: `cases A>=0 and A<0 (A=${A})`,
  });
  const solveCase = async (c, cond, name) => {
    const rel = `${await texOf(c.L)} ${opTex[op]} ${await texOf(c.R)}`;
    const g = await norm(`normal((${c.L})-(${c.R}))`);
    let set, listing;
    if (op === '=') {
      const roots = await realRoots(g);
      const okr = roots.filter((x) => (cond === '>=' ? x.n >= -1e-9 : x.n < -1e-9) ? true : true);
      set = null; listing = roots;
      void okr;
    } else {
      const sa = await signAnalysis(g, op);
      set = sa.set;
    }
    return { rel, g, set, listing, name };
  };
  const c1 = await solveCase(case1, '>=', 'Case 1'), c2 = await solveCase(case2, '<', 'Case 2');
  // conditions A >= 0 and A < 0 as interval sets
  const condPos = await signAnalysis(A, '>='), condNeg = await signAnalysis(A, '<');
  const rootsOnCond = async (c, condSet) => {
    const keep = [], drop = [];
    for (const x of c.listing) (member(condSet, x.n) ? keep : drop).push(x);
    return { keep, drop };
  };
  let finalSet = null, finalRoots = null;
  if (op === '=') {
    const k1 = await rootsOnCond(c1, condPos.set), k2 = await rootsOnCond(c2, condNeg.set);
    const show = async (k) => `${k.keep.length ? k.keep.map((x) => `x = ${x.s}`).join(', ') : 'none'}${k.drop.length ? `   (rejected: ${k.drop.map((x) => x.s).join(', ')})` : ''}`;
    steps.push({
      title: 'Case 1', note: 'Solve with |A| = A, then keep only the answers that satisfy the condition.',
      blocks: [`${c1.rel}`, `${c1.listing.length ? c1.listing.map((x) => `x = ${x.s}`).join(`,${BS}quad `) : text('no real solution')}`, `${text(k1.drop.length ? `Rejected: ${k1.drop.map((x) => x.s).join(', ')} is not in ` : k1.keep.length ? 'It satisfies ' : 'No answer in ')}${ineqTex(condPos.set)}${k1.drop.length ? '' : text(' ✓')}`], text: `case 1: ${await show(k1)}`,
    });
    steps.push({
      title: 'Case 2', note: 'Solve with |A| = −A, then keep only the answers that satisfy the condition.',
      blocks: [`${c2.rel}`, `${c2.listing.length ? c2.listing.map((x) => `x = ${x.s}`).join(`,${BS}quad `) : text('no real solution')}`, `${text(k2.drop.length ? `Rejected: ${k2.drop.map((x) => x.s).join(', ')} is not in ` : k2.keep.length ? 'It satisfies ' : 'No answer in ')}${ineqTex(condNeg.set)}${k2.drop.length ? '' : text(' ✓')}`], text: `case 2: ${await show(k2)}`,
    });
    finalRoots = sortUniq([...k1.keep, ...k2.keep]);
    steps.push({ title: 'The solutions', blocks: [finalRoots.length ? finalRoots.map((x) => `x = ${color(GREEN, '__X__')}`).join(`,${BS}quad `) : text('There is no solution.')].map((b) => b), text: finalRoots.length ? finalRoots.map((x) => `x=${x.s}`).join(' or ') : 'no solution' });
    steps[steps.length - 1].blocks = [finalRoots.length ? (await Promise.all(finalRoots.map(async (x) => `x = ${color(GREEN, await texOf(x.s))}${await approx4(x.s)}`))).join(`,${BS}quad `) : text('There is no solution.')];
  } else {
    const s1 = intersect(c1.set, condPos.set), s2 = intersect(c2.set, condNeg.set);
    steps.push({
      title: 'Case 1', note: 'Solve with |A| = A, then keep only the values this case allows.',
      blocks: [`${c1.rel}`, `${text('This gives ')}${ineqTex(c1.set)}`, `${text('This case needs ')}${ineqTex(condPos.set)}`, `${text('So here: ')}${ineqTex(s1)}`], text: 'case 1',
    });
    steps.push({
      title: 'Case 2', note: 'Solve with |A| = −A, then keep only the values this case allows.',
      blocks: [`${c2.rel}`, `${text('This gives ')}${ineqTex(c2.set)}`, `${text('This case needs ')}${ineqTex(condNeg.set)}`, `${text('So here: ')}${ineqTex(s2)}`], text: 'case 2',
    });
    finalSet = union([s1, s2]);
    steps.push({ title: 'Combine the two cases', blocks: [color(GREEN, ineqTex(finalSet))], text: `x in ${finalSet.map((iv) => `${iv.loC ? '[' : '('}${iv.loT},${iv.hiT}${iv.hiC ? ']' : ')'}`).join(' U ') || 'empty'}` });
  }
  if (v.method === 'line') {
    // number-line view: regions cut at the zeros of A, the form of |A| in each region, and the solution line
    const pcs = condPos.pieces, zcrit = [];
    for (const z of condPos.crit) zcrit.push({ tex: await texOf(z.s), kind: z.kind, n: z.n });
    const marks = {}; zcrit.forEach((c, i) => { marks[i] = c.kind === 'pole' ? 'x' : '0'; });
    const solTexts = [];
    for (const p of pcs) {
      const pos = p.sg > 0;
      if (op === '=') {
        const rs = (pos ? c1 : c2).listing.filter((x) => x.n > p.a.n + 1e-9 && x.n < p.b.n - 1e-9);
        const tx = []; for (const x of rs) tx.push(`x = ${await texOf(x.s)}`);
        solTexts.push(tx.length ? tx.join(', ') : BS + 'varnothing');
      } else {
        const iv = { lo: p.a.n, hi: p.b.n, loC: pos, hiC: pos, loT: p.a.s, hiT: p.b.s };
        solTexts.push(ineqTex(intersect(pos ? c1.set : c2.set, [iv])));
      }
    }
    const regionChart = {
      crit: zcrit,
      rows: [
        { tex: AT, signs: pcs.map((p) => p.sg), marks },
        { tex: BS + 'left|' + AT + BS + 'right| =', texts: pcs.map((p) => (p.sg > 0 ? AT : `-${wrap(AT)}`)), marks: {} },
        { tex: BS + 'text{solution}', texts: solTexts, marks: {} },
      ],
    };
    steps.splice(steps.length - (op === '=' ? 1 : 1), 0, {
      title: 'Number line: the regions', note: 'Mark where A = 0. In each region the modulus is replaced by A (where A is positive) or by −A (where A is negative), and the relation is solved inside that region only.',
      blocks: [], text: 'regions on the number line', widget: (w) => numberLine(w, regionChart, { factors: true, solution: false }),
    });
    const fin = [];
    if (op === '=') for (const x of finalRoots) fin.push({ n: x.n, s: x.s });
    else for (const iv of finalSet) { if (Number.isFinite(iv.lo)) fin.push({ n: iv.lo, s: iv.loT }); if (Number.isFinite(iv.hi)) fin.push({ n: iv.hi, s: iv.hiT }); }
    const pts = sortUniq(fin);
    const tpts = pts.map((_, j) => (j === 0 ? pts[0].n - 1 : (pts[j - 1].n + pts[j].n) / 2)).concat(pts.length ? [pts[pts.length - 1].n + 1] : [0]);
    const finChart = { crit: [], solution: { tex: 'x', seg: tpts.map((x) => op !== '=' && member(finalSet, x)), dot: pts.map((q) => (op === '=' ? true : member(finalSet, q.n))) } };
    for (const q of pts) finChart.crit.push({ tex: await texOf(q.s), kind: 'zero', n: q.n });
    steps[steps.length - 1].widget = (w) => numberLine(w, finChart, { factors: false, solution: true });
    const solStep = steps[steps.length - 1];
    steps.splice(steps.length - 1, 1); steps.push(solStep);
  }
  // check at sample points
  let ok = true;
  const samples = [-7.5, -3.3, -2, -1, -0.5, 0, 0.5, 1, 1.5, 2, 3, 4.5, 6.7, 10];
  for (const x of samples) {
    const lhs = await numOf(`subst(${origL},x=${x})`), rhs = await numOf(`subst(${origR},x=${x})`);
    if (!Number.isFinite(lhs) || !Number.isFinite(rhs)) continue;
    const truth = op === '<' ? lhs < rhs - 1e-9 : op === '>' ? lhs > rhs + 1e-9 : op === '<=' ? lhs <= rhs + 1e-9 : op === '>=' ? lhs >= rhs - 1e-9 : Math.abs(lhs - rhs) < 1e-9;
    const inSol = op === '=' ? finalRoots.some((q) => Math.abs(q.n - x) < 1e-9) : member(finalSet, x);
    if (truth !== inSol) ok = false;
  }
  if (op === '=') for (const q of finalRoots) { const lhs = await numOf(`subst(${origL},x=${q.s})`), rhs = await numOf(`subst(${origR},x=${q.s})`); if (Math.abs(lhs - rhs) > 1e-7) ok = false; }
  steps.push({ title: 'Check', note: op === '=' ? 'Each answer is put back into the original equation.' : 'The original relation is tested at sample values.', blocks: [ok ? `${text('Agrees with the original relation ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')], text: ok ? 'check ok' : 'check failed' });
  // two columns
  const [given, split, case1Step, case2Step] = steps;
  const check = steps[steps.length - 1], end = steps[steps.length - 2], between = steps.slice(4, -2);
  // the conditions as ranges of x, and each case written with the bracket still showing what replaced the modulus
  const range1 = ineqTex(condPos.set), range2 = ineqTex(condNeg.set);
  const written = async (sign) => `${await texOf(replaceAbs(l, lAbs, sign))} ${opTex[op]} ${await texOf(replaceAbs(r || '0', rAbs, sign))}`;
  const [w1, w2] = [await written(1), await written(-1)];
  // each condition worked out line by line:  2x + 1 >= 0,  2x >= -1,  x >= -1/2
  const linear = (await norm(`diff(${A},x,2)`)) === '0' && (await norm(`diff(${A},x)`)) !== '0';
  const condition = async (rel, range) => {
    const sym = rel === '>=' ? `${BS}ge` : '<';
    if (!linear) return `${AT} ${sym} 0 ${BS}quad ${BS}Rightarrow ${BS}quad ${range}`;
    const a = await norm(`coeff(${A},x,1)`), b = await norm(`coeff(${A},x,0)`);
    const rows = [`${AT} &${sym} 0`];
    if (b !== '0' && a !== '1') rows.push(`${await texOf(`(${a})*x`)} &${sym} ${await texOf(await norm(`-(${b})`))}`);
    const same = b === '0' && a === '1';
    if (!same) rows.push(`${range.replace(/^x\s*(\\ge|\\le|<|>)/, 'x &$1')}`);
    const turned = (await numOf(a)) < 0 ? ` ${BS}quad ${text('(dividing by a negative turns the sign round)')}` : '';
    return `${lines(rows)}${turned}`;
  };
  const [work1, work2] = [await condition('>=', range1), await condition('<', range2)];
  const out = [
    mainLine('The relation', given.blocks, '', given.text),
    sideStep({
      ...split, note: 'A modulus keeps a positive number and changes the sign of a negative one. So first ask where the inside is positive.',
      blocks: [split.blocks[0], work1, work2],
    }),
    mainLine('Two cases', [lines([
      `&${BS}text{Case 1: } ${range1} &&${BS}quad ${w1}`,
      `&${BS}text{Case 2: } ${range2} &&${BS}quad ${w2}`,
    ])], 'Replace the modulus, one case at a time', 'two cases'),
    sideStep(case1Step), sideStep(case2Step), ...between.map(sideStep),
    mainLine(op === '=' ? 'The solutions' : 'The solution set', end.blocks, 'Put the two cases together', end.text),
    ...(end.widget ? [sideStep({ title: 'On the number line', blocks: [], widget: end.widget, text: end.text })] : []),
    sideStep(check),
  ];
  return out.map((st) => ({ ...st, blocks: st.blocks.map(noDot) }));
}

// ---- exponential and logarithmic equations -----------------------------------------------------------------------
// Two columns: the MAIN lines are the equation as a student would write it down; each SIDE step is the work (an index
// law, a substitution, a quadratic, a check) that turns one main line into the next. A step carries lane: 'main' | 'side'.
const main = (title, blocks, text, link = '') => ({ lane: 'main', title, blocks, text, link });
const side = (title, blocks, text, note = '') => ({ lane: 'side', title, blocks, text, note, link: title });
const noDot = (t) => t.replace(new RegExp('([0-9]) *' + BS + BS + 'cdot *x(?![A-Za-z])', 'g'), '$1x');
const tick = (ok) => (ok ? color(GREEN, BS + 'checkmark') : color(ORANGE, BS + 'times'));
const round4 = (n) => (Math.abs(n) < 5e-9 ? 0 : Math.round(n * 10000) / 10000);

/** the powers b^(...) / exp(...) written in the equation, as { base, exp } (Giac text) */
function findPowers(s) {
  const out = [];
  const re = /exp\(|(\d+(?:\.\d+)?|\be|\(\d+\/\d+\))\^/g;
  let m;
  while ((m = re.exec(s))) {
    const isExp = m[0] === 'exp(';
    const base = isExp ? 'e' : m[1].replace(/[()]/g, '');
    let k = m.index + m[0].length - (isExp ? 1 : 0), arg;
    if (s[k] === '(') {
      let d = 0, t = k;
      for (; t < s.length; t++) { if (s[t] === '(') d++; else if (s[t] === ')' && --d === 0) break; }
      arg = s.slice(k + 1, t);
    } else arg = (/^-?[A-Za-z0-9.]+/.exec(s.slice(k)) || [''])[0];
    if (/\bx\b/.test(arg.replace(/(\d)x/g, '$1 x')) && !out.some((q) => q.base === base && q.exp === arg)) out.push({ base, exp: arg });
  }
  return out;
}

/** solve  poly = 0  in the letter v : real roots as [{ s, n }] */
async function rootsIn(g, v) {
  const out = [];
  for (const t of listItems(await giac(`solve(${g}=0,${v})`))) {
    if (!t || cpx(t)) continue;
    const ex = await norm(t.replace(new RegExp(`^${v}=`), ''));
    out.push({ s: ex, n: await numOf(ex) });
  }
  return out.sort((a, b) => a.n - b.n);
}

/** the working that solves a polynomial equation in v: factors if they help, the formula if a quadratic does not factorise */
async function polyWorking(g, v, roots) {
  const out = [];
  const deg = Number(await degreeOf(g, v));
  const fac = String(await giac(`factor(${g})`)).trim();
  if (deg >= 2 && /\)\s*\*|\*\s*\(|\)\^/.test(fac)) out.push(`${await texOf(fac)} = 0`);
  else if (deg === 2) {
    const [a, b, c] = await Promise.all([2, 1, 0].map((k) => norm(`coeff(${g},${v},${k})`)));
    const D = await norm(`(${b})^2-4*(${a})*(${c})`);
    out.push(`b^{2} - 4ac = ${await texOf(D)}`);
    if ((await numOf(D)) >= 0) out.push(`${v} = ${BS}frac{-b ${BS}pm ${BS}sqrt{b^{2}-4ac}}{2a}`);
    else out.push(text('negative, so there is no real root'));
  }
  for (const r of roots) out.push(`${v} = ${await texOf(r.s)}`);
  return out.length ? out : [text('no real root')];
}

async function explogLog(v, s) {
  const steps = [];
  const base10 = /log10\(/.test(s);
  if (base10 && /(^|[^A-Za-z_])ln\(/.test(s)) throw new Error('Use one kind of logarithm in the equation: all ln, or all log.');
  // The laws of logarithms are the same in every base, so the algebra is done with ln and shown as log (base 10).
  // The numbers (solving and checking) use the true value  log A = ln A / ln 10.
  const asLn = s.replace(/log10\(/g, 'ln(');
  const truth = s.replace(/log10\(/g, '(1/ln(10))*ln(');
  const [L, R] = await Promise.all(asLn.split('=').map(norm));
  const [Lv, Rv] = await Promise.all(truth.split('=').map(norm));
  const e = `(${Lv})-(${Rv})`;
  const named = (t) => (base10 ? t.split(`${BS}ln`).join(`${BS}log_{10}`) : t);
  const logTex = async (g) => named(await texOf(g));
  const args = [];
  for (const src of [L, R]) {
    const re = /ln\(/g;
    let m;
    while ((m = re.exec(src))) {
      let d = 0, j = m.index + m[0].length - 1;
      for (; j < src.length; j++) { if (src[j] === '(') d++; else if (src[j] === ')') { d--; if (d === 0) break; } }
      args.push(src.slice(m.index + m[0].length, j));
    }
  }
  let dom = [{ lo: -Infinity, hi: Infinity, loC: false, hiC: false, loT: '-' + INF.s, hiT: INF.s }];
  const domLines = [];
  for (const a of [...new Set(args)]) {
    const an = await norm(a);
    const set = (await signAnalysis(an, '>')).set;
    dom = intersect(dom, set);
    domLines.push(`${await texOf(an)} > 0 ${BS}Rightarrow x ${BS}in ${setTex(set)}`);
  }
  const [rawL, rawR] = asLn.split('=');
  const first = `${await logTex(rawL)} = ${await logTex(rawR)}`;
  steps.push(main('The equation', [first], `${L} = ${R}`));
  steps.push(side('The domain first', [...domLines, `${text('so ')}x ${BS}in ${color(PURPLE, setTex(dom))}`], 'domain', 'A logarithm only exists for a positive number.'));

  // Numbers standing beside the logarithms must be taken out first: collecting them with the logs would turn
  // 1 into a logarithm to base e, which is wrong for a base-10 equation.
  const numberPart = async (g) => {
    let flat = g;
    for (let at = flat.indexOf('ln('); at >= 0; at = flat.indexOf('ln(')) {
      let d = 0, j = at + 2;
      for (; j < flat.length; j++) { if (flat[j] === '(') d++; else if (flat[j] === ')' && --d === 0) break; }
      flat = `${flat.slice(0, at)}0${flat.slice(j + 1)}`;
    }
    return norm(flat);
  };
  const collect = async (g) => String(await giac(`lncollect(${g})`)).trim();
  const kl = await numberPart(L), kr = await numberPart(R);
  let cl, cr;
  if (kl === '0' && kr === '0') { cl = await collect(L); cr = await collect(R); }
  else {                                              // logs to the left, numbers to the right
    cl = await collect(await norm(`((${L})-(${kl}))-((${R})-(${kr}))`));
    cr = await norm(`(${kr})-(${kl})`);
  }
  const collected = `${await logTex(cl)} = ${await logTex(cr)}`;
  steps.push(main('One logarithm on each side', [collected], `${cl} = ${cr}`, 'Use the laws of logarithms'));

  // ln A = ln B  ->  A = B ;   ln A = c  ->  A = e^c  (10^c for base 10)
  const inside = (g) => { const m = /^ln\((.*)\)$/.exec(g); return m ? { a: m[1] } : null; };
  const power = async (c) => ({ g: base10 ? `10^(${c})` : `exp(${c})`, tex: !base10 && String(c) === '1' ? 'e' : `${base10 ? '10' : 'e'}^{${await texOf(c)}}` });
  const powerWhy = base10 ? 'log A = c means A = 10ᶜ.' : 'ln A = c means A = eᶜ.';
  const a = inside(cl), b = inside(cr);
  let A = null, B = null, why = '', shown = null;
  if (a && b) { A = a.a; B = b.a; why = 'Equal logarithms have equal arguments.'; }
  else if (a && !/ln|x/.test(cr)) { A = a.a; const p = await power(cr); B = p.g; shown = p.tex; why = powerWhy; }
  else if (b && !/ln|x/.test(cl)) { A = b.a; const p = await power(cl); B = p.g; shown = p.tex; why = powerWhy; }
  const sols = await rootsIn(e, 'x');
  if (A !== null) {
    const AT = await texOf(A), BT = shown || (await texOf(B));
    steps.push(side('Remove the logarithms', [`${AT} = ${BT}`], 'remove logs', why));
    steps.push(main('Without logarithms', [`${AT} = ${BT}`], `${A} = ${B}`, 'Now it is an ordinary equation'));
    const g = await norm(`expand((${A})-(${B}))`);
    steps.push(side('Solve it', [`${await texOf(g)} = 0`, ...(await polyWorking(g, 'x', await rootsIn(g, 'x')))], 'solve'));
  } else steps.push(side('Solve', sols.length ? await Promise.all(sols.map(async (x) => `x = ${await texOf(x.s)}`)) : [text('no real solution')], 'solve'));

  const all = A !== null ? await rootsIn(await norm(`expand((${A})-(${B}))`), 'x') : sols;
  const listTex = async (xs) => (await Promise.all(xs.map(async (x) => `x = ${await texOf(x.s)}`))).join(`${BS}quad ${text('or')}${BS}quad `);
  steps.push(main('The candidates', [all.length ? await listTex(all) : text('no real solution')], all.map((x) => `x=${x.s}`).join(' or ') || 'none', 'These are only candidates'));
  const keep = all.filter((x) => member(dom, x.n));
  const verdict = await Promise.all(all.map(async (x) => `x = ${await texOf(x.s)}${BS}quad ${member(dom, x.n) ? color(GREEN, text('in the domain ✓')) : color(ORANGE, text('rejected: not in the domain'))}`));
  steps.push(side('Are they in the domain?', verdict.length ? verdict : [text('nothing to check')], 'domain check'));
  const decimalList = async (xs) => (await Promise.all(xs.map(async (x) => `x = ${color(GREEN, await texOf(x.s))}${await approx4(x.s)}`))).join(`${BS}quad ${text('or')}${BS}quad `);
  steps.push(main('The solution', [keep.length ? await decimalList(keep) : text('There is no solution.')], keep.length ? keep.map((x) => `x=${x.s}`).join(' or ') : 'no solution', 'Keep only what the domain allows'));
  const checks = [];
  for (const x of keep) {
    const l = await numOf(`subst(${Lv},x=${x.s})`), r = await numOf(`subst(${Rv},x=${x.s})`);
    checks.push(`x = ${await texOf(x.s)}:${BS}quad ${text('LHS')} = ${round4(l)},${BS};${text('RHS')} = ${round4(r)}${BS}quad ${tick(Math.abs(l - r) < 1e-7)}`);
  }
  steps.push(side('Check in the original equation', checks.length ? checks : [text('nothing to check')], 'check'));
  return steps;
}

async function explog(v) {
  // log with a subscript 10 arrives as logb(A,10): the same as log10(A)
  const s = E(v.q).replace(/logb\(((?:[^()]|\([^()]*\))*),10\)/g, 'log10($1)');
  if (s.includes('logb(')) throw new Error('Use ln or log (base 10); other bases are not handled yet.');
  const i = s.indexOf('=');
  if (i < 0) throw new Error('Type an equation, for example 2^(x+1) = 5  or  ln(x) + ln(x-2) = ln(3).');
  if (/(^|[^A-Za-z_])(ln|log10|logb|log)\(/.test(s)) return explogLog(v, s);
  const L = await norm(s.slice(0, i)), R = await norm(s.slice(i + 1));

  const e = `(${L})-(${R})`;
  const powers = findPowers(s);
  const bases = new Set(powers.map((q) => q.base));
  if (bases.size !== 1) throw new Error('Use an equation with one base, such as 2^(2x) − 5·2^x + 4 = 0, 3^(x+1) = 7 or e^(2x) = 5.');
  const base = [...bases][0];
  const bG = base === 'e' ? 'exp(1)' : base;
  const bT = base === 'e' ? 'e' : await texOf(base);
  const uT = `${bT}^{x}`;
  const U = color(ORANGE, 'u');
  const poly = await norm(`expand(simplify(subst(${e},x=ln(u)/ln(${bG}))))`);
  if (/ln|exp|\bx\b/.test(poly)) throw new Error('Could not turn this into an equation in u. Try writing each power with the same base.');
  const polyT = await texOf(poly);

  const steps = [];
  const rawL = s.slice(0, i), rawR = s.slice(i + 1);
  steps.push(main('The equation', [noDot(`${await texOf(rawL)} = ${await texOf(rawR)}`)], `${L} = ${R}`));

  // index laws: write every power in terms of base^x
  const laws = [];
  for (const q of powers) {
    const k = await norm(`coeff(${q.exp},x,1)`), c = await norm(`coeff(${q.exp},x,0)`);
    if (!isRat(k) || !isRat(c) || (k === '1' && c === '0')) continue;
    const eT = noDot(await texOf(q.exp));
    const power = k === '1' ? color(ORANGE, uT) : `(${color(ORANGE, uT)})^{${await texOf(k)}}`;
    const factor = c === '0' ? '' : `${bT}^{${await texOf(c)}}${BS}cdot `;
    const value = c === '0' || base === 'e' ? '' : ` = ${await texOf(await norm(`(${bG})^(${c})`))}${BS}cdot ${power}`;
    laws.push(`${bT}^{${eT}} = ${factor}${power}${value}`);
  }
  const rule = color(GRAY, 'a^{m+n} = a^{m}a^{n}\\qquad a^{mn} = (a^{m})^{n}');
  steps.push(side('Index laws', laws.length ? [rule, ...laws] : [`${text('every power is already ')}${color(ORANGE, uT)}`], 'index laws', ''));
  const rewritten = subTex(polyT, 'u', color(ORANGE, uT));
  steps.push(main(`Everything in terms of ${base}ˣ`, [`${rewritten} = 0`], `${poly} = 0 with u = ${base}^x`, 'Rewrite with the same power everywhere'));

  steps.push(side('Substitute', [`${text('Let ')}${U} = ${color(ORANGE, uT)}`, `${U} > 0 ${BS}quad ${text(`because a power of ${base} is always positive`)}`], `u = ${base}^x`, 'One repeated expression: give it a single letter.'));
  const uPoly = subTex(polyT, 'u', U).split(`${BS}left(${U}${BS}right)`).join(U);
  steps.push(main('The equation in u', [`${uPoly} = 0`], `${poly} = 0`, 'Replace it by u'));

  const us = await rootsIn(poly, 'u');
  const pos = us.filter((q) => q.n > 1e-12);
  const working = await polyWorking(poly, 'u', []);
  const verdicts = await Promise.all(us.map(async (q) => `u = ${await texOf(q.s)}${BS}quad ${q.n > 1e-12 ? color(GREEN, BS + 'checkmark') : color(ORANGE, text('rejected: u must be positive'))}`));
  const solveTitle = Number(await degreeOf(poly, 'u')) === 1 ? 'Make u the subject' : 'Solve for u';
  steps.push(side(solveTitle, [...working.filter((w) => w !== text('no real root')), ...(verdicts.length ? verdicts : [text('there is no real value of u')])], `u = ${us.map((q) => q.s).join(', ') || 'none'}`));

  if (!pos.length) {
    steps.push(main('No real solution', [color(ORANGE, text('The equation has no real solution.'))], 'no solution', 'No value of u survives'));
    steps.push(side('Why', [`${color(ORANGE, uT)} > 0 ${BS}text{ for every real } x`], 'check'));
    return steps;
  }
  const uTexes = await Promise.all(pos.map((q) => texOf(q.s)));
  const or = `${BS}quad ${text('or')}${BS}quad `;
  steps.push(main('Back to x', [uTexes.map((t) => `${color(ORANGE, uT)} = ${t}`).join(or)], pos.map((q) => `${base}^x = ${q.s}`).join(' or '), 'u was only a helper: put the power back'));

  const xs = [], how = [];
  for (let k = 0; k < pos.length; k++) {
    const q = pos[k];
    const x = await norm(`ln(${q.s})/ln(${bG})`);
    const exact = await norm(`simplify(ln(${q.s})/ln(${bG}))`);
    const xv = isRat(exact) ? exact : x;
    xs.push({ s: xv, n: await numOf(x) });
    if (isRat(xv)) how.push(`${uTexes[k]} = ${bT}^{${await texOf(xv)}} ${BS}Rightarrow x = ${await texOf(xv)}`);
    else how.push(`x${base === 'e' ? '' : `${BS}ln ${bT}`} = ${BS}ln ${wrap(uTexes[k])} ${BS}Rightarrow x = ${await texOf(xv)} ${BS}approx ${sf4(await numOf(x))}`);
  }
  const allRat = xs.every((x) => isRat(x.s));
  steps.push(side(allRat ? 'Same base, so equal indices' : 'Take logarithms', how, 'find x', allRat ? '' : 'When the number is not an exact power of the base, take ln of both sides.'));
  const answer = (await Promise.all(xs.map(async (x) => `x = ${color(GREEN, await texOf(x.s))}${await approx4(x.s)}`))).join(or);
  steps.push(main('The solution', [answer], xs.map((x) => `x=${x.s}`).join(' or '), 'Collect the answers'));

  const checks = [];
  for (const x of xs) {
    const l = await numOf(`subst(${L},x=${x.s})`), r = await numOf(`subst(${R},x=${x.s})`);
    checks.push(`x = ${await texOf(x.s)}:${BS}quad ${text('LHS')} = ${round4(l)},${BS};${text('RHS')} = ${round4(r)}${BS}quad ${tick(Math.abs(l - r) < 1e-7)}`);
  }
  steps.push(side('Check in the original equation', checks, 'check'));
  return steps;
}

export const SPECS = {
  ineq: {
    title: 'Inequality  (sign analysis)',
    intro: 'Solves an inequality in x, polynomial or fraction: everything to one side, factorise, critical values, a sign test in every interval (or a number-line sign chart, your choice of method), and the solution in interval notation.',
    fields: [expr('q', 'Inequality', '(x + 1)/(x - 2) >= 3', 'Use < , > , ≤ or ≥'), sel('method', 'Method', [['table', 'Test a value in each interval'], ['line', 'Number line (sign chart)']], 'table')],
    example: { q: '(x+1)/(x-2) >= 3', method: 'line' },
    build: ineq,
  },
  modulus: {
    title: 'Modulus equation or inequality',
    intro: 'Solves a relation with one modulus expression by splitting into the two cases |A| = A (A ≥ 0) and |A| = −A (A < 0).',
    fields: [expr('q', 'Equation or inequality', '|2x - 1| = x + 3', 'Put the expression inside modulus bars; use = , < , > , ≤ or ≥'), sel('method', 'Show on a number line?', [['table', 'No, cases only'], ['line', 'Yes, number-line picture']], 'table')],
    example: { q: 'abs(2x-1)=x+3' },
    build: modulus,
  },
  expeq: {
    title: 'Exponential equation',
    intro: 'Same base: equate the indices. Different bases: take logarithms. A quadratic in a power: substitute u.',
    fields: [expr('q', 'Equation', '2^(x+1) = 8', 'e.g. 3^(x+1) = 7,   4^x = 2^(x+3),   2^(2x) − 5·2^x + 4 = 0')],
    example: { q: '2^(x+1)=8' },
    build: async (v) => {
      if (/(^|[^A-Za-z_])(ln|log10|logb|log)\(/.test(E(v.q))) throw new Error('This is a logarithmic equation. Use "Logarithmic equation" for it.');
      return exponentialSteps(v.q, explog);
    },
  },
  logeq: {
    title: 'Logarithmic equation',
    intro: 'State the domain, use the laws of logarithms, solve, and keep only the answers in the domain.',
    fields: [expr('q', 'Equation', 'ln(x) + ln(x-2) = ln(3)', 'e.g. log(x) + 1 = log(5x + 5),   ln(x + 1) = 2')],
    example: { q: 'ln(x)+ln(x-2)=ln(3)' },
    build: async (v) => {
      if (!/(^|[^A-Za-z_])(ln|log10|logb|log)\(/.test(E(v.q))) throw new Error('There is no logarithm here. Use "Exponential equation" or another type.');
      return explog(v);
    },
  },
  explog: {
    title: 'Exponential and logarithmic equations',
    intro: 'The equation stays on the left, line by line. Each index law or substitution is worked beside it, and its result becomes the next line.',
    fields: [expr('q', 'Equation', '2^(2x) - 5 * 2^x + 4 = 0', 'e.g. 3^(x+1) = 7,   e^(2x) = 5,   ln(x) + ln(x-2) = ln(3)')],
    example: { q: '2^(2x) - 5*2^x + 4 = 0' },
    build: explog,
  },
};

export const TESTS = [
  ['expeq', { q: '2^(x+1)=8' }], ['expeq', { q: '3^(x+1)=7' }], ['expeq', { q: '4^x=2^(x+3)' }], ['expeq', { q: '2^x=3^(x-1)' }], ['expeq', { q: 'exp(2*x)=5' }], ['expeq', { q: '2^(2*x)-5*2^x+4=0' }], ['expeq', { q: '2^x=-4' }], ['expeq', { q: '3^(x^2)=9^(x+4)' }], ['logeq', { q: 'ln(x)+ln(x-2)=ln(3)' }],
  ['ineq', { q: '(2*x-1)/(x+3) < 1' }], ['ineq', { q: '1/(x-1) > 1/(x+2)' }], ['ineq', { q: '(x-1)/(x^2+1) >= 0' }],
  ['ineq', { q: '(x+1)/(x-2) >= 3' }], ['ineq', { q: 'x^2 - x - 6 < 0' }], ['ineq', { q: 'x^3 - 4*x > 0' }], ['ineq', { q: '1/x <= 2' }], ['ineq', { q: 'x^2 + 1 > 0' }], ['ineq', { q: '(x+1)/(x-2) >= 3', method: 'line' }], ['ineq', { q: '-2*x^2 + 2 > 0', method: 'line' }], ['ineq', { q: 'x^3 - 4*x > 0', method: 'line' }], ['ineq', { q: 'x^2 + 1 > 0', method: 'line' }],
  ['modulus', { q: 'abs(2*x-1)=x+3' }], ['modulus', { q: 'abs(x-2)<3' }], ['modulus', { q: 'abs(x+1)>=2*x-3' }], ['modulus', { q: 'abs(x)=-2' }], ['modulus', { q: 'abs(x-2)<3', method: 'line' }], ['modulus', { q: 'abs(x+1)>=2*x-3', method: 'line' }], ['modulus', { q: 'abs(2*x-1)=x+3', method: 'line' }], ['modulus', { q: 'abs(x^2-4)>3', method: 'line' }], ['modulus', { q: 'abs(x)=-2', method: 'line' }],
  ['explog', { q: '2^(2*x)-5*2^x+4=0' }], ['explog', { q: '2^(2*x)-2^(x+1)-8=0' }], ['explog', { q: '2^(2*x)+2^(x+1)+4=0' }], ['explog', { q: 'log10(x)+1=log10(5*x+5)' }], ['explog', { q: 'log10(2*x)-1=0' }], ['explog', { q: 'ln(x)=1+ln(x-1)' }], ['explog', { q: 'logb(x,10)+logb(x-3,10)=1' }], ['explog', { q: 'ln(x+1)=2' }], ['explog', { q: '3^(x+1)=7' }], ['explog', { q: 'exp(2*x)=5' }],
  ['explog', { q: 'ln(x)+ln(x-2)=ln(3)' }], ['explog', { q: 'log10(x)+log10(x-3)=1' }],
];

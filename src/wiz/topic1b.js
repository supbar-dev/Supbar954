// Topic 1 (continued): inequalities with a sign analysis, modulus equations and inequalities,
// exponential and logarithmic equations.
import {
  BS, GREEN, ORANGE, BLUE, color, text, wrap, isZ, E, giac, norm, texOf, listItems, expr, sel, lines, joinTerms, numOf, degreeOf,
} from './common.js';
import { numberLine } from './numline.js';
import { createPlot2D } from '../plot2d.js';
import { toFunction } from '../tofn.js';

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
  return steps;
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
    title: 'Split into two cases', note: `|A| = A when A ≥ 0 and |A| = −A when A < 0. Here A = ${A}.`,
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
      title: `Case 1:  ${A} ≥ 0`, note: 'Solve with |A| = A, then keep only the answers that satisfy the condition.',
      blocks: [`${c1.rel}`, `${c1.listing.length ? c1.listing.map((x) => `x = ${x.s}`).join(`,${BS}quad `) : text('no real solution')}`, text(await show(k1))], text: `case 1: ${await show(k1)}`,
    });
    steps.push({
      title: `Case 2:  ${A} < 0`, note: 'Solve with |A| = −A, then keep only the answers that satisfy the condition.',
      blocks: [`${c2.rel}`, `${c2.listing.length ? c2.listing.map((x) => `x = ${x.s}`).join(`,${BS}quad `) : text('no real solution')}`, text(await show(k2))], text: `case 2: ${await show(k2)}`,
    });
    finalRoots = sortUniq([...k1.keep, ...k2.keep]);
    steps.push({ title: 'The solutions', blocks: [finalRoots.length ? finalRoots.map((x) => `x = ${color(GREEN, '__X__')}`).join(`,${BS}quad `) : text('There is no solution.')].map((b) => b), text: finalRoots.length ? finalRoots.map((x) => `x=${x.s}`).join(' or ') : 'no solution' });
    steps[steps.length - 1].blocks = [finalRoots.length ? (await Promise.all(finalRoots.map(async (x) => `x = ${color(GREEN, await texOf(x.s))}`))).join(`,${BS}quad `) : text('There is no solution.')];
  } else {
    const s1 = intersect(c1.set, condPos.set), s2 = intersect(c2.set, condNeg.set);
    steps.push({
      title: `Case 1:  ${A} ≥ 0`, note: 'Solve with |A| = A, then intersect with the condition.',
      blocks: [`${c1.rel}`, `x ${BS}in ${setTex(c1.set)}${BS}quad ${text('and')}${BS}quad ${AT} ${BS}ge 0: x ${BS}in ${setTex(condPos.set)}`, `${text('Both: ')}x ${BS}in ${setTex(s1)}`], text: 'case 1',
    });
    steps.push({
      title: `Case 2:  ${A} < 0`, note: 'Solve with |A| = −A, then intersect with the condition.',
      blocks: [`${c2.rel}`, `x ${BS}in ${setTex(c2.set)}${BS}quad ${text('and')}${BS}quad ${AT} < 0: x ${BS}in ${setTex(condNeg.set)}`, `${text('Both: ')}x ${BS}in ${setTex(s2)}`], text: 'case 2',
    });
    finalSet = union([s1, s2]);
    steps.push({ title: 'Combine the two cases', blocks: [`x ${BS}in ${color(GREEN, setTex(finalSet))}`], text: `x in ${finalSet.map((iv) => `${iv.loC ? '[' : '('}${iv.loT},${iv.hiT}${iv.hiC ? ']' : ')'}`).join(' U ') || 'empty'}` });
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
        solTexts.push(setTex(intersect(pos ? c1.set : c2.set, [iv])));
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
  return steps;
}

// ---- exponential and logarithmic equations -----------------------------------------------------------------------
async function explog(v) {
  const s = E(v.q);
  const i = s.indexOf('=');
  if (i < 0) throw new Error('Type an equation, for example 2^(x+1) = 5  or  ln(x) + ln(x-2) = ln(3).');
  const L = await norm(s.slice(0, i)), R = await norm(s.slice(i + 1));
  const [LT, RT] = await Promise.all([L, R].map(texOf));
  const steps = [];
  steps.push({ title: 'The equation', blocks: [`${LT} = ${RT}`], text: `${L} = ${R}` });
  const hasLog = /(^|[^A-Za-z_])(ln|log10|logb|log)\(/.test(`${L}=${R}`);
  const e = `(${L})-(${R})`;

  if (hasLog) {
    // domain: the argument of every logarithm must be positive
    const args = [];
    const re = /(?:ln|log10)\(/g;
    for (const src of [L, R]) { let m; const rr = new RegExp(re); while ((m = rr.exec(src))) { let d = 0, j = m.index + m[0].length - 1; for (; j < src.length; j++) { if (src[j] === '(') d++; else if (src[j] === ')') { d--; if (d === 0) break; } } args.push(src.slice(m.index + m[0].length, j)); } }
    const uniq = [...new Set(args)];
    const domSets = [];
    const domLines = [];
    for (const a of uniq) {
      const an = await norm(a);
      const sa = await signAnalysis(an, '>');
      domSets.push(sa.set);
      domLines.push(`${await texOf(an)} > 0 ${BS}Rightarrow x ${BS}in ${setTex(sa.set)}`);
    }
    let dom = domSets[0] || [{ lo: -Infinity, hi: Infinity, loC: false, hiC: false, loT: '-' + INF.s, hiT: INF.s }];
    for (const d of domSets.slice(1)) dom = intersect(dom, d);
    steps.push({ title: 'The domain', note: 'The argument of a logarithm must be positive, so check it before solving and again afterwards.', blocks: [lines(domLines), `${text('so ')}x ${BS}in ${setTex(dom)}`], text: `domain x in ${dom.map((iv) => `(${iv.loT},${iv.hiT})`).join(' U ')}` });
    const collected = await norm(`lncollect(${L})`), collectedR = await norm(`lncollect(${R})`);
    steps.push({ title: 'Use the laws of logarithms', note: 'ln a + ln b = ln(ab),  ln a − ln b = ln(a/b),  n ln a = ln(aⁿ). Collect each side into a single logarithm.', blocks: [`${await texOf(collected)} = ${await texOf(collectedR)}`], text: `${collected} = ${collectedR}` });
    const sols = [];
    for (const t of listItems(await giac(`solve(${e}=0,x)`))) { if (!t || cpx(t)) continue; const ex = await norm(t.replace(/^x=/, '')); sols.push({ s: ex, n: await numOf(ex) }); }
    // equation without logs: A = B (after cancelling ln) or A = e^c
    const exps = await norm(`expand(simplify(${collected}-(${collectedR})))`);
    void exps;
    steps.push({ title: 'Solve', note: 'Remove the logarithms (two equal logarithms have equal arguments; ln A = c means A = eᶜ) and solve.', blocks: [sols.length ? lines(sols.map((x) => `x = ${''}${'__'}`)) : text('no real solution')], text: `candidates ${sols.map((x) => x.s).join(', ')}` });
    steps[steps.length - 1].blocks = [sols.length ? (await Promise.all(sols.map(async (x) => `x = ${await texOf(x.s)} ${BS}approx ${Math.round(x.n * 10000) / 10000}`))).join(`,${BS}quad `) : text('There is no real solution.')];
    const keep = sols.filter((x) => member(dom, x.n)), drop = sols.filter((x) => !member(dom, x.n));
    steps.push({
      title: 'Check against the domain', note: 'An answer that makes a logarithm\'s argument zero or negative must be rejected.',
      blocks: [lines([...keep.map((x) => `x = ${x.s}: ${text('accepted')}`), ...drop.map((x) => `x = ${x.s}: ${text('rejected, not in the domain')}`)]) || text('nothing to check'), keep.length ? `${text('Solution: ')}${(await Promise.all(keep.map(async (x) => `x = ${color(GREEN, await texOf(x.s))}`))).join(`,${BS}quad `)}` : text('There is no solution.')], text: keep.length ? keep.map((x) => `x=${x.s}`).join(' or ') : 'no solution',
    });
    return steps;
  }

  // exponential: write every power of the base in terms of u = base^x, when there is one base
  const bases = new Set();
  for (const m of `${L}=${R}`.matchAll(/(?:^|[^A-Za-z0-9_.])(\d+(?:\.\d+)?|e|\(\d+(?:\/\d+)?\))\^/g)) bases.add(m[1].replace(/[()]/g, ''));
  if (/exp\(/.test(`${L}=${R}`)) bases.add('e');
  if (bases.size !== 1) throw new Error('Use an equation with one base, such as 2^(2x) − 5·2^x + 4 = 0, 3^(x+1) = 7 or e^(2x) = 5.');
  const base = [...bases][0];
  const bG = base === 'e' ? 'exp(1)' : base;
  const bT = base === 'e' ? 'e' : await texOf(base);
  steps.push({ title: `Write the powers of ${base} using u = ${base}ˣ`, note: `Every power of ${base} can be written with u = ${base}ˣ, for example ${base}^(x+1) = ${base}·u and ${base}^(2x) = u².`, blocks: [`u = ${bT}^{x}${BS}quad (u > 0)`], text: `u = ${base}^x` });
  const poly = await norm(`expand(simplify(subst(${e},x=ln(u)/ln(${bG}))))`);
  if (/ln|exp|\bx\b/.test(poly)) throw new Error('Could not turn this into an equation in u. Try writing each power with the same base.');
  const polyT = await texOf(poly);
  steps.push({ title: 'The equation in u', blocks: [`${polyT} = 0`], text: `${poly} = 0` });
  const us = [];
  for (const t of listItems(await giac(`solve(${poly}=0,u)`))) { if (!t || cpx(t)) continue; const ex = await norm(t.replace(/^u=/, '')); us.push({ s: ex, n: await numOf(ex) }); }
  const pos = us.filter((q) => q.n > 1e-12), neg = us.filter((q) => q.n <= 1e-12);
  steps.push({
    title: 'Solve for u, keep u > 0', note: `${base}ˣ is always positive, so a value u ≤ 0 gives no solution.`,
    blocks: [us.length ? lines(us.map((q) => `u = ${'__'}`)) : text('no real value of u')], text: `u values ${us.map((q) => q.s).join(', ')}`,
  });
  steps[steps.length - 1].blocks = [us.length ? (await Promise.all(us.map(async (q) => `u = ${await texOf(q.s)}${BS}quad ${q.n > 1e-12 ? color(GREEN, text('valid')) : color(ORANGE, text('rejected (u ≤ 0)'))}`))).join(` ${BS}${BS} `) : text('There is no real value of u.')].map((b) => `${BS}begin{aligned}${b}${BS}end{aligned}`);
  void neg;
  const xs = [];
  const lines2 = [];
  for (const q of pos) {
    const x = await norm(`ln(${q.s})/ln(${bG})`);
    xs.push({ s: x, n: await numOf(x) });
    lines2.push(`${base}^{x} = ${await texOf(q.s)} ${BS}Rightarrow x = ${BS}frac{${BS}ln ${wrap(await texOf(q.s))}}{${BS}ln ${base === 'e' ? 'e' : bT}} = ${color(GREEN, await texOf(x))} ${BS}approx ${Math.round((await numOf(x)) * 10000) / 10000}`);
  }
  steps.push({ title: 'Take logarithms to find x', note: 'If bˣ = u then x ln b = ln u, so x = ln u / ln b.', blocks: [lines2.length ? lines(lines2) : text('There is no solution.')], text: xs.length ? xs.map((x) => `x=${x.s}`).join(' or ') : 'no solution' });
  let ok = true;
  for (const x of xs) { const val = await numOf(`subst(${e},x=${x.s})`); if (!(Math.abs(val) < 1e-7)) ok = false; }
  steps.push({ title: 'Check', note: 'Each answer is put back into the original equation.', blocks: [ok ? `${text('Every answer satisfies the equation ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')], text: ok ? 'check ok' : 'check failed' });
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
  explog: {
    title: 'Exponential and logarithmic equations',
    intro: 'Exponential equations with one base (using u = bˣ and logarithms) and logarithmic equations (domain, laws of logarithms, rejecting answers outside the domain).',
    fields: [expr('q', 'Equation', '2^(2x) - 5 * 2^x + 4 = 0', 'e.g. 3^(x+1) = 7,   e^(2x) = 5,   ln(x) + ln(x-2) = ln(3)')],
    example: { q: '2^(2x) - 5*2^x + 4 = 0' },
    build: explog,
  },
};

export const TESTS = [
  ['ineq', { q: '(2*x-1)/(x+3) < 1' }], ['ineq', { q: '1/(x-1) > 1/(x+2)' }], ['ineq', { q: '(x-1)/(x^2+1) >= 0' }],
  ['ineq', { q: '(x+1)/(x-2) >= 3' }], ['ineq', { q: 'x^2 - x - 6 < 0' }], ['ineq', { q: 'x^3 - 4*x > 0' }], ['ineq', { q: '1/x <= 2' }], ['ineq', { q: 'x^2 + 1 > 0' }], ['ineq', { q: '(x+1)/(x-2) >= 3', method: 'line' }], ['ineq', { q: '-2*x^2 + 2 > 0', method: 'line' }], ['ineq', { q: 'x^3 - 4*x > 0', method: 'line' }], ['ineq', { q: 'x^2 + 1 > 0', method: 'line' }],
  ['modulus', { q: 'abs(2*x-1)=x+3' }], ['modulus', { q: 'abs(x-2)<3' }], ['modulus', { q: 'abs(x+1)>=2*x-3' }], ['modulus', { q: 'abs(x)=-2' }], ['modulus', { q: 'abs(x-2)<3', method: 'line' }], ['modulus', { q: 'abs(x+1)>=2*x-3', method: 'line' }], ['modulus', { q: 'abs(2*x-1)=x+3', method: 'line' }], ['modulus', { q: 'abs(x^2-4)>3', method: 'line' }], ['modulus', { q: 'abs(x)=-2', method: 'line' }],
  ['explog', { q: '2^(2*x)-5*2^x+4=0' }], ['explog', { q: '3^(x+1)=7' }], ['explog', { q: 'exp(2*x)=5' }],
  ['explog', { q: 'ln(x)+ln(x-2)=ln(3)' }], ['explog', { q: 'log10(x)+log10(x-3)=1' }],
];

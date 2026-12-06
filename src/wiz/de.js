// Topic 10: first-order differential equations, step by step.
//   separable  dy/dx = f(x) g(y)            -> split, separate, integrate both sides, remove the logarithm, use the condition, check
//   linear     dy/dx + f(x) y = g(x)        -> f and g, integrating factor, product rule, integrate, divide by mu, use the condition, check
// The same symbol keeps the same colour on every step (see DE_PAINT); the connector sentence (`link`) says why one step follows the other.
import { BS, GREEN, color, text, wrap, isZ, E, giac, norm, texOf, listItems, lines, inRadians, numOf } from './common.js';
import { createPlot2D } from '../plot2d.js';
import { toFunction } from '../tofn.js';

const CF = '#1769c9', CG = '#d9731a', CC = '#7b3fc4', CM = '#0e8f8f';
export const DE_PAINT = {
  desep: { f: [CF, 'the part with x only, f(x)'], g: [CG, 'the part with y only, g(y)'], C: [CC, 'constant of integration'], A: [CC, 'constant A'] },
  desub: { f: [CF, 'f(x): the part with x only'], g: [CG, 'g(x) or g(v)'], I: [CM, 'integrating factor I(x)'], C: [CC, 'constant of integration'], A: [CC, 'constant A'] },
  delin: { f: [CF, 'f(x)'], g: [CG, 'g(x)'], I: [CM, 'integrating factor I(x)'], C: [CC, 'constant of integration'] },
};

const bad = (t) => /undef|infinity|error|\?/i.test(t);
const hasV = (t, v) => new RegExp(`(^|[^A-Za-z_])${v}([^A-Za-z_]|$)`).test(t);
const NONEL = /(^|[^A-Za-z])(Ei|Si|Ci|erf|erfc|Gamma|Li|Psi|integrate)\(/;
// textbook look: ln|y| instead of ln(|y|), and no dot between a number and a letter
const tidy = (t) => t
  .replace(/\\ln\s*\\left\(\s*(?:\\left)?\|\s*([^|]+?)\s*(?:\\right)?\|\s*\\right\)/g, `${BS}ln|$1|`)
  .replace(/\\ln\s*\(\s*\|([^|]+)\|\s*\)/g, `${BS}ln|$1|`)
  .replace(/([\da-z}])\s*\\cdot\s*(?=[a-z]|\\left\()/g, '$1 ');
const T = async (e) => tidy(await texOf(e));
const dint = (g, v = 'x') => norm(`integrate(${g},${v})`);
const plainText = (s) => String(s).replace(/\*/g, '').replace(/\^2(?!\d)/g, '²').replace(/\^3(?!\d)/g, '³');

/** split a CAS sum at its top-level + and -:  [{ sign, s }] */
function addTerms(str) {
  const out = []; let d = 0, cur = '', sign = 1;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch)) d--;
    if (d === 0 && (ch === '+' || ch === '-') && !/[*/^(]$/.test(cur.trim()) ) {
      if (cur.trim()) out.push({ sign, s: cur.trim() });
      sign = ch === '-' ? -1 : 1; cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push({ sign, s: cur.trim() });
  return out;
}
/** L is a sum of logarithms k ln|u|?  -> { u, R2, combo }: ln|u| = R2 + C is the same equation with one logarithm; or null */
async function logForm(L, R) {
  const ts = addTerms(L);
  if (!ts.length) return null;
  const parts = [];
  for (const t of ts) {
    const m = t.s.match(/^(?:(.+?)\*)?ln\(abs\((.+)\)\)$/);
    if (!m) return null;
    const k = m[1] ? await numOf(m[1]) : 1;
    if (!Number.isFinite(k) || k === 0) return null;
    parts.push({ k: t.sign * k, inner: m[2] });
  }
  const mag = Math.abs(parts[0].k);
  if (!parts.every((p) => Math.abs(Math.abs(p.k) - mag) < 1e-9)) return null;
  const lead = Math.sign(parts[0].k);
  const prod = parts.map((p) => (p.k * lead > 0 ? `(${p.inner})` : `1/(${p.inner})`)).join('*');
  const u = await norm(`simplify(${prod})`);
  const R2 = mag === 1 && lead === 1 ? R : await norm(`simplify((${R})/(${lead * mag}))`);
  return { u, R2, combo: parts.length > 1 || mag !== 1 || lead !== 1 };
}

/** is dy/dx = h a product f(x) g(y)?  -> { f, g } with g tidy (g = 1 at a simple y) or null */
export async function splitSep(h) {
  let best = null;
  for (const x1 of ['0', '1', '2', '-1', '3']) {
    const gx = await norm(`subst(${h},x=${x1})`);
    if (isZ(gx) || bad(gx) || hasV(gx, 'x')) continue;
    // which number goes with g and which with f. An exponential in x leaves a power of e in the number at x = x1 (e^(-x^2) at x = 1 is 1/e): those go with f too
    const ks = ['1', '-1', '2', '-2', '1/2', '-1/2', '3', '1/3', '4', '1/4', '-3', '-1/3'];
    if (/exp\(|e\^/.test(h)) for (const m of ['1', '-1', '2', '-2', '4', '-4', '9', '-9']) for (const j of ['1', '-1', '1/4', '-1/4', '1/2', '-1/2', '1/3', '-1/3', '1/6', '-1/6']) ks.push(`${j}*exp(${m})`);
    for (const k of ks) {
      const g = await norm(`simplify((${gx})*(${k}))`);
      if (bad(g) || hasV(g, 'x')) continue;
      const f = await norm(`simplify((${h})/(${g}))`);
      if (bad(f) || hasV(f, 'y')) continue;
      if (!isZ(await norm(`simplify((${h})-(${f})*(${g}))`))) continue;
      const score = (a, b) => a.length + b.length + (/^-?\d+(\.\d+)?\*/.test(a) ? 4 : 0);     // a number in front of g belongs with f
      if (!best || score(g, f) < score(best.g, best.f)) best = { f, g };
    }
  }
  return best;
}

/** does y = Y satisfy the equation?  residual(Y) must be 0 (exactly, or at a few numbers) */
async function holds(resid) {
  if (isZ(await norm(`simplify(${resid})`))) return true;
  // a few values of the constant: with a square root in the solution, some values of C fall on a branch where the
  // solution does not exist (the root is negative), so a solution holds if it holds for one value of C where it exists
  for (const c of [1.7, 3.1, 5.3, -2.4, 9]) {
    let seen = 0, ok = true;
    for (const xv of [0.4, 0.8, 1.3]) {
      const n = await numOf(`subst(${resid},[x,A,C]=[${xv},${c},${c}])`);
      if (Number.isFinite(n)) { seen++; if (Math.abs(n) > 1e-6) { ok = false; break; } }
    }
    if (ok && seen > 0) return true;
  }
  return false;
}
const okLine = (ok, good) => (ok ? `${text(good)}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.'));
const realRoots = async (g) => {
  const out = [];
  for (const q of listItems((await giac(`solve(${g}=0,y)`)).trim())) {
    const s = q.replace(/^y=/, '');
    if (!s || bad(s) || /(^|[^a-z])i([^a-z]|$)/.test(s)) continue;
    out.push(await norm(s));
  }
  return out;
};

/** y = (I + C) / mu written term by term, as in class: 1/2 - 1/(4x) + C/(x e^(2x)); C0 puts a value for the constant */
async function linearTex(I, mu, C0 = null) {
  const join = (list) => list.filter((t) => t && t !== '0').reduce((acc, t) => (!acc ? t : t.startsWith('-') ? `${acc} - ${t.slice(1).trim()}` : `${acc} + ${t}`), '');
  const sign = (t) => t.replace(/^\\frac\{-/, '-\\frac{');
  const out = [];
  for (const t of addTerms(String(await giac(`expand(${I})`)).trim())) out.push(sign(await T(await norm(`simplify((${t.sign < 0 ? '-' : ''}(${t.s}))/(${mu}))`))));
  if (C0 != null) {
    const m = mu.match(/^exp\((.+)\)$/);       // C/e^(-2x) is written C e^(2x)
    const k = m ? `(${C0})*exp(${await norm(`-(${m[1]})`)})` : await norm(`simplify((${C0})/(${mu}))`);
    if (!isZ(await norm(String(C0)))) out.push(sign(await T(k)));
  } else {
    const m = mu.match(/^exp\((.+)\)$/);
    const r = await norm(`simplify(1/(${mu}))`);
    out.push(m ? `C${BS},${await T(`exp(${await norm(`-(${m[1]})`)})`)}` : r === '1' ? 'C' : r.startsWith('1/') || r.includes('/') ? `${BS}frac{C}{${await T(mu)}}` : `C${BS},${wrap(await T(r))}`);
  }
  return join(out) || '0';
}

/** the graph of the particular solution on the side of any break where the given point lies */
function solutionSketch(F, x0, y0) {
  let fn;
  try { fn = toFunction(F, 'x'); } catch { return null; }
  if (![x0, y0].every(Number.isFinite)) return null;
  const broken = (x) => !Number.isFinite(fn(x)) || Math.abs(fn(x)) > 1e4;
  const atZero = broken(0) || broken(1e-6);
  const xmin = atZero && x0 > 0 ? 0 : x0 - 2, xmax = Math.max(x0, 0) + 5;
  const ys = [];
  for (let i = 1; i <= 200; i++) { const y = fn(xmin + ((xmax - xmin) * i) / 200); if (Number.isFinite(y)) ys.push(y); }
  if (ys.length < 100) return null;
  ys.sort((a, b) => a - b);
  let ymin = Math.min(ys[Math.floor(0.05 * (ys.length - 1))], y0, 0), ymax = Math.max(ys[Math.floor(0.95 * (ys.length - 1))], y0, 0);
  const pad = Math.max((ymax - ymin) * 0.2, 0.5);
  ymin -= pad; ymax += pad;
  const far = [fn(30), fn(60)];
  const level = far.every(Number.isFinite) && Math.abs(far[0] - far[1]) < 0.02 && Math.abs(far[1]) < 1e3 ? Math.round(far[1] * 10) / 10 : null;
  const scene = {
    curves: [{ f: (x) => (atZero && x0 > 0 && x <= 0 ? NaN : fn(x)), color: '#1769c9' }],
    segments: level != null && level !== 0 ? [{ a: [xmin - 50, level], b: [xmax + 50, level], color: '#888', dash: true }] : [],
    points: [{ p: [x0, y0], label: 'given point', color: '#e8590c' }],
    view: { xmin: xmin - 0.3, xmax, ymin, ymax },
  };
  return {
    title: 'Sketch of the particular solution', link: 'Draw the curve through the given point.',
    note: level != null ? `As x increases, y approaches ${level}.` : 'Mark the given point and show how y behaves as x increases.',
    blocks: [], widget: (box) => { createPlot2D(box).setScene(scene); }, text: 'graph',
  };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------
export async function deSep(v) {
  return inRadians(async () => {
    const h = await norm(E(v.rhs));
    const hT = await T(E(v.rhs));                 // as typed, not recombined
    const sp = await splitSep(h);
    if (!sp) throw new Error('This equation is not separable: dy/dx cannot be written as f(x) × g(y). Try the linear wizard (dy/dx + f(x) y = g(x)).');
    const { f, g } = sp;
    const [fT, gT] = [await T(f), await T(g)];
    const hasPt = (v.x0 || '').trim() && (v.y0 || '').trim();
    const steps = [];

    steps.push({ title: 'The differential equation', goal: `${BS}frac{dy}{dx} = ${hT}`, note: 'The aim is to find y as a function of x. The method works when the right-hand side is a function of x times a function of y.', blocks: [`${BS}frac{dy}{dx} = ${hT}`], text: `dy/dx = ${h}` });

    const parts = [];
    if (f !== '1') parts.push(color(CF, wrap(fT)));
    if (g !== '1') parts.push(color(CG, wrap(gT)));
    steps.push({
      title: 'Split the right-hand side into an x part and a y part',
      link: 'Look at the right-hand side: can it be written with all the x in one factor and all the y in the other?',
      note: 'f(x) contains only x and g(y) contains only y.',
      blocks: [`${BS}frac{dy}{dx} = f(x)${BS},g(y) = ${parts.join(`${BS}cdot `) || '1'}`, `f(x) = ${color(CF, fT)}${BS}qquad g(y) = ${color(CG, gT)}`],
      text: `f(x)=${plainText(f)}, g(y)=${plainText(g)}`,
    });

    const roots = await realRoots(g);
    const sepBlocks = [`${BS}frac{1}{g(y)}${BS},dy = f(x)${BS},dx`, `${BS}frac{1}{${color(CG, gT)}}${BS},dy = ${color(CF, fT)}${BS},dx`];
    if (roots.length) sepBlocks.push(text(`Dividing by g(y) assumes g(y) ≠ 0. Where g(y) = 0 the constant y = ${(await Promise.all(roots.map(T))).join(', ')} is also a solution.`));
    steps.push({
      title: 'Separate the variables',
      link: 'Divide both sides by g(y) and multiply both sides by dx, so that every y is with dy on the left and every x is with dx on the right.',
      blocks: sepBlocks, text: `1/(${g}) dy = ${f} dx`,
    });

    const L = (await dint(`1/(${g})`, 'y')).replace(/ln\(ln\((?:abs\()?y\)?\)\)/g, 'ln(abs(ln(y)))'), R = await dint(f, 'x');
    if (NONEL.test(L) || NONEL.test(R)) throw new Error('One of the two integrals has no elementary answer, so the solution cannot be written in closed form.');
    const [LT, RT] = [await T(L), await T(R)];
    steps.push({
      title: 'Integrate both sides',
      link: 'Each side now has one variable, so each side can be integrated on its own.',
      note: 'One constant of integration is enough: put it on the right (two constants would just combine into one).',
      blocks: [lines([`${BS}int ${BS}frac{1}{${color(CG, gT)}}${BS},dy &= ${LT}`, `${BS}int ${color(CF, wrap(fT))}${BS},dx &= ${RT}`])],
      text: `${L} ; ${R}`,
    });
    steps.push({ title: 'Join the two sides with the constant C', link: 'The two results are equal, apart from the constant C.', blocks: [`${LT} = ${RT} + C`], text: `${L} = ${R} + C` });

    const x0 = hasPt ? await norm(E(v.x0)) : '', y0 = hasPt ? await norm(E(v.y0)) : '';
    let Y = null, YA = null;                         // YA: the general solution (with A or C); Y: the final one

    const ln = await logForm(L, R);
    if (ln) {
      const { u, R2, combo } = ln;
      const [uT, R2T] = [await T(u), await T(R2)];
      const rows = [`${LT} &= ${RT} + C`];
      if (combo) rows.push(`${BS}ln|${uT}| &= ${R2T} + C`);
      rows.push(`|${uT}| &= e^{${R2T} + C} = e^{C}${BS},e^{${R2T}}`, `${uT} &= A${BS},e^{${R2T}} ${BS}qquad (A = ${BS}pm e^{C})`);
      steps.push({
        title: 'Remove the logarithm',
        link: combo ? 'The left side has logarithms: combine them into one ln|…| with the log laws, then take e to the power of both sides.' : 'The left side is ln|…|: take e to the power of both sides to undo it.',
        note: `${combo ? 'The constant C is renamed after dividing. ' : ''}e^C is a positive number; with the ± from the absolute value it becomes one arbitrary constant A.`,
        blocks: [lines(rows)],
        text: `${u} = A e^(${R2})`,
      });
      const sols = listItems((await giac(`solve((${u})=A*exp(${R2}),y)`)).trim()).map((q) => q.replace(/^y=/, '')).filter((q) => q && !bad(q));
      if (sols.length) {
        YA = await norm(sols[0]);
        if (/ln\(abs\(x\)\)/.test(R2)) YA = YA.replace(/abs\(x\)/g, 'x');          // A takes care of the sign
        if (u !== 'y') steps.push({ title: 'Solve for y', link: 'Now make y the subject.', blocks: [`y = ${color(GREEN, await T(YA))}`], text: `y = ${YA}` });
      }
    } else {
      const sols = listItems((await giac(`solve((${L})=(${R})+C,y)`)).trim()).map((q) => q.replace(/^y=/, '')).filter((q) => q && !bad(q));
      if (sols.length) {
        const all = [];
        for (const s of sols.slice(0, 2)) all.push(await norm(s));
        YA = all[0];
        // k sqrt(a - y) = R + C: leave the answer as a - ((R + C)/k)^2, not expanded into powers of C
        if (all.length === 1 && /sqrt/.test(L)) {
          const L2 = await norm(`expand((${L})^2)`), pp = await norm(`diff(${L2},y)`), qq = await norm(`subst(${L2},y=0)`);
          if (!bad(pp) && !hasV(pp, 'x') && !hasV(pp, 'y') && !isZ(pp) && !bad(qq) && !hasV(qq, 'y')) {
            const a = await norm(`-(${qq})/(${pp})`), mag = await norm(`abs(${pp})`), neg = (await numOf(pp)) < 0;
            const form = `${isZ(a) ? '' : `(${a})`}${neg ? '-' : isZ(a) ? '' : '+'}((${R})+C)^2/(${mag})`;
            if (await holds(`(${form})-(${all[0]})`)) { all[0] = form; YA = form; }
          }
        }
        steps.branches = all;
        steps.push({ title: 'Solve for y', link: 'Make y the subject.', note: sols.length > 1 ? 'Both signs are possible; a given point decides which one.' : undefined, blocks: [lines(await Promise.all(all.map(async (q) => `y &= ${color(GREEN, await T(q))}`)))], text: all.map((q) => `y=${q}`).join(' or ') });
      }
    }

    if (!YA) {
      steps.push({ title: 'The general solution (implicit form)', link: 'y cannot be made the subject in a tidy way, so the answer is left as a relation between x and y.', blocks: [color(GREEN, `${LT} = ${RT} + C`)], text: `${L} = ${R} + C` });
      steps.answer = null; steps.implicit = `${L} = ${R} + C`;
      return steps;
    }
    Y = YA;
    if (!hasPt) {
      steps.push({ title: 'The general solution', link: 'This is the family of all solutions: each value of the constant gives one curve.', blocks: [`y = ${color(GREEN, await T(YA))}`], text: `y = ${YA}` });
    } else if (ln) {
      const { u, R2 } = ln;
      const A0 = await norm(`simplify(subst(${u},y=${y0})/subst(exp(${R2}),x=${x0}))`);
      steps.push({
        title: `Use the condition  y = ${await T(y0)}  when x = ${await T(x0)}`,
        link: 'A given point picks one curve out of the family: put the point in to find the constant A.',
        blocks: [`${await T(await norm(`subst(${u},y=${y0})`))} = A${BS},e^{${await T(await norm(`subst(${R2},x=${x0})`))}}`, `A = ${color(CC, await T(A0))}`],
        text: `A=${A0}`,
      });
      Y = await norm(`simplify(subst(${YA},A=${A0}))`);
      steps.push({ title: 'The particular solution', link: 'Put the value of A back into the general solution.', blocks: [`y = ${color(GREEN, await T(Y))}`], text: `y = ${Y}` });
    } else {
      const C0 = await norm(`subst((${L})-(${R}),[x,y]=[${x0},${y0}])`);
      steps.push({ title: `Use the condition  y = ${await T(y0)}  when x = ${await T(x0)}`, link: 'A given point picks one curve out of the family: put the point in to find C.', blocks: [`C = ${color(CC, await T(C0))}`], text: `C=${C0}` });
      const all = [];
      for (const s of listItems((await giac(`solve((${L})=(${R})+(${C0}),y)`)).trim()).map((q) => q.replace(/^y=/, '')).filter((q) => q && !bad(q))) all.push(await norm(s));
      let pick = all[0];
      for (const s of all) { const n = await numOf(`subst(${s},x=${x0})`); if (Math.abs(n - (await numOf(y0))) < 1e-6) pick = s; }
      if (pick) { Y = pick; steps.push({ title: 'The particular solution', link: 'Put the value of C back and make y the subject.', blocks: [`y = ${color(GREEN, await T(Y))}`], text: `y = ${Y}` }); }
    }
    const ok = await holds(`diff(${Y},x)-subst(${h},y=${Y})`);
    steps.push({ title: 'Check in the differential equation', link: 'Finally, test the answer: differentiate it and put y and dy/dx into the original equation.', blocks: [`${BS}frac{dy}{dx} = ${await T(await norm(`diff(${Y},x)`))}`, okLine(ok, 'Both sides of dy/dx = f(x) g(y) are equal ')], text: ok ? 'check ok' : 'check failed' });
    // optional: a further question about the particular solution ("when is y = N/2?", "what is y when x = 2?")
    if (v.ask === 'x' || v.ask === 'y') {
      if (!hasPt) throw new Error('Give the condition (x and y) first: the question is about the particular solution.');
      if (!(v.askval || '').trim()) throw new Error('Give the value to use in the last question.');
      const val = await norm(E(v.askval));
      const approx = async (g) => { const n = await numOf(g); return /pi|sqrt|ln|exp|\//.test(g) && Number.isFinite(n) ? `${BS}approx ${Math.round(n * 10000) / 10000}` : ''; };
      if (v.ask === 'y') {
        const out = await norm(`subst(${Y},x=${val})`);
        steps.push({ title: `Find y when x = ${await T(val)}`, link: 'Put the value into the particular solution.', blocks: [`y = ${await T(await norm(`subst(${Y},x=${val})`).then(() => Y.replace(/(?<![A-Za-z_])x(?![A-Za-z_(])/g, `(${val})`)))}`, color(GREEN, `y = ${await T(out)} ${await approx(out)}`)], text: `y(${val}) = ${out}` });
      } else {
        const sols = listItems(String(await giac(`solve((${Y})=(${val}),x)`)).trim()).map((q) => q.replace(/^x\s*=\s*/, '').replace(/=.*$/, '')).filter((q) => q && !bad(q));
        const real = [];
        for (const q of sols) { const n = await numOf(q); if (Number.isFinite(n)) real.push({ s: await norm(q), n }); }
        if (!real.length) throw new Error(`y never reaches ${v.askval} on this solution.`);
        steps.push({
          title: `Find x when y = ${await T(val)}`, link: 'Put the value of y into the particular solution and solve for x.',
          note: real.length > 1 ? 'There is more than one value; use the one that makes sense for the question (a time is positive).' : undefined,
          blocks: [`${await T(Y)} = ${await T(val)}`, ...(await Promise.all(real.map(async (q) => color(GREEN, `x = ${await T(q.s)} ${await approx(q.s)}`))))], text: real.map((q) => `x = ${q.s}`).join(' or '),
        });
      }
    }
    steps.answer = Y;
    return steps;
  });
}

// ---------------------------------------------------------------------------------------------------------------------------------------------
export async function deLin(v) {
  return inRadians(async () => {
    const P = await norm(E(v.p)), Q = await norm(E(v.q));
    const [PT, QT] = [await T(E(v.p)), await T(E(v.q))];     // as typed
    const hasPt = (v.x0 || '').trim() && (v.y0 || '').trim();
    const steps = [];
    const [ru, rw] = v.pr || ['u', 'v'];
    const eq = `${BS}frac{dy}{dx} ${/^-[^+-]*$/.test(PT) ? `- ${PT.slice(1)}` : `+ ${isZ(P) ? '0' : wrap(PT)}`}${isZ(P) ? '' : `${BS},`}y = ${QT}`;
    steps.push({ title: 'The first-order linear equation', goal: eq, note: 'It must have dy/dx on its own with coefficient 1. If it does not, divide every term by the coefficient of dy/dx first.', blocks: [eq], text: `y' + (${P}) y = ${Q}` });
    steps.push({ title: 'Read off f(x) and g(x)', link: 'Compare with the standard form  dy/dx + f(x) y = g(x).', blocks: [`${BS}frac{dy}{dx} + f(x)${BS},y = g(x)`, `f(x) = ${color(CF, PT)}${BS}qquad g(x) = ${color(CG, QT)}`], text: `f=${P}, g=${Q}` });

    const Ip = await dint(P, 'x');
    if (NONEL.test(Ip)) throw new Error('∫f(x) dx has no elementary answer, so the integrating factor cannot be found in closed form.');
    let mu = await norm(`simplify(exp(${Ip}))`);
    const posX = /abs\(/.test(mu);
    mu = mu.replace(/abs\(([^()]*)\)/g, '$1');
    const [IpT, muT] = [await T(Ip), await T(mu)];
    const muP = await norm(`simplify((${mu})*(${P}))`), muQ = await norm(`simplify((${mu})*(${Q}))`);
    const [muPT, muQT] = [await T(muP), await T(muQ)];
    const dmu = await norm(`simplify(diff(${mu},x))`);
    const dmuT = await T(dmu);
    const Imu = color(CM, wrap(muT));

    steps.push({
      title: 'Find the integrating factor  I(x)',
      link: 'The left side is not yet the derivative of one product. The factor I(x) = e^(∫f(x) dx) makes it one, so find it first.',
      note: `No constant is needed: any one integrating factor will do. Use e^(ln u) = u.${posX ? ' (Taking x > 0, so |x| = x.)' : ''}`,
      blocks: [`${BS}int f(x)${BS},dx = ${BS}int ${wrap(color(CF, PT))}${BS},dx = ${IpT}`, `I(x) = e^{${BS}int f(x)${BS},dx} = e^{${IpT}} = ${color(CM, muT)}`],
      text: `mu=${mu}`,
    });

    steps.push({
      title: 'Multiply both sides by I(x) and simplify',
      link: 'Multiply every term of the equation by I(x) = ' + plainText(mu) + ', then simplify the new coefficients.',
      blocks: [
        `${Imu}${BS}frac{dy}{dx} + ${Imu}${BS}cdot ${wrap(color(CF, PT))}${BS},y = ${Imu}${BS}cdot ${wrap(color(CG, QT))}`,
        `${Imu}${BS}frac{dy}{dx} + ${wrap(muPT)}${BS},y = ${muQT}`,
      ],
      text: `(${mu}) y' + (${muP}) y = ${muQ}`,
    });

    steps.push({
      title: 'The left side is a product rule',
      link: `Look at the left side: it has the shape of the product rule (${ru}${rw})' = ${ru} ${rw}' + ${ru}' ${rw}.`,
      note: `The coefficient of y is exactly ${ru}'. That is what the choice of I(x) guarantees.`,
      blocks: [
        `(${ru}${rw})' = ${ru}${BS},${rw}' + ${ru}'${BS},${rw}`,
        `${ru} = ${Imu},${BS}quad ${rw} = y ${BS}qquad ${BS}Rightarrow ${BS}qquad ${ru}' = ${dmuT},${BS}quad ${rw}' = ${BS}frac{dy}{dx}`,
        `${BS}frac{d}{dx}${BS}left(${Imu}${BS},y${BS}right) = ${Imu}${BS}frac{dy}{dx} + ${wrap(dmuT)}${BS},y`,
        text('This is exactly the left side above, so the equation says:'),
        `${BS}frac{d}{dx}${BS}left(${Imu}${BS},y${BS}right) = ${muQT}`,
      ],
      text: `d/dx(mu y) = ${muQ}`,
    });

    const I = await dint(muQ, 'x');
    if (NONEL.test(I)) throw new Error('∫I(x)·g(x) dx has no elementary answer, so the solution cannot be written in closed form.');
    const IT = await T(I);
    const parts = /(sin|cos|exp|ln)\(/.test(muQ) && /(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(muQ) && /\*/.test(muQ);
    steps.push({
      title: 'Integrate both sides',
      link: 'The left side is a derivative, so integrating undoes it: I(x)·y equals the integral of the right side.',
      note: parts ? 'This integral is a product: use the By parts wizard if you need to see it worked out.' : undefined,
      blocks: [`${color(CM, wrap(muT))}${BS},y = ${BS}int ${wrap(muQT)}${BS},dx = ${IT} + C`],
      text: `mu y = ${I} + C`,
    });

    const Y = await norm(`simplify(((${I})+C)/(${mu}))`);
    const generalT = await linearTex(I, mu);
    steps.push({
      title: 'Divide by I(x) to get y',
      link: 'Divide both sides by I(x) so that y is on its own.',
      blocks: [`y = ${BS}frac{${IT} + C}{${wrap(muT)}}`, `y = ${generalT}`],
      text: `y = ${Y}`,
    });
    let F = Y, answerT = generalT;
    if (hasPt) {
      const x0 = await norm(E(v.x0)), y0 = await norm(E(v.y0));
      const cs = listItems((await giac(`solve(subst(${Y},x=${x0})=${y0},C)`)).trim()).map((q) => q.replace(/^C=/, '')).filter((q) => q && !bad(q));
      if (!cs.length) throw new Error('The condition does not fix the constant (check the point).');
      const C0 = await norm(cs[0]);
      steps.push({ title: `Use the condition  y = ${await T(y0)}  when x = ${await T(x0)}`, link: 'A given point picks one curve out of the family: put the point in to find C.', blocks: [`${await T(y0)} = ${await T(await norm(`subst(${Y},x=${x0})`))}`, `C = ${color(CC, await T(C0))}`], text: `C=${C0}` });
      F = await norm(`simplify(subst(${Y},C=${C0}))`);
      answerT = await linearTex(I, mu, C0);
      steps.push({ title: 'The particular solution', link: 'Put the value of C back into the general solution.', blocks: [`y = ${color(GREEN, answerT)}`], text: `y = ${F}` });
      const sketch = solutionSketch(F, await numOf(x0), await numOf(y0));
      if (sketch) { sketch.blocks = [`y = ${answerT}`]; steps.push(sketch); }
    } else {
      steps[steps.length - 1].blocks[1] = `y = ${color(GREEN, generalT)}`;
      steps[steps.length - 1].title = 'Divide by I(x): the general solution';
    }
    const ok = await holds(`diff(${F},x)+(${P})*(${F})-(${Q})`);
    steps.push({ title: 'Check in the differential equation', link: 'Finally, test the answer: put y and dy/dx into the left side; it must give g(x).', blocks: [`${BS}frac{dy}{dx} = ${await T(await norm(`diff(${F},x)`))}`, okLine(ok, "dy/dx + f(x) y equals g(x) ")], text: ok ? 'check ok' : 'check failed' });
    steps.answer = F;
    steps.answerT = answerT;
    steps.withC = (C0) => linearTex(I, mu, C0);
    return steps;
  });
}

// ---------------------------------------------------------------------------------------------------------------------------------------------
// a given substitution v = g(x, y): the equation in x and v is separable or linear; solve it with the wizards above, then put y back
const rv = (s) => (typeof s === 'string' ? s.replace(/(?<![A-Za-z\\])dy(?![A-Za-z])/g, 'dv').replace(/(?<![A-Za-z\\])y(?![A-Za-z])/g, 'v') : s);
const toV = (st) => ({ ...st, title: rv(st.title), link: rv(st.link), note: rv(st.note), goal: rv(st.goal), blocks: (st.blocks || []).map(rv) });

export async function deSub(v) {
  const steps = await substitute(v);
  const name = v.name || 'v';
  if (name === 'v') return steps;
  const re = (s) => (typeof s === 'string' ? s.replace(/(?<![A-Za-z\\])(d?)v(?![A-Za-z])/g, `$1${name}`) : s);
  return steps.map((st) => ({ ...st, title: re(st.title), link: re(st.link), note: re(st.note), goal: re(st.goal), text: re(st.text), blocks: (st.blocks || []).map(re) }));
}

async function substitute(v) {
  return inRadians(async () => {
    const F = await norm(E(v.rhs)), S = await norm(E(v.sub));
    if (!hasV(S, 'y')) throw new Error('The substitution must contain y, for example y/x or x + y.');
    const hasPt = (v.x0 || '').trim() && (v.y0 || '').trim();
    const [FT, ST] = [await T(E(v.rhs)), await T(E(v.sub))];
    const Ys = listItems((await giac(`solve(v=${S},y)`)).trim()).map((q) => q.replace(/^y=/, '')).filter((q) => q && !bad(q));
    if (!Ys.length) throw new Error('y cannot be found from this substitution.');
    const Y = await norm(Ys[0]), YT = await T(Y);
    const Yx = await norm(`diff(${Y},x)`), Yv = await norm(`diff(${Y},v)`);
    if (isZ(Yv)) throw new Error('The substitution must involve y.');
    const FY = await norm(`subst(${F},y=${Y})`);
    const G = await norm(`simplify((${FY}-(${Yx}))/(${Yv}))`);
    if (bad(G) || hasV(G, 'y')) throw new Error('After this substitution the equation still contains y. Try another substitution.');
    const GT = await T(G);
    const steps = [];

    steps.push({ title: 'The equation and the substitution', goal: `${BS}frac{dy}{dx} = ${FT}`, note: 'The substitution turns the equation into one we can already solve: separable or linear.', blocks: [`${BS}frac{dy}{dx} = ${FT}`, `v = ${ST}`], text: `dy/dx = ${F}, v = ${S}` });
    const Sx = await norm(`diff(${S},x)`), Sy = await norm(`diff(${S},y)`);
    const dvdx = `${BS}frac{dv}{dx}`;
    const throughS = hasV(Sy, 'y');            // 1/y^2, y^3, ln y, x y^2: differentiate the substitution, as in class
    if (throughS) {
      const coefY = Sy === '1' ? '' : `${wrap(await T(Sy))}${BS},`;
      const front = isZ(Sx) ? '' : `${await T(Sx)} + `;
      steps.push({
        title: 'Differentiate the substitution', link: 'The equation contains dy/dx, so differentiate v with respect to x. Remember that y is a function of x.',
        note: 'Use the chain rule (and the product rule where x and y are multiplied).',
        blocks: [`v = ${ST}`, `${dvdx} = ${front}${coefY}${BS}frac{dy}{dx}`], text: `dv/dx = ${Sx} + (${Sy}) dy/dx`,
      });
      const mid = await norm(`simplify((${Sx})+(${Sy})*(${F}))`);
      steps.push({
        title: 'Put dy/dx from the equation into it', link: 'Replace dy/dx by the right-hand side of the equation, simplify, then write every y in terms of v.',
        note: 'Only x and v should be left. If a y were still there, the substitution would not have helped.',
        blocks: [`${dvdx} = ${front}${coefY}${BS}left(${FT}${BS}right)`, ...(mid === G ? [] : [`${dvdx} = ${await T(mid)}`]), `${dvdx} = ${color(GREEN, GT)}`], text: `dv/dx = ${G}`,
      });
    } else {
    steps.push({ title: 'Write y in terms of v', link: 'Every y in the equation has to be replaced, so first make y the subject of the substitution.', blocks: [`v = ${ST}${BS}quad ${BS}Rightarrow ${BS}quad y = ${YT}`], text: `y = ${Y}` });

    const YvT = await T(Yv), YxT = await T(Yx);
    const coef = Yv === '1' ? '' : Yv === '-1' ? '-' : `${wrap(YvT)}${BS},`;
    const dydx = `${isZ(Yx) ? '' : `${YxT} + `}${coef}${dvdx}`;
    steps.push({
      title: 'Differentiate with respect to x', link: 'The equation contains dy/dx, so differentiate y = … with respect to x. Remember that v is a function of x.',
      note: 'Use the product rule or the chain rule: v is not a constant.',
      blocks: [`${BS}frac{dy}{dx} = ${BS}frac{d}{dx}${BS}left(${YT}${BS}right) = ${dydx}`], text: `dy/dx = ${Yx} + (${Yv}) dv/dx`,
    });
    const H = await norm(`simplify((${FY})-(${Yx}))`);
    const FYT = await T(FY);
    // the typed right-hand side with every y replaced by its expression in v (shown before it is simplified)
    const FTsub = FT.replace(/(?<![A-Za-z\\])y(?![A-Za-z])/g, color(CM, wrap(YT)));
    const rows = [`${dydx} = ${FTsub}`];
    rows.push(`${dydx} = ${FYT}`);
    if (!isZ(Yx)) rows.push(`${coef}${dvdx} = ${FYT} - ${wrap(YxT)}`);
    rows.push(`${coef}${dvdx} = ${await T(H)}`);
    if (Yv !== '1') rows.push(`${dvdx} = ${color(GREEN, GT)}`);
    steps.push({
      title: 'Put y and dy/dx into the equation, then solve for dv/dx',
      link: 'Replace dy/dx and every y in the original equation by what was just found. Simplify the right side, then move the terms so that dv/dx is on its own.',
      note: 'Only x and v should be left. If a y were still there, the substitution would not have helped.',
      blocks: rows, text: `dv/dx = ${G}`,
    });

    }

    const Gy = await norm(`subst(${G},v=y)`);
    let inner = null, kind = '';
    if (await splitSep(Gy)) { inner = await deSep({ rhs: Gy, x0: '', y0: '' }); kind = 'separable'; }
    else {
      const a = await norm(`diff(${Gy},y)`), b = await norm(`subst(${Gy},y=0)`);
      if (!bad(a) && !hasV(a, 'y') && isZ(await norm(`simplify((${Gy})-((${a})*y+(${b})))`))) { inner = await deLin({ p: `-(${a})`, q: b, x0: '', y0: '', pr: ['p', 'q'] }); kind = 'linear'; }
    }
    if (!inner) throw new Error('After the substitution the equation in v is neither separable nor first-order linear, so these wizards cannot finish it.');
    // the working for v: the general solution only (the point is used at the end, in x and y), without its own check
    const rest = (kind === 'separable' ? inner.slice(1) : inner).filter((st) => !/^Check in the differential equation/.test(st.title)).map(toV)
      .filter((st, i, arr) => !(/^The general solution$/.test(st.title) && /^Solve for/.test(arr[i - 1]?.title || '')));     // not the same answer twice
    steps.push(...rest);

    if (inner.answer == null) {
      const [Li, Ri] = String(inner.implicit || '').split(' = ');
      const LiS = await norm(`subst(${Li},y=${S})`);
      steps.push({ title: 'Put y back (implicit form)', link: 'Replace v by the substitution.', blocks: [color(GREEN, `${await T(LiS)} = ${await T(Ri || '0')}`)], text: `${LiS} = ${Ri}` });
      return steps;
    }
    const V = inner.answer;                                   // v as a function of x (and a constant A or C)
    const VT = inner.answerT || (await T(V));
    const solveY = async (rhs) => listItems((await giac(`solve((${S})=(${rhs}),y)`)).trim()).map((q) => q.replace(/^y=/, '')).filter((q) => q && !bad(q));
    const is = async (form) => isZ(await norm(`simplify((${S})-(${form}))`));
    /** the answer in y: the substitution relation, then y (or y^2) as the subject */
    const inY = async (rhsT, ys) => {
      const rel = `${ST} = ${rhsT}`;
      if (!throughS) return ys.length ? [rel, `y = ${color(GREEN, await T(await norm(ys)))}`] : [color(GREEN, rel)];
      const made = (await is('1/y')) ? `y = ${BS}frac{1}{${rhsT}}`
        : (await is('1/y^2')) ? `y^{2} = ${BS}frac{1}{${rhsT}}`
        : (await is('y^2')) ? `y = ${BS}pm${BS}sqrt{${rhsT}}`
        : (await is('y^3')) ? `y = ${BS}sqrt[3]{${rhsT}}`
        : (await is('x*y^2')) ? `y^{2} = ${BS}frac{${rhsT}}{x}`
        : (await is('ln(y)')) ? `y = e^{${rhsT}}`
        : (await is('sin(y)')) ? `y = ${BS}sin^{-1}${BS}left(${rhsT}${BS}right)` : '';
      return made ? [rel, color(GREEN, made)] : [color(GREEN, rel)];
    };
    const sols = await solveY(V);
    if (!sols.length && !throughS) {
      steps.push({ title: 'Put y back', link: 'Replace v by the substitution.', blocks: [color(GREEN, `${ST} = ${VT}`)], text: `${S} = ${V}` });
      return steps;
    }
    let Yend = sols.length ? await norm(sols[0]) : '';
    steps.push({
      title: 'Put y back: the general solution', link: `The working is in v, but the question is in y: replace v by ${plainText(S)}.`,
      blocks: await inY(VT, Yend), text: Yend ? `y = ${Yend}` : `${S} = ${V}`,
    });
    if (hasPt) {
      const x0 = await norm(E(v.x0)), y0 = await norm(E(v.y0));
      const S0 = await norm(`subst(${S},[x,y]=[${x0},${y0}])`);
      let C0 = '', Vc = '', cn = 'C';
      for (const cand of inner.branches || [V]) {
        const name = /(^|[^A-Za-z])A([^A-Za-z]|$)/.test(cand) ? 'A' : 'C';
        const cs = listItems((await giac(`solve(subst(${cand},x=${x0})=${S0},${name})`)).trim()).map((q) => q.replace(new RegExp(`^${name}=`), '')).filter((q) => q && !bad(q));
        if (cs.length) { C0 = await norm(cs[0]); Vc = cand; cn = name; break; }
      }
      if (!Vc) throw new Error('The condition does not fix the constant (check the point).');
      steps.push({
        title: `Use the condition  y = ${await T(y0)}  when x = ${await T(x0)}`, link: 'The question gives a point: find v there, then put it into the general solution to find the constant.',
        blocks: [`v = ${await T(S0)}${BS}quad${text('when ')}x = ${await T(x0)}`, `${await T(S0)} = ${await T(await norm(`subst(${Vc},x=${x0})`))}`, `${cn} = ${color(CC, await T(C0))}`], text: `${cn}=${C0}`,
      });
      const Vp = await norm(`simplify(subst(${Vc},${cn}=${C0}))`);
      const VpT = inner.withC ? await inner.withC(C0) : await T(Vp);
      const ys = [];
      for (const q of await solveY(Vp)) ys.push(await norm(q));
      const at = await numOf(y0);
      let pick = '';
      for (const q of ys) if (Math.abs((await numOf(`subst(${q},x=${x0})`)) - at) < 1e-6) { pick = q; break; }
      Yend = pick;
      const blocks = await inY(VpT, pick);
      const root = (await is('1/y^2')) ? `${BS}frac{1}{${BS}sqrt{${VpT}}}` : (await is('y^2')) ? `${BS}sqrt{${VpT}}` : (await is('x*y^2')) ? `${BS}sqrt{${BS}frac{${VpT}}{x}}` : '';
      if (throughS && pick && root) {
        if ((await is('y^2'))) blocks.pop();          // the ± line is replaced by the chosen root
        blocks.push(`${text(at < 0 ? 'y is negative at the point, so take the negative root: ' : 'y is positive at the point, so take the positive root: ')}`, `y = ${color(GREEN, `${at < 0 ? '-' : ''}${root}`)}`);
      }
      steps.push({ title: 'The particular solution', link: 'Put the value of the constant back into the general solution.', blocks, text: pick ? `y = ${pick}` : `${S} = ${Vp}` });
    }
    if (!Yend) return steps;
    const ok = await holds(`diff(${Yend},x)-subst(${F},y=${Yend})`);
    steps.push({ title: 'Check in the original equation', link: 'Finally, test the answer in the equation we started with.', blocks: [`${BS}frac{dy}{dx} = ${await T(await norm(`diff(${Yend},x)`))}`, okLine(ok, 'Both sides of the original equation are equal ')], text: ok ? 'check ok' : 'check failed' });
    return steps;
  });
}

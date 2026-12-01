// Topic 10: first-order differential equations, step by step.
//   separable  dy/dx = f(x) g(y)            -> split, separate, integrate both sides, remove the logarithm, use the condition, check
//   linear     dy/dx + P(x) y = Q(x)        -> P and Q, integrating factor, product rule, integrate, divide by mu, use the condition, check
// The same symbol keeps the same colour on every step (see DE_PAINT); the connector sentence (`link`) says why one step follows the other.
import { BS, GREEN, color, text, wrap, isZ, E, giac, norm, texOf, listItems, lines, inRadians, numOf } from './common.js';

const CF = '#1769c9', CG = '#d9731a', CC = '#7b3fc4', CM = '#0e8f8f';
export const DE_PAINT = {
  desep: { f: [CF, 'the part with x only, f(x)'], g: [CG, 'the part with y only, g(y)'], C: [CC, 'constant of integration'], A: [CC, 'constant A'] },
  delin: { P: [CF, 'P(x)'], Q: [CG, 'Q(x)'], '\\mu': [CM, 'integrating factor μ'], C: [CC, 'constant of integration'] },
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
const plainText = (s) => String(s).replace(/\*/g, '');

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
async function splitSep(h) {
  let best = null;
  for (const x1 of ['0', '1', '2', '-1', '3']) {
    const gx = await norm(`subst(${h},x=${x1})`);
    if (isZ(gx) || bad(gx) || hasV(gx, 'x')) continue;
    for (const k of ['1', '-1', '2', '-2', '1/2', '-1/2', '3', '1/3', '4', '1/4', '-3', '-1/3']) {       // which number goes with g and which with f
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
  let seen = 0;
  for (const xv of [0.4, 0.8, 1.3]) {
    const n = await numOf(`subst(${resid},[x,A,C]=[${xv},1.7,1.7])`);
    if (Number.isFinite(n)) { seen++; if (Math.abs(n) > 1e-6) return false; }
  }
  return seen > 0;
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

// ---------------------------------------------------------------------------------------------------------------------------------------------
export async function deSep(v) {
  return inRadians(async () => {
    const h = await norm(E(v.rhs));
    const hT = await T(E(v.rhs));                 // as typed, not recombined
    const sp = await splitSep(h);
    if (!sp) throw new Error('This equation is not separable: dy/dx cannot be written as f(x) × g(y). Try the linear wizard (dy/dx + P y = Q).');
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

    const L = await dint(`1/(${g})`, 'y'), R = await dint(f, 'x');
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
        steps.push({ title: 'Solve for y', link: 'Make y the subject.', note: sols.length > 1 ? 'Both signs are possible; a given point decides which one.' : undefined, blocks: [lines(await Promise.all(all.map(async (q) => `y &= ${color(GREEN, await T(q))}`)))], text: all.map((q) => `y=${q}`).join(' or ') });
      }
    }

    if (!YA) {
      steps.push({ title: 'The general solution (implicit form)', link: 'y cannot be made the subject in a tidy way, so the answer is left as a relation between x and y.', blocks: [color(GREEN, `${LT} = ${RT} + C`)], text: `${L} = ${R} + C` });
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
    const eq = `${BS}frac{dy}{dx} + ${isZ(P) ? '0' : wrap(PT)}${isZ(P) ? '' : `${BS},`}y = ${QT}`;
    steps.push({ title: 'The first-order linear equation', goal: eq, note: 'It must have dy/dx on its own with coefficient 1. If it does not, divide every term by the coefficient of dy/dx first.', blocks: [eq], text: `y' + (${P}) y = ${Q}` });
    steps.push({ title: 'Read off P(x) and Q(x)', link: 'Compare with the standard form  dy/dx + P(x) y = Q(x).', blocks: [`${BS}frac{dy}{dx} + P(x)${BS},y = Q(x)`, `P(x) = ${color(CF, PT)}${BS}qquad Q(x) = ${color(CG, QT)}`], text: `P=${P}, Q=${Q}` });

    const Ip = await dint(P, 'x');
    if (NONEL.test(Ip)) throw new Error('∫P dx has no elementary answer, so the integrating factor cannot be found in closed form.');
    let mu = await norm(`simplify(exp(${Ip}))`);
    const posX = /abs\(/.test(mu);
    mu = mu.replace(/abs\(([^()]*)\)/g, '$1');
    const [IpT, muT] = [await T(Ip), await T(mu)];
    steps.push({
      title: 'Find the integrating factor  μ',
      link: 'The left side is not yet a derivative of one product. Multiply by a factor μ(x) that makes it one.',
      note: `μ = e^(∫P dx). No constant is needed here: any one integrating factor will do. Use e^(ln u) = u.${posX ? ' (Taking x > 0, so |x| = x.)' : ''}`,
      blocks: [`${BS}int P${BS},dx = ${BS}int ${wrap(color(CF, PT))}${BS},dx = ${IpT}`, `${BS}mu = e^{${BS}int P${BS},dx} = e^{${IpT}} = ${color(CM, muT)}`],
      text: `mu=${mu}`,
    });

    const muP = await norm(`simplify((${mu})*(${P}))`), muQ = await norm(`simplify((${mu})*(${Q}))`);
    const [muPT, muQT] = [await T(muP), await T(muQ)];
    steps.push({
      title: 'Multiply the whole equation by μ',
      link: 'Multiply every term on both sides by μ.',
      blocks: [`${BS}mu${BS}frac{dy}{dx} + ${BS}mu P${BS},y = ${BS}mu Q`, `${color(CM, wrap(muT))}${BS}frac{dy}{dx} + ${wrap(muPT)}${BS},y = ${muQT}`],
      text: `(${mu}) y' + (${muP}) y = ${muQ}`,
    });

    const dmu = await norm(`simplify(diff(${mu},x))`);
    const same = isZ(await norm(`simplify((${dmu})-(${muP}))`));
    steps.push({
      title: 'Recognise the left side as the derivative of μy',
      link: 'Why μ works: differentiate μy with the product rule and compare with the left side of the last step.',
      note: 'The left side of step 4 is exactly the product rule for μy, because μ′ equals μP.',
      blocks: [
        `${BS}frac{d}{dx}(${BS}mu y) = ${BS}mu${BS}frac{dy}{dx} + ${BS}mu' y`,
        lines([`${BS}mu' &= ${BS}frac{d}{dx}${BS}left(${muT}${BS}right) = ${await T(dmu)}`, `${BS}mu P &= ${muPT}${same ? `${BS}quad ${BS}text{the same }${color(GREEN, BS + 'checkmark')}` : ''}`]),
        `${BS}frac{d}{dx}${BS}left(${color(CM, wrap(muT))}${BS},y${BS}right) = ${color(CM, wrap(muT))}${BS}frac{dy}{dx} + ${wrap(muPT)}${BS},y`,
        text('So the left side of step 4 is a derivative, and the equation says:'),
        `${BS}frac{d}{dx}${BS}left(${color(CM, wrap(muT))}${BS},y${BS}right) = ${muQT}`,
      ],
      text: `d/dx(mu y) = ${muQ}`,
    });

    const I = await dint(muQ, 'x');
    if (NONEL.test(I)) throw new Error('∫μQ dx has no elementary answer, so the solution cannot be written in closed form.');
    const IT = await T(I);
    const parts = /(sin|cos|exp|ln)\(/.test(muQ) && /(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(muQ) && /\*/.test(muQ);
    steps.push({
      title: 'Integrate both sides',
      link: 'The left side is a derivative, so integrating undoes it: μy equals the integral of the right side.',
      note: parts ? 'This integral is a product: use the By parts wizard if you need to see it worked out.' : undefined,
      blocks: [`${color(CM, wrap(muT))}${BS},y = ${BS}int ${wrap(muQT)}${BS},dx = ${IT} + C`],
      text: `mu y = ${I} + C`,
    });

    const Y = await norm(`simplify(((${I})+C)/(${mu}))`);
    steps.push({
      title: 'Divide by μ to get y',
      link: 'Divide both sides by μ so that y is on its own.',
      blocks: [`y = ${BS}frac{${IT} + C}{${wrap(muT)}}`, `y = ${hasPt ? '' : color(GREEN, '')}${await T(Y)}`],
      text: `y = ${Y}`,
    });
    let F = Y;
    if (hasPt) {
      const x0 = await norm(E(v.x0)), y0 = await norm(E(v.y0));
      const cs = listItems((await giac(`solve(subst(${Y},x=${x0})=${y0},C)`)).trim()).map((q) => q.replace(/^C=/, '')).filter((q) => q && !bad(q));
      if (!cs.length) throw new Error('The condition does not fix the constant (check the point).');
      const C0 = await norm(cs[0]);
      steps.push({ title: `Use the condition  y = ${await T(y0)}  when x = ${await T(x0)}`, link: 'A given point picks one curve out of the family: put the point in to find C.', blocks: [`${await T(y0)} = ${await T(await norm(`subst(${Y},x=${x0})`))}`, `C = ${color(CC, await T(C0))}`], text: `C=${C0}` });
      F = await norm(`simplify(subst(${Y},C=${C0}))`);
      steps.push({ title: 'The particular solution', link: 'Put the value of C back into the general solution.', blocks: [`y = ${color(GREEN, await T(F))}`], text: `y = ${F}` });
    } else {
      steps[steps.length - 1].blocks[1] = `y = ${color(GREEN, await T(Y))}`;
      steps[steps.length - 1].title = 'Divide by μ: the general solution';
    }
    const ok = await holds(`diff(${F},x)+(${P})*(${F})-(${Q})`);
    steps.push({ title: 'Check in the differential equation', link: 'Finally, test the answer: put y and dy/dx into the left side; it must give Q(x).', blocks: [`${BS}frac{dy}{dx} = ${await T(await norm(`diff(${F},x)`))}`, okLine(ok, "dy/dx + P(x) y equals Q(x) ")], text: ok ? 'check ok' : 'check failed' });
    return steps;
  });
}

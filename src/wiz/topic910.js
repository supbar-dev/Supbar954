// Topics 9 and 10: integration (standard integrals, substitution, by parts, definite integrals, area, volume of revolution)
// and the separable, linear and substitution differential equations (the first-order ones in the syllabus; see de.js).
import {
  BS, GREEN, ORANGE, BLUE, PURPLE, color, text, wrap, isZ, E, giac, norm, combineLogs, texOf, listItems, expr, sel, opt, lines, inRadians, numOf, joinTerms, mainLine, twoColumns,
} from './common.js';
import { parseGiac, printGiac } from '../giactex.js';
import { createPlot2D } from '../plot2d.js';
import { toFunction } from '../tofn.js';
import { realRoots } from './topic1b.js';
import { hooks } from './hooks.js';
import { withLinks } from './links.js';
import { deSep, deLin, deSub } from './de.js';
import { trigOdd, integTrig, SPEC as TRIG_SPEC } from './integtrig.js';
import { specialForm } from './intforms.js';
import katex from 'katex';

// the same object always has the same colour, from the first step to the last:  u blue, dv orange, du purple, v teal
const CU = '#1769c9', CDV = '#d9731a', CDU = '#7b3fc4', CV = '#0e8f8f';
const cu = (t) => color(CU, t), cdv = (t) => color(CDV, t), cdu = (t) => color(CDU, t), cv = (t) => color(CV, t);
/** colour every u and du in a LaTeX string (substitution wizard) */
const colorUDU = (t) => t.replace(/(?<![A-Za-z\\])du(?![A-Za-z])/g, color(CDU, 'du')).replace(/(?<![A-Za-z\\])u(?![A-Za-z])/g, color(CU, 'u'));
const paintU = (steps) => steps.map((st, i) => (i === 0 ? st : { ...st, blocks: st.blocks.map(colorUDU) }));

const fx = (n, d = 3) => String(Math.round(n * 10 ** d) / 10 ** d);
const plot = (scene) => (box) => { createPlot2D(box).setScene(scene); };
const NONELEM = /(^|[^A-Za-z])(Ei|Si|Ci|erf|erfc|Gamma|Li|Psi|integrate)\(/;   // the CAS gave up on a closed form
const dint = (g, v = 'x') => norm(`integrate(${g},${v})`);
const sameFn = async (a, b, xs = [0.37, 0.71, 1.3, 1.9, -0.45]) => {
  for (const x of xs) {
    const p = await numOf(`subst(${a},x=${x})`), q = await numOf(`subst(${b},x=${x})`);
    if (Number.isFinite(p) && Number.isFinite(q) && Math.abs(p - q) > 1e-6 * Math.max(1, Math.abs(q))) return false;
  }
  return true;
};
const okLine = (ok, good = 'Agrees with the CAS ') => (ok ? `${text(good)}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.'));

// ---- standard integrals, term by term ------------------------------------------------------------------------------------------------
function terms(n, sign = 1, out = []) {
  const m = n.t === 'paren' ? n.x : n;
  if (m.t === 'bin' && m.op === '+') { terms(m.l, sign, out); terms(m.r, sign, out); }
  else if (m.t === 'bin' && m.op === '-') { terms(m.l, sign, out); terms(m.r, -sign, out); }
  else if (m.t === 'neg') terms(m.x, -sign, out);
  else out.push({ n: m, sign });
  return out;
}

const noX = (t) => !/(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(t) && !/undef|infinity|error/i.test(t);
// textbook look for Giac's LaTeX: ln|x| instead of ln(|x|), and no dot between a number and a letter (3x, not 3·x)
const tidy = (t) => t
  .replace(/\\ln\s*\\left\(\s*\\left\|\s*\{?x\}?\s*\\right\|\s*\\right\)/g, `${BS}ln|x|`)
  .replace(/\\ln\s*\\left\(\s*\{?x\}?\s*\\right\)/g, `${BS}ln x`)
  .replace(/\\ln\s*\\left\(\s*\|\s*x\s*\|\s*\\right\)/g, `${BS}ln|x|`)
  .replace(/\\ln\s*\(\s*\|\s*x\s*\|\s*\)/g, `${BS}ln|x|`)
  .replace(/\\ln\s*\\left\(\s*\|([^|]+)\|\s*\\right\)/g, (m, a) => `${BS}ln|${a.trim()}|`)
  // (e^x)^2 is how Giac writes e^(2x): show it as the textbook does
  .replace(/\\left\(e\^\{(-?)([\d.]*)([a-z])\}\\right\)\^\{(\d+)\}/g, (m, sg, c, v, n) => `e^{${sg}${(c ? Number(c) : 1) * Number(n) === 1 ? '' : (c ? Number(c) : 1) * Number(n)}${v}}`)
  .replace(/([\da-z}])\s*\\cdot\s*(?=[a-z]|\\left\()/g, '$1 ');
const lnAbs = tidy;
const coefTex = async (a) => (a === '1' ? '' : a === '-1' ? '-' : (/[+-]/.test(a.slice(1)) ? `(${await texOf(a)})` : await texOf(a)));

/** one term of the integrand as  a * (standard function):  { kind: 'pow'|'exp'|'sin'|'cos', a, n | k } or null */
async function classify(g) {
  try {
    const n = await norm(`simplify(x*diff(${g},x)/(${g}))`);
    if (noX(n)) { const a = await norm(`simplify((${g})/x^(${n}))`); if (noX(a)) return { kind: 'pow', n, a }; }
    const k = await norm(`simplify(diff(${g},x)/(${g}))`);
    if (noX(k) && !isZ(k)) { const a = await norm(`simplify((${g})/exp((${k})*x))`); if (noX(a)) return { kind: 'exp', k, a }; }
    const m = g.match(/(sin|cos)\(([^()]*)\)/);
    if (m) {
      const k2 = await norm(`diff(${m[2]},x)`);
      if (noX(k2) && isZ(await norm(`simplify((${m[2]})-(${k2})*x)`))) {
        const a = await norm(`simplify((${g})/${m[1]}(${m[2]}))`);
        if (noX(a)) return { kind: m[1], k: k2, a };
      }
    }
  } catch { /* fall through to the plain result */ }
  return null;
}

/** the working for one term:  ∫ a·f dx = a·(standard result) = simplified answer */
async function termRow(g, F) {
  const gT = tidy(await texOf(g)), FT = lnAbs(await texOf(F));
  const c = await classify(g);
  const lhs = `${BS}int ${wrap(gT)}${BS},dx`;
  if (!c) return { row: `${lhs} &= ${FT}`, rule: null };
  const pre = await coefTex(c.a);
  const dot = pre && pre !== '-' ? `${pre}${BS}cdot ` : pre;
  const strip = (q) => q.replace(/\\cdot|\s/g, '');
  const same = (p, q) => strip(p) === strip(q);
  const done = (core, rule, rewrite = '') => ({
    row: `${lhs} &= ${rewrite ? `${rewrite}${BS},dx = ` : ''}${dot}${core}${same(dot + core, FT) ? '' : ` = ${color(GREEN, FT)}`}`,
    rule,
  });
  if (c.kind === 'pow') {
    if (c.n === '0') return { row: `${lhs} &= ${pre}${pre && pre !== '-' ? ' ' : ''}x${same(pre + 'x', FT) ? '' : ` = ${color(GREEN, FT)}`}`, rule: 'const' };
    if (c.n === '-1') return done(`${BS}ln|x|`, 'ln');
    const nT = await texOf(c.n), n1 = await norm(`${c.n}+1`), n1T = await texOf(n1);
    const awkward = (await numOf(c.n)) < 0 || !/^-?\d+$/.test(c.n);      // 1/x^2, sqrt(x): rewrite as a power of x first
    const rewrite = awkward ? `${BS}int ${pre}x^{${nT}}` : '';
    return done(`${BS}frac{x^{${n1T}}}{${n1T}}`, 'pow', rewrite);
  }
  const kT = await texOf(c.k), kx = `${c.k === '1' ? '' : c.k === '-1' ? '-' : kT}x`;
  if (c.kind === 'exp') return done(c.k === '1' ? 'e^{x}' : `${BS}frac{e^{${kx}}}{${kT}}`, 'exp');
  if (c.kind === 'sin') return done(c.k === '1' ? `-${BS}cos x` : `-${BS}frac{${BS}cos(${kx})}{${kT}}`, 'sin');
  return done(c.k === '1' ? `${BS}sin x` : `${BS}frac{${BS}sin(${kx})}{${kT}}`, 'cos');
}
const RULES = {
  const: '∫ k dx = kx',
  pow: '∫ xⁿ dx = xⁿ⁺¹/(n+1)   (n ≠ −1)',
  ln: '∫ 1/x dx = ln|x|',
  exp: '∫ e^(kx) dx = e^(kx)/k',
  sin: '∫ sin(kx) dx = −cos(kx)/k',
  cos: '∫ cos(kx) dx = sin(kx)/k',
};

/** which trigonometric identity turns this product / power into a sum (for the note), or a generic sentence */
function identityNote(raw) {
  const r = raw.replace(/\s/g, '');
  let m;
  if ((m = r.match(/(sin|cos)\(([^()]*)\)\^2/))) return m[1] === 'sin' ? 'Use  cos 2A = 1 − 2 sin²A,  so  sin²A = ½(1 − cos 2A)' : 'Use  cos 2A = 2 cos²A − 1,  so  cos²A = ½(1 + cos 2A)';
  const sc = r.match(/sin\(([^()]*)\)\*cos\(([^()]*)\)/) || r.match(/cos\(([^()]*)\)\*sin\(([^()]*)\)/);
  if (sc) return sc[1] === sc[2] ? 'Use the double-angle formula  sin 2A = 2 sin A cos A,  so  sin A cos A = ½ sin 2A' : 'Use  sin A cos B = ½[sin(A + B) + sin(A − B)]';
  if (/sin\([^()]*\)\*sin\(/.test(r)) return 'Use  sin A sin B = ½[cos(A − B) − cos(A + B)]';
  if (/cos\([^()]*\)\*cos\(/.test(r)) return 'Use  cos A cos B = ½[cos(A − B) + cos(A + B)]';
  return 'Rewrite the product of trigonometric functions as a sum, using a trigonometric identity';
}

/** Term-by-term work shared by the standard-integral and the definite-integral wizards.
 *  raw = the integrand as typed, f = its CAS form.  `limits` = ['a','b'] LaTeX strings for a definite integral (or null). */
async function termWork(raw, f, fT, limits = null) {
  // the terms of the integrand, each with its own sign; expand first only if a term is not a standard form
  const signedTerms = async (ast) => {
    const out = [];
    for (const t of terms(ast)) {
      const g = await norm(t.sign < 0 ? `-(${printGiac(t.n)})` : printGiac(t.n));
      out.push({ g, cls: await classify(g) });
    }
    return out;
  };
  const rawAst = parseGiac(raw);
  let list = rawAst ? await signedTerms(rawAst) : [];
  let expandedUsed = false, expanded = raw;
  if (!list.length || list.some((t) => !t.cls)) {
    expanded = String(await giac(`expand(${raw})`)).trim();   // plain expand: normal() would put everything over one denominator again
    const ea = parseGiac(expanded);
    if (ea) { const l2 = await signedTerms(ea); if ((l2.length && l2.every((t) => t.cls)) || !list.length) { list = l2; expandedUsed = expanded !== raw; } }
  }
  let idNote = '';
  if (list.some((t) => !t.cls) && /sin|cos/.test(raw)) {
    const lin = String(await giac(`tlin(${raw})`)).trim();      // product / power of sin and cos -> sum of sin(kx), cos(kx)
    const la = parseGiac(lin);
    if (la) { const l3 = await signedTerms(la); if (l3.length && l3.every((t) => t.cls)) { list = l3; expandedUsed = true; expanded = lin; idNote = identityNote(raw); } }
  }
  const I = (body) => (limits ? `${BS}int_{${limits[0]}}^{${limits[1]}} ${body}` : `${BS}int ${body}`);
  const out = { steps: [], rows: [], used: new Set(), Ftex: [], Fraw: [] };
  if (list.length > 1 || expandedUsed) {
    const lhs = (await Promise.all(list.map(async (t, i) => {
      const neg = t.g.startsWith('-');
      const body = neg ? await norm(`-(${t.g})`) : t.g;
      return `${i === 0 ? (neg ? '-' : '') : neg ? '-' : '+'} ${I(`${wrap(tidy(await texOf(body)))}${BS},dx`)}`;
    }))).join(' ');
    out.steps.push({
      title: idNote ? 'Use a trigonometric identity' : 'Integrate term by term',
      note: idNote ? `${idNote}. Then integrate each term.` : `${expandedUsed ? 'Expand the brackets first.  ' : ''}The integral of a sum is the sum of the integrals, and a constant factor comes outside the integral.`,
      blocks: [lines(expandedUsed
        ? [I(`${wrap(fT)}${BS},dx`), `&= ${I(`${wrap(tidy(await texOf(expanded)))}${BS},dx`)}`, ...(list.length > 1 ? [`&= ${lhs}`] : [])]
        : [I(`${wrap(fT)}${BS},dx`), `&= ${lhs}`])], text: 'split into terms',
    });
  }
  for (const t of list) {
    const F = await dint(t.g);
    const { row, rule } = await termRow(t.g, F);
    if (rule) out.used.add(rule);
    out.rows.push(row);
    out.Ftex.push(lnAbs(await texOf(F))); out.Fraw.push(F);
  }
  out.allStandard = list.length > 0 && list.every((t) => t.cls);
  out.idNote = idNote;
  out.rulesNote = `Rules used:  ${['const', 'pow', 'ln', 'exp', 'sin', 'cos'].filter((r) => out.used.has(r)).map((r) => RULES[r]).join('   ·   ')}`;
  out.sumTex = out.Ftex.map((t, i) => (i === 0 ? t : /^-/.test(t) ? t : `+ ${t}`)).join(' ');
  out.sumRaw = out.Fraw.map((t, i) => (i === 0 || t.startsWith('-') ? t : `+${t}`)).join('');
  return out;
}

const notStandard = (raw) => `${raw} is not a standard integral: it is not a sum of terms like xⁿ, 1/x, e^(kx), sin kx or cos kx. Try 'Which technique?' to choose between substitution, by parts and the other methods.`;

async function integBasic(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f));                       // for the CAS (checks, final answer)
    const raw = E(v.f).trim();                          // as typed: the working keeps the student's own form
    const fT = tidy(await texOf(raw));
    const steps = [];
    steps.push({ title: 'The integral', blocks: [`${BS}int ${wrap(fT)}${BS},dx`], text: `integral of ${raw}` });
    const w = await termWork(raw, f, fT);
    if (!w.allStandard && (await rationalParts(f))) {
      const ri = await rationalIntegral(f, 'x');
      if (ri) {
        if (ri.kind !== 'quad') steps.push({ title: 'A fraction of polynomials: use partial fractions', note: 'This is not a standard integral, but it is a fraction of polynomials: split it into partial fractions, then integrate each fraction.', blocks: [`${BS}int ${wrap(fT)}${BS},dx`], text: 'rational function' });
        steps.push(...ri.steps);
        steps.push({ title: 'Collect the terms and add the constant of integration', blocks: [`${BS}int ${wrap(fT)}${BS},dx = ${color(GREEN, `${ri.FT} + C`)}`], text: `F(x) = ${ri.F} + C` });
        const okr = await sameFn(`diff(${ri.F},x)`, f);
        steps.push({ title: 'Check by differentiating', note: 'The derivative of the answer must be the original integrand.', blocks: [okLine(okr, 'The derivative of the answer is the integrand ')], text: okr ? 'check ok' : 'check failed' });
        return steps;
      }
    }
    const special = w.allStandard ? null : await specialForm(raw);
    if (special) {
      const shown = special.integrandT || wrap(fT);
      steps[0].blocks = [`${BS}int ${shown}${BS},dx`];
      steps.push(...special.steps);
      steps.push({ title: 'The answer', note: 'Add the constant of integration.', blocks: [`${BS}int ${shown}${BS},dx = ${color(GREEN, `${special.FT} + C`)}`], text: `F(x) = ${special.F} + C` });
      const okS = await sameFn(`diff(${special.F.replace(/abs/g, '')},x)`, f);
      steps.push({ title: 'Check by differentiating', note: 'The derivative of the answer must be the original integrand.', blocks: [okLine(okS, 'The derivative of the answer is the integrand ')], text: okS ? 'check ok' : 'check failed' });
      return steps;
    }
    if (!w.allStandard) throw new Error(notStandard(raw));
    steps.push(...w.steps);
    steps.push({ title: 'Apply the standard result to each term', note: w.rulesNote, blocks: [lines(w.rows)], text: 'each term integrated' });
    const whole = await dint(f);
    // the answer is the sum of the term results, in the order they were integrated (not recombined by the CAS)
    steps.push({ title: 'Collect the terms and add the constant of integration', note: 'One constant C is enough for the whole answer.', blocks: [`${BS}int ${wrap(fT)}${BS},dx = ${color(GREEN, `${w.sumTex} + C`)}`], text: `F(x) = ${w.sumRaw} + C` });
    const ok = await sameFn(`diff(${whole},x)`, f);
    steps.push({ title: 'Check by differentiating', note: 'The derivative of the answer must be the original integrand.', blocks: [okLine(ok, 'The derivative of the answer is the integrand ')], text: ok ? 'check ok' : 'check failed' });
    return steps;
  });
}

// ---- substitution ----------------------------------------------------------------------------------------------------------------------------------
/** replace the typed substitution expression by u inside the typed integrand ("2x(x^2+1)^3", "x^2+1" -> "2x(u)^3"), or null */
function withU(rawF, rawU) {
  const rf = rawF.replace(/\s/g, ''), ru = rawU.replace(/\s/g, '');
  for (const pat of [`(${ru})`, ru]) {
    if (!rf.includes(pat)) continue;
    const out = rf.split(pat).join(/^[A-Za-z0-9]+$/.test(ru) ? 'u' : '(u)');
    try { if (parseGiac(out)) return out.replace(/\(u\)/g, 'u'); } catch { /* try next */ }
  }
  return null;
}

async function integSub(v) {
  return inRadians(async () => {
    const rawF = E(v.f).trim(), rawU = E(v.u).trim();
    const f = await norm(rawF), g = await norm(rawU);
    const lo = (v.a || '').trim() ? await norm(E(v.a)) : '', hi = (v.b || '').trim() ? await norm(E(v.b)) : '';
    const definite = !!(lo && hi);
    const fT = tidy(await texOf(rawF)), gT = tidy(await texOf(rawU));
    const fTc = fT.includes(gT) ? fT.replace(gT, cu(gT)) : fT;      // the part that becomes u, in blue, inside the integrand
    const [loT, hiT] = definite ? [await texOf(lo), await texOf(hi)] : ['', ''];
    const I = (body, a = loT, b = hiT) => (definite ? `${BS}int_{${a}}^{${b}} ${body}` : `${BS}int ${body}`);
    const steps = [];
    steps.push({
      title: 'The integral and the substitution', note: 'Let u be the inside function (the bracket, the power or the exponent) whose derivative also appears in the integrand.',
      blocks: [I(`${wrap(fTc)}${BS},dx`), cu(`${BS}text{Let } u = ${gT}`)], text: `integral of ${f}, u=${g}`,
    });
    const gp = await norm(`diff(${g},x)`);
    const gpT = tidy(await texOf(gp));
    steps.push({ title: 'Differentiate u', note: 'From du/dx = u′ we get du = u′ dx, so dx = du / u′.', blocks: [`${BS}frac{du}{dx} = ${gpT}`, `du = ${wrap(gpT)}${BS},dx ${BS}quad ${BS}Rightarrow ${BS}quad dx = ${BS}frac{du}{${wrap(gpT)}}`], text: `du/dx=${gp}` });
    const sols = listItems((await giac(`solve(u=${g},x)`)).trim()).filter((q) => q && !/error/i.test(q));
    let h = null;
    for (const s of sols) {
      const xs = await norm(s.replace(/^x=/, ''));
      const cand = await norm(`simplify(subst((${f})/(${gp}),x=${xs}))`);
      if (!/(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(cand)) { h = cand; break; }
    }
    if (h === null) throw new Error('That substitution does not remove all the x from the integral. Try a different u (usually the inside of a bracket, a power or an exponent).');
    const hT = tidy(await texOf(h));
    const fu = withU(rawF, rawU);
    if (fu) {
      steps.push({
        title: 'Substitute for u and dx', note: 'Replace the expression by u and dx by du / u′. Whatever x is left must cancel.',
        blocks: [lines([I(`${wrap(fTc)}${BS},dx`), `&= ${I(`${wrap(tidy(await texOf(fu)))}${BS}cdot ${BS}frac{du}{${wrap(gpT)}}`)}`, `&= ${I(`${hT}${BS},du`)}`])], text: `integral becomes ${h} du`,
      });
    } else {
      steps.push({ title: 'Rewrite the integral in terms of u', note: 'Replace u′dx by du and every remaining x by its expression in u. Every x must disappear.', blocks: [`${BS}int ${wrap(fT)}${BS},dx = ${BS}int ${hT}${BS},du`], text: `integral becomes ${h} du` });
    }
    let uLo = '', uHi = '';
    if (definite) {
      uLo = await norm(`subst(${g},x=${lo})`); uHi = await norm(`subst(${g},x=${hi})`);
      steps.push({
        title: 'Change the limits', note: 'Because the variable changes, the limits change too: u = g(x) at each limit. (Then there is no need to put x back.)',
        blocks: [lines([`x = ${loT} ${BS}quad &${BS}Rightarrow ${BS}quad u = ${await texOf(uLo)}`, `x = ${hiT} ${BS}quad &${BS}Rightarrow ${BS}quad u = ${await texOf(uHi)}`])], text: `limits ${uLo} to ${uHi}`,
      });
    }
    steps[steps.length - 1].then = { title: 'The integral in u', blocks: [definite ? I(`${hT}${BS},du`, await texOf(uLo), await texOf(uHi)) : `${BS}int ${hT}${BS},du`], link: 'Everything is now in u' };
    let Fu = await dint(h, 'u'), ratSteps = null;
    if (await rationalParts(await norm(`subst(${h},u=x)`))) ratSteps = await rationalIntegral(h, 'u');
    if (ratSteps) Fu = ratSteps.F;
    if (NONELEM.test(Fu)) throw new Error('After this substitution the integral in u is still not a standard one. Try a different u.');
    const FuT = ratSteps ? ratSteps.FT : tidy(await texOf(Fu));
    if (ratSteps) {
      steps.push({ title: 'The integral in u is a fraction of polynomials', note: 'Split it into partial fractions first.', blocks: [`${BS}int ${hT}${BS},du`], text: 'rational function in u' });
      steps.push(...ratSteps.steps);
    }
    const uLoT = definite ? await texOf(uLo) : '', uHiT = definite ? await texOf(uHi) : '';
    steps.push({ title: 'Integrate with respect to u', blocks: [definite ? `${I(`${hT}${BS},du`, uLoT, uHiT)} = ${BS}left[${FuT}${BS}right]_{${uLoT}}^{${uHiT}}` : `${BS}int ${hT}${BS},du = ${FuT} + C`], text: `F(u)=${Fu}` });
    {
      const st = steps[steps.length - 1];
      st.then = { title: 'Integrated', blocks: [definite ? `${BS}left[${FuT}${BS}right]_{${uLoT}}^{${uHiT}}` : `${FuT} + C`], link: 'Integrate with respect to u' };
    }
    if (definite) {
      const val = await norm(`subst(${Fu},u=${uHi})-(subst(${Fu},u=${uLo}))`);
      const chk = await norm(`integrate(${f},x,${lo},${hi})`);
      steps.push({ title: 'Evaluate between the limits', blocks: [`${await texOf(await norm(`subst(${Fu},u=${uHi})`))} - ${wrap(await texOf(await norm(`subst(${Fu},u=${uLo})`)))} = ${color(GREEN, await texOf(val))} ${BS}approx ${fx(await numOf(val), 5)}`], text: `value ${val}` });
      steps[steps.length - 1].then = { title: 'The value', blocks: [`${color(GREEN, await texOf(val))}`], link: 'Upper limit minus lower limit' };
      steps.push({ title: 'Check', blocks: [okLine(isZ(await norm(`simplify((${val})-(${chk}))`)) || Math.abs((await numOf(val)) - (await numOf(chk))) < 1e-8)], text: 'check ok' });
      return steps;
    }
    // put x back WITHOUT letting the CAS expand the bracket again: (x^2+1)^4/4, not a long polynomial
    const backRaw = String(await giac(`subst(${Fu},u=(${rawU}))`)).trim();
    const backT = tidy(await texOf(backRaw));
    steps.push({ title: 'Put x back', note: 'Replace u by g(x) so that the answer is in terms of x.', blocks: [`${BS}int ${wrap(fT)}${BS},dx = ${color(GREEN, `${backT} + C`)}`], text: `F(x) = ${backRaw} + C`, isMain: true, mainLink: 'Put x back in place of u' });
    const ok = await sameFn(`diff(${backRaw},x)`, f);
    steps.push({ title: 'Check by differentiating', blocks: [okLine(ok, 'The derivative of the answer is the integrand ')], text: ok ? 'check ok' : 'check failed' });
    return steps;
  });
}

// ---- by parts -------------------------------------------------------------------------------------------------------------------------------------------
/** the u for a second round: the polynomial factor, with the exponential / trig factor left as dv; null if not of that shape */
async function nextU(expr, prevU = '') {
  const m = expr.match(/(exp|sin|cos)\(([^()]*)\)/);
  if (!m) return null;
  const poly = await norm(`simplify((${expr})/(${m[0]}))`);
  const deg = await norm(`degree(${poly},x)`);
  if (/^\d+$/.test(deg) && Number(deg) >= 1 && !/exp|sin|cos|ln/.test(poly)) return poly;
  // e^(kx) times sin or cos: keep choosing the same kind of function for u (otherwise the integral just undoes itself)
  const e = expr.match(/exp\([^()]*\)/), tr = expr.match(/(sin|cos)\([^()]*\)/);
  if (e && tr) {
    const trigPart = await norm(`simplify((${expr})/(${e[0]}))`);
    if (!/exp/.test(trigPart)) return /sin|cos/.test(prevU) ? trigPart : e[0];
  }
  return null;
}
/** the body of a single negative term, "-\frac{3}{2}\cos 2x" -> "\frac{3}{2}\cos 2x"; null if not negative or if it is a sum */
function negBody(tex) {
  const t = tex.trim();
  if (!t.startsWith('-')) return null;
  let d = 0;
  for (let i = 1; i < t.length; i++) {
    if ('{(['.includes(t[i])) d++;
    else if ('})]'.includes(t[i])) d--;
    else if (d === 0 && (t[i] === '+' || t[i] === '-')) return null;
  }
  return t.slice(1).trim();
}
/** a signed piece {s, tex} with the two minus signs of  - (-a)  combined */
const tidied = (p) => { const b = negBody(p.tex); return b === null ? p : { ...p, s: -p.s, tex: b }; };
/** has the LaTeX a + or - outside every bracket and brace (or a leading minus)?  Then it needs brackets after a sign or an integral */
function isSum(tex) {
  const t = String(tex).replace(/\\(left|right)(?![a-z])/g, '').replace(/\\textcolor\{#\w+\}/g, '').trim();
  if (t.startsWith('-')) return true;
  let d = 0;
  for (let i = 0; i < t.length; i++) {
    if ('{(['.includes(t[i])) d++; else if ('})]'.includes(t[i])) d--;
    else if (d === 0 && i > 0 && (t[i] === '+' || t[i] === '-') && !/[\^_=(]\s*$/.test(t.slice(0, i))) return true;
  }
  return false;
}
const grouped = (tex) => (isSum(tex) ? `${BS}left(${tex}${BS}right)` : tex);
const joinPieces = (list) => list.map((p, i) => `${i === 0 ? (p.s < 0 ? '-' : '') : p.s < 0 ? '-' : '+'} ${grouped(p.tex)}`).join(' ').trim();
const signedInt = (q) => `${q.s > 0 ? '+' : '-'} ${BS}int ${grouped(q.tex)}${BS},dx`;
/** the terms of an integrand that is a sum of standard terms a·x^n, a·e^(kx), a·sin(kx), a·cos(kx); null otherwise */
async function standardTerms(expr) {
  const ex = String(await giac(`expand(${expr})`)).trim();
  const ast = parseGiac(ex);
  if (!ast) return null;
  const out = [];
  for (const t of terms(ast)) {
    const g = await norm(t.sign < 0 ? `-(${printGiac(t.n)})` : printGiac(t.n));
    if (!(await classify(g))) return null;
    out.push(g);
  }
  return out;
}

async function integParts(v) {
  return inRadians(async () => {
    const rawF = E(v.f).trim();
    const f = await norm(rawF);
    const fT = tidy(await texOf(rawF));
    const steps = [];
    // optional limits: find the antiderivative by parts, then evaluate between the limits
    const lim = (v.a || '').trim() && (v.b || '').trim() ? { a: await norm(E(v.a)), b: await norm(E(v.b)), aT: await texOf(E(v.a)), bT: await texOf(E(v.b)) } : null;
    if (lim) steps.push({ title: 'The definite integral', note: 'Find an antiderivative by parts (no constant is needed), then put in the limits.', blocks: [`${BS}int_{${lim.aT}}^{${lim.bT}} ${wrap(fT)}${BS},dx`], text: `integral of ${f} from ${lim.a} to ${lim.b}` });
    const finish = async (Fraw, FTex) => {
      if (lim) steps.push(...(await limitSteps({ FT: FTex, Fraw, f, fT, ...lim })));
      return steps;
    };
    const pieces = [];                     // u·v pieces of the answer, with the sign they carry
    const rounds = [];                     // the integral left over after each round (LaTeX)
    let integrand = f, u = await norm(E(v.u)), uRaw = E(v.u).trim(), sign = 1, round = 0, remainder = null, cyc = null;
    steps.push({
      title: 'Where integration by parts comes from', goal: `${BS}int ${wrap(fT)}${BS},dx`,
      note: 'It is the product rule read backwards. When an integrand is a product that no standard integral covers, parts turns it into a different integral that is easier.',
      blocks: [
        `${BS}frac{d}{dx}(uv) = u${BS}frac{dv}{dx} + v${BS}frac{du}{dx}`,
        `${text('integrate both sides:')}${BS}quad uv = ${BS}int u${BS}frac{dv}{dx}${BS},dx + ${BS}int v${BS}frac{du}{dx}${BS},dx`,
        `${text('rearrange:')}${BS}quad ${color(GREEN, `${BS}int u${BS},dv = uv - ${BS}int v${BS},du`)}`,
      ], text: 'int u dv = uv - int v du',
    });
    for (;;) {
      round++;
      const uT = tidy(await texOf(uRaw));
      const dv = await norm(`simplify((${integrand})/(${u}))`);
      const du = await norm(`diff(${u},x)`);
      const vv = await dint(dv);
      if (NONELEM.test(vv)) throw new Error(`u = ${uRaw} does not work: dv = ${dv} dx has no closed-form integral. Pick a factor of the integrand as u (LIATE).`);
      const dvT = tidy(await texOf(dv)), duT = tidy(await texOf(du)), vT = tidy(await texOf(vv));
      const head = round === 1 ? '' : ' (again)';
      const intT = round === 1 ? `${BS}int ${wrap(fT)}${BS},dx` : `${BS}int ${wrap(tidy(await texOf(integrand)))}${BS},dx`;
      steps.push({
        goal: round === 1 ? intT : undefined,
        title: `Choose u and dv${head}`, note: round === 1 ? 'Choose u by LIATE: Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential (the first in the list is u). Everything else, with dx, is dv.' : 'The remaining integral is still a product, so use parts again: the polynomial factor is u.',
        blocks: [lines([intT, `${cu('u')} &= ${cu(uT)} ${BS}qquad ${cdv('dv')} = ${cdv(dvT === '1' ? 'dx' : `${dvT}${BS},dx`)}`]), ...(round === 1 ? [`${text('Colour key:')}${BS}quad ${cu('u')}${BS}quad ${cdv('dv')}${BS}quad ${cdu('du')}${BS}quad ${cv('v')}`] : [])], text: `u=${u}, dv=${dv}`,
      });
      steps.push({
        title: `Differentiate u and integrate dv${head}`, blocks: [lines([`${cdu('du')} &= ${cdu(duT === '1' ? 'dx' : `${duT}${BS},dx`)}`, `${cv('v')} &= ${BS}int ${cdv(wrap(dvT))}${BS},dx = ${cv(vT)}`])], text: `du=${du}, v=${vv}`,
      });
      const vdu = await norm(`simplify((${vv})*(${du}))`);
      const vduT = tidy(await texOf(vdu));
      const uvT = tidy(await texOf(`(${uRaw})*(${vv})`));
      pieces.push({ s: sign, tex: uvT, expr: `(${u})*(${vv})` });
      rounds.push({ vduT });
      steps.push({
        title: `Apply  ∫u dv = uv − ∫v du${head}`, blocks: [lines([
          `${intT} &= ${cu('u')}${cv('v')} - ${BS}int ${cv('v')}${BS},${cdu('du')}`,
          `&= ${cu(wrap(uT))}${BS}cdot ${cv(wrap(vT))} - ${BS}int ${cv(wrap(vT))}${duT === '1' ? '' : `${BS}cdot ${cdu(wrap(duT))}`}${BS},dx`,
          `&= ${uvT} - ${BS}int ${grouped(vduT)}${BS},dx`,
        ])], text: 'uv - integral of v du',
      });
      {                                    // the whole line so far, for the main column
        // a minus in front of a negative term is shown once, as it arises, then combined in the next line
        const newest = pieces[pieces.length - 1], rest = { s: -newest.s, tex: vduT };
        const asFound = `${joinPieces([...pieces.slice(0, -1).map(tidied), newest])} ${signedInt(rest)}`;
        const neat = `${joinPieces(pieces.map(tidied))} ${signedInt(tidied(rest))}`;
        const lhs = `${BS}int ${wrap(fT)}${BS},dx`;
        steps[steps.length - 1].then = { title: `After parts${head}`, blocks: [asFound === neat ? `${lhs} = ${neat}` : lines([`${lhs} &= ${asFound}`, `&= ${neat}`])], link: round === 1 ? 'uv minus a new integral' : 'Parts again on the new integral' };
      }
      remainder = await standardTerms(vdu);
      integrand = vdu;
      if (remainder) break;
      // the original integral comes back (e^x sin x, e^x cos x ...): it is solved for at the end
      const ratio = await norm(`simplify((${vdu})/(${f}))`);
      if (noX(ratio) && !isZ(ratio)) {
        cyc = ratio;
        const cT = ratio === '1' ? '' : ratio === '-1' ? '-' : wrap(tidy(await texOf(ratio)));
        const ap = steps[steps.length - 1];
        ap.note = 'Look at the new integral on the right: it is the ORIGINAL integral again' + (ratio === '1' ? '.' : ` (times ${ratio}).`) + ' That is the signal to stop integrating by parts and solve for it, like an unknown in an equation (next step).';
        ap.blocks.push(`${color(ORANGE, `${BS}int ${vduT}${BS},dx`)} = ${color(ORANGE, `${cT}${BS}int ${wrap(fT)}${BS},dx`)}`);
        break;
      }
      if (round >= 4) break;
      const u2 = await nextU(vdu, uRaw);
      if (!u2) { remainder = null; break; }
      u = u2; uRaw = u2; sign = -sign;
    }
    if (cyc) {
      const last = pieces[pieces.length - 1];
      const t = -last.s;                                        // sign carried by the last integral
      const tc = await norm(`${t}*(${cyc})`);                   // that integral is tc times the original one
      const k1 = await norm(`1-(${tc})`);
      if (isZ(k1)) throw new Error('The original integral cancels out here, so this choice of u does not work. Try the other function as u.');
      const P = await norm(pieces.map((p) => `${p.s < 0 ? '-' : '+'}(${p.expr})`).join(''));
      const PT = joinPieces(pieces.map(tidied));
      const tcAbs = await norm(`abs(${tc})`), tcNeg = (await numOf(tc)) < 0;
      const tcTerm = `${tcNeg ? '-' : '+'} ${tcAbs === '1' ? '' : wrap(tidy(await texOf(tcAbs)))} I`;
      const k1T = tidy(await texOf(k1));
      // textbook form: take the exponential out as a common factor,  (1/2) e^x (sin x - cos x)
      const nice = async (expr, k) => {
        const e = f.match(/exp\([^()]*\)/);          // the exponential of the integrand itself, e.g. exp(2*x)
        if (!e) return null;
        const inner = await norm(`(${expr})/(${e[0]})`);
        if (/exp/.test(inner)) return null;
        const c = await norm(`1/(${k})`);
        const coef = c === '1' ? '' : (/^1\/\d+$/.test(c) ? `${BS}frac{1}{${c.slice(2)}}` : tidy(await texOf(c)));
        return `${coef}${tidy(await texOf(e[0]))}${BS}left(${tidy(await texOf(inner))}${BS}right)`;
      };
      const PsT = (await nice(P, 1)) || tidy(await texOf(await norm(`factor(${P})`)));
      const ans = await norm(`factor((${P})/(${k1}))`);
      const ansT = (await nice(P, k1)) || tidy(await texOf(ans));
      steps.push({
        title: 'The original integral comes back',
        note: 'Call the original integral I. The orange integral on the right is I again (times a number), so replace it by that multiple of I. Then collect the I terms on the left and divide.',
        blocks: [lines([`I &= ${BS}int ${wrap(fT)}${BS},dx`, `&= ${PT} ${tidied({ s: t, tex: rounds[rounds.length - 1].vduT }).s < 0 ? '-' : '+'} ${color(ORANGE, `${BS}int ${tidied({ s: t, tex: rounds[rounds.length - 1].vduT }).tex}${BS},dx`)}`, `&= ${PT} ${tcTerm}`, `${k1 === '1' ? '' : wrap(k1T)}I &= ${PsT}`, `I &= ${color(GREEN, `${ansT} + C`)}`])],
        text: `F(x) = ${ans} + C`,
        then: { title: 'The answer', blocks: [`${BS}int ${wrap(fT)}${BS},dx = ${color(GREEN, `${ansT} + C`)}`], link: 'Solve for the original integral' },
      });
      const ok = await sameFn(`diff(${ans},x)`, f);
      steps.push({ title: 'Check by differentiating', blocks: [okLine(ok, 'The derivative of the answer is the integrand ')], text: ok ? 'check ok' : 'check failed' });
      return finish(ans, ansT);
    }
    // the last integral is a standard one
    const second = await dint(integrand);
    const rows = [];
    if (remainder) for (const g of remainder) { const { row } = await termRow(g, await dint(g)); rows.push(row); }
    else rows.push(`${BS}int ${grouped(tidy(await texOf(integrand)))}${BS},dx &= ${tidy(await texOf(second))}`);
    steps.push({ title: 'Integrate the remaining integral', note: 'It is now a standard integral.', blocks: [lines(rows)], text: `second integral ${second}` });
    // assemble:  Σ ± u v   ± second   (the last integral carries the sign opposite to the last piece)
    const parts = [...pieces, { s: -pieces[pieces.length - 1].s, tex: tidy(await texOf(second)), expr: `(${second})` }];
    const longT = joinPieces([...parts.slice(0, -1).map(tidied), parts[parts.length - 1]]);
    const neatT = joinPieces(parts.map(tidied));
    const total = await norm(parts.map((p) => `${p.s < 0 ? '-' : '+'}(${p.expr})`).join(''));
    const fac = await norm(`factor(${total})`);
    const facT = tidy(await texOf(fac));
    const sameForm = facT.replace(/\s/g, '') === neatT.replace(/\s/g, '');
    steps.push({
      then: { title: 'The answer', blocks: [`${BS}int ${wrap(fT)}${BS},dx = ${color(GREEN, `${facT} + C`)}`], link: 'All the pieces together' },
      title: 'Put the pieces together', note: 'Put the pieces together and add C. Take out the common factor if you wish.',
      blocks: [lines([`${BS}int ${wrap(fT)}${BS},dx &= ${longT} + C`, ...(neatT === longT ? [] : [`&= ${neatT} + C`]), ...(sameForm ? [] : [`&= ${color(GREEN, `${facT} + C`)}`])])], text: `F(x) = ${total} + C`,
    });
    const ok = await sameFn(`diff(${total},x)`, f);
    steps.push({ title: 'Check by differentiating', blocks: [okLine(ok, 'The derivative of the answer is the integrand ')], text: ok ? 'check ok' : 'check failed' });
    return finish(total, facT);
  });
}

// ---- definite integral -----------------------------------------------------------------------------------------------------------------------------------
/** LaTeX of F with x replaced by the limit, e.g. "x^{3}/3" at 2 -> "(2)^{3}/3" (kept unevaluated, as in a textbook) */
const atLimit = (tex, limT) => tex.replace(/(^|[^A-Za-z\\])x(?![A-Za-z])/g, (m, pre) => `${pre}(${limT})`);

/** F(b) − F(a): the limits put in unevaluated, then simplified; the value; the area graph; the check.  FT / Fraw = the antiderivative (LaTeX / Giac). */
async function limitSteps({ FT, Fraw, f, fT, a, b, aT, bT }) {
  const steps = [];
  const F = await norm(Fraw);
  const Fb = await norm(`subst(${F},x=${b})`), Fa = await norm(`subst(${F},x=${a})`);
  const [FbT, FaT] = [tidy(await texOf(Fb)), tidy(await texOf(Fa))];
  const val = await combineLogs(await norm(`(${Fb})-(${Fa})`));          // ln 2 + ln 3 - ln 4 + 2 is given as 2 + ln(3/2)
  const valT = tidy(await texOf(val));
  const vn = await numOf(val);
  steps.push({
    then: { title: 'The value', blocks: [`${BS}int_{${aT}}^{${bT}} ${wrap(fT)}${BS},dx = ${color(GREEN, valT)}`], link: 'Put in the limits' },
    title: 'Substitute the limits:  F(b) − F(a)', note: 'Evaluate F at the upper limit, subtract F at the lower limit.',
    blocks: [lines([
      `F(${bT}) &= ${atLimit(FT, bT)} = ${FbT}`,
      `F(${aT}) &= ${atLimit(FT, aT)} = ${FaT}`,
      `${BS}left[F(x)${BS}right]_{${aT}}^{${bT}} &= F(${bT}) - F(${aT}) = ${wrap(FbT)} - ${wrap(FaT)} = ${color(GREEN, valT)}`,
    ])], text: `F(b)=${Fb}, F(a)=${Fa}`,
  });
  steps.push({ title: 'The value', blocks: [`${BS}int_{${aT}}^{${bT}} ${wrap(fT)}${BS},dx = ${color(GREEN, valT)} ${BS}approx ${fx(vn, 5)}`], text: `value ${val}` });
  const [an, bn] = await Promise.all([a, b].map(numOf));
  if (Number.isFinite(an) && Number.isFinite(bn) && an !== bn) {
    const ff = toFunction(f, 'x');
    const lo = Math.min(an, bn), hi = Math.max(an, bn), wd = hi - lo;
    const ys = []; for (let i = 0; i <= 60; i++) { const y = ff(lo + (wd * i) / 60); if (Number.isFinite(y) && Math.abs(y) < 1e4) ys.push(y); }
    const ymin = Math.min(0, ...ys), ymax = Math.max(0, ...ys), yh = Math.max((ymax - ymin) / 2, 1);
    steps.push({ title: 'The area under the curve', note: 'Where the curve is below the x-axis the integral counts as negative area.', blocks: [`${BS}int_{${aT}}^{${bT}} ${wrap(fT)}${BS},dx = ${valT}`], widget: plot({ curves: [{ f: ff, color: '#1769c9', label: 'y = f(x)' }], fills: [{ f1: ff, f2: () => 0, x0: lo, x1: hi, color: '#1769c9' }], view: { xmin: lo - wd * 0.35 - 0.5, xmax: hi + wd * 0.35 + 0.5, ymin: (ymin + ymax) / 2 - yh * 1.4, ymax: (ymin + ymax) / 2 + yh * 1.4 } }), text: 'graph' });
  }
  const chk = await norm(`integrate(${f},x,${a},${b})`);
  steps.push({ title: 'Check', blocks: [okLine(Math.abs(vn - (await numOf(chk))) < 1e-8)], text: 'check ok' });
  return steps;
}

async function defInt(v) {
  return inRadians(async () => {
    const rawF = E(v.f).trim(), rawA = E(v.a).trim(), rawB = E(v.b).trim();
    const f = await norm(rawF), a = await norm(rawA), b = await norm(rawB);
    const fT = tidy(await texOf(rawF)), aT = await texOf(rawA), bT = await texOf(rawB);
    const steps = [];
    steps.push({ title: 'The definite integral', blocks: [`${BS}int_{${aT}}^{${bT}} ${wrap(fT)}${BS},dx`], text: `integral of ${f} from ${a} to ${b}` });
    if (v.method === 'sum') {
      const h = await norm(`((${b})-(${a}))/n`);
      const point = await norm(`(${a})+j*(${h})`);
      const sample = await norm(`expand(subst((${f}),x=(${point})))`);
      const total = await norm(`normal((${h})*sum((${sample}),j,1,n))`);
      const value = await norm(`limit((${total}),n,inf)`);
      if (/undef|infinity|error|\bsum\b|\blimit\b/i.test(total + value) || !Number.isFinite(await numOf(value))) {
        throw new Error('The finite sum could not be evaluated. Try a polynomial or use the antiderivative method.');
      }
      const [hT, pointT, sampleT, totalT, valueT] = await Promise.all([h, point, sample, total, value].map(texOf));
      const sampleDegree = Number(await norm(`degree((${sample}),j)`));
      const sumRules = [
        `${BS}sum_{j=1}^{n}1=n`,
        `${BS}sum_{j=1}^{n}j=${BS}frac{n(n+1)}{2}`,
        `${BS}sum_{j=1}^{n}j^2=${BS}frac{n(n+1)(2n+1)}{6}`,
        `${BS}sum_{j=1}^{n}j^3=${BS}left(${BS}frac{n(n+1)}{2}${BS}right)^2`,
      ];
      steps.push({
        title: 'Partition the interval and take right endpoints',
        link: 'Divide the interval into n equal strips. The height of strip j is the value at its right endpoint.',
        blocks: [`${BS}Delta x = ${BS}frac{${bT}-(${aT})}{n} = ${hT}`, `x_j = ${aT}+j${BS}Delta x = ${pointT}`, `f(x_j)=${sampleT}`], text: 'right endpoints',
      }, {
        title: 'Add the rectangles, then take the limit',
        blocks: [`S_n = ${BS}Delta x${BS}sum_{j=1}^{n}f(x_j) = ${wrap(hT)}${BS}sum_{j=1}^{n}${wrap(sampleT)}`,
          ...sumRules.slice(0, sampleDegree + 1), `S_n = ${totalT}`, `${BS}int_{${aT}}^{${bT}}f(x)${BS},dx = ${BS}lim_{n${BS}to${BS}infty}S_n = ${color(GREEN, valueT)}`], text: `integral ${value}`,
      });
      return steps;
    }
    // 1. the antiderivative: term by term, or by partial fractions for a fraction of polynomials (no constant: it cancels)
    const w = await termWork(rawF, f, fT, [aT, bT]);
    let FT = w.sumTex, Fraw = w.sumRaw;
    const ri = !w.allStandard && (await rationalParts(f)) ? await rationalIntegral(f, 'x') : null;
    const special = !w.allStandard && !ri ? await specialForm(rawF) : null;
    if (!w.allStandard && !ri && !special && v.strict) throw new Error(notStandard(rawF));   // only the Definite integral wizard is strict; area and volume call this too
    if (special) {
      if (special.integrandT) steps[0].blocks = [`${BS}int_{${aT}}^{${bT}} ${special.integrandT}${BS},dx`];
      steps.push(...special.steps);
      FT = special.FT; Fraw = special.F;
    } else if (ri) {
      if (ri.kind !== 'quad') steps.push({ title: 'A fraction of polynomials: use partial fractions', note: 'This is not a standard integral, but it is a fraction of polynomials: split it into partial fractions, then integrate each fraction.', blocks: [`${BS}int_{${aT}}^{${bT}} ${wrap(fT)}${BS},dx`], text: 'rational function' });
      steps.push(...ri.steps);
      FT = ri.FT; Fraw = ri.F;
      steps.push({ title: 'Find the antiderivative F(x)', note: 'No constant is needed: it cancels when the limits are subtracted.', blocks: [`F(x) = ${FT}`], text: `F=${Fraw}` });
    } else {
      steps.push(...w.steps);
      steps.push({ title: 'Find the antiderivative F(x)', note: `${w.rulesNote}.  No constant is needed: it cancels when the limits are subtracted.`, blocks: [lines([...w.rows, `F(x) &= ${w.sumTex}`])], text: `F=${w.sumRaw}` });
    }
    // 2. the limits
    steps.push(...(await limitSteps({ FT, Fraw, f, fT, a, b, aT, bT })));
    return steps;
  });
}


// ---- area between curves ----------------------------------------------------------------------------------------------------------------------------------------
// The idea taught: cut the region into thin vertical strips of width dx; each strip has height (upper curve − lower curve); add the strips = integrate.
/** where f = g: exact values where they exist. When the CAS cannot solve (a log meets a parabola) the roots are located
 *  numerically, and a simple fraction that satisfies the equation is used when there is one. */
async function meetingPoints(f, g, ff, gg) {
  const d = (x) => ff(x) - gg(x);
  const out = [];
  const add = (p) => { if (!out.some((q) => Math.abs(q.n - p.n) < 1e-6)) out.push(p); };
  try {
    for (const q of listItems((await giac(`solve((${f})-(${g})=0,x)`)).trim())) {
      const sv = q.replace(/^x=/, '');
      if (!sv || /undef|error|rootof|\d{5,}|[^a-z]i([^a-z]|$)/.test(sv)) continue;
      const nv = await numOf(sv);
      if (Number.isFinite(nv) && Math.abs(d(nv)) < 1e-6 * Math.max(1, Math.abs(ff(nv)))) add({ s: await norm(sv), n: nv });
    }
  } catch { /* located numerically below */ }
  if (!/ln|log|exp|sin|cos|tan/.test(`${f} ${g}`) && out.length >= 2) return out.sort((p, q) => p.n - q.n);
  for (let x = -20; x < 20; x += 0.0537) {
    let a = x, b = x + 0.0537;
    const da = d(a), db = d(b);
    if (!Number.isFinite(da) || !Number.isFinite(db) || da * db > 0) continue;
    for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (d(a) * d(m) <= 0) b = m; else a = m; }
    const n = (a + b) / 2;
    if (Math.abs(d(n)) > 1e-6) continue;       // a jump, not a crossing
    let s = null;
    for (let den = 1; den <= 12 && !s; den++) { const top = Math.round(n * den); if (Math.abs(top / den - n) < 1e-8 && Math.abs(d(top / den)) < 1e-9) s = den === 1 ? String(top) : `${top}/${den}`; }
    add({ s: s ?? String(Math.round(n * 10000) / 10000), n, rough: !s });
  }
  return out.sort((p, q) => p.n - q.n);
}

async function area(v) {
  return inRadians(async () => {
    const rawF = E(v.f).trim(), rawG = (v.g || '').trim() ? E(v.g).trim() : '0';
    const f = await norm(rawF), g = rawG === '0' ? '0' : await norm(rawG);
    const [fT, gT] = [tidy(await texOf(rawF)), tidy(await texOf(rawG))];
    const hasG = g !== '0';
    const ff = toFunction(f, 'x'), gg = toFunction(g, 'x');
    const steps = [];
    // limits: given, or where the curves meet
    let xs; let given = false;
    if ((v.a || '').trim() && (v.b || '').trim()) {
      given = true;
      xs = [{ s: await norm(E(v.a)), n: await numOf(await norm(E(v.a))) }, { s: await norm(E(v.b)), n: await numOf(await norm(E(v.b))) }];
    } else {
      const cand = await meetingPoints(f, g, ff, gg);
      // one limit may be given (e.g. the y-axis): it closes the region on that side
      if ((v.a || '').trim()) { const s = await norm(E(v.a)), n = await numOf(s); xs = [{ s, n }, ...cand.filter((p) => p.n > n + 1e-9).slice(0, 1)]; }
      else if ((v.b || '').trim()) { const s = await norm(E(v.b)), n = await numOf(s); xs = [...cand.filter((p) => p.n < n - 1e-9).slice(-1), { s, n }]; }
      else xs = cand;
      const rough = xs.find((p) => p.rough);
      if (rough) throw new Error(`The curves also meet at x ≈ ${rough.s}, which has no exact value: give the limits a and b (the y-axis is x = 0).`);
      if (xs.length < 2) throw new Error('The curves meet in fewer than two points: give the limits a and b.');
    }
    const lo = xs[0].n, hi = xs[xs.length - 1].n, w = hi - lo;
    const [loT, hiT] = [await texOf(xs[0].s), await texOf(xs[xs.length - 1].s)];
    const vals = []; for (let i = 0; i <= 60; i++) for (const q of [ff, gg]) { const y = q(lo + (w * i) / 60); if (Number.isFinite(y) && Math.abs(y) < 1e4) vals.push(y); }
    const ymin = Math.min(...vals), ymax = Math.max(...vals), yh = Math.max((ymax - ymin) / 2, 1);
    const fills = [];
    // which curve is on top, piece by piece (the curves may cross between the limits)
    const pieces = [];
    for (let i = 0; i + 1 < xs.length; i++) {
      const A = xs[i], B = xs[i + 1], mid = (A.n + B.n) / 2;
      const top = ff(mid) >= gg(mid) ? 'f' : 'g';
      pieces.push({ A, B, top });
      fills.push({ f1: top === 'f' ? ff : gg, f2: top === 'f' ? gg : ff, x0: A.n, x1: B.n, color: i % 2 ? '#e8590c' : '#1769c9' });
    }
    // 1. the region (with the picture)
    steps.push({
      title: 'The region', goal: hasG ? `y = ${fT},${BS}quad y = ${gT}` : `y = ${fT}`,
      note: hasG ? 'The area enclosed between two curves.' : 'The area between the curve and the x-axis.',
      blocks: [hasG ? `y = ${fT},${BS}quad y = ${gT}` : `y = ${fT}${BS},${BS}quad ${text('and the x-axis')}`],
      widget: plot({ curves: [{ f: ff, color: '#1769c9', label: 'f' }, ...(hasG ? [{ f: gg, color: '#d6342b', label: 'g' }] : [])], fills, view: { xmin: lo - w * 0.4 - 0.5, xmax: hi + w * 0.4 + 0.5, ymin: (ymin + ymax) / 2 - yh * 1.5, ymax: (ymin + ymax) / 2 + yh * 1.5 } }),
      text: `y=${f}${hasG ? `, y=${g}` : ''}`,
    });
    // 2. the limits
    steps.push(given
      ? { title: 'The limits', link: 'The region is between these two values of x.', blocks: [`x = ${loT}${BS}quad ${text('to')}${BS}quad x = ${hiT}`], text: `from ${xs[0].s} to ${xs[xs.length - 1].s}` }
      : { title: 'Where the curves meet', link: 'The region is bounded where the two curves cross: put f(x) = g(x) and solve for x.', blocks: [`${await texOf(f)} = ${await texOf(g)}`, `x = ${(await Promise.all(xs.map((q) => texOf(q.s)))).join(`,${BS}quad x = `)}`], text: `intersections ${xs.map((q) => q.s).join(', ')}` });
    // 3. one thin strip
    steps.push({
      title: 'Cut it into thin strips', link: 'Cut the region into thin vertical strips of width dx. Each strip is almost a rectangle.',
      note: hasG ? 'The height of a strip is the upper curve minus the lower curve, because the lower curve is where the strip starts.' : 'The height of a strip is the height of the curve.',
      blocks: [hasG ? `${text('strip: height × width')} = (y_{upper} - y_{lower})${BS},dx` : `${text('strip: height × width')} = y${BS},dx`, `A = ${BS}int_{${loT}}^{${hiT}} ${hasG ? `(y_{upper} - y_{lower})` : 'y'}${BS},dx`], text: 'thin strip',
    });
    // 4. which curve is on top
    const topRows = [];
    for (const pc of pieces) {
      const mid = (pc.A.n + pc.B.n) / 2;
      topRows.push(`x = ${fx(mid, 3)}:${BS}quad f = ${fx(ff(mid), 4)},${BS}quad g = ${fx(gg(mid), 4)} ${BS}Rightarrow ${color(pc.top === 'f' ? '#1769c9' : '#d6342b', text(`${pc.top === 'f' ? 'f' : 'g'} is on top`))}`);
    }
    if (hasG) steps.push({ title: 'Which curve is on top?', link: 'Test one value of x between the limits to see which curve is higher.', note: pieces.length > 1 ? 'The curves cross between the limits, so the region is split into parts and the upper curve is found in each part.' : undefined, blocks: [lines(topRows)], text: 'upper minus lower' });
    // 5. the integral and its working (the definite-integral wizard's working)
    const integrands = [];
    for (const pc of pieces) integrands.push({ pc, expr: hasG ? (pc.top === 'f' ? `(${f})-(${g})` : `(${g})-(${f})`) : f });
    let total = '0';
    for (const { pc, expr: ex } of integrands) {
      const exN = await norm(`simplify(${ex})`);
      const exT = tidy(await texOf(exN));
      steps.push({ title: pieces.length > 1 ? `The integral from ${plainP(pc.A.s)} to ${plainP(pc.B.s)}` : 'Set up the integral', link: hasG ? 'Subtract the lower curve from the upper curve, then integrate between the limits.' : 'Integrate the height between the limits.', blocks: [`A = ${BS}int_{${await texOf(pc.A.s)}}^{${await texOf(pc.B.s)}} ${wrap(exT)}${BS},dx`], text: `integrand ${exN}` });
      const di = await defInt({ f: exN, a: pc.A.s, b: pc.B.s });
      for (const st of di.slice(1)) {
        if (/^The area under the curve$/.test(st.title) || /^Check$/.test(st.title)) continue;
        steps.push({ ...st, widget: undefined });
      }
      const F = await norm(`integrate(${exN},x)`);
      const piece = await norm(`simplify(subst(${F},x=${pc.B.s})-subst(${F},x=${pc.A.s}))`);
      total = await norm(`(${total})+(${piece})`);
    }
    steps.push({ title: 'The area', link: pieces.length > 1 ? 'Add the areas of the parts.' : 'The value of the integral is the area (always positive).', blocks: [`A = ${color(GREEN, await texOf(total))} ${BS}approx ${fx(await numOf(total), 5)}${BS}text{ square units}`], text: `area ${total}` });
    return steps;
  });
}
const plainP = (g) => String(g).replace(/\*/g, '');

// ---- volume of revolution --------------------------------------------------------------------------------------------------------------------------------------
// The idea taught here: cut the region into thin strips, spin each strip round the axis to get a thin disc (or a washer: a disc with a hole),
// and add the volumes.   V = pi * integral of (R^2 - r^2),  R the outer distance from the axis, r the inner one (0 when there is no hole).
/** y-axis volume, curve given as y = f(x): solve each curve for x, then work in y as the other y-axis volumes do */
async function volumeYfx(v) {
  return inRadians(async () => {
    const given = [['f', 'outer'], ['g', 'inner']].filter(([k]) => (v[k] || '').trim() || k === 'f');
    const lims = [v.a, v.b].every((q) => (q || '').trim()) ? [await numOf(await norm(E(v.a))), await numOf(await norm(E(v.b)))] : [];
    const probes = lims.length ? [(lims[0] + lims[1]) / 2, lims[1], lims[0] + (lims[1] - lims[0]) / 4] : [1, 2, 3, 0.5, 4];
    const out = { axis: 'y', a: v.a, b: v.b }, rows = [], notes = [];
    for (const [k] of given) {
      const raw = E(v[k] || '').trim();
      if (!raw) continue;
      const fx = await norm(raw);
      const cands = [];
      for (const q of listItems((await giac(`solve(y=(${fx}),x)`)).trim())) {
        const c = q.replace(/^x=/, '').replace(/=.*$/, '');
        if (!c || /undef|error|[^a-z]i([^a-z]|$)/.test(c)) continue;
        const fn = toFunction(c, 'y');
        const vals = probes.map((t) => fn(t));
        if (vals.some((z) => !Number.isFinite(z))) continue;
        cands.push({ c: await norm(c), side: vals.every((z) => z >= -1e-9) ? 'right' : vals.every((z) => z <= 1e-9) ? 'left' : 'mixed' });
      }
      if (!cands.length) throw new Error(`Could not write x in terms of y for y = ${v[k]}: give the curve as x = f(y) with the y-axis option instead.`);
      const pick = cands.find((q) => q.side === 'right') || cands[0];
      out[k === 'f' ? 'f' : 'g'] = pick.c;
      rows.push({ raw, x: pick.c, many: cands.length > 1, side: pick.side });
    }
    if (!out.g) out.g = '';
    const steps = [];
    const T = async (q) => tidy(await texOf(q));
    const blocks = [];
    for (const r of rows) {
      blocks.push(`y = ${await T(r.raw)} ${BS}quad ${BS}Rightarrow ${BS}quad x = ${color(GREEN, await T(r.x))}`);
    }
    if (rows.some((r) => r.many)) blocks.push(text('The region lies on the right of the y-axis, so take the positive value of x.'));
    steps.push({
      title: 'Write x in terms of y', goal: text('spin about the y-axis'),
      link: 'Slices are taken across the y-axis, so each has thickness dy and its radius is x. The curve is given as y = f(x), so first solve it for x.',
      note: 'Then R = x is a function of y, and the limits are values of y.',
      blocks, text: `x in terms of y: ${rows.map((r) => r.x).join(', ')}`,
    });
    steps.push(...(await volume(out)));
    return steps;
  });
}

async function volume(v) {
  if (v.axis === 'yfx') return volumeYfx(v);
  return inRadians(async () => {
    const axis = v.axis === 'y' ? 'y' : 'x';
    const d = axis;                                                  // the variable we integrate in, and the "dx" / "dy"
    const rawF = E(v.f).trim(), rawG = (v.g || '').trim() ? E(v.g).trim() : '0';
    // the integral is evaluated in x, then written in y. A constant such as 1/2 comes back from Giac as "1/2=0.5": keep the exact part
    const toX = async (g) => (axis === 'x' ? g : String(await giac(`subst(${g},y=x)`)).trim().replace(/=.*$/, ''));
    const f = await norm(rawF), g = await norm(rawG);
    const hasInner = g !== '0';
    const fX = await toX(f), gX = await toX(g);
    const ff = toFunction(fX, 'x'), gg = toFunction(gX, 'x');
    const tx = (t) => t;
    const T = async (q) => tx(tidy(await texOf(q)));
    // limits: given, or where the two curves meet
    let lo, hi;
    if ((v.a || '').trim() && (v.b || '').trim()) { lo = await norm(E(v.a)); hi = await norm(E(v.b)); }
    else if (hasInner) {
      // where the curves meet: solve f = g, and keep only the values where the two really are equal (a root of the numerator can be a false one)
      const cand = [];
      for (const q of listItems((await giac(`solve((${fX})-(${gX})=0,x)`)).trim())) {
        const sv = q.replace(/^x=/, '');
        if (!sv || /undef|error|[^a-z]i([^a-z]|$)/.test(sv)) continue;
        const nv = await numOf(sv);
        if (Number.isFinite(nv) && Math.abs(ff(nv) - gg(nv)) < 1e-6 * Math.max(1, Math.abs(ff(nv)))) cand.push({ s: await norm(sv), n: nv });
      }
      cand.sort((p, q) => p.n - q.n);
      if (cand.length < 2) throw new Error('The two curves meet in fewer than two points: give the limits.');
      lo = cand[0].s; hi = cand[cand.length - 1].s;
    } else throw new Error('Give the limits (from and to) for the region.');
    const [lon, hin] = [await numOf(lo), await numOf(hi)];
    const [loT, hiT] = [await texOf(lo), await texOf(hi)];
    const mid = (lon + hin) / 2;
    if (hasInner && ff(mid) * gg(mid) < 0) {
      // the region lies on both sides of the axis: the two solids overlap, the larger radius at each value is the solid
      const [rawFT0, rawGT0] = [tidy(await texOf(rawF)), tidy(await texOf(rawG))];
      const crossPts = [];
      for (const q of listItems((await giac(`solve((${fX})^2-(${gX})^2=0,x)`)).trim())) {
        const sv = q.replace(/^x=/, '').replace(/=.*$/, '');
        if (!sv || /undef|error|[^a-z]i([^a-z]|$)/.test(sv)) continue;
        const nv = await numOf(sv);
        if (Number.isFinite(nv) && nv > lon + 1e-9 && nv < hin - 1e-9) crossPts.push({ s: await norm(sv), n: nv });
      }
      crossPts.sort((p0, q0) => p0.n - q0.n);
      const cuts = [{ s: lo, n: lon }, ...crossPts.filter((q0, i) => !i || Math.abs(q0.n - crossPts[i - 1].n) > 1e-9), { s: hi, n: hin }];
      const pieces = [];
      for (let i = 0; i + 1 < cuts.length; i++) {
        const mm = (cuts[i].n + cuts[i + 1].n) / 2;
        const useF = Math.abs(ff(mm)) >= Math.abs(gg(mm));
        pieces.push({ a: cuts[i].s, b: cuts[i + 1].s, useF, expr: useF ? fX : gX, raw: useF ? rawFT0 : rawGT0 });
      }
      const w2 = Math.abs(hin - lon), vals2 = [];
      for (let i = 0; i <= 60; i++) for (const q of [ff, gg]) { const y = q(lon + (w2 * i) / 60); if (Number.isFinite(y) && Math.abs(y) < 1e4) vals2.push(y); }
      const m2 = Math.max(...vals2.map(Math.abs), 1);
      const sc = axis === 'x'
        ? { curves: [{ f: ff, color: '#1769c9', label: 'f' }, { f: gg, color: '#d6342b', label: 'g' }, { f: (x) => -ff(x), color: '#9db4d4', dash: [5, 4] }, { f: (x) => -gg(x), color: '#9db4d4', dash: [5, 4] }], fills: [{ f1: ff, f2: gg, x0: lon, x1: hin, color: '#1769c9' }], view: { xmin: lon - w2 * 0.4 - 0.5, xmax: hin + w2 * 0.4 + 0.5, ymin: -m2 * 1.4, ymax: m2 * 1.4 } }
        : { param: [{ x: (t) => ff(t), y: (t) => t, t0: lon, t1: hin, color: '#1769c9' }, { x: (t) => gg(t), y: (t) => t, t0: lon, t1: hin, color: '#d6342b' }, { x: (t) => -ff(t), y: (t) => t, t0: lon, t1: hin, color: '#9db4d4', dash: [5, 4] }, { x: (t) => -gg(t), y: (t) => t, t0: lon, t1: hin, color: '#9db4d4', dash: [5, 4] }], view: { xmin: -m2 * 1.4, xmax: m2 * 1.4, ymin: lon - w2 * 0.3, ymax: hin + w2 * 0.3 } };
      const st2 = [];
      st2.push({
        title: 'The region and the axis', goal: text(`spin about the ${axis}-axis`),
        note: `The region lies on both sides of the ${axis}-axis. The dashed curves are the reflections in the axis.`,
        blocks: [axis === 'x' ? `y = ${rawFT0},${BS}quad y = ${rawGT0}` : `x = ${rawFT0},${BS}quad x = ${rawGT0}`, `${loT} ${BS}le ${d} ${BS}le ${hiT}`], widget: plot(sc), text: `${axis}-axis, ${f}, ${g}, ${lo} to ${hi}`,
      });
      st2.push({
        title: 'Split the region at the axis', link: `Spin the part above the ${axis}-axis and the part below it separately.`,
        note: `Each part gives a solid. The mirror image of the lower part lies on the upper side, so the two solids overlap. The whole solid is the larger of the two at every ${d}: its radius is the larger of |f| and |g|.`,
        blocks: [`${text('radius of the slice: ')} R = ${BS}max${BS}left(|f|,${BS},|g|${BS}right)`, `V = ${BS}pi ${BS}int_{${loT}}^{${hiT}} R^{2}${BS},d${d}`], text: 'R = larger of |f| and |g|',
      });
      const rowsT = [];
      for (const pc of pieces) {
        const [aT, bT] = [await texOf(pc.a), await texOf(pc.b)];
        rowsT.push(`${aT} ${BS}le ${d} ${BS}le ${bT}:${BS}quad R = |${pc.raw}|`);
      }
      const where = crossPts.length ? `They have the same size where f = −g, that is at ${d} = ${(await Promise.all(crossPts.map((q0) => texOf(q0.s)))).join(', ')}.` : 'One curve is further from the axis over the whole range.';
      st2.push({
        title: 'Which curve gives the larger radius?', link: 'Compare |f| and |g| at a value of the variable in each part.',
        note: where, blocks: [lines(rowsT.map((rw) => rw.replace(':' + BS + 'quad', `${BS}colon${BS}quad`)))], text: pieces.map((pc) => `${pc.a}..${pc.b}: ${pc.expr}`).join('; '),
      });
      let sum = '0';
      const partTex = [];
      for (const pc of pieces) {
        const Fp = await norm(`integrate(expand((${pc.expr})^2),x)`);
        const part = await norm(`simplify(subst(${Fp},x=${pc.b})-subst(${Fp},x=${pc.a}))`);
        sum = `(${sum})+(${part})`;
        const [aT, bT] = [await texOf(pc.a), await texOf(pc.b)];
        const sq = await norm(`expand((${pc.expr})^2)`);
        partTex.push(`${BS}int_{${aT}}^{${bT}} ${wrap(await T(await toYIfNeeded(sq, axis)))}${BS},d${d} = ${BS}left[${await T(await toYIfNeeded(Fp, axis))}${BS}right]_{${aT}}^{${bT}} = ${color(GREEN, await T(part))}`);
      }
      st2.push({ title: 'Integrate each part', link: 'Square the radius, integrate, and put in the limits of the part.', blocks: partTex, text: 'integrals of R^2 on each part' });
      const total = await norm(`simplify(${sum})`);
      const totT = tidy(await texOf(total)), vnum = Math.PI * (await numOf(total));
      st2.push({
        title: 'The volume', link: 'Add the parts and multiply by π.',
        blocks: [`V = ${BS}pi ${BS}left(${(await Promise.all(partTex.map(async (_, i) => T(await norm(`simplify(subst(integrate(expand((${pieces[i].expr})^2),x),x=${pieces[i].b})-subst(integrate(expand((${pieces[i].expr})^2),x),x=${pieces[i].a}))`))))).join(' + ')}${BS}right) = ${color(GREEN, `${totT === '1' ? '' : wrap(totT)}${BS}pi`)} ${BS}approx ${fx(vnum, 5)}${BS}text{ cubic units}`], text: `V = ${total} pi`,
      });
      return st2;
    }
    const outerIsF = !hasInner || Math.abs(ff(mid)) >= Math.abs(gg(mid));
    const Rg = outerIsF ? f : g, rg = outerIsF ? g : f;
    const RX = outerIsF ? fX : gX, rX = outerIsF ? gX : fX;
    const rad = axis === 'x' ? 'y' : 'x';
    const [rawFT, rawGT] = [tidy(await texOf(rawF)), tidy(await texOf(rawG))];      // as typed, not recombined
    const RT = outerIsF ? rawFT : rawGT, rT = outerIsF ? rawGT : rawFT;
    const steps = [];

    // 1. the region and the axis (with a picture)
    const w = Math.abs(hin - lon);
    const vals = []; for (let i = 0; i <= 60; i++) for (const q of [ff, gg]) { const y = q(lon + (w * i) / 60); if (Number.isFinite(y) && Math.abs(y) < 1e4) vals.push(y); }
    const m = Math.max(...vals.map(Math.abs), 1);
    const scene = axis === 'x'
      ? { curves: [{ f: ff, color: '#1769c9', label: hasInner ? 'outer' : 'y = f(x)' }, ...(hasInner ? [{ f: gg, color: '#d6342b', label: 'inner' }] : []), { f: (x) => -(outerIsF ? ff : gg)(x), color: '#9db4d4', dash: [5, 4] }], fills: [{ f1: outerIsF ? ff : gg, f2: hasInner ? (outerIsF ? gg : ff) : () => 0, x0: lon, x1: hin, color: '#1769c9' }], view: { xmin: lon - w * 0.4 - 0.5, xmax: hin + w * 0.4 + 0.5, ymin: -m * 1.4, ymax: m * 1.4 } }
      : { param: [{ x: (t) => ff(t), y: (t) => t, t0: lon, t1: hin, color: '#1769c9' }, ...(hasInner ? [{ x: (t) => gg(t), y: (t) => t, t0: lon, t1: hin, color: '#d6342b' }] : []), { x: (t) => -(outerIsF ? ff : gg)(t), y: (t) => t, t0: lon, t1: hin, color: '#9db4d4', dash: [5, 4] }], view: { xmin: -m * 1.4, xmax: m * 1.4, ymin: lon - w * 0.3, ymax: hin + w * 0.3 } };
    const curveLines = axis === 'x'
      ? [`y = ${rawFT}${hasInner ? `,${BS}quad y = ${rawGT}` : ''}`]
      : [`x = ${rawFT}${hasInner ? `,${BS}quad x = ${rawGT}` : ''}`];
    steps.push({
      title: 'The region and the axis', goal: `${text(`spin about the ${axis}-axis`)}`,
      note: `The region is turned once completely round the ${axis}-axis. The dashed curve is its reflection: together they show the solid.`,
      blocks: [...curveLines, `${loT} ${BS}le ${d} ${BS}le ${hiT}`], widget: plot(scene), text: `${axis}-axis, ${f}${hasInner ? `, ${g}` : ''}, ${lo} to ${hi}`,
    });

    // 2. the idea: one thin slice
    steps.push({
      title: 'Cut it into thin slices', link: `The solid is hard to measure as one piece. Cut the region into thin strips of width d${d}, at right angles to the ${axis}-axis, and spin one strip.`,
      note: hasInner ? 'A strip that does not touch the axis leaves a hole in the middle when it spins: the slice is a disc with a hole, a washer.' : 'A strip that reaches the axis spins into a thin disc.',
      blocks: hasInner
        ? [`${text('washer: big disc minus the hole')}`, `dV = ${BS}pi R^{2}${BS},d${d} - ${BS}pi r^{2}${BS},d${d} = ${BS}pi${BS}left(R^{2} - r^{2}${BS}right)d${d}`, `${text(`R: from the ${axis}-axis to the outer curve.`)}`, `${text(`r: from the ${axis}-axis to the inner curve.`)}`]
        : [`${text('disc: area of a circle times thickness')}`, `dV = ${BS}pi R^{2}${BS},d${d}`, `${text(`R: from the ${axis}-axis to the curve.`)}`],
      text: 'thin slice',
    });
    steps.push({
      title: 'Add up all the slices', link: 'The whole volume is the sum of the thin slices: that sum is an integral.',
      blocks: [`V = ${BS}pi ${BS}int_{${loT}}^{${hiT}} ${hasInner ? `${BS}left(R^{2} - r^{2}${BS}right)` : 'R^{2}'}${BS},d${d}`], text: 'V = pi integral (R^2 - r^2)',
    });

    // 3. R and r from this region
    steps.push({
      title: hasInner ? 'Read R and r from the picture' : 'Read R from the picture', link: `Use the picture: which curve is further from the ${axis}-axis?`,
      note: hasInner ? 'R belongs to the curve further from the axis, r to the one nearer. Check by trying one value between the limits.' : undefined,
      blocks: hasInner ? [`R = ${RT}${BS}qquad ${text('(outer)')}`, `r = ${rT}${BS}qquad ${text('(inner)')}`] : [`R = ${RT}`], text: `R=${Rg}, r=${rg}`,
    });
    const R2 = await norm(`expand((${RX})^2)`), r2 = await norm(`expand((${rX})^2)`);
    const integrandX = hasInner ? await norm(`simplify((${RX})^2-(${rX})^2)`) : R2;
    const integrandRaw = hasInner ? `(${RX})^2-(${rX})^2` : `(${RX})^2`;
    steps.push({
      title: hasInner ? 'Square both and subtract' : 'Square R', link: 'The integral needs R² (and r²).',
      blocks: hasInner ? [`R^{2} = ${BS}left(${RT}${BS}right)^{2} = ${await T(await toYIfNeeded(R2, axis))}`, `r^{2} = ${BS}left(${rT}${BS}right)^{2} = ${await T(await toYIfNeeded(r2, axis))}`, `R^{2} - r^{2} = ${color(GREEN, await T(await toYIfNeeded(integrandX, axis)))}`] : [`R^{2} = ${BS}left(${RT}${BS}right)^{2} = ${color(GREEN, await T(await toYIfNeeded(R2, axis)))}`],
      text: `R^2-r^2 = ${integrandX}`,
    });
    steps.push({
      title: 'Set up the integral', link: `Put R² ${hasInner ? '− r² ' : ''}and the limits into V = π ∫ … d${d}.`,
      blocks: [`V = ${BS}pi ${BS}int_{${loT}}^{${hiT}} ${wrap(await T(await toYIfNeeded(integrandX, axis)))}${BS},d${d}`], text: 'set up',
    });

    // 4. integrate (the definite-integral working), written in x or y
    const di = await defInt({ f: integrandRaw.replace(/\^2/g, '^2'), a: lo, b: hi });
    const word = (t) => (axis === 'x' || !t ? t : t.replace(/\bx\b/g, 'y'));
    for (const st of di.slice(1)) {
      if (/^The area under the curve$/.test(st.title)) continue;
      steps.push({ ...st, title: word(st.title), link: word(st.link), note: word(st.note), blocks: (st.blocks || []).map((q) => (axis === 'x' ? q : relabel(q, 'y'))), widget: undefined });
    }

    // 5. the volume
    const Fi = await norm(`integrate(${integrandX},x)`);
    const val = await norm(`simplify(subst(${Fi},x=${hi})-subst(${Fi},x=${lo}))`);        // F(b) − F(a): Giac's own definite integral is unreliable here
    const valT = tidy(await texOf(val));
    const vn = Math.PI * (await numOf(val));
    steps.push({
      title: 'The volume', link: 'The integral is the sum of the thin slices; multiply by π.',
      blocks: [`V = ${BS}pi ${BS}times ${wrap(valT)} = ${color(GREEN, `${valT === '1' ? '' : wrap(valT)}${BS}pi`)} ${BS}approx ${fx(vn, 5)}${BS}text{ cubic units}`], text: `V = ${val} pi`,
    });
    return steps;
  });
}
async function toYIfNeeded(g, axis) { return axis === 'x' ? g : String(await giac(`subst(${g},x=y)`)).trim(); }

// ---- differential equations ---------------------------------------------------------------------------------------------------------------------------------------------
// ---- rational integrands: partial fractions, then integrate each fraction ----------------------------------------------------------------
/** rename x to the variable v inside LaTeX (not inside \text{...}) */
const relabel = (t, v) => (v === 'x' ? t : t.replace(/,dx/g, `,d${v}`).split(/(\\text\{[^}]*\})/).map((seg, i) => (i % 2 ? seg : seg.replace(/(^|[^A-Za-z\\])x(?![A-Za-z])/g, `$1${v}`))).join(''));

/** is expr (in x) a quotient of polynomials whose denominator is more than a power of x?  -> { w, N, D } or null */
async function rationalParts(expr) {
  if (/sin|cos|tan|exp|ln|log|sqrt|abs|asin|acos|atan/.test(expr)) return null;
  try {
    const w = await norm(`normal(${expr})`);
    const D = await norm(`denom(${w})`), N = await norm(`numer(${w})`);
    const dD = Number(await norm(`degree(${D},x)`)), dN = Number(await norm(`degree(${N},x)`));
    if (!(dD >= 1) || !Number.isFinite(dN)) return null;
    if (noX(await norm(`simplify((${D})/x^${dD})`))) return null;        // c/x^n: the power rule handles it
    return { w, N, D };
  } catch { return null; }
}

const RATIONAL_RULES = '∫ 1/(ax+b) dx = (1/a) ln|ax+b|   ·   ∫ 1/(ax+b)ⁿ dx = (ax+b)^(1−n) / (a(1−n))   ·   ∫ (Bx+C)/(x²+k) dx = (B/2) ln(x²+k) + (C/√k) tan⁻¹(x/√k)';

/** (px + q) / (a x^2 + b x + c) where the quadratic does not factorise (b^2 - 4ac < 0): complete the square, split the numerator into
 *  (a multiple of the derivative of the denominator) + (a constant), then ln and tan^-1.   -> { steps, F, FT } (in x) or null */
async function quadFraction(h) {
  const w = await norm(`normal(${h})`);
  const N = await norm(`numer(${w})`), D = await norm(`denom(${w})`);
  if (Number(await norm(`degree(${D},x)`)) !== 2) return null;
  if (!(Number(await norm(`degree(${N},x)`)) <= 1)) return null;
  const co = async (e, k) => norm(`coeff(${e},x,${k})`);
  const [a, b, c, p, q] = [await co(D, 2), await co(D, 1), await co(D, 0), await co(N, 1), await co(N, 0)];
  const disc = await norm(`(${b})^2-4*(${a})*(${c})`);
  if (!((await numOf(disc)) < 0)) return null;
  const T = async (g) => tidy(await texOf(g));
  const hs = await norm(`(${b})/(2*(${a}))`);                         // the shift:  D = a[(x + hs)^2 + k2]
  const k2 = await norm(`(${c})/(${a})-(${hs})^2`), k = await norm(`sqrt(${k2})`);
  const A = await norm(`(${p})/(2*(${a}))`), B = await norm(`(${q})-(${A})*(${b})`);
  const C2 = await norm(`(${B})/((${a})*(${k}))`);
  const base = await norm(`x+(${hs})`);                               // x - 1, say
  const [DT, NT, aT, bT, cT, kT, k2T, baseT, dDT] = [await T(D), await T(N), await T(a), await T(b), await T(c), await T(k), await T(k2), await T(base), await T(await norm(`diff(${D},x)`))];
  const hasLn = !isZ(A), hasAt = !isZ(C2);              // the numerator may be exactly the derivative (no tan⁻¹ part) or a constant (no ln part)
  const absD = (await numOf(a)) < 0;
  const lnT = absD ? `${BS}ln${BS}left|${DT}${BS}right|` : `${BS}ln${BS}left(${DT}${BS}right)`;
  const atT = `${BS}tan^{-1}${BS}left(${BS}frac{${baseT}}{${kT}}${BS}right)`;
  const coefT = async (cg) => (cg === '1' ? '' : cg === '-1' ? '-' : wrap(await T(cg)));
  const steps = [];
  steps.push({
    title: 'The denominator does not factorise', goal: `${BS}int ${BS}frac{${NT}}{${DT}}${BS},dx`,
    note: 'Partial fractions need real factors. A quadratic with b² − 4ac < 0 has none, so complete the square instead.',
    blocks: [`${BS}int ${BS}frac{${NT}}{${DT}}${BS},dx`, `b^{2} - 4ac = ${wrap(bT)}^{2} - 4(${aT})(${cT}) = ${await T(disc)} < 0`], text: 'irreducible quadratic',
  });
  const sq = (await numOf(a)) === 1
    ? lines([`${DT} &= ${BS}left(${baseT}${BS}right)^{2} - ${BS}left(${await T(await norm(`(${hs})^2`))}${BS}right) + ${wrap(cT)}`, `&= ${color('#7b3fc4', `${BS}left(${baseT}${BS}right)^{2} + ${k2T}`)}`])
    : `${DT} = ${aT}${BS}left[${BS}left(${baseT}${BS}right)^{2} + ${k2T}${BS}right]`;
  if (hasAt) steps.push({
    title: 'Complete the square in the denominator', link: 'Without real factors, write the denominator as (x + h)² + k²: this is the shape that gives tan⁻¹.',
    note: 'Half the coefficient of x is h; subtract h² and add the constant.', blocks: [sq], text: `D = ${await T(a) === '1' ? '' : ''}(${base})^2 + ${k2}`,
  });
  if (hasLn) {
    steps.push({
      title: 'Split the numerator: derivative of the denominator + a constant',
      link: 'A numerator that is the derivative of the denominator gives a logarithm. Write the numerator as a multiple of the derivative, plus what is left over.',
      blocks: [
        `${BS}frac{d}{dx}${BS}left(${DT}${BS}right) = ${dDT}`,
        `${NT} = ${wrap(await T(A))}${BS}left(${dDT}${BS}right) + ${wrap(await T(B))}`,
        `${BS}int ${BS}frac{${NT}}{${DT}}${BS},dx = ${wrap(await T(A))}${BS}int ${BS}frac{${dDT}}{${DT}}${BS},dx + ${wrap(await T(B))}${BS}int ${BS}frac{1}{${DT}}${BS},dx`,
      ], text: `A=${A}, B=${B}`,
    });
    steps.push({
      title: 'The first part: a logarithm', link: 'The top is the derivative of the bottom: ∫ f′/f dx = ln|f|.',
      note: absD ? 'The quadratic is always negative, so the bars are needed.' : 'The quadratic is always positive, so the bars are not needed.',
      blocks: [`${BS}int ${BS}frac{${dDT}}{${DT}}${BS},dx = ${lnT}`, `${wrap(await T(A))}${BS}int ${BS}frac{${dDT}}{${DT}}${BS},dx = ${color(GREEN, `${await coefT(A)}${lnT}`)}`], text: 'logarithm part',
    });
  }
  if (hasAt) steps.push({
    title: hasLn ? 'The second part: an inverse tangent' : 'The integral: an inverse tangent', link: 'Now the denominator is (x + h)² + k², with h and k as found. Put u = x + h (so du = dx) and use the standard result.',
    note: 'Standard result:  ∫ 1 / (u² + k²) du = (1/k) tan⁻¹(u / k).',
    blocks: [
      `${wrap(await T(B))}${BS}int ${BS}frac{1}{${DT}}${BS},dx = ${wrap(await T(B))}${BS}int ${BS}frac{1}{${(await numOf(a)) === 1 ? '' : `${aT}`}${BS}left[${BS}left(${baseT}${BS}right)^{2} + ${k2T}${BS}right]}${BS},dx`,
      `${BS}int ${BS}frac{1}{u^{2} + k^{2}}${BS},du = ${BS}frac{1}{k}${BS}tan^{-1}${BS}frac{u}{k}`,
      `${wrap(await T(B))}${BS}int ${BS}frac{1}{${DT}}${BS},dx = ${color(GREEN, `${await coefT(C2)}${atT}`)}`,
    ], text: 'inverse tangent part',
  });
  const F = `${hasLn ? `(${A})*ln${absD ? '(abs(' + D + '))' : '(' + D + ')'}` : ''}${hasLn && hasAt ? '+' : ''}${hasAt ? `(${C2})*atan((x+(${hs}))/(${k}))` : ''}`;
  const c2neg = /^-/.test(C2);
  const part2 = `${c2neg ? '-' : ''}${await coefT(c2neg ? await norm(C2.slice(1)) : C2)}${atT}`.replace(/^-(?=-)/, '');
  const FT = hasLn ? (hasAt ? `${await coefT(A)}${lnT} ${c2neg ? '-' : '+'} ${await coefT(c2neg ? await norm(C2.slice(1)) : C2)}${atT}` : `${await coefT(A)}${lnT}`) : part2;
  steps.push({
    title: 'Put the parts together', link: 'Add the two results, and one constant of integration.',
    blocks: [`${BS}int ${BS}frac{${NT}}{${DT}}${BS},dx = ${color(GREEN, `${FT} + C`)}`], text: `F(x) = ${F} + C`,
  });
  return { steps, F, FT };
}

/** integrate a rational function h (in variable v): the partial-fraction working (or completing the square), then each fraction. -> { steps, F, FT, kind } or null */
async function rationalIntegral(h, v = 'x') {
  const word = (t) => (t && v !== 'x' ? t.replace(/\bx\b/g, v) : t);     // "Let x = 1" -> "Let u = 1"
  const relab = (st) => ({ ...st, title: word(st.title), link: word(st.link), note: word(st.note), blocks: (st.blocks || []).map((b) => relabel(b, v)), widget: undefined });
  try {
    const hx = v === 'x' ? h : await norm(`subst(${h},${v}=x)`);
    const qf = await quadFraction(hx);
    if (qf) return { steps: qf.steps.map(relab), F: v === 'x' ? qf.F : String(await giac(`subst(${qf.F},x=${v})`)).trim(), FT: relabel(qf.FT, v), kind: 'quad' };
    const ps = await hooks.partial({ f: hx });
    const decomp = ps[ps.length - 2].text;                      // "whole = (quotient)+term+term"
    const rhs = decomp.slice(decomp.indexOf(' = ') + 3);
    const ast = parseGiac(rhs);
    if (!ast) return null;
    const rows = [], Fs = [];
    for (const t of terms(ast)) {
      const g = await norm(t.sign < 0 ? `-(${printGiac(t.n)})` : printGiac(t.n));
      const F = await dint(g);
      if (NONELEM.test(F)) return null;
      rows.push(`${BS}int ${wrap(tidy(await texOf(g)))}${BS},dx &= ${tidy(await texOf(F))}`);
      Fs.push(F);
    }
    const sumX = Fs.map((t, i) => (i === 0 || t.startsWith('-') ? t : `+${t}`)).join('');
    const F = v === 'x' ? sumX : String(await giac(`subst(${sumX},x=${v})`)).trim();
    const steps = ps.slice(0, -1).map(relab);                   // the partial-fraction working (its own check is left out)
    steps.push({ title: 'Integrate each partial fraction', note: RATIONAL_RULES, blocks: [relabel(lines(rows), v)], text: 'each fraction integrated' });
    const FTex = (await Promise.all(Fs.map(async (t) => tidy(await texOf(t))))).map((t, i) => (i === 0 ? t : /^-/.test(t) ? t : `+ ${t}`)).join(' ');
    return { steps, F, FT: relabel(FTex, v), kind: 'partial' };
  } catch { return null; }
}

// ---- the advisor: which integration technique fits? ---------------------------------------------------------------------------------------------------
/** a substitution u = cand that removes x:  { u, h } with h the integrand in u, or null */
async function trySub(f, cand) {
  const gp = await norm(`diff(${cand},x)`);
  if (isZ(gp)) return null;
  const sols = listItems((await giac(`solve(u=${cand},x)`)).trim()).filter((q) => q && !/error|undef/i.test(q));
  for (const s of sols) {
    const xs = await norm(s.replace(/^x=/, ''));
    const h = await norm(`simplify(subst((${f})/(${gp}),x=${xs}))`);
    if (noX(h)) return { u: cand, h, gp };
  }
  return null;
}
const kindOf = (s) => (/ln|log/.test(s) ? 'log' : /asin|acos|atan/.test(s) ? 'atrig' : /sin|cos|tan/.test(s) ? 'trig' : /exp|(^|[^a-z])\(?e\)?\^/.test(s) ? 'exp' : /x/.test(s) ? 'poly' : 'const');
const flatten = (n, out = []) => {
  const m = n.t === 'paren' ? n.x : n;
  if (m.t === 'bin' && m.op === '*') { flatten(m.l, out); flatten(m.r, out); } else out.push(m);
  return out;
};

async function analyse(raw, f, fT) {
  const res = { standard: null, rational: null, subst: null, parts: null, trig: null };
  res.trig = await trigOdd(raw);
  // 1. standard integrals (after expanding or a trigonometric identity)
  const tw = await termWork(raw, f, fT);
  if (tw.allStandard) res.standard = { identity: tw.idNote };
  // 2. a fraction of polynomials
  if (!res.standard) { res.rational = await rationalParts(f); if (res.rational) res.quad = !!(await quadFraction(f).catch(() => null)); }
  // 3. substitution: try the inside functions of the integrand
  const g = raw.replace(/\s/g, ''), cands = new Set();
  for (const m of g.matchAll(/(?:sin|cos|tan|exp|ln|sqrt|log|asin|acos|atan)\(((?:[^()]|\([^()]*\))*)\)/g)) cands.add(m[1]);
  for (const m of g.matchAll(/\(((?:[^()]|\([^()]*\))*)\)/g)) cands.add(m[1]);
  for (const m of g.matchAll(/(?:sin|cos|tan|exp|ln)\([^()]*\)/g)) cands.add(m[0]);
  const list = [...cands].filter((c) => /x/.test(c) && c !== 'x').sort((a, b) => a.length - b.length).slice(0, 6);
  for (const c of list) {
    const r = await trySub(f, c);
    if (!r) continue;
    const hx = await norm(`subst(${r.h},u=x)`);
    const clean = !!(await standardTerms(hx).catch(() => null));
    const rat = !clean && !!(await rationalParts(hx));
    const cand = { ...r, clean, rat };
    if (!res.subst || (clean && !res.subst.clean) || (clean === res.subst.clean && r.h.length < res.subst.h.length)) res.subst = cand;
  }
  // 4. by parts (LIATE): a product of different kinds, or ln x / tan⁻¹ x on its own
  const ast = parseGiac(raw);
  if (ast) {
    const facs = flatten(ast).map((n) => printGiac(n)).filter((s) => /x/.test(s));
    const kinds = facs.map(kindOf);
    const order = ['log', 'atrig', 'poly', 'trig', 'exp'];
    let u = null;
    if (facs.length === 1 && (kinds[0] === 'log' || kinds[0] === 'atrig')) u = facs[0];
    else if (facs.length >= 2 && new Set(kinds).size >= 2) u = facs[kinds.indexOf(order.find((k) => kinds.includes(k)))];
    if (u) {
      const un = await norm(u);
      const dv = await norm(`simplify((${f})/(${un}))`), vv = await dint(dv);
      if (!NONELEM.test(vv)) res.parts = { u, dv };
    }
  }
  return res;
}

async function integAdvice(v) {
  return inRadians(async () => {
    const raw = E(v.f).trim();
    const f = await norm(raw);
    const fT = tidy(await texOf(raw));
    const steps = [];
    const rawA = (v.a || '').trim(), rawB = (v.b || '').trim();
    const definite = !!(rawA && rawB);
    const [aT, bT] = definite ? [await texOf(E(rawA)), await texOf(E(rawB))] : ['', ''];
    steps.push({
      title: definite ? 'The definite integral' : 'The integral',
      note: definite ? 'The technique is chosen from the integrand; the limits are carried through to the end.' : undefined,
      blocks: [definite ? `${BS}int_{${aT}}^{${bT}} ${wrap(fT)}${BS},dx` : `${BS}int ${wrap(fT)}${BS},dx`], text: `integral of ${raw}`,
    });
    const a = await analyse(raw, f, fT);
        const subT = a.subst ? tidy(await texOf(a.subst.u)) : '';
    const hT = a.subst ? tidy(await texOf(a.subst.h)) : '';
    const gpT = a.subst ? tidy(await texOf(a.subst.gp)) : '';
    const partsT = a.parts ? [tidy(await texOf(a.parts.u)), tidy(await texOf(a.parts.dv))] : null;
    const checks = [
      { ok: !!a.standard, name: 'Standard integral', desc: a.standard ? `a sum of standard terms${a.standard.identity ? ' (after a trigonometric identity)' : ''}` : 'not a sum of powers of x, exponentials, sin kx, cos kx, 1/x' },
      { ok: !!a.subst, name: 'Substitution', desc: a.subst ? `a function and its derivative appear: let u = ${a.subst.u}` : 'no inside function has its derivative in the integrand', tex: a.subst ? `${BS}int ${wrap(hT)}${BS},du` : '', texLead: 'the integral becomes' },
      { ok: !!a.parts, name: 'By parts', desc: a.parts ? 'a product of different kinds of function' : 'not a product of different kinds of function', tex: a.parts ? `u = ${partsT[0]},${BS}quad dv = ${partsT[1]}${BS},dx` : '', texLead: 'LIATE gives' },
      ...(/sin|cos/.test(raw) ? [{ ok: !!a.trig, name: 'Powers of sin x and cos x', desc: a.trig ? `an odd power of ${a.trig.route === 'sin' ? 'cos' : 'sin'} x: write everything in sin x and cos x, split one off, substitute u = ${a.trig.route === 'sin' ? 'sin x' : 'cos x'}` : 'not a product of powers of sin x and cos x with an odd power' }] : []),
      { ok: !!a.rational, name: 'Fraction of polynomials', desc: a.rational ? (a.quad ? 'the denominator is a quadratic that does not factorise: complete the square' : 'split it into partial fractions first') : 'the integrand is not a quotient of polynomials' },
    ];
    steps.push({
      title: 'Which technique fits?', note: 'The wizard tests the four techniques in turn. A tick means the technique works for this integrand.', blocks: [],
      widget: (w) => {
        w.classList.add('advlist');
        for (const c of checks) {
          const row = document.createElement('div'); row.className = 'advrow' + (c.ok ? ' yes' : ' no');
          const mark = document.createElement('span'); mark.className = 'advmark'; mark.textContent = c.ok ? '✓' : '✗';
          const body = document.createElement('div'); body.className = 'advbody';
          const nm = document.createElement('b'); nm.textContent = c.name;
          const ds = document.createElement('span'); ds.textContent = `  ${c.desc}`;
          body.append(nm, ds);
          if (c.tex) {
            const t = document.createElement('div'); t.className = 'advtex';
            const lead = document.createElement('span'); lead.textContent = `${c.texLead}  `;
            const k = document.createElement('span');
            try { katex.render(c.tex, k, { throwOnError: false }); } catch { k.textContent = c.tex; }
            t.append(lead, k); body.append(t);
          }
          row.append(mark, body); w.append(row);
        }
      },
      text: 'technique check',
    });
    // choose: standard > substitution that ends in a standard integral > parts > rational > substitution that needs partial fractions
    let pick = null;
    if (a.trig) pick = 'trig';
    else if (a.standard) pick = 'standard';
    else if (a.subst && a.subst.clean) pick = 'subst';
    else if (a.parts) pick = 'parts';
    else if (a.rational) pick = 'rational';
    else if (a.subst) pick = 'subst';
    const why = {
      trig: a.trig ? `Powers of sin x and cos x with an odd power of ${a.trig.route === 'sin' ? 'cos' : 'sin'} x: use sin 2x = 2 sin x cos x if needed, split off one ${a.trig.route === 'sin' ? 'cos' : 'sin'} x for du, turn the rest into ${a.trig.route === 'sin' ? 'sin x' : 'cos x'} with sin²x + cos²x = 1, then substitute.` : '',
      standard: `It is a sum of standard integrals${a.standard && a.standard.identity ? ', after a trigonometric identity' : ''}. Integrate term by term.`,
      subst: a.subst ? `Substitute for the inside function and its derivative: every x disappears.${a.subst.rat ? ' The integral in u is a fraction of polynomials, so the substitution wizard continues with partial fractions.' : ''}` : '',
      parts: a.parts ? 'A product of different kinds of function: choose u by LIATE (Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential).' : '',
      rational: a.quad ? 'A fraction whose denominator is a quadratic with no real factors: complete the square, split the numerator into (the derivative of the denominator) + a constant, then integrate to a logarithm and a tan⁻¹.' : 'A fraction of polynomials: split it into partial fractions, then integrate each fraction (logarithms and tan⁻¹).',
    };
    const detail = {
      trig: [],
      standard: [],
      subst: a.subst ? [`u = ${subT}`, `du = ${gpT}${BS},dx`, `${BS}int ${wrap(fT)}${BS},dx = ${BS}int ${wrap(hT)}${BS},du`] : [],
      parts: a.parts ? [`u = ${partsT[0]}`, `dv = ${partsT[1]}${BS},dx`] : [],
      rational: [],
    };
    const name = { trig: definite ? 'Definite integral (powers of sin and cos)' : 'Powers of sin x and cos x', standard: definite ? 'Definite integral (standard integrals)' : 'Standard integrals', subst: 'Substitution', parts: 'By parts', rational: a.quad ? (definite ? 'Definite integral (complete the square)' : 'Complete the square: logarithm and tan⁻¹') : (definite ? 'Definite integral (partial fractions)' : 'Partial fractions, then standard integrals') };
    const open = (id, preset) => ({ id, preset });
    const targets = {
      trig: a.trig ? open('integtrig', { f: raw, a: rawA, b: rawB }) : null,
      standard: a.standard ? (definite ? open('defint', { f: raw, a: rawA, b: rawB }) : open('integbasic', { f: raw })) : null,
      subst: a.subst ? open('integsub', { f: raw, u: a.subst.u, a: rawA, b: rawB }) : null,
      parts: a.parts ? open('integparts', { f: raw, u: a.parts.u, a: rawA, b: rawB }) : null,
      rational: a.rational ? (definite ? open('defint', { f: raw, a: rawA, b: rawB }) : open('integbasic', { f: raw })) : null,
    };
    const others = ['trig', 'standard', 'subst', 'parts', 'rational'].filter((k) => k !== pick && targets[k] && (k !== 'rational' || pick !== 'standard'));
    steps.push({
      title: 'Recommendation',
      note: pick ? why[pick] : 'None of the four techniques of the syllabus gives a closed form for this integrand directly.',
      blocks: [pick ? text(`Use:  ${name[pick]}`) : text('No suitable technique found'), ...(pick ? detail[pick].map((d) => d) : [])],
      widget: (w) => {
        w.classList.add('advwrap');
        const mk = (k, primary) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'advbtn' + (primary ? ' primary' : '');
          b.textContent = `${primary ? 'Open  ' : 'Or try  '}${name[k]}  ▸`;
          b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (hooks.openWizard) hooks.openWizard(targets[k].id, targets[k].preset); });
          w.append(b);
        };
        if (pick) mk(pick, true);
        for (const k of others) mk(k, false);
      },
      text: pick ? `use ${name[pick]}` : 'no technique found',
    });
    return steps;
  });
}

/** sec^3 x and sec x tan^2 x have their own working, whichever of the wizards they are typed into */
const secOr = (build) => async (v) => {
  const typed = E(v.f).trim();
  if (/cos|sec|tan/.test(typed) && !/exp|ln|sqrt/.test(typed) && (await specialForm(typed))) return (v.a || '').trim() && (v.b || '').trim() ? defInt(v) : integBasic(v);
  return build(v);
};

export const SPECS = {
  integtrig: { ...TRIG_SPEC, build: secOr((v) => integTrig(v, integSub)) },
  integadvice: {
    title: 'Integration  (which technique?)',
    intro: 'Type an integral (add the limits for a definite integral). The wizard tests standard integrals, substitution, by parts and partial fractions, tells you which one fits and why, and opens that wizard with the values filled in.',
    fields: [expr('f', 'Integrand f(x) =', 'sin(x) tan(x)', 'Any integrand in x, for example x e^(2x),  sin x cos x,  1/(x^2 - 1)'), opt(expr('a', 'Lower limit (only for a definite integral)', '0')), opt(expr('b', 'Upper limit (only for a definite integral)', '1'))],
    example: { f: 'sin(x)*tan(x)' },
    board: false,
    build: integAdvice,
  },
  integbasic: {
    title: 'Integration  (standard integrals)',
    intro: 'Splits the integrand into terms, integrates each with the standard results, adds C.',
    fields: [expr('f', 'Integrand f(x) =', '3x^2 - 4x + 5 + 2/x', 'e.g. x^3 − 2x, e^(2x) + sin x, (x + 1)^2')],
    examples: [
      { f: '3*x^2-4*x+5+2/x' }, { f: 'exp(2*x)+sin(x)' }, { f: '(x+1)^2' }, { f: '1/x^2+sqrt(x)-7' }, { f: '(2*x-6)/(x^2-6*x+13)' }, { f: '1/((2-x)*(4*x-3))' }, { f: 'sin(x)^2' }, { f: '(3*x+5)/((x-1)*(x+2))' },
    ],
    board: true,
    build: async (v) => withLinks(await integBasic(v)),
  },
  integsub: {
    title: 'Integration by substitution',
    intro: 'You choose u; the wizard finds du, rewrites the integral in u, integrates, and puts x back (or changes the limits for a definite integral).',
    fields: [expr('f', 'Integrand f(x) =', '2x (x^2 + 1)^3'), expr('u', 'Substitution  u =', 'x^2 + 1', 'Usually the inside of a bracket, a power or an exponent'), opt(expr('a', 'Lower limit (definite integral)', '0')), opt(expr('b', 'Upper limit (definite integral)', '1'))],
    examples: [
      { f: '2*x*(x^2+1)^3', u: 'x^2+1', a: '', b: '' }, { f: 'x*exp(x^2)', u: 'x^2', a: '0', b: '1' }, { f: 'cos(x)*sin(x)^2', u: 'sin(x)', a: '', b: '' }, { f: 'x/sqrt(x^2+4)', u: 'x^2+4', a: '0', b: '2' },
      { f: '(3*x+1)^5', u: '3*x+1', a: '', b: '' }, { f: 'exp(2*x)/(1+exp(2*x))', u: '1+exp(2*x)', a: '', b: '' }, { f: '3*exp(2*x)/sqrt(exp(x)-2)', u: 'exp(x)-2', a: 'ln(3)', b: 'ln(11)' },
    ],
    board: true,
    build: async (v) => {
      const [first, ...rest] = paintU(await integSub(v));          // the integral is the first main line; choosing u sits beside it
      const steps = rest.map((st) => (st.then ? { ...st, then: { ...st.then, blocks: st.then.blocks.map(colorUDU) } } : st));
      const choose = { title: 'Choose u', note: first.note, blocks: [colorUDU(first.blocks[1])], text: first.text };
      return withLinks(twoColumns(mainLine('The integral', [first.blocks[0]], '', first.text), [choose, ...steps]));
    },
  },
  integparts: {
    title: 'Integration by parts',
    intro: 'You choose u (use LIATE); the wizard finds dv, du, v, applies ∫u dv = uv − ∫v du.',
    fields: [expr('f', 'Integrand f(x) =', 'x e^(2x)'), expr('u', 'Let u =', 'x', 'The part that gets simpler when differentiated'), opt(expr('a', 'Lower limit (definite integral)', '0')), opt(expr('b', 'Upper limit (definite integral)', '1'))],
    examples: [
      { f: 'x*exp(2*x)', u: 'x', a: '', b: '' }, { f: 'x*sin(x)', u: 'x', a: '', b: '' }, { f: 'ln(x)', u: 'ln(x)', a: '', b: '' }, { f: 'exp(x)*sin(x)', u: 'sin(x)', a: '0', b: 'pi' },
      { f: 'x^2*exp(x)', u: 'x^2', a: '', b: '' }, { f: 'x^2*sin(x)', u: 'x^2', a: '', b: '' }, { f: 'exp(2*x)*cos(3*x)', u: 'cos(3*x)', a: '', b: '' },
    ],
    board: true,
    build: secOr(async (v) => {
      const steps = withLinks(await integParts(v));
      const definite = steps[0].title === 'The definite integral';
      const given = definite ? steps[0] : { blocks: [steps[0].goal], text: steps[0].text };
      return twoColumns(mainLine('The integral', given.blocks, '', given.text), definite ? steps.slice(1) : steps);
    }),
  },
  defint: {
    title: 'Definite integral',
    intro: 'Antiderivative, F(b) − F(a), the exact and decimal value, and a graph of the area.',
    fields: [expr('f', 'f(x) =', 'x^2 + 1'), expr('a', 'From x =', '0'), expr('b', 'To x =', '3'),
      sel('method', 'Method', [['anti', 'Antiderivative'], ['sum', 'Limit of a sum']], 'anti')],
    examples: [
      { f: 'x^2+1', a: '0', b: '3' }, { f: '3*x^2-4*x+5+2/x', a: '1', b: '2' }, { f: 'exp(2*x)+cos(x)', a: '0', b: 'pi/2' }, { f: '1/(x^2-1)', a: '2', b: '3' }, { f: '(x+1)^2', a: '-1', b: '2' }, { f: 'sin(x)', a: '0', b: 'pi' }, { f: '(2*x-6)/(x^2-6*x+13)', a: '1', b: '3' },
    ],
    board: true,
    build: async (v) => withLinks(await defInt({ ...v, strict: true })),
  },
  area: {
    title: 'Area between curves',
    intro: 'The area between y = f(x) and y = g(x) (or the x-axis): the region with a picture, where the curves meet, why a thin strip has height (upper − lower), which curve is on top, then the integral with its full working.',
    fields: [expr('f', 'y = f(x)', 'x + 2'), opt(expr('g', 'y = g(x)  (leave empty for the x-axis)', 'x^2')), opt(expr('a', 'From x = (optional)', '')), opt(expr('b', 'To x = (optional)', ''))],
    examples: [
      { f: 'x+2', g: 'x^2', a: '', b: '' }, { f: 'sin(x)', g: '', a: '0', b: 'pi' }, { f: 'x^3', g: 'x', a: '', b: '' }, { f: '4-x^2', g: '', a: '-2', b: '2' },
      { f: 'exp(x)', g: 'x', a: '0', b: '1' }, { f: 'sqrt(x)', g: 'x^2', a: '', b: '' }, { f: '2', g: '4/sqrt(8-x^2)', a: '', b: '' },
    ],
    build: area,
  },
  volume: {
    title: 'Volume of revolution',
    intro: 'A region spun once round the x-axis or the y-axis. The region is cut into thin slices, each spins into a disc (or a washer, a disc with a hole), and the slices are added: V = π ∫ (R² − r²).',
    fields: [
      sel('axis', 'Rotated about the', [['x', 'x-axis   (y = f(x))'], ['yfx', 'y-axis   (curve given as y = f(x))'], ['y', 'y-axis   (curve given as x = f(y))']], 'x'),
      expr('f', 'Outer curve  (the one further from the axis)', 'sqrt(x)', 'for the y-axis write x as a function of y, using the letter y'),
      opt(expr('g', 'Inner curve  (optional: leave empty if the region reaches the axis)', 'x^2')),
      opt(expr('a', 'From (optional if two curves meet)', '0')), opt(expr('b', 'To', '4')),
    ],
    examples: [
      { axis: 'x', f: 'sqrt(x)', g: '', a: '0', b: '4' }, { axis: 'x', f: '2', g: '4/sqrt(8-x^2)', a: '', b: '' }, { axis: 'x', f: 'x+2', g: 'x^2', a: '', b: '' },
      { axis: 'y', f: 'sqrt(y)', g: '', a: '0', b: '4' }, { axis: 'y', f: 'y', g: 'y^2', a: '', b: '' }, { axis: 'x', f: 'exp(x)', g: '', a: '0', b: '1' },
      { axis: 'yfx', f: 'x^2', g: '', a: '0', b: '4' },
    ],
    build: volume,
  },
  desep: {
    title: 'Differential equation  (separable)',
    intro: 'Separates the variables in dy/dx = f(x)g(y), integrates both sides, and uses a given point to find the constant.',
    fields: [expr('rhs', 'dy/dx =', 'x y', 'a product of a function of x and a function of y'), opt(expr('x0', 'x of a condition (optional)', '0')), opt(expr('y0', 'y of the condition (optional)', '2')),
      opt(sel('ask', 'Then find', [['none', 'nothing more'], ['x', 'x when y has a value (for example, the time to reach half)'], ['y', 'y when x has a value']], 'none')), opt(expr('askval', 'The value', '50'))],
    examples: [
      { rhs: 'x*y', x0: '0', y0: '2' }, { rhs: '(1+y^2)/(1+x^2)', x0: '', y0: '' }, { rhs: 'x/y', x0: '1', y0: '2' }, { rhs: 'y*(1-y)', x0: '0', y0: '1/2' },
      { rhs: 'exp(x-y)', x0: '0', y0: '0' }, { rhs: 'cos(x)*y^2', x0: '0', y0: '1' }, { rhs: '(y+1)/(x^2)', x0: '1', y0: '1' }, { rhs: 'y*sin(x)', x0: '', y0: '' },
    ],
    build: deSep,
  },
  delin: {
    title: 'Differential equation  (first-order linear)',
    intro: 'dy/dx + f(x) y = g(x) with the integrating factor, and the particular solution when a point is given.',
    fields: [expr('p', 'f(x) =', '2/x'), expr('q', 'g(x) =', 'x'), opt(expr('x0', 'x of a condition (optional)', '1')), opt(expr('y0', 'y of the condition (optional)', '2'))],
    examples: [
      { p: '2/x', q: 'x', x0: '1', y0: '2' }, { p: '1', q: 'exp(-x)', x0: '', y0: '' }, { p: '2', q: '4*x', x0: '0', y0: '1' }, { p: '1/x', q: 'exp(x)', x0: '1', y0: '0' },
      { p: '2*x', q: 'x', x0: '', y0: '' }, { p: '-2*x', q: 'x', x0: '0', y0: '1' },
    ],
    build: deLin,
  },
  desub: {
    title: 'Differential equation  (by a substitution)',
    intro: 'Rewrites dy/dx = F(x, y) with a given substitution such as v = y/x or v = x + y, solves the new equation in v (separable or linear), then puts y back.',
    fields: [expr('rhs', 'dy/dx =', '(x+y)/x', 'the right-hand side, in x and y'), expr('sub', 'Substitution: the new variable =', 'y/x', 'a function of x and y, for example y/x, x + y, 1/y², ln y or x y²'), sel('name', 'Letter for the new variable', [['v', 'v'], ['u', 'u'], ['z', 'z'], ['w', 'w']], 'v'), opt(expr('x0', 'x of a condition (optional)', '1')), opt(expr('y0', 'y of the condition (optional)', '2'))],
    examples: [
      { rhs: '(x+y)/x', sub: 'y/x', x0: '1', y0: '2' }, { rhs: '(x+y)^2', sub: 'x+y', x0: '0', y0: '0' }, { rhs: 'x*y^2-y', sub: '1/y', x0: '', y0: '' },
      { rhs: '(x^2+y^2)/(x*y)', sub: 'y/x', x0: '', y0: '' }, { rhs: '(y^2-2*x*y)/(x^2)', sub: 'y/x', x0: '', y0: '' }, { rhs: '(x+y+1)^2', sub: 'x+y+1', x0: '0', y0: '0' },
    ],
    build: deSub,
  },
};

export const TESTS = [
  ['defint', { f: '2*x^2+1', a: '1', b: '3', method: 'sum' }],
  ['integbasic', { f: '3*x^2-4*x+5+2/x' }], ['integtrig', { f: 'sin(3*x)^2*cos(x)', a: '', b: '' }], ['integtrig', { f: 'sin(x)^3', a: '', b: '' }], ['integtrig', { f: 'sin(x)^2*cos(x)^3', a: '', b: '' }], ['integtrig', { f: 'cos(x)^3', a: '0', b: 'pi/2' }], ['integtrig', { f: 'sin(x)^3*cos(x)^2', a: '', b: '' }], ['integtrig', { f: 'sin(2*x)*cos(x)^2', a: '', b: '' }], ['integadvice', { f: 'sin(3*x)^2*cos(x)', a: '', b: '' }], ['integbasic', { f: '(2*x-6)/(x^2-6*x+13)' }], ['integbasic', { f: '1/(x^2+4*x+13)' }], ['integbasic', { f: '(3*x+1)/(x^2+2*x+2)' }], ['integbasic', { f: 'x/(x^2+4)' }], ['defint', { f: '(2*x-6)/(x^2-6*x+13)', a: '1', b: '3' }], ['integadvice', { f: '(2*x-6)/(x^2-6*x+13)', a: '', b: '' }], ['integbasic', { f: 'exp(2*x)+sin(x)' }], ['integbasic', { f: '(x+1)^2' }], ['defint', { f: '1/(x^2-1)', a: '2', b: '3' }], ['integparts', { f: 'x*exp(2*x)', u: 'x', a: '0', b: '1' }], ['integparts', { f: 'exp(x)*sin(x)', u: 'sin(x)', a: '0', b: 'pi' }], ['integadvice', { f: 'x*exp(x^2)', a: '0', b: '1' }], ['integadvice', { f: 'x*exp(2*x)', a: '0', b: '1' }], ['integadvice', { f: '1/(x^2-1)', a: '2', b: '3' }], ['integadvice', { f: 'sin(x)*tan(x)' }], ['integadvice', { f: 'x*exp(x^2)' }], ['integadvice', { f: 'x*exp(2*x)' }], ['integadvice', { f: 'ln(x)' }], ['integadvice', { f: '1/(x^2-1)' }], ['integadvice', { f: 'sin(x)*cos(x)' }], ['integadvice', { f: '3*x^2-4*x+5' }], ['integadvice', { f: 'exp(x)*sin(x)' }], ['integbasic', { f: '1/(x^2-1)' }], ['integbasic', { f: '(3*x+5)/((x-1)*(x+2))' }], ['integsub', { f: 'sin(x)*tan(x)', u: 'sin(x)', a: '', b: '' }], ['integbasic', { f: 'sin(x)*cos(x)' }], ['integbasic', { f: 'sin(x)^2' }], ['integbasic', { f: 'cos(3*x)*cos(x)' }], ['defint', { f: 'sin(x)*cos(x)', a: '0', b: 'pi/2' }], ['integbasic', { f: '1/x^2 + sqrt(x) - 7' }], ['integbasic', { f: '4*e^(-3*x) - 2*cos(5*x) + 3*sin(x/2)' }], ['integbasic', { f: 'x*(x+2)+1/x' }], ['integbasic', { f: '(2*x-1)/x' }],
  ['integsub', { f: '2*x*(x^2+1)^3', u: 'x^2+1', a: '', b: '' }], ['integsub', { f: 'x*exp(x^2)', u: 'x^2', a: '0', b: '1' }], ['integsub', { f: 'cos(x)*sin(x)^2', u: 'sin(x)', a: '', b: '' }],
  ['integparts', { f: 'x*exp(2*x)', u: 'x' }], ['integparts', { f: 'x*sin(x)', u: 'x' }], ['integparts', { f: 'ln(x)', u: 'ln(x)' }], ['integparts', { f: 'exp(x)*sin(x)', u: 'sin(x)' }], ['integparts', { f: 'exp(x)*sin(x)', u: 'exp(x)' }], ['integparts', { f: 'exp(2*x)*cos(3*x)', u: 'cos(3*x)' }], ['integparts', { f: 'x^2*exp(x)', u: 'x^2' }], ['integparts', { f: 'x^2*sin(x)', u: 'x^2' }], ['integsub', { f: 'x/sqrt(x^2+4)', u: 'x^2+4', a: '0', b: '2' }], ['integsub', { f: '(3*x+1)^5', u: '3*x+1', a: '', b: '' }], ['integsub', { f: 'exp(2*x)/(1+exp(2*x))', u: '1+exp(2*x)', a: '', b: '' }],
  ['defint', { f: 'x^2+1', a: '0', b: '3' }], ['defint', { f: '3*x^2 - 4*x + 5 + 2/x', a: '1', b: '2' }], ['defint', { f: 'exp(2*x) + cos(x)', a: '0', b: 'pi/2' }], ['defint', { f: '(x+1)^2', a: '-1', b: '2' }], ['defint', { f: '1/x^2 + sqrt(x)', a: '1', b: '4' }], ['defint', { f: 'sin(x)', a: '0', b: 'pi' }],
  ['area', { f: 'x+2', g: 'x^2', a: '', b: '' }], ['area', { f: 'x^3', g: 'x', a: '', b: '' }], ['area', { f: '4-x^2', g: '', a: '-2', b: '2' }], ['area', { f: 'exp(x)', g: 'x', a: '0', b: '1' }], ['area', { f: 'sqrt(x)', g: 'x^2', a: '', b: '' }], ['area', { f: 'sin(x)', g: '', a: '0', b: 'pi' }],
  ['volume', { axis: 'x', f: '4-x', g: '-2*x', a: '0', b: '3' }], ['volume', { axis: 'x', f: 'sqrt(x)', a: '0', b: '4' }], ['volume', { axis: 'y', f: 'y^2', a: '0', b: '2' }], ['volume', { axis: 'x', f: '2', g: '4/sqrt(8-x^2)', a: '', b: '' }], ['volume', { axis: 'x', f: 'x+2', g: 'x^2', a: '', b: '' }], ['volume', { axis: 'y', f: 'y', g: 'y^2', a: '', b: '' }],
  ['desep', { rhs: 'x*y', x0: '0', y0: '2' }], ['desep', { rhs: '(1+y^2)/(1+x^2)', x0: '', y0: '' }],
  ['delin', { p: '2/x', q: 'x', x0: '1', y0: '2' }], ['delin', { p: '1', q: 'exp(-x)', x0: '', y0: '' }], ['delin', { p: '2', q: '4*x', x0: '0', y0: '1' }], ['delin', { p: '1/x', q: '3*x', x0: '', y0: '' }], ['delin', { p: '-2*x', q: 'x', x0: '0', y0: '1' }],
  ['desep', { rhs: 'y*(1-y)', x0: '0', y0: '1/2' }], ['desep', { rhs: 'y/x', x0: '1', y0: '3' }], ['desep', { rhs: 'cos(x)*y', x0: '', y0: '' }], ['desep', { rhs: '2*x*(1+y^2)', x0: '', y0: '' }], ['desep', { rhs: 'x/y', x0: '1', y0: '2' }], ['desep', { rhs: '3*y', x0: '', y0: '' }],
  ['desub', { rhs: '(x+y)/x', sub: 'y/x', x0: '1', y0: '2' }], ['desub', { rhs: '(x+y)^2', sub: 'x+y', x0: '0', y0: '0' }], ['desub', { rhs: 'x*y^2-y', sub: '1/y', x0: '', y0: '' }], ['desub', { rhs: '(x^2+y^2)/(x*y)', sub: 'y/x', x0: '', y0: '' }],
];

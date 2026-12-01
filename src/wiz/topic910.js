// Topics 9 and 10: integration (standard integrals, substitution, by parts, definite integrals, area, volume of revolution)
// and first-order and second-order differential equations.
import {
  BS, GREEN, ORANGE, BLUE, PURPLE, color, text, wrap, isZ, E, giac, norm, texOf, listItems, expr, sel, opt, lines, inRadians, numOf, joinTerms,
} from './common.js';
import { parseGiac, printGiac } from '../giactex.js';
import { createPlot2D } from '../plot2d.js';
import { toFunction } from '../tofn.js';
import { realRoots } from './topic1b.js';
import { hooks } from './hooks.js';
import katex from 'katex';

// the same object always has the same colour, from the first step to the last:  u blue, dv orange, du purple, v teal
const CU = '#1769c9', CDV = '#d9731a', CDU = '#7b3fc4', CV = '#0e8f8f';
const cu = (t) => color(CU, t), cdv = (t) => color(CDV, t), cdu = (t) => color(CDU, t), cv = (t) => color(CV, t);
/** colour every u and du in a LaTeX string (substitution wizard) */
const colorUDU = (t) => t.replace(/(?<![A-Za-z\\])du(?![A-Za-z])/g, color(CDU, 'du')).replace(/(?<![A-Za-z\\])u(?![A-Za-z])/g, color(CU, 'u'));
const paintU = (steps) => steps.map((st, i) => (i === 0 ? st : { ...st, blocks: st.blocks.map(colorUDU) }));

// why one step leads to the next: shown between the steps on the board (and above the step in the one-step view)
const LINKS = [
  [/^A fraction of polynomials: use partial fractions/, 'Not a standard integral, but a fraction of polynomials'],
  [/^Use a trigonometric identity/, 'A product of trig functions is not standard: rewrite it as a sum'],
  [/^Integrate term by term/, 'The integrand is a sum: one integral for each term'],
  [/^Apply the standard result to each term/, 'Every term is now a standard integral'],
  [/^Collect the terms/, 'Add up the results of the terms, with one constant C'],
  [/^Check by differentiating/, 'The derivative of the answer must give back the integrand'],
  [/^Differentiate u$/, 'To replace dx we need du/dx'],
  [/^Substitute for u and dx/, 'Put u and du in place of the x-expressions: the x’s cancel'],
  [/^Rewrite the integral in terms of u/, 'Put u and du in place of the x-expressions: the x’s cancel'],
  [/^Change the limits/, 'The limits are values of x, so change them to values of u'],
  [/^The integral in u is a fraction of polynomials/, 'The integral in u is a fraction of polynomials'],
  [/^Integrate with respect to u/, 'The integral in u is now a standard one'],
  [/^Put x back/, 'The question was in x: replace u by its expression'],
  [/^Choose u and dv \(again\)/, 'The new integral is still a product: use parts again'],
  [/^Differentiate u and integrate dv/, 'The formula needs du and v'],
  [/^Apply  ∫u dv/, 'Put u, v and du into the formula'],
  [/^Integrate the remaining integral/, 'The new integral ∫v du is simpler: finish it'],
  [/^The answer/, 'Put the pieces together'],
  [/^The original integral comes back/, 'The original integral has reappeared: solve for it'],
  [/^Find the antiderivative/, 'First an antiderivative F(x)'],
  [/^Substitute the limits/, 'Now the limits: F(b) − F(a)'],
  [/^The value/, 'Simplify to an exact value and a decimal'],
  [/^The area under the curve/, 'The integral is the signed area under the curve'],
  [/^Check$/, 'Check against the CAS value'],
  // partial fractions (inside the standard-integral and substitution wizards)
  [/^Improper fraction/, 'The top is not of lower degree than the bottom'],
  [/^Factorise the denominator/, 'Partial fractions need the denominator in factors'],
  [/^Write the partial fractions with unknown constants/, 'Each factor gets its own fraction'],
  [/^Multiply both sides by the denominator/, 'Clear the denominators to find the constants'],
  [/^Let [xu] =/, 'Choose a value that removes the other terms'],
  [/^The partial fractions/, 'Put the constants back'],
  [/^Integrate each partial fraction/, 'Each fraction integrates to a logarithm (or tan⁻¹)'],
];
const withLinks = (steps) => steps.map((st, i) => {
  if (i === 0 || st.link) return st;
  const m = LINKS.find(([re]) => re.test(st.title));
  return m ? { ...st, link: m[1] } : st;
});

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
const DIFFCHECK = (F, f) => `Differentiating the answer gives back the integrand`;

// ---- standard integrals, term by term ------------------------------------------------------------------------------------------------
function terms(n, sign = 1, out = []) {
  const m = n.t === 'paren' ? n.x : n;
  if (m.t === 'bin' && m.op === '+') { terms(m.l, sign, out); terms(m.r, sign, out); }
  else if (m.t === 'bin' && m.op === '-') { terms(m.l, sign, out); terms(m.r, -sign, out); }
  else if (m.t === 'neg') terms(m.x, -sign, out);
  else out.push({ n: m, sign });
  return out;
}
const ruleName = (g) => {
  const I = BS + 'int ';
  if (/cos\(.*\)\^2|1\/cos/.test(g)) return `${I}${BS}sec^{2}(kx)${BS},dx = ${BS}frac{${BS}tan(kx)}{k}`;
  if (/exp|e\^/.test(g)) return `${I}e^{kx}${BS},dx = ${BS}frac{e^{kx}}{k}`;
  if (/sin/.test(g)) return `${I}${BS}sin(kx)${BS},dx = -${BS}frac{${BS}cos(kx)}{k}`;
  if (/cos/.test(g)) return `${I}${BS}cos(kx)${BS},dx = ${BS}frac{${BS}sin(kx)}{k}`;
  if (/^\(?[-0-9.]*\)?\*?\(?1\)?\/\(?x\)?$|^1\/x$|^[-0-9.]+\/x$/.test(g.replace(/\s/g, ''))) return `${I}${BS}frac{1}{x}${BS},dx = ${BS}ln|x|`;
  if (/x/.test(g)) return `${I}x^{n}${BS},dx = ${BS}frac{x^{n+1}}{n+1}`;
  return `${I}k${BS},dx = kx`;
};

const noX = (t) => !/(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(t) && !/undef|infinity|error/i.test(t);
// textbook look for Giac's LaTeX: ln|x| instead of ln(|x|), and no dot between a number and a letter (3x, not 3·x)
const tidy = (t) => t
  .replace(/\\ln\s*\\left\(\s*\\left\|\s*\{?x\}?\s*\\right\|\s*\\right\)/g, `${BS}ln|x|`)
  .replace(/\\ln\s*\\left\(\s*\{?x\}?\s*\\right\)/g, `${BS}ln|x|`)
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
        steps.push({ title: 'A fraction of polynomials: use partial fractions', note: 'This is not a standard integral, but it is a fraction of polynomials: split it into partial fractions, then integrate each fraction.', blocks: [`${BS}int ${wrap(fT)}${BS},dx`], text: 'rational function' });
        steps.push(...ri.steps);
        steps.push({ title: 'Collect the terms and add the constant of integration', blocks: [`${BS}int ${wrap(fT)}${BS},dx = ${color(GREEN, `${ri.FT} + C`)}`], text: `F(x) = ${ri.F} + C` });
        const okr = await sameFn(`diff(${ri.F},x)`, f);
        steps.push({ title: 'Check by differentiating', note: 'The derivative of the answer must be the original integrand.', blocks: [okLine(okr, 'The derivative of the answer is the integrand ')], text: okr ? 'check ok' : 'check failed' });
        return steps;
      }
    }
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
    if (definite) {
      const val = await norm(`subst(${Fu},u=${uHi})-(subst(${Fu},u=${uLo}))`);
      const chk = await norm(`integrate(${f},x,${lo},${hi})`);
      steps.push({ title: 'Evaluate between the limits', blocks: [`${await texOf(await norm(`subst(${Fu},u=${uHi})`))} - ${wrap(await texOf(await norm(`subst(${Fu},u=${uLo})`)))} = ${color(GREEN, await texOf(val))} ${BS}approx ${fx(await numOf(val), 5)}`], text: `value ${val}` });
      steps.push({ title: 'Check', blocks: [okLine(isZ(await norm(`simplify((${val})-(${chk}))`)) || Math.abs((await numOf(val)) - (await numOf(chk))) < 1e-8)], text: 'check ok' });
      return steps;
    }
    // put x back WITHOUT letting the CAS expand the bracket again: (x^2+1)^4/4, not a long polynomial
    const backRaw = String(await giac(`subst(${Fu},u=(${rawU}))`)).trim();
    const backT = tidy(await texOf(backRaw));
    steps.push({ title: 'Put x back', note: 'Replace u by g(x) so that the answer is in terms of x.', blocks: [`${BS}int ${wrap(fT)}${BS},dx = ${color(GREEN, `${backT} + C`)}`], text: `F(x) = ${backRaw} + C` });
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
        blocks: [lines([intT, `${cu('u')} &= ${cu(uT)} ${BS}qquad ${cdv('dv')} = ${cdv(`${dvT}${BS},dx`)}`]), ...(round === 1 ? [`${text('Colour key:')}${BS}quad ${cu('u')}${BS}quad ${cdv('dv')}${BS}quad ${cdu('du')}${BS}quad ${cv('v')}`] : [])], text: `u=${u}, dv=${dv}`,
      });
      steps.push({
        title: `Differentiate u and integrate dv${head}`, blocks: [lines([`${cdu('du')} &= ${cdu(`${duT}${BS},dx`)}`, `${cv('v')} &= ${BS}int ${cdv(wrap(dvT))}${BS},dx = ${cv(vT)}`])], text: `du=${du}, v=${vv}`,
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
          `&= ${uvT} - ${BS}int ${vduT}${BS},dx`,
        ])], text: 'uv - integral of v du',
      });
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
      const PT = pieces.map((p, i) => `${i === 0 ? (p.s < 0 ? '-' : '') : p.s < 0 ? '-' : '+'} ${wrap(p.tex)}`).join(' ').trim();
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
        blocks: [lines([`I &= ${BS}int ${wrap(fT)}${BS},dx`, `&= ${PT} ${t < 0 ? '-' : '+'} ${color(ORANGE, `${BS}int ${rounds[rounds.length - 1].vduT}${BS},dx`)}`, `&= ${PT} ${tcTerm}`, `${k1 === '1' ? '' : wrap(k1T)}I &= ${PsT}`, `I &= ${color(GREEN, `${ansT} + C`)}`])],
        text: `F(x) = ${ans} + C`,
      });
      const ok = await sameFn(`diff(${ans},x)`, f);
      steps.push({ title: 'Check by differentiating', blocks: [okLine(ok, 'The derivative of the answer is the integrand ')], text: ok ? 'check ok' : 'check failed' });
      return finish(ans, ansT);
    }
    // the last integral is a standard one
    const second = await dint(integrand);
    const rows = [];
    if (remainder) for (const g of remainder) { const { row } = await termRow(g, await dint(g)); rows.push(row); }
    else rows.push(`${BS}int ${tidy(await texOf(integrand))}${BS},dx &= ${tidy(await texOf(second))}`);
    steps.push({ title: 'Integrate the remaining integral', note: 'It is now a standard integral.', blocks: [lines(rows)], text: `second integral ${second}` });
    // assemble:  Σ ± u v   ± second   (the last integral carries the sign opposite to the last piece)
    const parts = [...pieces, { s: -pieces[pieces.length - 1].s, tex: tidy(await texOf(second)), expr: `(${second})` }];
    const longT = parts.map((p, i) => `${i === 0 ? (p.s < 0 ? '-' : '') : p.s < 0 ? '-' : '+'} ${wrap(p.tex)}`).join(' ').trim();
    const total = await norm(parts.map((p) => `${p.s < 0 ? '-' : '+'}(${p.expr})`).join(''));
    const fac = await norm(`factor(${total})`);
    const facT = tidy(await texOf(fac));
    const sameForm = facT.replace(/\s/g, '') === longT.replace(/\s/g, '');
    steps.push({
      title: 'The answer', note: 'Put the pieces together and add C. Take out the common factor if you wish.',
      blocks: [lines([`${BS}int ${wrap(fT)}${BS},dx &= ${longT} + C`, ...(sameForm ? [] : [`&= ${color(GREEN, `${facT} + C`)}`])])], text: `F(x) = ${total} + C`,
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
  const val = await norm(`(${Fb})-(${Fa})`);
  const valT = tidy(await texOf(val));
  const vn = await numOf(val);
  steps.push({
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
    // 1. the antiderivative: term by term, or by partial fractions for a fraction of polynomials (no constant: it cancels)
    const w = await termWork(rawF, f, fT, [aT, bT]);
    let FT = w.sumTex, Fraw = w.sumRaw;
    const ri = !w.allStandard && (await rationalParts(f)) ? await rationalIntegral(f, 'x') : null;
    if (ri) {
      steps.push({ title: 'A fraction of polynomials: use partial fractions', note: 'This is not a standard integral, but it is a fraction of polynomials: split it into partial fractions, then integrate each fraction.', blocks: [`${BS}int_{${aT}}^{${bT}} ${wrap(fT)}${BS},dx`], text: 'rational function' });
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


// ---- area between curves --------------------------------------------------------------------------------------------------------------------------------------
async function area(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f)), g = (v.g || '').trim() ? await norm(E(v.g)) : '0';
    const [fT, gT] = await Promise.all([f, g].map(texOf));
    const steps = [];
    steps.push({ title: 'The curves', blocks: [`y = ${fT}${g === '0' ? '' : `,${BS}quad y = ${gT}`}`, g === '0' ? text('and the x-axis') : ' '].filter((b) => b.trim()), text: `y=${f}${g === '0' ? '' : `, y=${g}`}` });
    let xs;
    if ((v.a || '').trim() && (v.b || '').trim()) {
      xs = [{ s: await norm(E(v.a)), n: await numOf(await norm(E(v.a))) }, { s: await norm(E(v.b)), n: await numOf(await norm(E(v.b))) }];
      steps.push({ title: 'The limits', blocks: [`x = ${await texOf(xs[0].s)}${BS}quad ${text('to')}${BS}quad x = ${await texOf(xs[1].s)}`], text: `from ${xs[0].s} to ${xs[1].s}` });
    } else {
      const diff = await norm(`numer(normal((${f})-(${g})))`);
      xs = await realRoots(diff);
      if (xs.length < 2) throw new Error('The curves meet in fewer than two points: give the limits a and b.');
      steps.push({ title: 'Where the curves meet', note: 'Put f(x) = g(x) and solve.', blocks: [`${await texOf(f)} = ${await texOf(g)} ${BS}Rightarrow x = ${(await Promise.all(xs.map((q) => texOf(q.s)))).join(`,${BS}; `)}`], text: `intersections ${xs.map((q) => q.s).join(', ')}` });
    }
    const ff = toFunction(f, 'x'), gg = toFunction(g, 'x');
    let total = '0';
    const rows = [], fills = [];
    for (let i = 0; i + 1 < xs.length; i++) {
      const a = xs[i], b = xs[i + 1];
      const mid = (a.n + b.n) / 2;
      const top = ff(mid) >= gg(mid) ? f : g, bottom = top === f ? g : f;
      const piece = await norm(`integrate((${top})-(${bottom}),x,${a.s},${b.s})`);
      total = await norm(`(${total})+(${piece})`);
      rows.push(`${BS}int_{${await texOf(a.s)}}^{${await texOf(b.s)}} ${wrap(await texOf(top))} - ${wrap(await texOf(bottom))}${BS},dx = ${await texOf(piece)}`);
      fills.push({ f1: top === f ? ff : gg, f2: top === f ? gg : ff, x0: a.n, x1: b.n, color: i % 2 ? '#e8590c' : '#1769c9' });
    }
    steps.push({ title: 'Which curve is on top?', note: 'Test a value of x between the limits: the area is ∫(upper − lower) dx.', blocks: [lines(rows)], text: 'upper minus lower' });
    steps.push({ title: 'The area', blocks: [`A = ${color(GREEN, await texOf(total))} ${BS}approx ${fx(await numOf(total), 5)}${BS}text{ square units}`], text: `area ${total}` });
    const lo = xs[0].n, hi = xs[xs.length - 1].n, w = hi - lo;
    const vals = []; for (let i = 0; i <= 60; i++) for (const q of [ff, gg]) { const y = q(lo + (w * i) / 60); if (Number.isFinite(y) && Math.abs(y) < 1e4) vals.push(y); }
    const ymin = Math.min(...vals), ymax = Math.max(...vals), yh = Math.max((ymax - ymin) / 2, 1);
    steps.push({ title: 'Graph', note: 'The shaded region is the area found.', blocks: [`A = ${await texOf(total)}`], widget: plot({ curves: [{ f: ff, color: '#1769c9', label: 'f' }, ...(g === '0' ? [] : [{ f: gg, color: '#d6342b', label: 'g' }])], fills, view: { xmin: lo - w * 0.4 - 0.5, xmax: hi + w * 0.4 + 0.5, ymin: (ymin + ymax) / 2 - yh * 1.5, ymax: (ymin + ymax) / 2 + yh * 1.5 } }), text: 'graph' });
    return steps;
  });
}

// ---- volume of revolution --------------------------------------------------------------------------------------------------------------------------------------
async function volume(v) {
  return inRadians(async () => {
    const axis = v.axis || 'x';
    const f = await norm(E(v.f)), a = await norm(E(v.a)), b = await norm(E(v.b));
    const [fT, aT, bT] = await Promise.all([f, a, b].map(texOf));
    const steps = [];
    const vv = axis === 'x' ? 'x' : 'y';
    steps.push({ title: axis === 'x' ? 'The region and the axis' : 'The region and the axis', blocks: [axis === 'x' ? `y = ${fT},${BS}quad x = ${aT} ${text('to')} x = ${bT},${BS}quad ${text('rotated about the x-axis')}` : `x = ${fT},${BS}quad y = ${aT} ${text('to')} y = ${bT},${BS}quad ${text('rotated about the y-axis')}`], text: `${axis}-axis, ${f}, ${a} to ${b}` });
    steps.push({ title: 'The formula', note: 'Imagine thin discs of radius r and thickness dx (or dy). Each has volume πr² thickness.', blocks: [axis === 'x' ? `V = ${BS}pi ${BS}int_{a}^{b} y^{2}${BS},dx` : `V = ${BS}pi ${BS}int_{c}^{d} x^{2}${BS},dy`], text: 'V = pi * integral of r^2' });
    const sq = await norm(`expand((${f})^2)`);
    steps.push({ title: `Square the ${axis === 'x' ? 'y' : 'x'} expression`, blocks: [`${axis === 'x' ? 'y' : 'x'}^{2} = (${fT})^{2} = ${await texOf(sq)}`], text: `${axis}^2=${sq}` });
    const F = await norm(`integrate(${sq},${vv})`);
    steps.push({ title: 'Integrate', blocks: [`V = ${BS}pi ${BS}left[${await texOf(F)}${BS}right]_{${aT}}^{${bT}}`], text: `F=${F}` });
    const val = await norm(`subst(${F},${vv}=${b})-(subst(${F},${vv}=${a}))`);
    steps.push({ title: 'Evaluate', blocks: [`V = ${BS}pi${BS}left(${await texOf(await norm(`subst(${F},${vv}=${b})`))} - ${wrap(await texOf(await norm(`subst(${F},${vv}=${a})`)))}${BS}right) = ${color(GREEN, `${(await texOf(val)) === '1' ? '' : wrap(await texOf(val))}${BS}pi`)} ${BS}approx ${fx(Math.PI * (await numOf(val)), 5)}${BS}text{ cubic units}`], text: `V = ${val} pi` });
    const ff = toFunction(f, vv), an = await numOf(a), bn = await numOf(b);
    if (Number.isFinite(an) && Number.isFinite(bn) && an !== bn) {
      const w = Math.abs(bn - an), lo = Math.min(an, bn), hi = Math.max(an, bn);
      const vals = []; for (let i = 0; i <= 60; i++) { const y = ff(lo + (w * i) / 60); if (Number.isFinite(y) && Math.abs(y) < 1e4) vals.push(y); }
      const m = Math.max(...vals.map(Math.abs), 1);
      const sc = axis === 'x'
        ? { curves: [{ f: ff, color: '#1769c9', label: 'y = f(x)' }, { f: (x) => -ff(x), color: '#9db4d4', dash: [5, 4] }], fills: [{ f1: ff, f2: () => 0, x0: lo, x1: hi, color: '#1769c9' }], view: { xmin: lo - w * 0.4 - 0.5, xmax: hi + w * 0.4 + 0.5, ymin: -m * 1.4, ymax: m * 1.4 } }
        : { param: [{ x: (t) => ff(t), y: (t) => t, t0: lo, t1: hi, color: '#1769c9' }, { x: (t) => -ff(t), y: (t) => t, t0: lo, t1: hi, color: '#9db4d4', dash: [5, 4] }], view: { xmin: -m * 1.4, xmax: m * 1.4, ymin: lo - w * 0.3, ymax: hi + w * 0.3 } };
      steps.push({ title: 'The region being rotated', note: 'The shaded region (and its reflection, dashed) is spun round the axis to make the solid.', blocks: [`V = ${await texOf(val)}${BS}pi`], widget: plot(sc), text: 'graph' });
    }
    return steps;
  });
}

// ---- differential equations ---------------------------------------------------------------------------------------------------------------------------------------------
async function deSep(v) {
  return inRadians(async () => {
    const h = await norm(E(v.rhs));
    const hT = await texOf(h);
    const steps = [];
    steps.push({ title: 'The differential equation', blocks: [`${BS}frac{dy}{dx} = ${hT}`], text: `dy/dx = ${h}` });
    // find f(x) g(y) = h
    let fx0 = null, gy = null;
    for (const y0 of ['1', '2', '3']) {
      const fxx = await norm(`subst(${h},y=${y0})`);
      if (isZ(fxx)) continue;
      const gyy = await norm(`simplify((${h})/(${fxx}))`);
      if (isZ(await norm(`simplify((${h})-(${fxx})*(${gyy}))`)) && !/(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(gyy)) { fx0 = await norm(`simplify(${fxx}/(${await norm(`subst(${gyy},y=${y0})`)}))`); gy = gyy; break; }
    }
    if (fx0 === null) throw new Error('This equation is not separable as f(x)·g(y). Try the first-order linear wizard.');
    const g = await norm(`simplify(${h}/(${fx0}))`);
    steps.push({ title: 'Separate the variables', note: 'Write dy/dx = f(x) g(y), then collect the y terms with dy and the x terms with dx.', blocks: [`${BS}frac{dy}{dx} = ${wrap(await texOf(fx0))}${BS}cdot ${wrap(await texOf(g))} ${BS}Rightarrow ${BS}frac{1}{${await texOf(g)}}${BS},dy = ${await texOf(fx0)}${BS},dx`], text: `1/(${g}) dy = ${fx0} dx` });
    const L = await norm(`integrate(1/(${g}),y)`), R = await norm(`integrate(${fx0},x)`);
    steps.push({ title: 'Integrate both sides', note: 'Put one constant C on the right-hand side.', blocks: [`${BS}int ${BS}frac{1}{${await texOf(g)}}${BS},dy = ${BS}int ${await texOf(fx0)}${BS},dx`, `${await texOf(L)} = ${await texOf(R)} + C`], text: `${L} = ${R} + C` });
    const hasPt = (v.x0 || '').trim() && (v.y0 || '').trim();
    let x0 = '', y0 = '';
    if (hasPt) {
      x0 = await norm(E(v.x0)); y0 = await norm(E(v.y0));
      const C = await norm(`subst((${L})-(${R}),[x,y]=[${x0},${y0}])`);
      steps.push({ title: `Use the condition  y = ${y0} when x = ${x0}`, note: 'Substitute the given point to find C.', blocks: [`C = ${await texOf(C)}`], text: `C=${C}` });
      const sol = listItems((await giac(`solve((${L})=(${R})+(${C}),y)`)).trim()).filter((q) => q && !/error/i.test(q));
      const ys = [];
      for (const s of sol) ys.push(await norm(s.replace(/^y=/, '')));
      steps.push({ title: 'Solve for y', blocks: [ys.length ? lines(await Promise.all(ys.map(async (q) => `y &= ${color(GREEN, await texOf(q))}`))) : `${await texOf(L)} = ${await texOf(R)} + ${await texOf(C)}`], text: ys.map((q) => `y=${q}`).join(' or ') || 'implicit solution' });
      return steps;
    }
    const sol = listItems((await giac(`solve((${L})=(${R})+c,y)`)).trim()).filter((q) => q && !/error/i.test(q));
    steps.push({ title: 'The general solution', note: 'Solve for y if possible (the constant may be renamed).', blocks: [sol.length ? lines(await Promise.all(sol.slice(0, 2).map(async (q) => `y &= ${color(GREEN, await texOf(await norm(q.replace(/^y=/, ''))))}`))) : `${await texOf(L)} = ${await texOf(R)} + C`], text: sol.length ? sol.map((q) => q).join(' or ') : 'implicit solution' });
    return steps;
  });
}

async function deLin(v) {
  return inRadians(async () => {
    const P = await norm(E(v.p)), Q = await norm(E(v.q));
    const [PT, QT] = await Promise.all([P, Q].map(texOf));
    const steps = [];
    steps.push({ title: 'The first-order linear equation', note: 'Written in the standard form dy/dx + P(x) y = Q(x).', blocks: [`${BS}frac{dy}{dx} + ${wrap(PT)}y = ${QT}`], text: `y' + (${P}) y = ${Q}` });
    const ip = await norm(`integrate(${P},x)`);
    const mu = await norm(`simplify(exp(${ip}))`);
    steps.push({ title: 'The integrating factor', note: 'μ = e^{∫P dx}. Multiplying the equation by μ makes the left side the derivative of μy.', blocks: [`${BS}int P${BS},dx = ${await texOf(ip)}`, `${BS}mu = e^{${BS}int P ${BS}, dx} = ${color(GREEN, await texOf(mu))}`], text: `mu=${mu}` });
    const muQ = await norm(`simplify((${mu})*(${Q}))`);
    steps.push({ title: 'Multiply through', blocks: [`${BS}frac{d}{dx}${BS}left(${wrap(await texOf(mu))}y${BS}right) = ${await texOf(muQ)}`], text: `d/dx(mu y) = ${muQ}` });
    const I = await norm(`integrate(${muQ},x)`);
    steps.push({ title: 'Integrate both sides', blocks: [`${await texOf(mu)}y = ${await texOf(I)} + C`], text: `mu y = ${I} + C` });
    const y = await norm(`simplify(((${I})+c)/(${mu}))`);
    const hasPt = (v.x0 || '').trim() && (v.y0 || '').trim();
    if (!hasPt) { steps.push({ title: 'The general solution', blocks: [`y = ${color(GREEN, await texOf(y))}`], text: `y = ${y}` }); return steps; }
    const x0 = await norm(E(v.x0)), y0 = await norm(E(v.y0));
    const cs = listItems((await giac(`solve(subst(${y},[x,y]=[${x0},0])=${y0},c)`)).trim());
    const cval = await norm((cs[0] || '0').replace(/^c=/, ''));
    steps.push({ title: `Use the condition  y = ${y0} when x = ${x0}`, blocks: [`C = ${await texOf(cval)}`], text: `C=${cval}` });
    steps.push({ title: 'The particular solution', blocks: [`y = ${color(GREEN, await texOf(await norm(`simplify(subst(${y},c=${cval}))`)))}`], text: `y = ${await norm(`simplify(subst(${y},c=${cval}))`)}` });
    return steps;
  });
}

const cx = async (m) => { const t = await texOf(await norm(`(${m})*x`)); return t; };
async function de2nd(v) {
  return inRadians(async () => {
    const a = await norm(E(v.a)), b = await norm(E(v.b)), c = await norm(E(v.c));
    if (isZ(a)) throw new Error('a must not be 0.');
    const [aT, bT, cT] = await Promise.all([a, b, c].map(texOf));
    const steps = [];
    steps.push({ title: 'The equation', blocks: [`${wrap(aT)}y'' + ${wrap(bT)}y' + ${wrap(cT)}y = 0`], text: `${a}y''+${b}y'+${c}y=0` });
    steps.push({ title: 'The auxiliary equation', note: 'Try y = e^{mx}: then y′ = m e^{mx}, y″ = m² e^{mx}, and e^{mx} ≠ 0 can be divided out.', blocks: [`${wrap(aT)}m^{2} + ${wrap(bT)}m + ${wrap(cT)} = 0`], text: 'auxiliary equation' });
    const D = await norm(`(${b})^2-4*(${a})*(${c})`), sg = await norm(`sign(${D})`);
    steps.push({ title: 'The discriminant', note: 'D > 0: two real roots.  D = 0: equal roots.  D < 0: complex roots.', blocks: [`D = b^{2} - 4ac = ${await texOf(D)} ${BS}Rightarrow ${text(sg === '1' ? 'two different real roots' : sg === '0' ? 'one repeated root' : 'a pair of complex roots')}`], text: `D=${D}` });
    const roots = listItems((await giac(`solve(${a}*m^2+${b}*m+${c}=0,m)`)).trim()).map((q) => q.replace(/^m=/, ''));
    const rs = await Promise.all(roots.map(norm));
    let gen;
    if (sg === '1') { gen = `y = A e^{${await cx(rs[0])}} + B e^{${await cx(rs[1])}}`; steps.push({ title: 'The roots', blocks: [`m_{1} = ${await texOf(rs[0])},${BS}quad m_{2} = ${await texOf(rs[1])}`], text: `m=${rs.join(', ')}` }); }
    else if (sg === '0') { gen = `y = (A + Bx) e^{${await cx(rs[0])}}`; steps.push({ title: 'The repeated root', blocks: [`m = ${await texOf(rs[0])}`], text: `m=${rs[0]}` }); }
    else {
      const al = await norm(`-(${b})/(2*(${a}))`), be = await norm(`sqrt(-(${D}))/(2*abs(${a}))`);
      gen = `y = e^{${await cx(al)}}(A${BS}cos(${await cx(be)}) + B${BS}sin(${await cx(be)}))`;
      steps.push({ title: 'The complex roots  α ± iβ', blocks: [`m = ${await texOf(al)} ${BS}pm ${await texOf(be)}i,${BS}quad ${BS}alpha = ${await texOf(al)},${BS}quad ${BS}beta = ${await texOf(be)}`], text: `alpha=${al}, beta=${be}` });
    }
    steps.push({ title: 'The general solution', note: sg === '1' ? 'y = A e^{m₁x} + B e^{m₂x}' : sg === '0' ? 'y = (A + Bx) e^{mx}' : 'y = e^{αx}(A cos βx + B sin βx)', blocks: [color(GREEN, gen)], text: gen });
    return steps;
  });
}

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

/** integrate a rational function h (in variable v): the partial-fraction working, then each fraction. -> { steps, F, FT } or null */
async function rationalIntegral(h, v = 'x') {
  try {
    const hx = v === 'x' ? h : await norm(`subst(${h},${v}=x)`);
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
    const word = (t) => (t && v !== 'x' ? t.replace(/\bx\b/g, v) : t);     // "Let x = 1" -> "Let u = 1"
    const relab = (st) => ({ ...st, title: word(st.title), note: word(st.note), blocks: (st.blocks || []).map((b) => relabel(b, v)), widget: undefined });
    const steps = ps.slice(0, -1).map(relab);                   // the partial-fraction working (its own check is left out)
    steps.push({ title: 'Integrate each partial fraction', note: RATIONAL_RULES, blocks: [relabel(lines(rows), v)], text: 'each fraction integrated' });
    const FTex = (await Promise.all(Fs.map(async (t) => tidy(await texOf(t))))).map((t, i) => (i === 0 ? t : /^-/.test(t) ? t : `+ ${t}`)).join(' ');
    return { steps, F, FT: relabel(FTex, v) };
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
const kindOf = (s) => (/ln|log/.test(s) ? 'log' : /asin|acos|atan/.test(s) ? 'atrig' : /sin|cos|tan/.test(s) ? 'trig' : /exp|e\^/.test(s) ? 'exp' : /x/.test(s) ? 'poly' : 'const');
const flatten = (n, out = []) => {
  const m = n.t === 'paren' ? n.x : n;
  if (m.t === 'bin' && m.op === '*') { flatten(m.l, out); flatten(m.r, out); } else out.push(m);
  return out;
};

async function analyse(raw, f, fT) {
  const res = { standard: null, rational: null, subst: null, parts: null };
  // 1. standard integrals (after expanding or a trigonometric identity)
  const tw = await termWork(raw, f, fT);
  if (tw.allStandard) res.standard = { identity: tw.idNote };
  // 2. a fraction of polynomials
  if (!res.standard) res.rational = await rationalParts(f);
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
      { ok: !!a.rational, name: 'Fraction of polynomials', desc: a.rational ? 'split it into partial fractions first' : 'the integrand is not a quotient of polynomials' },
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
    if (a.standard) pick = 'standard';
    else if (a.subst && a.subst.clean) pick = 'subst';
    else if (a.parts) pick = 'parts';
    else if (a.rational) pick = 'rational';
    else if (a.subst) pick = 'subst';
    const why = {
      standard: `It is a sum of standard integrals${a.standard && a.standard.identity ? ', after a trigonometric identity' : ''}. Integrate term by term.`,
      subst: a.subst ? `Substitute for the inside function and its derivative: every x disappears.${a.subst.rat ? ' The integral in u is a fraction of polynomials, so the substitution wizard continues with partial fractions.' : ''}` : '',
      parts: a.parts ? 'A product of different kinds of function: choose u by LIATE (Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential).' : '',
      rational: 'A fraction of polynomials: split it into partial fractions, then integrate each fraction (logarithms and tan⁻¹).',
    };
    const detail = {
      standard: [],
      subst: a.subst ? [`u = ${subT}`, `du = ${gpT}${BS},dx`, `${BS}int ${wrap(fT)}${BS},dx = ${BS}int ${wrap(hT)}${BS},du`] : [],
      parts: a.parts ? [`u = ${partsT[0]}`, `dv = ${partsT[1]}${BS},dx`] : [],
      rational: [],
    };
    const name = { standard: definite ? 'Definite integral (standard integrals)' : 'Standard integrals', subst: 'Substitution', parts: 'By parts', rational: definite ? 'Definite integral (partial fractions)' : 'Partial fractions, then standard integrals' };
    const open = (id, preset) => ({ id, preset });
    const targets = {
      standard: a.standard ? (definite ? open('defint', { f: raw, a: rawA, b: rawB }) : open('integbasic', { f: raw })) : null,
      subst: a.subst ? open('integsub', { f: raw, u: a.subst.u, a: rawA, b: rawB }) : null,
      parts: a.parts ? open('integparts', { f: raw, u: a.parts.u, a: rawA, b: rawB }) : null,
      rational: a.rational ? (definite ? open('defint', { f: raw, a: rawA, b: rawB }) : open('integbasic', { f: raw })) : null,
    };
    const others = ['standard', 'subst', 'parts', 'rational'].filter((k) => k !== pick && targets[k] && (k !== 'rational' || pick !== 'standard'));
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

export const SPECS = {
  integadvice: {
    title: 'Integration  (which technique?)',
    intro: 'Type an integral (add the limits for a definite integral). The wizard tests standard integrals, substitution, by parts and partial fractions, tells you which one fits and why, and opens that wizard with the values filled in.',
    fields: [expr('f', 'Integrand f(x) =', 'sin(x) tan(x)', 'Any integrand in x, for example x e^(2x),  sin x cos x,  1/(x^2 - 1)'), opt(expr('a', 'Lower limit (only for a definite integral)', '0')), opt(expr('b', 'Upper limit (only for a definite integral)', '1'))],
    example: { f: 'sin(x)*tan(x)' },
    build: integAdvice,
  },
  integbasic: {
    title: 'Integration  (standard integrals)',
    intro: 'Splits the integrand into terms, integrates each with the standard results, adds C and checks by differentiating.',
    fields: [expr('f', 'Integrand f(x) =', '3x^2 - 4x + 5 + 2/x', 'e.g. x^3 − 2x, e^(2x) + sin x, (x + 1)^2')],
    example: { f: '3*x^2-4*x+5+2/x' },
    board: true,
    build: async (v) => withLinks(await integBasic(v)),
  },
  integsub: {
    title: 'Integration by substitution',
    intro: 'You choose u; the wizard finds du, rewrites the integral in u, integrates, and puts x back (or changes the limits for a definite integral).',
    fields: [expr('f', 'Integrand f(x) =', '2x (x^2 + 1)^3'), expr('u', 'Substitution  u =', 'x^2 + 1', 'Usually the inside of a bracket, a power or an exponent'), opt(expr('a', 'Lower limit (definite integral)', '0')), opt(expr('b', 'Upper limit (definite integral)', '1'))],
    example: { f: '2*x*(x^2+1)^3', u: 'x^2+1' },
    board: true,
    build: async (v) => withLinks(paintU(await integSub(v))),
  },
  integparts: {
    title: 'Integration by parts',
    intro: 'You choose u (use LIATE); the wizard finds dv, du, v, applies ∫u dv = uv − ∫v du and checks the answer.',
    fields: [expr('f', 'Integrand f(x) =', 'x e^(2x)'), expr('u', 'Let u =', 'x', 'The part that gets simpler when differentiated'), opt(expr('a', 'Lower limit (definite integral)', '0')), opt(expr('b', 'Upper limit (definite integral)', '1'))],
    example: { f: 'x*exp(2*x)', u: 'x' },
    board: true,
    build: async (v) => withLinks(await integParts(v)),
  },
  defint: {
    title: 'Definite integral',
    intro: 'Antiderivative, F(b) − F(a), the exact and decimal value, and a graph of the area.',
    fields: [expr('f', 'f(x) =', 'x^2 + 1'), expr('a', 'From x =', '0'), expr('b', 'To x =', '3')],
    example: { f: 'x^2+1', a: '0', b: '3' },
    board: true,
    build: async (v) => withLinks(await defInt(v)),
  },
  area: {
    title: 'Area between curves',
    intro: 'The area between y = f(x) and y = g(x) (or the x-axis): intersections, which curve is on top, the integral and a shaded graph.',
    fields: [expr('f', 'y = f(x)', 'x + 2'), opt(expr('g', 'y = g(x)  (leave empty for the x-axis)', 'x^2')), opt(expr('a', 'From x = (optional)', '')), opt(expr('b', 'To x = (optional)', ''))],
    example: { f: 'x+2', g: 'x^2' },
    build: area,
  },
  volume: {
    title: 'Volume of revolution',
    intro: 'A region rotated about the x-axis (V = π∫y²dx) or the y-axis (V = π∫x²dy).',
    fields: [sel('axis', 'Rotated about the', [['x', 'x-axis   (y = f(x))'], ['y', 'y-axis   (x = f(y))']], 'x'), expr('f', 'The curve  f =', 'sqrt(x)', 'for the y-axis write x as a function of y, using the letter y'), expr('a', 'From', '0'), expr('b', 'To', '4')],
    example: { f: 'sqrt(x)', a: '0', b: '4' },
    build: volume,
  },
  desep: {
    title: 'Differential equation  (separable)',
    intro: 'Separates the variables in dy/dx = f(x)g(y), integrates both sides, and uses a given point to find the constant.',
    fields: [expr('rhs', 'dy/dx =', 'x y', 'a product of a function of x and a function of y'), opt(expr('x0', 'x of a condition (optional)', '0')), opt(expr('y0', 'y of the condition (optional)', '2'))],
    example: { rhs: 'x*y', x0: '0', y0: '2' },
    build: deSep,
  },
  delin: {
    title: 'Differential equation  (first-order linear)',
    intro: 'dy/dx + P(x) y = Q(x) with the integrating factor, and the particular solution when a point is given.',
    fields: [expr('p', 'P(x) =', '2/x'), expr('q', 'Q(x) =', 'x'), opt(expr('x0', 'x of a condition (optional)', '1')), opt(expr('y0', 'y of the condition (optional)', '2'))],
    example: { p: '2/x', q: 'x', x0: '1', y0: '2' },
    build: deLin,
  },
  de2: {
    title: 'Second-order equation  (a y″ + b y′ + c y = 0)',
    intro: 'The auxiliary equation, the type of roots and the general solution.',
    fields: [expr('a', 'a =', '1'), expr('b', 'b =', '-3'), expr('c', 'c =', '2')],
    example: { a: '1', b: '-3', c: '2' },
    build: de2nd,
  },
};

export const TESTS = [
  ['integbasic', { f: '3*x^2-4*x+5+2/x' }], ['integbasic', { f: 'exp(2*x)+sin(x)' }], ['integbasic', { f: '(x+1)^2' }], ['defint', { f: '1/(x^2-1)', a: '2', b: '3' }], ['integparts', { f: 'x*exp(2*x)', u: 'x', a: '0', b: '1' }], ['integparts', { f: 'exp(x)*sin(x)', u: 'sin(x)', a: '0', b: 'pi' }], ['integadvice', { f: 'x*exp(x^2)', a: '0', b: '1' }], ['integadvice', { f: 'x*exp(2*x)', a: '0', b: '1' }], ['integadvice', { f: '1/(x^2-1)', a: '2', b: '3' }], ['integadvice', { f: 'sin(x)*tan(x)' }], ['integadvice', { f: 'x*exp(x^2)' }], ['integadvice', { f: 'x*exp(2*x)' }], ['integadvice', { f: 'ln(x)' }], ['integadvice', { f: '1/(x^2-1)' }], ['integadvice', { f: 'sin(x)*cos(x)' }], ['integadvice', { f: '3*x^2-4*x+5' }], ['integadvice', { f: 'exp(x)*sin(x)' }], ['integbasic', { f: '1/(x^2-1)' }], ['integbasic', { f: '(3*x+5)/((x-1)*(x+2))' }], ['integsub', { f: 'sin(x)*tan(x)', u: 'sin(x)', a: '', b: '' }], ['integbasic', { f: 'sin(x)*cos(x)' }], ['integbasic', { f: 'sin(x)^2' }], ['integbasic', { f: 'cos(3*x)*cos(x)' }], ['defint', { f: 'sin(x)*cos(x)', a: '0', b: 'pi/2' }], ['integbasic', { f: '1/x^2 + sqrt(x) - 7' }], ['integbasic', { f: '4*e^(-3*x) - 2*cos(5*x) + 3*sin(x/2)' }], ['integbasic', { f: 'x*(x+2)+1/x' }], ['integbasic', { f: '(2*x-1)/x' }],
  ['integsub', { f: '2*x*(x^2+1)^3', u: 'x^2+1', a: '', b: '' }], ['integsub', { f: 'x*exp(x^2)', u: 'x^2', a: '0', b: '1' }], ['integsub', { f: 'cos(x)*sin(x)^2', u: 'sin(x)', a: '', b: '' }],
  ['integparts', { f: 'x*exp(2*x)', u: 'x' }], ['integparts', { f: 'x*sin(x)', u: 'x' }], ['integparts', { f: 'ln(x)', u: 'ln(x)' }], ['integparts', { f: 'exp(x)*sin(x)', u: 'sin(x)' }], ['integparts', { f: 'exp(x)*sin(x)', u: 'exp(x)' }], ['integparts', { f: 'exp(2*x)*cos(3*x)', u: 'cos(3*x)' }], ['integparts', { f: 'x^2*exp(x)', u: 'x^2' }], ['integparts', { f: 'x^2*sin(x)', u: 'x^2' }], ['integsub', { f: 'x/sqrt(x^2+4)', u: 'x^2+4', a: '0', b: '2' }], ['integsub', { f: '(3*x+1)^5', u: '3*x+1', a: '', b: '' }], ['integsub', { f: 'exp(2*x)/(1+exp(2*x))', u: '1+exp(2*x)', a: '', b: '' }],
  ['defint', { f: 'x^2+1', a: '0', b: '3' }], ['defint', { f: '3*x^2 - 4*x + 5 + 2/x', a: '1', b: '2' }], ['defint', { f: 'exp(2*x) + cos(x)', a: '0', b: 'pi/2' }], ['defint', { f: '(x+1)^2', a: '-1', b: '2' }], ['defint', { f: '1/x^2 + sqrt(x)', a: '1', b: '4' }], ['defint', { f: 'sin(x)', a: '0', b: 'pi' }],
  ['area', { f: 'x+2', g: 'x^2', a: '', b: '' }], ['area', { f: 'sin(x)', g: '', a: '0', b: 'pi' }],
  ['volume', { axis: 'x', f: 'sqrt(x)', a: '0', b: '4' }], ['volume', { axis: 'y', f: 'y^2', a: '0', b: '2' }],
  ['desep', { rhs: 'x*y', x0: '0', y0: '2' }], ['desep', { rhs: '(1+y^2)/(1+x^2)', x0: '', y0: '' }],
  ['delin', { p: '2/x', q: 'x', x0: '1', y0: '2' }], ['delin', { p: '1', q: 'exp(-x)', x0: '', y0: '' }],
  ['de2', { a: '1', b: '-3', c: '2' }], ['de2', { a: '1', b: '-2', c: '1' }], ['de2', { a: '1', b: '2', c: '5' }],
];

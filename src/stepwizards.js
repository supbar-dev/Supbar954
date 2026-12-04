// STPM 954 step-by-step wizards (used by the STPM954 menu through stepwiz.js).
// Every wizard returns a list of explained steps: { title, note?, blocks: [LaTeX], text, tex }.
// Maths is done by Giac (via norm/texOf); the explanation text is written here.
import { EXAMPLES } from './wiz/examples.js';
import { hooks } from './wiz/hooks.js';
import { radiansUsed } from './wiz/common.js';
import { Q } from './wiz/paint.js';
import { giac, preprocess, angleIsRad } from './engine.js';
import { norm, texOf } from './rowopsym.js';
import { createGraph3D } from './graph3d.js';
import { createPlot2D } from './plot2d.js';
import { toFunction } from './tofn.js';
import { parseVec, parsePlane, numOf, vec3, mainLine, sideStep, twoColumns, approx4 } from './wiz/common.js';
export { parseVec, parsePlane, numOf };
import { longDivisionSteps } from './wiz/longdiv.js';
import * as M_T1B from './wiz/topic1b.js';
import * as M_T3B from './wiz/topic3b.js';
import * as M_T4 from './wiz/topic4.js';
import * as M_T5 from './wiz/topic5.js';
import * as M_T6B from './wiz/topic6b.js';
import * as M_T78 from './wiz/topic78.js';
import * as M_T910 from './wiz/topic910.js';
import * as M_DEADV from './wiz/deadvice.js';
import * as M_DEMOD from './wiz/demodel.js';
import * as M_T12 from './wiz/topic12.js';
import * as M_T1318 from './wiz/topic1318.js';
import * as M_SOLVE from './wiz/solveeq.js';
import { quadraticSteps } from './wiz/solvequad.js';
import * as M_SER from './wiz/autoseries.js';
import { relationSteps, isHeavy } from './wiz/macrel.js';
import * as M_T1318B from './wiz/topic1318b.js';
import * as M_T1C from './wiz/topic1c.js';
import * as M_MATDET from './wiz/matdet.js';
import * as M_ROWOPS from './wiz/rowopswiz.js';
// more wizard modules are listed in MODULES at the bottom of this file
const num = numOf;

const BS = String.fromCharCode(92);
const alignLines = (arr) => `${BS}begin{aligned}${arr.join(` ${BS}${BS} `)}${BS}end{aligned}`;
const GREEN = '#1e8e3e', ORANGE = '#e8590c', BLUE = '#1769c9', GRAY = '#6b7280';
const color = (c, t) => `${BS}textcolor{${c}}{${t}}`;
const text = (t) => String(t).split(/([≠≥≤⇒→×·])/).filter((p) => p !== '').map((p) => ({ '≠': BS + 'neq ', '≥': BS + 'ge ', '≤': BS + 'le ', '⇒': BS + 'Rightarrow ', '→': BS + 'to ', '×': BS + 'times ', '·': BS + 'cdot ' }[p] || `${BS}text{${p}}`)).join('');
const wrap = (t) => (/[+\-]/.test(t) ? `${BS}left(${t}${BS}right)` : t);
const isRat = (e) => /^-?\d+(\/\d+)?$/.test(e);
const E = (s) => preprocess(String(s));
const splitTop = (str) => { const out = []; let d = 0, cur = ''; for (const ch of str) { if ('([{'.includes(ch)) d++; if (')]}'.includes(ch)) d--; if (ch === ',' && d === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
const listItems = (s) => { const m = String(s).trim().replace(/^list/, ''); return m.startsWith('[') ? splitTop(m.slice(1, -1)).map((x) => x.trim()).filter(Boolean) : [m]; };
/** put a tex fragment in place of the letter v inside tex (not inside commands or words) */
const subTex = (tex, v, by) => tex.replace(new RegExp(`(?<![A-Za-z\\\\])${v}(?![A-Za-z])`, 'g'), `${BS}left(${by}${BS}right)`);

async function degreeOf(poly) { return (await giac(`degree(${poly},x)`)).trim(); }

// ---------------------------------------------------------------------------------------------
// 1.1  Quadratic equation
async function quadratic(v) {
  const [l, r = '0'] = v.eq.split('=');
  const p = await norm(`expand((${E(l)})-(${E(r || '0')}))`);
  if ((await degreeOf(p)) !== '2') throw new Error('This is not a quadratic. Use "Linear equation", "Cubic equation" or "Not sure of the type?".');
  const [a, b, c] = await Promise.all([2, 1, 0].map((k) => norm(`coeff(${p},x,${k})`)));
  if (![a, b, c].every(isRat)) throw new Error('Use numbers for the coefficients (whole numbers or fractions).');
  const [lN, rN] = await Promise.all([norm(E(l)), norm(E(r || '0'))]);
  const [aT, bT, cT, pT, lT, rT] = await Promise.all([a, b, c, p, lN, rN].map(texOf));
  const steps = [];

  steps.push({
    title: 'Write in the form ax² + bx + c = 0',
    blocks: [...(rN === "0" && lN === p ? [] : [`${lT} = ${rT}`]), `${pT} = 0`, `a = ${aT},${BS}quad b = ${bT},${BS}quad c = ${cT}`],
    text: `a=${a}, b=${b}, c=${c}`,
  });

  const D = await norm(`(${b})^2-4*(${a})*(${c})`);
  const h = await norm(`(${b})/(2*(${a}))`);            // half the coefficient of x after dividing by a
  const k = await norm(`(${D})/(4*(${a})^2)`);           // what the square must equal
  const ba = await norm(`(${b})/(${a})`), mca = await norm(`-(${c})/(${a})`), h2 = await norm(`(${h})^2`);
  const [DT, hT, kT, baT, mcaT, h2T] = await Promise.all([D, h, k, ba, mca, h2].map(texOf));
  // g is the number, t its LaTeX. A negative one is written as a subtraction, so its own minus must go,
  // also when LaTeX has put it on top of a fraction: -5/2 prints as \frac{-5}{2}
  const unsigned = (t) => t.replace(/^\s*-/, '').replace(/^(\s*\\[dt]?frac\s*\{\s*)-/, '$1');
  const plus = (g, t) => (g === '0' ? '' : g.startsWith('-') ? ` - ${unsigned(t)}` : ` + ${t}`);
  const square = h === '0' ? 'x^{2}' : `${BS}left(x${plus(h, hT)}${BS}right)^{2}`;

  steps.push({
    title: 'The idea: complete the square',
    link: 'x appears twice (in x² and in x), so we cannot make it the subject yet. Rewrite so that x appears only once, inside a square.',
    note: 'Divide by a, move the constant across, then add (b/2a)² to both sides: the left side becomes a perfect square.',
    blocks: [
      `x^{2} + ${BS}frac{b}{a}x = -${BS}frac{c}{a}`,
      `x^{2} + ${BS}frac{b}{a}x + ${BS}left(${BS}frac{b}{2a}${BS}right)^{2} = ${BS}left(${BS}frac{b}{2a}${BS}right)^{2} - ${BS}frac{c}{a}`,
      `${BS}left(x + ${BS}frac{b}{2a}${BS}right)^{2} = ${BS}frac{b^{2} - 4ac}{4a^{2}}`,
    ],
    text: '(x+b/2a)^2=(b^2-4ac)/(4a^2)',
  });

  steps.push({
    title: 'The same steps with these numbers',
    link: 'Follow the same three moves with the numbers of this equation.',
    blocks: [
      ...(b === '0' ? [`x^{2} = ${mcaT}`] : [`x^{2}${plus(ba, `${baT}x`)} = ${mcaT}`, `x^{2}${plus(ba, `${baT}x`)} + ${h2T} = ${h2T}${plus(mca, mcaT)}`]),
      `${square} = ${color(Q.D, kT)}`,
    ],
    text: `(x+${h})^2=${k}`,
  });

  steps.push({
    title: 'The discriminant  D = b² − 4ac',
    link: 'The bottom 4a² is always positive, so the sign of the right side is the sign of its top, b² − 4ac. Give it a name: D.',
    blocks: [`D = b^{2} - 4ac = ${color(Q.b, wrap(bT))}^{2} - 4${BS}cdot ${color(Q.a, wrap(aT))}${BS}cdot ${color(Q.c, wrap(cT))} = ${color(Q.D, DT)}`],
    text: `D=${D}`,
  });

  const sgn = (await norm(`sign(${D})`));
  const nature = sgn === '1' ? 'D > 0: two distinct real roots' : sgn === '0' ? 'D = 0: two equal real roots (one repeated root)' : 'D < 0: no real roots (a pair of complex conjugate roots)';
  const why = sgn === '1' ? 'A positive number has two square roots, + and −, so there are two values of x.' : sgn === '0' ? 'Only 0 squares to 0, so there is just one value of x.' : 'No real number has a negative square, so no real x works.';
  steps.push({
    title: 'Nature of the roots', link: 'A square must now equal D / 4a². Can it?', note: why,
    blocks: [`${square} = ${BS}frac{D}{4a^{2}} = ${kT}`, `D = ${color(Q.D, DT)} ${BS}quad ${BS}Rightarrow ${BS}quad ${text(nature)}`], text: nature,
  });

  const s = await norm(`sqrt(${D})`);
  const sT = await texOf(s);
  steps.push({
    title: 'Quadratic formula',
    link: 'Take the square root of both sides (keep both signs), then subtract b/2a.',
    blocks: [
      `x + ${BS}frac{b}{2a} = ${BS}pm ${BS}frac{${BS}sqrt{D}}{2a} ${BS}quad ${BS}Rightarrow ${BS}quad x = ${BS}frac{-b ${BS}pm ${BS}sqrt{b^{2}-4ac}}{2a}`,
      `x = ${BS}frac{-${color(Q.b, wrap(bT))} ${BS}pm ${BS}sqrt{${color(Q.D, DT)}}}{2${BS}cdot ${color(Q.a, wrap(aT))}} = ${BS}frac{${await texOf(await norm(`-(${b})`))} ${BS}pm ${sT}}{${await texOf(await norm(`2*(${a})`))}}`,
    ],
    text: 'x=(-b±√D)/(2a)',
  });

  const r1 = await norm(`(-(${b})+${s})/(2*(${a}))`);
  const r2 = await norm(`(-(${b})-(${s}))/(2*(${a}))`);
  const [r1T, r2T] = await Promise.all([r1, r2].map(texOf));
  const same = r1 === r2;
  const [r1D, r2D] = await Promise.all([r1, r2].map(approx4));
  steps.push({
    title: same ? 'The (repeated) root' : 'The roots', link: 'Work out the two signs separately.',
    blocks: same ? [`x = ${color(GREEN, r1T)}${r1D}`] : [`x_1 = ${color(GREEN, r1T)}${r1D},${BS}quad x_2 = ${color(GREEN, r2T)}${r2D}`],
    text: same ? `x=${r1}` : `x=${r1} or x=${r2}`,
  });

  // the picture: the same completed square, now as a graph
  const yv = await norm(`-(${D})/(4*(${a}))`), xv = await norm(`-(${h})`);
  const [aN, hN, yvN, xvN] = await Promise.all([a, h, yv, xv].map(num));
  const f = (x) => aN * (x + hN) ** 2 + yvN;
  const realN = sgn === '-1' ? [] : await Promise.all([r1, r2].map(num));
  const half = Math.max(3, realN.length ? Math.abs(realN[0] - realN[1]) : 0, Math.sqrt(Math.abs(yvN / aN)) * 1.5);
  const reach = Math.max(Math.abs(yvN) * 1.8, Math.abs(aN) * half * half * 0.8, 4);
  steps.push({
    title: 'Graph: what D means', link: 'Draw y = ax² + bx + c. The roots are where the curve meets the x-axis.',
    note: `The completed square gives the turning point. The curve opens ${aN > 0 ? 'upwards' : 'downwards'} and ${sgn === '1' ? 'its turning point is on the other side of the x-axis, so it crosses twice.' : sgn === '0' ? 'its turning point lies on the x-axis, so it only touches.' : 'its turning point is on the same side as the arms, so it never reaches the x-axis.'}`,
    blocks: [`y = a${BS}left(x + ${BS}frac{b}{2a}${BS}right)^{2} - ${BS}frac{D}{4a}`, `${BS}text{turning point } ${BS}left(${await texOf(xv)},${BS};${await texOf(yv)}${BS}right)`],
    text: `turning point (${xv}, ${yv})`,
    widget: (box) => {
      createPlot2D(box).setScene({
        curves: [{ f, color: BLUE, label: 'y' }],
        points: [{ p: [xvN, yvN], label: 'turning point', color: ORANGE }, ...realN.map((x) => ({ p: [x, 0], label: `${Math.round(x * 1000) / 1000}`, color: GREEN }))],
        view: { xmin: xvN - half, xmax: xvN + half, ymin: Math.min(0, yvN) - reach * 0.4, ymax: Math.max(0, yvN) + reach * 0.6 },
      });
    },
  });

  const sum = await norm(`(${r1})+(${r2})`), prod = await norm(`(${r1})*(${r2})`);
  const sumB = await norm(`-(${b})/(${a})`), prodB = await norm(`(${c})/(${a})`);
  const [sumT, prodT, sumBT, prodBT] = await Promise.all([sum, prod, sumB, prodB].map(texOf));
  const fac = isRat(r1) && isRat(r2)
    ? [`${aT === '1' ? '' : wrap(aT)}${BS}left(x-${wrap(r1T)}${BS}right)${BS}left(x-${wrap(r2T)}${BS}right) = 0`]
    : [];
  steps.push({
    title: 'Check: sum and product of the roots', link: 'If x₁ and x₂ are the roots, the quadratic is a(x − x₁)(x − x₂). Expand and compare with ax² + bx + c.',
    note: 'Comparing the x terms gives sum = −b/a; comparing the constants gives product = c/a.',
    blocks: [
      `a(x - x_1)(x - x_2) = ax^{2} - a(x_1 + x_2)x + a${BS},x_1 x_2`,
      `x_1 + x_2 = ${wrap(r1T)} + ${wrap(r2T)} = ${sumT}, ${BS}quad -${BS}frac{b}{a} = ${sumBT} ${sum === sumB ? color(GREEN, BS + 'checkmark') : ''}`,
      `x_1 x_2 = ${wrap(r1T)}${BS}cdot ${wrap(r2T)} = ${prodT}, ${BS}quad ${BS}frac{c}{a} = ${prodBT} ${prod === prodB ? color(GREEN, BS + 'checkmark') : ''}`,
      ...fac,
    ],
    text: `sum=${sum}, product=${prod}`,
  });
  // two columns: the equation's own lines on the left, each piece of working beside the line it starts from
  const [form, idea, numbers, disc, kind, formula, roots, graph, check] = steps;
  // factorisation (whenever possible), completing the square or the formula, followed by the graph
  if ((v.method || 'auto') !== 'derive') {
    const [le, re] = await Promise.all([E(l), E(r || '0')].map(M_SOLVE.typed));
    const own = [{ title: 'The equation', blocks: [`${le} = ${re}`], text: `${p}=0` }];
    await quadraticSteps([a, b, c], `${le} = ${re}`, v.method, own);
    if (sgn === '-1') own.push({ title: 'The complex roots', note: 'There is no real root. As complex numbers the roots are a conjugate pair.', blocks: roots.blocks, text: roots.text });
    return [...own, graph];
  }
  const xh = h === '0' ? 'x' : `x${plus(h, hT)}`;
  const written = form.blocks.length > 2 ? form.blocks[0] : `${pT} = 0`;
  const first = [mainLine('The equation', [written], '', `${p}=0`)];
  const standard = form.blocks.length > 2
    ? [sideStep({ title: 'Collect on one side', blocks: [`${pT} = 0`], text: form.text }), mainLine('Standard form', [`${pT} = 0`], 'Everything on one side', `${p}=0`)]
    : [];
  return [
    ...first, ...standard,
    sideStep({ title: 'Read off a, b and c', blocks: [form.blocks[form.blocks.length - 1]], text: form.text }),
    sideStep(idea), sideStep(numbers),
    mainLine('Completed square', [`${square} = ${color(Q.D, kT)}`], 'x now appears only once', `(x+${h})^2=${k}`),
    sideStep(disc), sideStep(kind), sideStep(formula),
    mainLine('Square root of both sides', [`${xh} = ${BS}pm ${BS}sqrt{${kT}}`], 'Keep both signs', 'square root'),
    sideStep({ title: 'Make x the subject', blocks: formula.blocks.slice(1), text: roots.text }),
    mainLine(roots.title, roots.blocks.map((b) => b), 'Work out the two signs', roots.text),
    sideStep(graph), sideStep(check),
  ];
}

// ---------------------------------------------------------------------------------------------
// 1.2  Remainder theorem and factor theorem
async function remainder(v) {
  const f = await norm(`expand(${E(v.f)})`);
  const d = await norm(`expand(${E(v.d)})`);
  if ((await degreeOf(d)) !== '1') throw new Error('The divisor must be linear, for example x − 2 or 2x + 1.');
  const [p, q] = await Promise.all([1, 0].map((k) => norm(`coeff(${d},x,${k})`)));
  const x0 = await norm(`-(${q})/(${p})`);
  const [fT, dT, x0T] = await Promise.all([f, d, x0].map(texOf));
  const steps = [];
  steps.push({ title: 'The polynomial and the divisor', blocks: [`f(x) = ${fT}`, `${BS}text{divisor: } ${dT}`], text: `f(x)=${f}; divisor ${d}` });

  steps.push({
    title: 'Remainder theorem',
    note: 'When f(x) is divided by (px + q), the remainder is f(−q/p): the value of f where the divisor is zero.',
    blocks: [`${dT} = 0 ${BS}Rightarrow x = ${x0T}`], text: `x=${x0}`,
  });

  const R = await norm(`subst(${f},x=${x0})`);
  const RT = await texOf(R);
  steps.push({
    title: `Substitute x = ${x0}`,
    blocks: [`f${BS}left(${x0T}${BS}right) = ${subTex(fT, 'x', x0T)} = ${color(ORANGE, RT)}`],
    text: `remainder=${R}`,
  });

  const zero = R === '0';
  steps.push({
    title: 'Conclusion',
    note: zero ? 'Factor theorem: if f(a) = 0 then (x − a) is a factor of f(x).' : 'The remainder is not zero, so the divisor is not a factor.',
    blocks: [zero ? `${text('remainder is 0, so ')}${dT} ${text(' is a factor of f(x)')}` : `${text('remainder = ')}${color(ORANGE, RT)} ${BS}neq 0 ${BS}Rightarrow ${dT} ${text(' is not a factor')}`],
    text: zero ? 'factor' : `remainder ${R}`,
  });

  // long division, set out as by hand
  steps.push(...await longDivisionSteps(f, d));
  const quo = await norm(`quo(${f},${d},x)`);
  const quoT = await texOf(quo);
  steps.push({
    title: 'Division result  f(x) = (divisor) × quotient + remainder',
    blocks: [`f(x) = ${wrap(dT)}${BS}left(${quoT}${BS}right) ${R === '0' ? '' : `+ ${wrap(RT)}`}`],
    text: `quotient ${quo}, remainder ${R}`,
  });

  if (zero) {
    const fac = (await giac(`factor(${f})`)).trim();
    if (!/error/i.test(fac)) {
      const facT = await texOf(fac.replace(/=.*$/, ''));
      steps.push({ title: 'Factorised form', blocks: [`f(x) = ${facT}`], text: `f(x)=${fac}` });
    }
  }
  return steps;
}

// ---------------------------------------------------------------------------------------------
// 1.3  Composite functions
async function composite(v) {
  const f = await norm(E(v.f)), g = await norm(E(v.g));
  const [fT, gT] = await Promise.all([f, g].map(texOf));
  const steps = [];
  steps.push({ title: 'The two functions', blocks: [`f(x) = ${fT}`, `g(x) = ${gT}`], text: `f=${f}; g=${g}` });

  const fg = await norm(`subst(${f},x=${g})`);
  const fgT = await texOf(fg);
  steps.push({
    title: 'f∘g :  f(g(x))', note: 'Replace every x in f by the whole of g(x).',
    blocks: [`f(g(x)) = f${BS}left(${gT}${BS}right) = ${subTex(fT, 'x', gT)}`, `${BS}phantom{f(g(x))} = ${color(GREEN, fgT)}`],
    text: `fog=${fg}`,
  });

  const gf = await norm(`subst(${g},x=${f})`);
  const gfT = await texOf(gf);
  steps.push({
    title: 'g∘f :  g(f(x))', note: 'Now replace every x in g by the whole of f(x).',
    blocks: [`g(f(x)) = g${BS}left(${fT}${BS}right) = ${subTex(gT, 'x', fT)}`, `${BS}phantom{g(f(x))} = ${color(GREEN, gfT)}`],
    text: `gof=${gf}`,
  });

  const eq = (await norm(`normal((${fg})-(${gf}))`)) === '0';
  steps.push({
    title: 'Compare',
    note: 'In general f∘g and g∘f are different functions.',
    blocks: [`f(g(x)) = ${fgT},${BS}quad g(f(x)) = ${gfT}`, eq ? `f ${BS}circ g = g ${BS}circ f` : `f ${BS}circ g ${BS}neq g ${BS}circ f`],
    text: eq ? 'fog = gof' : 'fog ≠ gof',
  });
  return steps;
}

// ---------------------------------------------------------------------------------------------
// 1.4  Inverse function
async function inverse(v) {
  const f = await norm(E(v.f));
  const fT = await texOf(f);
  const steps = [];
  steps.push({ title: 'Write y = f(x)', blocks: [`y = ${fT}`], text: `y=${f}` });

  const fy = await norm(`subst(${f},x=y)`);
  const fyT = await texOf(fy);
  steps.push({ title: 'Swap x and y', note: 'The inverse undoes f, so exchange the roles of x and y.', blocks: [`x = ${fyT}`], text: `x=${fy}` });

  const sol = listItems(await giac(`solve(x=${fy},y)`));
  if (!sol.length || /error/i.test(sol[0])) throw new Error('Could not solve for y. Check the function.');
  const one = sol.length === 1;
  const invs = await Promise.all(sol.map((s) => norm(s)));
  const invTs = await Promise.all(invs.map(texOf));
  steps.push({
    title: 'Make y the subject',
    blocks: one ? [`y = ${color(GREEN, invTs[0])}`] : invTs.map((t, k) => `y_{${k + 1}} = ${t}`),
    note: one ? '' : 'More than one value of y for each x: f is not one-to-one on all of ℝ, so it needs a restricted domain before it has an inverse.',
    text: one ? `y=${invs[0]}` : `y=${invs.join(' or ')}`,
  });

  if (one) {
    steps.push({ title: 'The inverse function', blocks: [`f^{-1}(x) = ${color(GREEN, invTs[0])}`], text: `f⁻¹(x)=${invs[0]}` });
    const check = await norm(`normal(subst(${f},x=${invs[0]}))`);
    const checkT = await texOf(check);
    steps.push({
      title: 'Check  f(f⁻¹(x)) = x', note: 'Substituting the inverse back into f must give x.',
      blocks: [`f${BS}left(f^{-1}(x)${BS}right) = ${subTex(fT, 'x', invTs[0])} = ${checkT} ${check === 'x' ? color(GREEN, BS + 'checkmark') : ''}`],
      text: `f(f⁻¹(x))=${check}`,
    });
  }
  return steps;
}

// ---------------------------------------------------------------------------------------------
// 1.5  Partial fractions: linear factors (repeated or not) and irreducible quadratic factors,
//      improper fractions are divided first.
const UNK = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const hasUnknown = (e, names) => names.some((n) => new RegExp(`(?<![A-Za-z])${n}(?![A-Za-z])`).test(e));

/** drop brackets that enclose the whole text */
function unwrapped(s) {
  for (;;) {
    if (!s.startsWith('(') || !s.endsWith(')')) return s;
    let d = 0;
    for (let i = 0; i < s.length - 1; i++) { if (s[i] === '(') d++; else if (s[i] === ')') d--; if (d === 0) return s; }
    s = s.slice(1, -1);
  }
}
/** positions of the operators that are outside every bracket */
const topOps = (s, ops) => { const at = []; let d = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')') d--; else if (d === 0 && ops.includes(s[i])) at.push(i); } return at; };
/** the top and bottom exactly as typed, when the input is one single fraction; otherwise null */
function typedFraction(raw) {
  const s = unwrapped(raw.replace(/\s/g, ''));
  const slash = topOps(s, '/');
  if (slash.length !== 1 || topOps(s, '+-').length || topOps(s, '*').some((i) => i > slash[0])) return null;
  return [unwrapped(s.slice(0, slash[0])), unwrapped(s.slice(slash[0] + 1))];
}
/** is the typed bottom already a product of the irreducible factors? */
async function inFactors(typed, facs) {
  const cuts = [-1, ...topOps(typed, '*'), typed.length];
  for (let i = 0; i + 1 < cuts.length; i++) {
    let part = typed.slice(cuts[i] + 1, cuts[i + 1]);
    const power = topOps(part, '^');
    if (power.length) part = part.slice(0, power[0]);
    const base = await norm(unwrapped(part));
    if (isRat(base)) continue;
    let found = false;
    for (const x of facs) if (!found) found = (await norm(`(${base})-(${x.f})`)) === '0';
    if (!found) return false;
  }
  return true;
}

async function partial(v) {
  const whole = await norm(`normal(${E(v.f)})`);
  // the question stays as typed: nothing is multiplied out or cancelled without a step saying so
  const typed = typedFraction(E(v.f));
  let N = typed ? await norm(`expand(${typed[0]})`) : await norm(`numer(${whole})`);
  let D = typed ? await norm(`expand(${typed[1]})`) : await norm(`denom(${whole})`);
  let [numShown, denTyped] = typed || [N, D];
  const dD = Number(await degreeOf(D));
  if (!(dD >= 1)) throw new Error('Enter a fraction with x in the denominator, for example (3x+5)/((x−1)(x+2)).');
  const steps = [];
  // factors typed side by side stay side by side: (x - 1)(x + 2), not (x - 1)·(x + 2)
  let [N0T, DT] = (await Promise.all([numShown, denTyped].map(texOf))).map((t) => t.replace(/\\cdot\s*(?=\(|\\left\()/g, '').replace(/\)\s*\\cdot\s*(?=[a-z])/g, ')'));
  steps.push({ title: 'The fraction', blocks: [`${BS}frac{${N0T}}{${DT}}`], text: typed ? `(${numShown})/(${denTyped})` : whole });
  const original = `${BS}frac{${N0T}}{${DT}}`;

  const shared = await norm(`gcd(${N},${D})`);
  if (/x/.test(shared)) {
    const [n1, d1] = [await norm(`quo(${N},${shared},x)`), await norm(`quo(${D},${shared},x)`)];
    const [gT, n1T, d1T] = await Promise.all([shared, n1, d1].map(texOf));
    const reduced = `${BS}frac{${n1T}}{${d1T}}`;
    steps.push({
      title: 'A common factor cancels', note: 'The top and the bottom share a factor. Cancel it before splitting (it is not zero where the fraction is defined).',
      blocks: [`${original} = ${BS}frac{${wrap(n1T)}${BS}cancel{${wrap(gT)}}}{${wrap(d1T)}${BS}cancel{${wrap(gT)}}} = ${reduced}`], text: `cancel ${shared}`,
      then: { title: 'After cancelling', blocks: [`${original} = ${reduced}`], link: 'The common factor has gone' },
    });
    N = n1; D = d1; denTyped = d1; N0T = n1T; DT = d1T;
    if (Number(await degreeOf(D)) < 1) return steps;
  }

  // improper fraction: divide first
  let quotient = null, quotT = '';
  if (Number(await degreeOf(N)) >= Number(await degreeOf(D))) {
    quotient = await norm(`quo(${N},${D},x)`);
    const R = await norm(`rem(${N},${D},x)`);
    quotT = await texOf(quotient);
    const RT = await texOf(R);
    steps.push({
      title: 'Improper fraction: divide first',
      note: 'The degree of the numerator is not less than the degree of the denominator, so divide to get a polynomial plus a proper fraction.',
      blocks: [`${BS}frac{${N0T}}{${DT}} = ${quotT} + ${BS}frac{${RT}}{${DT}}`], text: `quotient ${quotient}, remainder ${R}`,
    });
    const divided = steps[steps.length - 1];
    divided.then = { title: 'After dividing', blocks: divided.blocks, link: 'Only the proper fraction still needs splitting' };
    // the division itself, set out as by hand, comes before its result
    const [nx, dx] = await Promise.all([N, D].map((q) => norm(`expand(${q})`)));
    const rounds = await longDivisionSteps(nx, dx);
    if (rounds.length) rounds[0].link = 'The top is not of lower degree, so divide first';
    steps.splice(steps.length - 1, 0, ...rounds);
    N = R;
    if (R === '0') {
      steps.push({ title: 'Result', blocks: [`${BS}frac{${N0T}}{${DT}} = ${color(GREEN, quotT)}`], text: quotient });
      return steps;
    }
  }
  const NT = await texOf(N);

  // factorise the denominator
  const parts = listItems(await giac(`factors(${D})`));
  const facs = [];
  let c0 = '1';
  for (let k = 0; k + 1 < parts.length; k += 2) {
    const f = await norm(parts[k]); const m = Number(parts[k + 1]);
    if (isRat(f)) { c0 = await norm(`(${c0})*(${f})^${m}`); continue; }
    const deg = Number(await degreeOf(f));
    if (deg > 2) throw new Error('The denominator has a factor of degree higher than 2 that does not factorise. Partial fractions in the syllabus use linear and quadratic factors only.');
    facs.push({ f, m, deg, T: await texOf(f) });
  }
  const facTex = (x, wrapAlways) => (x.deg === 1 && !wrapAlways ? x.T : `${BS}left(${x.T}${BS}right)`);
  const factored = await inFactors(denTyped, facs);          // typed in factors already: nothing to factorise
  if (!factored) {
  steps.push({
    title: 'Factorise the denominator',
    blocks: [`${DT} = ${c0 === '1' ? '' : wrap(await texOf(c0))}${facs.map((x) => `${BS}left(${x.T}${BS}right)${x.m > 1 ? `^{${x.m}}` : ''}`).join('')}`],
    text: `denominator = ${(await giac(`factor(${D})`)).trim()}`,
  });

  {
    const st = steps[steps.length - 1], factored = st.blocks[0].slice(st.blocks[0].indexOf('= ') + 2);
    if (factored.replace(/\s|\\left|\\right|[()]/g, '') !== DT.replace(/\s|\\left|\\right|[()]/g, '')) {
      st.then = { title: 'Denominator in factors', blocks: [`${BS}frac{${NT}}{${DT}} = ${BS}frac{${NT}}{${factored}}`], link: 'The factors decide the form' };
    }
  }
  }

  // the assumed form
  const unk = []; let n = 0;
  for (const x of facs) {
    x.terms = [];
    for (let i = 1; i <= x.m; i++) {
      const t = x.deg === 1 ? { i, names: [UNK[n++]] } : { i, names: [UNK[n++], UNK[n++]] };
      if (n > UNK.length) throw new Error('Too many unknown constants for this wizard.');
      x.terms.push(t); unk.push(...t.names);
    }
  }
  const den = (x, i) => `${i > 1 ? `${BS}left(${x.T}${BS}right)^{${i}}` : (x.deg === 1 ? x.T : `${BS}left(${x.T}${BS}right)`)}`;
  const formTex = facs.flatMap((x) => x.terms.map((t) => `${BS}frac{${t.names.length === 1 ? t.names[0] : `${t.names[0]}x + ${t.names[1]}`}}{${den(x, t.i)}}`)).join(' + ');
  steps.push({
    title: 'Write the partial fractions with unknown constants',
    note: 'A linear factor gives A/(…), a repeated factor gives one term for each power, an irreducible quadratic gives (Bx + C)/(…).',
    blocks: [`${BS}frac{${NT}}{${DT}} = ${formTex}`], text: `form with ${unk.join(', ')}`,
  });

  steps[steps.length - 1].then = { title: 'Assumed form', blocks: steps[steps.length - 1].blocks, link: 'One fraction for each factor' };

  // multiply through by the denominator
  const others = [];   // for each term: product of the other factors (a polynomial)
  const rhsParts = [];
  const rhsTex = [];
  for (const x of facs) for (const t of x.terms) {
    const other = await norm(`normal((${D})/((${x.f})^${t.i}))`);
    const oT = await texOf(other);
    others.push({ x, t, other, oT });
    const numG = t.names.length === 1 ? t.names[0] : `(${t.names[0]}*x+${t.names[1]})`;
    rhsParts.push(`(${numG})*(${other})`);
    rhsTex.push(`${t.names.length === 1 ? t.names[0] : `${BS}left(${t.names[0]}x + ${t.names[1]}${BS}right)`}${oT === '1' ? '' : wrap(oT)}`);
  }
  steps.push({
    title: 'Multiply both sides by the denominator',
    blocks: [`${NT} = ${rhsTex.join(' + ')}`], text: `${N} = ${rhsParts.join('+')}`,
  });

  steps[steps.length - 1].then = { title: 'The identity', blocks: steps[steps.length - 1].blocks, link: 'No fractions left: true for every x' };

  // substitution: highest power of each linear factor
  const known = {};
  for (const x of facs.filter((q) => q.deg === 1)) {
    const t = x.terms[x.m - 1];
    const o = others.find((q) => q.t === t);
    const [p, q] = await Promise.all([1, 0].map((k) => norm(`coeff(${x.f},x,${k})`)));
    const x0 = await norm(`-(${q})/(${p})`);
    const x0T = await texOf(x0);
    const lhs = await norm(`subst(${N},x=${x0})`);
    const cover = await norm(`subst(${o.other},x=${x0})`);
    const val = await norm(`(${lhs})/(${cover})`);
    known[t.names[0]] = val;
    const [lhsT, coverT, valT] = await Promise.all([lhs, cover, val].map(texOf));
    steps.push({
      title: `Let x = ${x0}   (finds ${t.names[0]})`,
      note: `Putting x = ${x0} makes ${x.f} equal to 0, so every term except the one with ${t.names[0]} disappears.`,
      blocks: [
        `${subTex(NT, 'x', x0T)} = ${lhsT}`,
        `${lhsT} = ${t.names[0]}${BS}cdot ${wrap(coverT)} ${BS}Rightarrow ${t.names[0]} = ${BS}frac{${lhsT}}{${coverT}} = ${color(GREEN, valT)}`,
      ],
      text: `${t.names[0]}=${val}`,
    });
  }

  // equate coefficients for what is still unknown
  const rest = unk.filter((u) => !(u in known));
  const values = { ...known };
  if (rest.length) {
    const sub = Object.keys(known).length ? `subst(${rhsParts.join('+')},[${Object.keys(known).join(',')}]=[${Object.values(known).join(',')}])` : rhsParts.join('+');
    const rhsK = await norm(`expand(${sub})`);
    const top = Math.max(Number(await degreeOf(N)), Number(await degreeOf(rhsK)));
    const eqs = [], eqTex = [];
    for (let k = top; k >= 0; k--) {
      const cR = await norm(`coeff(${rhsK},x,${k})`);
      if (!hasUnknown(cR, rest)) continue;
      const cL = await norm(`coeff(${N},x,${k})`);
      eqs.push(`(${cR})=(${cL})`);
      eqTex.push(`${BS}text{coefficient of } x^{${k}}:${BS}quad ${await texOf(cR)} = ${await texOf(cL)}`);
    }
    const sol = listItems(await giac(`solve([${eqs.join(',')}],[${rest.join(',')}])`));
    const row = sol[0] ? listItems(sol[0].replace(/^list/, '')) : [];
    if (!eqs.length || row.length !== rest.length) throw new Error('Could not find the remaining constants.');
    const solved = await Promise.all(row.map((r) => norm(r)));
    rest.forEach((u, k) => { values[u] = solved[k]; });
    const solT = await Promise.all(solved.map(texOf));
    steps.push({
      title: `Equate coefficients  (finds ${rest.join(', ')})`,
      note: 'Expand the right-hand side with the constants already found, then compare the coefficients of each power of x on both sides.',
      blocks: [`${BS}begin{aligned}${eqTex.join(` ${BS}${BS} `)}${BS}end{aligned}`, rest.map((u, k) => `${u} = ${color(GREEN, solT[k])}`).join(`,${BS}quad `)],
      text: rest.map((u) => `${u}=${values[u]}`).join(', '),
    });
  }

  // the answer
  const parseRat = (e) => { const m = String(e).match(/^(-?)(\d+)(?:\/(\d+))?$/); return m ? { neg: m[1] === '-', p: Number(m[2]), q: Number(m[3] || 1) } : null; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  // a term written the way it is in a textbook:  8/(3(x−1)),  (1−x)/(2(x²+1))
  async function termTex(o, nv, g) {
    const base = (q) => {
      const core = o.x.deg === 1 && o.t.i === 1 && /^[a-z]$/.test(o.x.T) ? o.x.T : `${BS}left(${o.x.T}${BS}right)${o.t.i > 1 ? `^{${o.t.i}}` : ''}`;
      return `${q > 1 ? q : ''}${core}`;
    };
    if (nv.length === 1) {
      const r = parseRat(nv[0]);
      return r ? `${r.neg ? '-' : ''}${BS}frac{${r.p}}{${base(r.q)}}` : texOf(g);
    }
    const rb = parseRat(nv[0]), rc = parseRat(nv[1]);
    if (!rb || !rc) return texOf(g);
    const q = (rb.q * rc.q) / gcd(rb.q, rc.q);
    const B = (rb.neg ? -1 : 1) * rb.p * (q / rb.q), C = (rc.neg ? -1 : 1) * rc.p * (q / rc.q);
    return `${BS}frac{${await texOf(await norm(`${B}*x+${C}`))}}{${base(q)}}`;
  }
  const termG = [], termT = [];
  for (const o of others) {
    const nv = o.t.names.map((u) => values[u]);
    const numG = nv.length === 1 ? nv[0] : `(${nv[0]})*x+(${nv[1]})`;
    if (nv.every((q) => q === '0')) continue;
    const g = `(${numG})/((${o.x.f})^${o.t.i})`;
    termG.push(g);
    termT.push(await termTex(o, nv, g));
  }
  const join = termT.map((t, k) => (k === 0 ? t : /^-/.test(t) ? `- ${t.slice(1)}` : `+ ${t}`)).join(' ');
  const all = quotient && quotient !== '0' ? `${quotT}${/^-/.test(join) ? ' ' : ' + '}${join}` : join;
  steps.push({ title: 'The partial fractions', blocks: [`${BS}frac{${N0T}}{${DT}} = ${color(GREEN, all)}`], text: `${whole} = ${(quotient && quotient !== '0' ? `(${quotient})+` : '') + termG.join('+')}`, isMain: true, mainLink: 'Put the constants into the assumed form' });

  const diff = await norm(`normal((${(quotient && quotient !== '0' ? `(${quotient})+` : '') + termG.join('+')})-(${whole}))`);
  steps.push({
    title: 'Check', note: 'Adding the partial fractions again must give the original fraction.',
    blocks: [diff === '0' ? `${text('Combining the fractions gives back ')}${BS}frac{${N0T}}{${DT}} ${color(GREEN, BS + 'checkmark')}` : text('The check did not come out as 0, please compare the working.')],
    text: diff === '0' ? 'check ok' : 'check failed',
  });
  return steps;
}

// ---------------------------------------------------------------------------------------------
// Series: Maclaurin / Taylor by differentiation, binomial series, standard series (substitution,
// product, differentiation, integration). All of them run in radian mode.
const FACT = (k) => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
const isZ = (e) => e === '0';
const badVal = (e) => /undef|inf|error/i.test(e);

async function inRadians(fn) {
  radiansUsed.now = true;
  const was = angleIsRad();
  await giac('angle_radian(1)');
  try { return await fn(); } finally { await giac(`angle_radian(${was ? 1 : 0})`); }
}

/** a power series  c0 + c1 x + c2 x^2 + ...  (or in powers of (x-a)) written the way a textbook does */
async function seriesTex(coefs, a = '0', dots = true) {
  const aT = a === '0' ? '' : await texOf(a);
  const varp = (k) => (k === 0 ? '' : a === '0' ? (k === 1 ? 'x' : `x^{${k}}`) : (k === 1 ? `${BS}left(x-${aT}${BS}right)` : `${BS}left(x-${aT}${BS}right)^{${k}}`));
  const parts = [];
  for (let k = 0; k < coefs.length; k++) {
    const c = coefs[k];
    if (isZ(c)) continue;
    const neg = c.startsWith('-'), ca = neg ? c.slice(1) : c;
    let body;
    if (k > 0 && ca === '1') body = varp(k);
    else {
      let cT = await texOf(ca);
      if (k > 0 && /[+\-]/.test(cT)) cT = `${BS}left(${cT}${BS}right)`;
      body = cT + varp(k);
    }
    parts.push({ neg, body });
  }
  if (!parts.length) return dots ? `0 + ${BS}cdots` : '0';
  const s = parts.map((p, i) => (i === 0 ? (p.neg ? '-' : '') + p.body : `${p.neg ? '-' : '+'} ${p.body}`)).join(' ');
  return dots ? `${s} + ${BS}cdots` : s;
}
const polyGiac = (coefs, a = '0') => (coefs.map((c, k) => `(${c})*(x-(${a}))^${k}`).join('+') || '0');

// ---- 1. Maclaurin / Taylor series by successive differentiation ---------------------------------
async function maclaurin(v) {
  return inRadians(async () => {
    const N = Math.min(8, Math.max(1, parseInt(v.n, 10) || 4));
    const a = v.a ? await norm(E(v.a)) : '0';
    const f = await norm(E(v.f));
    const aT = await texOf(a), fT = await texOf(f);
    const taylor = a !== '0';
    const dname = (k, arg) => (k === 0 ? `f(${arg})` : k <= 3 ? `f${"'".repeat(k)}(${arg})` : `f^{(${k})}(${arg})`);

    const steps = [];
    steps.push({
      title: taylor ? `Taylor series of f(x) about x = ${a}` : 'Maclaurin series of f(x)',
      note: taylor ? 'The Taylor series about x = a is f(a) + f′(a)(x − a) + f″(a)/2! (x − a)² + f‴(a)/3! (x − a)³ + …'
        : 'The Maclaurin series is f(0) + f′(0) x + f″(0)/2! x² + f‴(0)/3! x³ + …  (Taylor series about x = 0).',
      blocks: [`f(x) = ${fT}`, taylor
        ? `f(x) = f(a) + f'(a)(x-a) + ${BS}frac{f''(a)}{2!}(x-a)^{2} + ${BS}frac{f'''(a)}{3!}(x-a)^{3} + ${BS}cdots`
        : `f(x) = f(0) + f'(0)x + ${BS}frac{f''(0)}{2!}x^{2} + ${BS}frac{f'''(0)}{3!}x^{3} + ${BS}cdots`],
      text: `${taylor ? 'Taylor' : 'Maclaurin'} series of ${f}`,
    });

    steps.push({
      title: 'Where the formula comes from', link: taylor ? 'Assume f(x) can be written as a power series in (x − a), then find its coefficients by differentiating and putting x = a.' : 'Assume f(x) can be written as a power series, then find its coefficients by differentiating and putting x = 0.',
      note: taylor ? 'For a = 0 this is the Maclaurin series.' : 'Each derivative removes one power of x, so putting x = 0 leaves only one coefficient.',
      blocks: taylor
        ? [`f(x) = a_0 + a_1(x-a) + a_2(x-a)^{2} + a_3(x-a)^{3} + ${BS}cdots`, `x = a:${BS}quad a_0 = f(a)`, `${BS}text{differentiate, then } x = a:${BS}quad a_1 = f'(a),${BS}quad 2a_2 = f''(a),${BS}quad 6a_3 = f'''(a)`, `a_k = ${BS}frac{f^{(k)}(a)}{k!}`]
        : [`f(x) = a_0 + a_1x + a_2x^{2} + a_3x^{3} + ${BS}cdots`, `x = 0:${BS}quad a_0 = f(0)`, `f'(x) = a_1 + 2a_2x + 3a_3x^{2} + ${BS}cdots ${BS}quad ${BS}Rightarrow ${BS}quad a_1 = f'(0)`, `f''(x) = 2a_2 + 6a_3x + ${BS}cdots ${BS}quad ${BS}Rightarrow ${BS}quad a_2 = ${BS}frac{f''(0)}{2!}`, `f'''(x) = 6a_3 + ${BS}cdots ${BS}quad ${BS}Rightarrow ${BS}quad a_3 = ${BS}frac{f'''(0)}{3!}`, `a_k = ${BS}frac{f^{(k)}(0)}{k!}`],
      text: 'a_k = f^(k)(0)/k!',
    });
    const ders = [f];
    for (let k = 1; k <= N; k++) ders.push(await norm(`diff(${f},x,${k})`));
    const dT = await Promise.all(ders.map(texOf));

    // a root such as sqrt(sin^2 x + 9): the derivatives get long, so name the function y and differentiate the relation y^2 = ... instead
    let vals = [], viaY = null;
    if (!taylor && isHeavy(dT)) { try { viaY = await relationSteps(E(v.f), N); } catch { viaY = null; } }
    if (viaY) {
      steps.push(...viaY.steps);
      vals = viaY.vals;
    } else {
      steps.push({
        title: 'Differentiate f(x) repeatedly',
        blocks: [`${BS}begin{aligned}${dT.map((t, k) => `${dname(k, 'x')} &= ${t}`).join(` ${BS}${BS} `)}${BS}end{aligned}`],
        text: ders.map((d, k) => `f${k ? `^(${k})` : ''}(x)=${d}`).join('; '),
      });
      for (let k = 0; k <= N; k++) {
        const val = await norm(`subst(${ders[k]},x=${a})`);
        if (badVal(val)) throw new Error(`${k === 0 ? 'f' : `The ${k === 1 ? 'first' : k + 'th'} derivative`} is not defined at x = ${a}, so f(x) has no ${taylor ? 'Taylor' : 'Maclaurin'} series there.`);
        vals.push(val);
      }
    }
    const vT = await Promise.all(vals.map(texOf));
    if (!viaY) {
      steps.push({
        title: `Evaluate at x = ${a}`,
        blocks: [`${BS}begin{aligned}${vT.map((t, k) => `${dname(k, aT)} &= ${t}`).join(` ${BS}${BS} `)}${BS}end{aligned}`],
        text: vals.map((x, k) => `f${k ? `^(${k})` : ''}(${a})=${x}`).join('; '),
      });
    }

    const sub = vT.map((t, k) => {
      const xp = taylor ? (k === 0 ? '' : k === 1 ? `(x-${aT})` : `(x-${aT})^{${k}}`) : (k === 0 ? '' : k === 1 ? 'x' : `x^{${k}}`);
      const fac = k >= 2 ? `${BS}frac{${wrap(t)}}{${k}!}` : wrap(t);
      return k === 0 ? t : `${fac}${xp}`;
    });
    steps.push({ title: 'Substitute into the formula', blocks: [`f(x) = ${sub.join(' + ')} + ${BS}cdots`], text: 'substituted' });

    const coefs = [];
    for (let k = 0; k <= N; k++) coefs.push(await norm(`(${vals[k]})/${FACT(k)}`));
    const sTex = await seriesTex(coefs, a);
    steps.push({ title: 'Simplify', blocks: [`f(x) = ${color(GREEN, sTex)}`], text: `f(x) = ${polyGiac(coefs, a)} + ...` });
    if (viaY) {                                                   // compare with the long direct derivatives at 0
      let ok = true;
      for (let k = 0; k <= N && ok; k++) { const d = await norm(`subst(${ders[k]},x=0)`); if (badVal(d) || (await norm(`normal((${d})-(${vals[k]}))`)) !== '0') ok = false; }
      steps.push({ title: 'Check', link: 'Finally, compare with the coefficients from differentiating f(x) directly and putting x = 0.', blocks: [ok ? `${text('The coefficients agree with repeated differentiation ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')], text: ok ? 'check ok' : 'check failed' });
    }
    return steps;
  });
}

// ---- 2. Binomial series (a + b x)^n  for any rational n ---------------------------------------
async function binomialSeries(v) {
  return inRadians(async () => {
    const N = Math.min(8, Math.max(1, parseInt(v.k, 10) || 4));
    const a = await norm(E(v.a || '1')), b = await norm(E(v.b)), n = await norm(E(v.n));
    if (isZ(a)) throw new Error('The constant term a must not be 0.');
    if (isZ(b)) throw new Error('b must not be 0 (otherwise there is nothing to expand).');
    const [aT, bT, nT] = await Promise.all([a, b, n].map(texOf));
    const nonNegInt = /^\d+$/.test(n);
    const steps = [];

    steps.push({
      title: 'The binomial series',
      note: nonNegInt ? 'For a positive integer n the series stops after the term in Xⁿ, so the expansion is exact.' : 'For any rational n the series continues for ever and is valid for |X| < 1.',
      blocks: [`(1+X)^{n} = 1 + nX + ${BS}frac{n(n-1)}{2!}X^{2} + ${BS}frac{n(n-1)(n-2)}{3!}X^{3} + ${BS}cdots`],
      text: '(1+X)^n = 1 + nX + n(n-1)/2! X^2 + ...',
    });

    const base = await texOf(await norm(`${a}+(${b})*x`));
    const ratio = await norm(`(${b})/(${a})`);
    const rT = await texOf(ratio);
    const an = await norm(`(${a})^(${n})`);
    const anT = await texOf(an);
    steps.push({
      title: 'Write it as  aⁿ (1 + X)ⁿ',
      note: 'Take the constant term out as a factor so that the bracket starts with 1.',
      blocks: [`(${base})^{${nT}} = ${wrap(aT)}^{${nT}}${BS}left(1 + ${BS}frac{${wrap(bT)}}{${wrap(aT)}}x${BS}right)^{${nT}} = ${wrap(anT)}${BS}left(1 + ${wrap(rT)}x${BS}right)^{${nT}}`, `X = ${await texOf(await norm(`(${ratio})*x`))},${BS}quad a^{n} = ${anT}`],
      text: `a^n = ${an}, X = (${ratio})x`,
    });

    // binomial coefficients of (1+X)^n
    const bin = [];
    for (let k = 0; k <= N; k++) {
      let num = '1'; for (let j = 0; j < k; j++) num += `*((${n})-${j})`;
      bin.push(await norm(`(${num})/${FACT(k)}`));
    }
    const binT = await Promise.all(bin.map(texOf));
    const termLines = [];
    for (let k = 0; k <= N; k++) {
      if (k === 0) { termLines.push('1'); continue; }
      const factors = [];
      for (let j = 0; j < k; j++) factors.push(j === 0 ? wrap(nT) : `${BS}left(${nT}-${j}${BS}right)`);
      termLines.push(k === 1 ? `${nT}X` : `${BS}frac{${factors.join('')}}{${k}!}X^{${k}}`);
    }
    steps.push({
      title: `Put n = ${n}`,
      blocks: [`(1+X)^{${nT}} = ${termLines.join(' + ')} + ${BS}cdots`, `(1+X)^{${nT}} = ${await seriesTexX(bin)}`],
      text: `(1+X)^${n} coefficients: ${bin.join(', ')}`,
    });

    // coefficients of x:  a^n * C(n,k) * (b/a)^k
    const coefs = [];
    for (let k = 0; k <= N; k++) coefs.push(await norm(`(${an})*(${bin[k]})*(${ratio})^${k}`));
    const sT = await seriesTex(coefs);
    steps.push({
      title: 'Replace X and multiply by aⁿ',
      blocks: [`(${base})^{${nT}} = ${color(GREEN, sT)}`],
      text: `(${a}+(${b})x)^(${n}) = ${polyGiac(coefs)} + ...`,
    });

    if (!nonNegInt) {
      const lim = await norm(`abs((${a})/(${b}))`);
      steps.push({
        title: 'Range of validity', note: 'The binomial series converges only when |X| < 1.',
        blocks: [`${BS}left|${BS}frac{${wrap(bT)}}{${wrap(aT)}}x${BS}right| < 1 ${BS}Rightarrow |x| < ${await texOf(lim)}`],
        text: `|x| < ${lim}`,
      });
    }
    let okb = true;
    for (let k = 0; k <= N && okb; k++) {
      const want = await norm(`subst(diff((${a}+(${b})*x)^(${n}),x,${k}),x=0)/${FACT(k)}`);
      if (badVal(want) || (await norm(`normal((${want})-(${coefs[k]}))`)) !== '0') okb = false;
    }
    steps.push({
      title: 'Check', link: 'Compare each coefficient with the one found by differentiating (a + bx)ⁿ repeatedly at x = 0.',
      blocks: [okb ? `${text('The coefficients agree with repeated differentiation ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')], text: okb ? 'check ok' : 'check failed',
    });
    return steps;
  });
}
/** series in X written like seriesTex but with the letter X */
async function seriesTexX(coefs) {
  return (await seriesTex(coefs)).split('x').join('X');
}

// ---- 3. Series from the standard series (substitution, product, differentiate, integrate) -------
const STD = {
  exp: { label: 'eᵘ', f: (u) => `exp(${u})`, tex: (u) => `e^{${u}}`, rhs: `1 + u + ${BS}frac{u^{2}}{2!} + ${BS}frac{u^{3}}{3!} + ${BS}frac{u^{4}}{4!} + ${BS}cdots`, valid: 'all values of u', terms: (m) => Array.from({ length: m + 1 }, (_, k) => [`1/${FACT(k)}`, k]) },
  sin: { label: 'sin u', f: (u) => `sin(${u})`, tex: (u) => `${BS}sin ${u}`, rhs: `u - ${BS}frac{u^{3}}{3!} + ${BS}frac{u^{5}}{5!} - ${BS}frac{u^{7}}{7!} + ${BS}cdots`, valid: 'all values of u', terms: (m) => Array.from({ length: Math.floor(m / 2) + 1 }, (_, k) => [`${k % 2 ? '-' : ''}1/${FACT(2 * k + 1)}`, 2 * k + 1]) },
  cos: { label: 'cos u', f: (u) => `cos(${u})`, tex: (u) => `${BS}cos ${u}`, rhs: `1 - ${BS}frac{u^{2}}{2!} + ${BS}frac{u^{4}}{4!} - ${BS}frac{u^{6}}{6!} + ${BS}cdots`, valid: 'all values of u', terms: (m) => Array.from({ length: Math.floor(m / 2) + 1 }, (_, k) => [`${k % 2 ? '-' : ''}1/${FACT(2 * k)}`, 2 * k]) },
  ln: { label: 'ln(1 + u)', f: (u) => `ln(1+(${u}))`, tex: (u) => `${BS}ln(1+${u})`, rhs: `u - ${BS}frac{u^{2}}{2} + ${BS}frac{u^{3}}{3} - ${BS}frac{u^{4}}{4} + ${BS}cdots`, valid: '−1 < u ≤ 1', terms: (m) => Array.from({ length: m }, (_, i) => [`${(i + 1) % 2 ? '' : '-'}1/${i + 1}`, i + 1]) },
  geo: { label: '1/(1 − u)', f: (u) => `1/(1-(${u}))`, tex: (u) => `${BS}frac{1}{1-${u}}`, rhs: `1 + u + u^{2} + u^{3} + ${BS}cdots`, valid: '|u| < 1', terms: (m) => Array.from({ length: m + 1 }, (_, k) => ['1', k]) },
  geon: { label: '1/(1 + u)', f: (u) => `1/(1+(${u}))`, tex: (u) => `${BS}frac{1}{1+${u}}`, rhs: `1 - u + u^{2} - u^{3} + ${BS}cdots`, valid: '|u| < 1', terms: (m) => Array.from({ length: m + 1 }, (_, k) => [`${k % 2 ? '-' : ''}1`, k]) },
};
const STD_OPTIONS = Object.entries(STD).map(([k, s]) => [k, s.label]);

/** x-polynomial coefficients [0..D] of std(u) for a polynomial u with u(0) = 0 */
async function stdCoefs(key, uG, D) {
  const s = STD[key];
  const ue = await norm(`expand(${uG})`);
  let dmin = 0; const uc = [];
  for (let j = 0; j <= 8; j++) { const c = await norm(`coeff(${ue},x,${j})`); uc.push(c); if (!dmin && j > 0 && !isZ(c)) dmin = j; }
  if (uc.some((c) => /(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(c))) throw new Error('This wizard puts a polynomial in x inside the standard series (for example 2x, x² or −x/2). A function such as sin x or e^x inside (e^(sin x), ln(1 + e^x), ...) needs a series inside a series: use "Series from the standard series (type f(x))", which does that.');
  if (!isZ(uc[0])) throw new Error('The expression inside must be 0 when x = 0 (for example 2x, x², −x/2). Use a series about 0.');
  if (!dmin) throw new Error('Use a polynomial in x with no constant term inside, for example 2x or x².');
  const rebuilt = uc.map((c, j) => `(${c})*x^${j}`).join('+');
  if ((await norm(`normal((${ue})-(${rebuilt}))`)) !== '0') throw new Error('The expression inside must be a polynomial in x, for example 2x, x² or −x/3.');
  let sum = '0';
  for (const [c, p] of s.terms(Math.ceil(D / dmin) + 1)) if (p * dmin <= D) sum += `+(${c})*(${ue})^${p}`;
  const poly = await norm(`expand(${sum})`);
  const coefs = [];
  for (let j = 0; j <= D; j++) coefs.push(await norm(`coeff(${poly},x,${j})`));
  return { coefs, ue };
}
const mulSeries = async (p, q, D) => {
  const out = [];
  for (let m = 0; m <= D; m++) {
    const terms = [];
    for (let i = 0; i <= m; i++) terms.push(`(${p[i]})*(${q[m - i]})`);
    out.push(await norm(terms.join('+')));
  }
  return out;
};

async function stdSeries(v) {
  return inRadians(async () => {
    const N = Math.min(8, Math.max(1, parseInt(v.n, 10) || 4));
    const op = v.op || 'none';
    const D = op === 'diff' ? N + 1 : op === 'int' ? Math.max(0, N - 1) : N;
    const u1 = await norm(E(v.u1 || 'x'));
    const two = v.f2 && v.f2 !== 'none';
    const u2 = two ? await norm(E(v.u2 || 'x')) : null;
    const steps = [];

    // a series inside a series (for example e^(sin x)): this wizard only puts polynomials in x inside the standard series, so hand over to the
    // 'type the function' wizard, which expands the inside function as a series first
    const polyX = async (u) => {
      const ue = await norm(`expand(${u})`);
      for (let j = 0; j <= 8; j++) if (/(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(await norm(`coeff(${ue},x,${j})`))) return false;
      return true;
    };
    if (op === 'none' && !((await polyX(u1)) && (!two || (await polyX(u2))))) {
      const f = two ? `(${STD[v.f1].f(u1)})*(${STD[v.f2].f(u2)})` : STD[v.f1].f(u1);
      const inner = await M_SER.autoSeries({ f, n: String(N), use: 'none' });
      return [{
        title: 'A series inside a series',
        note: 'The expression inside is not a polynomial in x, so it is first expanded as a series of its own and then put into the standard series. The steps below do exactly that (this is the "type the function" wizard).',
        blocks: [`f(x) = ${await texOf(f)}`], text: `f = ${f}`,
      }, ...inner];
    }

    const one = async (key, u, label) => {
      const s = STD[key];
      const uT = await texOf(u);
      steps.push({
        title: `${label}the standard series for ${s.label}`,
        note: `Valid for ${s.valid}.`,
        blocks: [`${s.tex('u')} = ${s.rhs}`], text: `${s.label} = standard series`,
      });
      const { coefs } = await stdCoefs(key, u, D);
      steps.push({
        title: `Put u = ${u}`, note: 'Replace u by the given expression, then expand and collect powers of x.',
        blocks: [`${s.tex(wrap(uT))} = ${subTex(s.rhs, 'u', uT)}`, `${s.tex(wrap(uT))} = ${color(GREEN, await seriesTex(coefs))}`],
        text: `${s.f(u)} = ${polyGiac(coefs)} + ...`,
      });
      return coefs;
    };

    const c1 = await one(v.f1, u1, 'Use ');
    let coefs = c1;
    let F = STD[v.f1].f(u1);
    if (two) {
      const c2 = await one(v.f2, u2, 'Also use ');
      coefs = await mulSeries(c1, c2, D);
      F = `(${F})*(${STD[v.f2].f(u2)})`;
      steps.push({
        title: 'Multiply the two series', note: 'Multiply term by term and keep only the powers of x up to the one you need.',
        blocks: [`${BS}left(${await seriesTex(c1)}${BS}right)${BS}left(${await seriesTex(c2)}${BS}right) = ${color(GREEN, await seriesTex(coefs))}`],
        text: `product = ${polyGiac(coefs)} + ...`,
      });
    }
    const FT = await texOf(await norm(F));

    let target = F, result = coefs.slice(0, N + 1), head = FT;
    if (op === 'diff') {
      const d = coefs.map((c, k) => (k === 0 ? '0' : null));
      for (let k = 1; k < coefs.length; k++) d[k - 1] = await norm(`${k}*(${coefs[k]})`);
      result = d.slice(0, N + 1);
      target = `diff(${F},x)`;
      head = `${BS}frac{d}{dx}${BS}left(${FT}${BS}right)`;
      steps.push({
        title: 'Differentiate the series term by term', note: 'The derivative of c·xᵏ is k·c·xᵏ⁻¹.',
        blocks: [`${BS}frac{d}{dx}${BS}left(${FT}${BS}right) = ${color(GREEN, await seriesTex(result))}`], text: `derivative = ${polyGiac(result)} + ...`,
      });
    } else if (op === 'int') {
      const c0 = v.c ? await norm(E(v.c)) : '0';
      const ints = [c0];
      for (let k = 0; k < coefs.length; k++) ints.push(await norm(`(${coefs[k]})/${k + 1}`));
      result = ints.slice(0, N + 1);
      target = `integrate(${F},x)`;
      head = `${BS}int ${FT}${BS},dx`;
      steps.push({
        title: 'Integrate the series term by term', note: `The integral of c·xᵏ is c·xᵏ⁺¹/(k + 1). The constant of integration is the value at x = 0, here ${c0}.`,
        blocks: [`${BS}int ${FT}${BS},dx = ${color(GREEN, await seriesTex(result))}`], text: `integral = ${polyGiac(result)} + ...`,
      });
    }
    steps.push({ title: 'The series', blocks: [`${head} = ${color(GREEN, await seriesTex(result))}`], text: `${polyGiac(result)} + ...` });

    // check against repeated differentiation of the function itself
    let ok = true;
    for (let j = 0; j <= N && ok; j++) {
      let want;
      if (op === 'int') want = j === 0 ? result[0] : await norm(`(subst(diff(${F},x,${j - 1}),x=0))/${FACT(j)}`);
      else want = await norm(`(subst(diff(${target},x,${j}),x=0))/${FACT(j)}`);
      if (badVal(want) || (await norm(`normal((${want})-(${result[j]}))`)) !== '0') ok = false;
    }
    steps.push({
      title: 'Check', note: 'The coefficients are compared with those found by differentiating the function repeatedly at x = 0.',
      blocks: [ok ? `${text('The coefficients agree with repeated differentiation ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')],
      text: ok ? 'check ok' : 'check failed',
    });
    return steps;
  });
}

const sel = (key, label, options, value) => ({ key, label, type: 'select', options, value });
const termsOpts = [['2', 'up to x²'], ['3', 'up to x³'], ['4', 'up to x⁴'], ['5', 'up to x⁵'], ['6', 'up to x⁶'], ['7', 'up to x⁷'], ['8', 'up to x⁸']];

// ---------------------------------------------------------------------------------------------
// Topic 2: arithmetic and geometric progressions, sigma notation, binomial expansion

/** a, d, ... text (Giac) with its LaTeX */
async function val(x) { const g = await norm(E(x)); return [g, await texOf(g)]; }

async function termList(first, step, count, kind) {
  // first count terms of a progression as LaTeX, e.g. "a, a + d, a + 2d, ..."
  const out = [];
  for (let i = 0; i < count; i++) {
    const t = kind === 'ap' ? await norm(`(${first})+${i}*(${step})`) : await norm(`(${first})*(${step})^${i}`);
    out.push(await texOf(t));
  }
  return out.join(', ') + `, ${BS}ldots`;
}

// ---- arithmetic progression -------------------------------------------------------------------
async function ap(v) {
  const [a, aT] = await val(v.a), [d, dT] = await val(v.d), [n, nT] = await val(v.n);
  const steps = [];
  steps.push({
    title: 'The arithmetic progression', note: 'Each term is the previous one plus the common difference d.',
    blocks: [`a = ${aT},${BS}quad d = ${dT},${BS}quad n = ${nT}`, `${await termList(a, d, 4, 'ap')}`], text: `a=${a}, d=${d}, n=${n}`,
  });
  const tn = await norm(`(${a})+((${n})-1)*(${d})`), tnT = await texOf(tn);
  steps.push({
    title: 'The nth term  Tₙ = a + (n − 1)d',
    blocks: [`T_{n} = a + (n-1)d`, `T_{${nT}} = ${wrap(aT)} + (${wrap(nT)} - 1)${BS}cdot ${wrap(dT)} = ${color(GREEN, tnT)}`], text: `T_n=${tn}`,
  });
  const sn = await norm(`(${n})/2*(2*(${a})+((${n})-1)*(${d}))`), snT = await texOf(sn);
  steps.push({
    title: 'The sum of the first n terms  Sₙ = n/2 [2a + (n − 1)d]', note: 'Equivalent form: Sₙ = n/2 (a + l), where l is the last term.',
    blocks: [`S_{n} = ${BS}frac{n}{2}${BS}left[2a + (n-1)d${BS}right]`, `S_{${nT}} = ${BS}frac{${nT}}{2}${BS}left[2${BS}cdot ${wrap(aT)} + (${wrap(nT)}-1)${BS}cdot ${wrap(dT)}${BS}right] = ${color(GREEN, snT)}`,
      `S_{n} = ${BS}frac{n}{2}(a + l) = ${BS}frac{${nT}}{2}${BS}left(${aT} + ${wrap(tnT)}${BS}right)`], text: `S_n=${sn}`,
  });
  const chk = await norm(`normal(sum((${a})+(k-1)*(${d}),k,1,${n})-(${sn}))`);
  steps.push({ title: 'Check', note: 'Adding the terms one by one gives the same sum.', blocks: [chk === '0' ? `${text('The sum of the terms equals ')}${snT} ${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')], text: chk === '0' ? 'check ok' : 'check failed' });
  return steps;
}

// ---- geometric progression ---------------------------------------------------------------------
async function gp(v) {
  const [a, aT] = await val(v.a), [r, rT] = await val(v.r), [n, nT] = await val(v.n);
  if (r === '0') throw new Error('The common ratio r must not be 0.');
  const steps = [];
  steps.push({
    title: 'The geometric progression', note: 'Each term is the previous one multiplied by the common ratio r.',
    blocks: [`a = ${aT},${BS}quad r = ${rT},${BS}quad n = ${nT}`, `${await termList(a, r, 4, 'gp')}`], text: `a=${a}, r=${r}, n=${n}`,
  });
  const tn = await norm(`(${a})*(${r})^((${n})-1)`), tnT = await texOf(tn);
  steps.push({
    title: 'The nth term  Tₙ = a rⁿ⁻¹',
    blocks: [`T_{n} = ar^{n-1}`, `T_{${nT}} = ${wrap(aT)}${BS}cdot ${wrap(rT)}^{${nT}-1} = ${color(GREEN, tnT)}`], text: `T_n=${tn}`,
  });
  const one = r === '1';
  const sn = one ? await norm(`(${a})*(${n})`) : await norm(`(${a})*((${r})^(${n})-1)/((${r})-1)`), snT = await texOf(sn);
  steps.push({
    title: one ? 'The sum when r = 1' : 'The sum of the first n terms  Sₙ = a(rⁿ − 1)/(r − 1)',
    note: one ? 'When r = 1 every term equals a, so Sₙ = na.' : 'Use a(rⁿ − 1)/(r − 1) when r > 1, or a(1 − rⁿ)/(1 − r) when r < 1; they are the same number.',
    blocks: one ? [`S_{n} = na = ${wrap(nT)}${BS}cdot ${wrap(aT)} = ${color(GREEN, snT)}`]
      : [`S_{n} = ${BS}frac{a(r^{n}-1)}{r-1}`, `S_{${nT}} = ${BS}frac{${wrap(aT)}${BS}left(${wrap(rT)}^{${nT}}-1${BS}right)}{${wrap(rT)}-1} = ${color(GREEN, snT)}`], text: `S_n=${sn}`,
  });
  if (isRat(r) || /^-?\d*\.?\d+$/.test(r)) {
    const absr = await norm(`abs(${r})`);
    const conv = (await norm(`sign(1-(${absr}))`)) === '1';
    if (conv) {
      const s = await norm(`(${a})/(1-(${r}))`);
      steps.push({
        title: 'The sum to infinity  S∞ = a/(1 − r)', note: 'The series converges because |r| < 1.',
        blocks: [`|r| = ${await texOf(absr)} < 1`, `S_{${BS}infty} = ${BS}frac{a}{1-r} = ${BS}frac{${wrap(aT)}}{1-${wrap(rT)}} = ${color(GREEN, await texOf(s))}`], text: `S∞=${s}`,
      });
    } else {
      steps.push({ title: 'The sum to infinity', note: 'A geometric series only converges when |r| < 1.', blocks: [`|r| = ${await texOf(absr)} ${BS}ge 1 ${BS}Rightarrow ${text('the series does not converge')}`], text: 'diverges' });
    }
  }
  const chk = await norm(`normal(sum((${a})*(${r})^(k-1),k,1,${n})-(${sn}))`);
  steps.push({ title: 'Check', note: 'Adding the terms one by one gives the same sum.', blocks: [chk === '0' ? `${text('The sum of the terms equals ')}${snT} ${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')], text: chk === '0' ? 'check ok' : 'check failed' });
  return steps;
}

// ---- find a and d (or a and r) from two terms ------------------------------------------------
async function twoTerms(v) {
  const kind = v.kind || 'ap';
  const p = Number(v.p), q = Number(v.q);
  if (!Number.isInteger(p) || !Number.isInteger(q) || p < 1 || q < 1 || p === q) throw new Error('Give two different positive whole numbers for the positions of the terms.');
  const [Tp, TpT] = await val(v.tp), [Tq, TqT] = await val(v.tq);
  const steps = [];
  if (kind === 'ap') {
    steps.push({
      title: 'Write the two terms with Tₙ = a + (n − 1)d',
      blocks: [`T_{${p}} = a + ${p - 1}d = ${TpT}`, `T_{${q}} = a + ${q - 1}d = ${TqT}`], text: `a+${p - 1}d=${Tp}; a+${q - 1}d=${Tq}`,
    });
    const d = await norm(`((${Tq})-(${Tp}))/(${q}-${p})`), dT = await texOf(d);
    steps.push({
      title: 'Subtract to find d', note: 'Subtracting the two equations removes a.',
      blocks: [`${q > p ? `T_{${q}} - T_{${p}}` : `T_{${p}} - T_{${q}}`} = ${Math.abs(q - p)}d`, `d = ${BS}frac{${q > p ? `${TqT} - ${wrap(TpT)}` : `${TpT} - ${wrap(TqT)}`}}{${Math.abs(q - p)}} = ${color(GREEN, dT)}`.replace(/^d =/, 'd =')], text: `d=${d}`,
    });
    const a = await norm(`(${Tp})-${p - 1}*(${d})`), aT = await texOf(a);
    steps.push({ title: 'Substitute d to find a', blocks: [`a = T_{${p}} - ${p - 1}d = ${TpT} - ${p - 1}${BS}cdot ${wrap(dT)} = ${color(GREEN, aT)}`], text: `a=${a}` });
    const tn = await norm(`expand((${a})+(n-1)*(${d}))`);
    steps.push({ title: 'The progression', blocks: [`a = ${aT},${BS}quad d = ${dT}`, `T_{n} = ${await texOf(tn)}`, `${await termList(a, d, 4, 'ap')}`], text: `a=${a}, d=${d}, T_n=${tn}` });
    return steps;
  }
  // geometric
  if (isZ(Tp)) throw new Error('The first of the two terms must not be 0.');
  steps.push({
    title: 'Write the two terms with Tₙ = a rⁿ⁻¹',
    blocks: [`T_{${p}} = ar^{${p - 1}} = ${TpT}`, `T_{${q}} = ar^{${q - 1}} = ${TqT}`], text: `a r^${p - 1}=${Tp}; a r^${q - 1}=${Tq}`,
  });
  const lo = Math.min(p, q), hi = Math.max(p, q);
  const ratio = hi === q ? await norm(`(${Tq})/(${Tp})`) : await norm(`(${Tp})/(${Tq})`);
  const ratioT = await texOf(ratio);
  steps.push({
    title: 'Divide to find r', note: 'Dividing the two equations removes a.',
    blocks: [`${BS}frac{T_{${hi}}}{T_{${lo}}} = r^{${hi - lo}} = ${ratioT}`], text: `r^${hi - lo}=${ratio}`,
  });
  const sols = listItems(await giac(`solve((r)^${hi - lo}=${ratio},r)`)).filter((x) => x && !/i\b|\*i|error/i.test(x));
  if (!sols.length) throw new Error('There is no real value of r for these two terms.');
  const rs = await Promise.all(sols.map(norm));
  steps.push({ title: rs.length > 1 ? 'Solve for r (two real values)' : 'Solve for r', blocks: [rs.length > 1 ? `r = ${(await Promise.all(rs.map(texOf))).join(`${BS}quad ${text('or')}${BS}quad `)}` : `r = ${color(GREEN, await texOf(rs[0]))}`], text: `r=${rs.join(' or ')}` });
  const lines = [], texts = [];
  for (const r of rs) {
    const a = await norm(`(${Tp})/(${r})^${p - 1}`);
    lines.push(`r = ${await texOf(r)}:${BS}quad a = ${BS}frac{T_{${p}}}{r^{${p - 1}}} = ${color(GREEN, await texOf(a))}`);
    texts.push(`r=${r}, a=${a}`);
  }
  steps.push({ title: 'Substitute r to find a', blocks: [`${BS}begin{aligned}${lines.join(` ${BS}${BS} `)}${BS}end{aligned}`], text: texts.join('; ') });
  return steps;
}

// ---- sigma notation -------------------------------------------------------------------------------
const STDSUM = { 0: (m) => m, 1: (m) => `(${m})*((${m})+1)/2`, 2: (m) => `(${m})*((${m})+1)*(2*(${m})+1)/6`, 3: (m) => `((${m})*((${m})+1)/2)^2` };

async function sigma(v) {
  const f = await norm(E(v.f));
  const lo = await norm(E(v.lo || '1')), up = await norm(E(v.up));
  const [fT, loT, upT] = await Promise.all([f, lo, up].map(texOf));
  const steps = [];
  steps.push({ title: 'The sum', blocks: [`${BS}sum_{k=${loT}}^{${upT}} ${wrap(fT)}`], text: `sum of ${f} for k=${lo}..${up}` });

  // write out some terms when the limits are numbers
  if (isRat(lo) && isRat(up) && Number(up) >= Number(lo)) {
    const count = Number(up) - Number(lo) + 1;
    const idx = count <= 6 ? Array.from({ length: count }, (_, i) => Number(lo) + i) : [Number(lo), Number(lo) + 1, Number(lo) + 2, null, Number(up)];
    const parts = [];
    for (const k of idx) parts.push(k === null ? `${BS}cdots` : await texOf(await norm(`subst(${f},k=${k})`)));
    steps.push({ title: 'Write out the terms', note: count > 6 ? 'The first three terms and the last term.' : 'All the terms.', blocks: [parts.join(' + ')], text: 'terms written out' });
  }

  const total = await norm(`sum(${f},k,${lo},${up})`);
  const totalT = await texOf((await norm(`factor(${total})`)));
  const expanded = await norm(`expand(${f})`);
  const cs = [];
  for (let j = 0; j <= 3; j++) cs.push(await norm(`coeff(${expanded},k,${j})`));
  // a polynomial in k of degree <= 3?  (rebuild it from the coefficients and compare)
  const freeOfK = cs.every((c) => !/(^|[^A-Za-z_])k([^A-Za-z_]|$)/.test(c));   // coeff() treats 2^k or sin(k) as a constant
  const isPoly = freeOfK && (await norm(`normal((${expanded})-(${cs.map((c, j) => `(${c})*k^${j}`).join('+')}))`)) === '0';
  if (isPoly) {
    const sk = (j) => (j === 0 ? `${BS}sum 1` : j === 1 ? `${BS}sum k` : `${BS}sum k^{${j}}`);
    const terms = [];
    for (let j = 3; j >= 0; j--) if (!isZ(cs[j])) terms.push(`${wrap(await texOf(cs[j]))}${sk(j)}`);
    steps.push({
      title: 'Split into standard sums', note: 'Write the term as a polynomial in k and use the standard sums Σ1, Σk, Σk², Σk³.',
      blocks: [`${wrap(fT)} = ${await texOf(expanded)}`, `${BS}sum_{k=${loT}}^{${upT}} ${wrap(fT)} = ${terms.join(' + ')}`], text: 'split into standard sums',
    });
    steps.push({
      title: 'The standard results', note: 'These are sums from k = 1 to k = m.',
      blocks: [`${BS}sum_{k=1}^{m} 1 = m,${BS}quad ${BS}sum_{k=1}^{m} k = ${BS}frac{m(m+1)}{2},${BS}quad ${BS}sum_{k=1}^{m} k^{2} = ${BS}frac{m(m+1)(2m+1)}{6},${BS}quad ${BS}sum_{k=1}^{m} k^{3} = ${BS}left[${BS}frac{m(m+1)}{2}${BS}right]^{2}`], text: 'standard sums',
    });
    const lines = [];
    for (let j = 3; j >= 0; j--) {
      if (isZ(cs[j])) continue;
      const top = await norm(STDSUM[j](up)), topT = await texOf(top);
      let expr = topT; const label = sk(j);
      if (lo !== '1') {
        const below = await norm(STDSUM[j](`(${lo})-1`));
        expr = `${topT} - ${wrap(await texOf(below))}`;
      }
      lines.push(`${label} = ${expr}`);
    }
    steps.push({ title: lo === '1' ? `Put m = ${up}` : `Put m = ${up} and subtract the sum up to m = ${lo} − 1`, blocks: [`${BS}begin{aligned}${lines.join(` ${BS}${BS} `)}${BS}end{aligned}`], text: 'standard sums evaluated' });
    steps.push({ title: 'Combine and simplify', blocks: [`${BS}sum_{k=${loT}}^{${upT}} ${wrap(fT)} = ${color(GREEN, totalT)}`], text: `sum=${total}` });
  } else {
    // a geometric term c * r^k ?
    const first = await norm(`subst(${f},k=${lo})`);
    const ratio = await norm(`simplify(subst(${f},k=k+1)/(${f}))`);
    if (isZ(first) || /\bk\b/.test(ratio)) throw new Error('This wizard handles a polynomial in k (up to k³) or a geometric term such as 3·2ᵏ.');
    const m = await norm(`(${up})-(${lo})+1`);
    const [firstT, ratioT, mT] = await Promise.all([first, ratio, m].map(texOf));
    steps.push({ title: 'Recognise a geometric series', note: 'Each term is the previous one times the same ratio.', blocks: [`a = ${firstT},${BS}quad r = ${ratioT},${BS}quad ${BS}text{number of terms} = ${upT} - ${wrap(loT)} + 1 = ${mT}`], text: `a=${first}, r=${ratio}, terms=${m}` });
    steps.push({ title: 'Use  S = a(rᵐ − 1)/(r − 1)', blocks: [`S = ${BS}frac{a(r^{m}-1)}{r-1} = ${BS}frac{${wrap(firstT)}${BS}left(${wrap(ratioT)}^{${mT}}-1${BS}right)}{${wrap(ratioT)}-1} = ${color(GREEN, totalT)}`], text: `sum=${total}` });
  }
  const chk = isRat(lo) && isRat(up) ? await norm(`normal(sum(${f},k,${lo},${up})-(${total}))`) : '0';
  steps.push({ title: 'Check', blocks: [chk === '0' ? `${text('Agrees with adding the terms ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')], text: chk === '0' ? 'check ok' : 'check failed' });
  return steps;
}

// ---- binomial expansion (a + b)^n, n a positive integer -----------------------------------------------
async function binomialInt(v) {
  const n = Number(v.n);
  if (!Number.isInteger(n) || n < 1 || n > 12) throw new Error('n must be a whole number from 1 to 12.');
  const [a, aT] = await val(v.a), [b, bT] = await val(v.b);
  const steps = [];
  steps.push({
    title: 'The binomial theorem',
    note: 'The coefficients C(n, r) are the numbers in row n of Pascal\'s triangle.',
    blocks: [`(a+b)^{n} = ${BS}sum_{r=0}^{n} ${BS}binom{n}{r} a^{n-r} b^{r} = a^{n} + ${BS}binom{n}{1}a^{n-1}b + ${BS}binom{n}{2}a^{n-2}b^{2} + ${BS}cdots + b^{n}`], text: '(a+b)^n = sum C(n,r) a^(n-r) b^r',
  });
  const coefs = [];
  for (let r = 0; r <= n; r++) coefs.push(await norm(`comb(${n},${r})`));
  steps.push({ title: `The coefficients for n = ${n}`, blocks: [coefs.map((c, r) => `${BS}binom{${n}}{${r}} = ${c}`).join(`,${BS}; `)], text: `coefficients ${coefs.join(' ')}` });

  const raw = [], simp = [], simpG = [];
  // a and b are bracketed unless a single letter, so that 4 × 1³ never reads as 41³
  const part = (t) => (/^[A-Za-z]$/.test(t) ? t : `${BS}left(${t}${BS}right)`);
  for (let r = 0; r <= n; r++) {
    const pa = n - r === 0 ? '' : n - r === 1 ? part(aT) : `${part(aT)}^{${n - r}}`, pb = r === 0 ? '' : r === 1 ? part(bT) : `${part(bT)}^{${r}}`;
    raw.push(`${coefs[r] === '1' ? '' : coefs[r]}${pa}${pb}` || '1');
    const t = await norm(`(${coefs[r]})*(${a})^${n - r}*(${b})^${r}`);
    simpG.push(t); simp.push(t);
  }
  steps.push({ title: 'Substitute a and b', blocks: [`(${aT}+${wrap(bT)})^{${n}} = ${raw.map((x) => x || '1').join(' + ')}`], text: 'terms substituted' });
  const simpT = await Promise.all(simp.map(texOf));
  const sumT = simpT.map((t, i) => (i === 0 ? t : /^-/.test(t) ? `- ${t.slice(1)}` : `+ ${t}`)).join(' ');
  steps.push({ title: 'Simplify each term', blocks: [`(${aT}+${wrap(bT)})^{${n}} = ${color(GREEN, sumT)}`], text: simpG.join(' + ') });
  const chk = await norm(`normal(expand((${a}+(${b}))^${n})-(${simpG.map((x) => `(${x})`).join('+')}))`);
  const r0 = v.r ? Number(v.r) : null;
  if (r0 !== null && Number.isFinite(r0)) {
    let found = -1;
    for (let r = 0; r <= n; r++) { const deg = Number(await giac(`degree(${simpG[r]},x)`)); if (deg === r0) { found = r; break; } }
    steps.push({
      title: `The term in x${r0 === 1 ? '' : '^' + r0}`,
      note: 'Find which term r gives the power asked for: the general term is T(r+1) = C(n, r) aⁿ⁻ʳ bʳ.',
      blocks: found < 0 ? [text(`There is no term in x^${r0} in this expansion.`)] : [`T_{${found + 1}} = ${await texOf(simpG[found])},${BS}quad ${text('so the coefficient of ')}x^{${r0}} ${text('is ')}${color(GREEN, await texOf(await norm(`coeff(${simpG[found]},x,${r0})`)))}`],
      text: found < 0 ? 'no such term' : `coefficient ${await norm(`coeff(${simpG[found]},x,${r0})`)}`,
    });
  }
  steps.push({ title: 'Check', note: 'Expanding with the CAS gives the same polynomial.', blocks: [chk === '0' ? `${text('Agrees with the direct expansion ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.')], text: chk === '0' ? 'check ok' : 'check failed' });
  return steps;
}

// ---------------------------------------------------------------------------------------------
// Topic 6: vectors.  Vector equation of a straight line, with a 3D graph.
const col3 = (c) => `${BS}begin{pmatrix}${c.join(` ${BS}${BS} `)}${BS}end{pmatrix}`;
const lam = (tex) => tex.replace(/(?<![A-Za-z\\])t(?![A-Za-z])/g, `${BS}lambda `);

const signedVar = async (v, a) => {          // x - a  written as  x - 3 / x + 2 / x
  const neg = await norm(`-(${a})`);
  if (neg === '0') return v;
  return neg.startsWith('-') ? `${v} - ${await texOf(neg.slice(1))}` : `${v} + ${await texOf(neg)}`;
};

async function vecLine(v) {
  const mode = v.mode || 'pd';
  const A = await parseVec(v.a), second = await parseVec(v.b);
  const steps = [];
  let b = second;
  if (mode === 'p2') {
    b = await Promise.all(second.map((c, i) => norm(`(${c})-(${A[i]})`)));
    const [AT, BT, bT] = await Promise.all([A, second, b].map((x) => Promise.all(x.map(texOf))));
    steps.push({
      title: 'The direction vector from the two points', note: 'The line through A and B has direction AB = B − A (the position vector of B minus that of A).',
      blocks: [`A = ${col3(AT)},${BS}quad B = ${col3(BT)}`, `${BS}overrightarrow{AB} = ${BS}mathbf{b} - ${BS}mathbf{a} = ${col3(BT)} - ${col3(AT)} = ${color(GREEN, col3(bT))}`],
      text: `b = AB = (${b.join(', ')})`,
    });
  }
  if (b.every(isZ)) throw new Error('The direction vector must not be the zero vector.');
  const [aT, bT] = await Promise.all([A, b].map((x) => Promise.all(x.map(texOf))));
  steps.push({
    title: 'The vector equation of the line', note: 'r = a + λb: a is the position vector of a point on the line, b is a direction vector, and λ can be any real number.',
    blocks: [`${BS}mathbf{r} = ${BS}mathbf{a} + ${BS}lambda ${BS}mathbf{b} = ${col3(aT)} + ${BS}lambda ${col3(bT)}`], text: `r = (${A.join(', ')}) + λ(${b.join(', ')})`,
  });

  // parametric equations
  const par = await Promise.all(A.map((a, i) => norm(`(${a})+t*(${b[i]})`)));
  const parT = await Promise.all(par.map(async (p) => lam(await texOf(p))));
  steps.push({
    title: 'The parametric equations', note: 'Read off the three components of r = (x, y, z).',
    blocks: [`${BS}begin{aligned}x &= ${parT[0]} ${BS}${BS} y &= ${parT[1]} ${BS}${BS} z &= ${parT[2]}${BS}end{aligned}`], text: `x=${par[0]}, y=${par[1]}, z=${par[2]}`,
  });

  // Cartesian (symmetric) equations
  const names = ['x', 'y', 'z'];
  const frac = [], consts = [];
  for (let i = 0; i < 3; i++) {
    if (isZ(b[i])) consts.push(`${names[i]} = ${aT[i]}`);
    else frac.push(`${BS}frac{${await signedVar(names[i], A[i])}}{${wrap(bT[i])}}`);
  }
  steps.push({
    title: 'The Cartesian equations', note: 'Eliminate λ: solve each parametric equation for λ and equate. A zero component of b means that coordinate never changes.',
    blocks: [`${frac.join(' = ')}${consts.length ? `,${BS}quad ${consts.join(`,${BS}quad `)}` : ''}`], text: 'symmetric equations',
  });

  // points on the line
  const pts = [];
  for (const L of [-1, 0, 1, 2]) {
    const p = await Promise.all(A.map((a, i) => norm(`(${a})+${L}*(${b[i]})`)));
    pts.push(`${BS}lambda = ${L}:${BS}quad (${(await Promise.all(p.map(texOf))).join(', ')})`);
  }
  steps.push({ title: 'Some points on the line', note: 'Put different values of λ into r = a + λb.', blocks: [`${BS}begin{aligned}${pts.join(` ${BS}${BS} `)}${BS}end{aligned}`], text: 'points for λ = -1, 0, 1, 2' });

  // where the line meets the coordinate planes
  const meets = [];
  const planeName = ['x = 0  (the y–z plane)', 'y = 0  (the x–z plane)', 'z = 0  (the x–y plane)'];
  for (let i = 0; i < 3; i++) {
    if (!isZ(b[i])) {
      const L = await norm(`-(${A[i]})/(${b[i]})`);
      const p = await Promise.all(A.map((a, k) => norm(`(${a})+(${L})*(${b[k]})`)));
      meets.push(`${BS}text{${planeName[i]}:}${BS}quad ${BS}lambda = ${await texOf(L)}${BS}Rightarrow (${(await Promise.all(p.map(texOf))).join(', ')})`);
    } else meets.push(`${BS}text{${planeName[i]}:}${BS}quad ${isZ(A[i]) ? `${BS}text{the line lies in this plane}` : `${BS}text{parallel to this plane, no intersection}`}`);
  }
  steps.push({ title: 'Where the line meets the coordinate planes', note: 'Put one coordinate equal to 0 in the parametric equations and solve for λ.', blocks: [`${BS}begin{aligned}${meets.join(` ${BS}${BS} `)}${BS}end{aligned}`], text: 'intersections with coordinate planes' });

  // length, unit vector, angles with the axes
  const len = await norm(`sqrt((${b[0]})^2+(${b[1]})^2+(${b[2]})^2)`);
  const lenT = await texOf(len);
  const unit = await Promise.all(b.map((c) => norm(`(${c})/(${len})`)));
  const angles = [];
  for (let i = 0; i < 3; i++) {
    const ang = await inRadians(() => giac(`round(evalf(acos(abs(${b[i]})/(${len}))*180/pi)*10)/10`));
    angles.push(`${BS}text{${['x', 'y', 'z'][i]}-axis: }${BS}arccos${BS}frac{|${bT[i]}|}{${wrap(lenT)}} = ${String(ang).split('=').pop().trim()}^{${BS}circ}`);
  }
  steps.push({
    title: 'Length, unit vector and angles with the axes',
    blocks: [`|${BS}mathbf{b}| = ${BS}sqrt{${(await Promise.all(b.map(async (c) => `${wrap(await texOf(c))}^{2}`))).join(' + ')}} = ${lenT}`, `${BS}hat{${BS}mathbf{b}} = ${BS}frac{1}{${lenT}}${col3(bT)} = ${col3(await Promise.all(unit.map(texOf)))}`, `${BS}begin{aligned}${angles.join(` ${BS}${BS} `)}${BS}end{aligned}`],
    text: `|b| = ${len}`,
  });

  // the picture (only when every number is a plain number)
  const an = await Promise.all(A.map(num)), bn = await Promise.all(b.map(num));
  if ([...an, ...bn].every(Number.isFinite)) {
    const tip = an.map((x, i) => x + bn[i]);
    steps.push({
      title: '3D graph of the line',
      note: 'Drag to rotate, scroll or pinch to zoom. Blue: the line. Green: the position vector a. Orange: the direction vector b drawn from A.',
      blocks: [`${BS}mathbf{r} = ${col3(aT)} + ${BS}lambda ${col3(bT)}`],
      widget: (box) => {
        const g = createGraph3D(box);
        g.setScene({
          lines: [{ a: an, b: bn, color: '#1769c9', label: 'r' }],
          vectors: [
            { from: [0, 0, 0], to: an, color: '#1e8e3e', label: 'a', dash: true },
            { from: an, to: tip, color: '#e8590c', label: 'b' },
          ],
          points: [{ p: an, label: `A(${an.map((x) => Math.round(x * 100) / 100).join(', ')})`, color: '#1e8e3e' }],
        });
      },
      text: '3D graph of the line',
    });
  }
  return steps;
}


// ---- planes ------------------------------------------------------------------------------------------
async function vecPlane(v) {
  const mode = v.mode || 'pn';
  const steps = [];
  let A, n, b, c, d;
  const compT = (x) => Promise.all(x.map(texOf));
  const crossG = (p, q) => Promise.all([[1, 2], [2, 0], [0, 1]].map(([i, j]) => norm(`(${p[i]})*(${q[j]})-(${p[j]})*(${q[i]})`)));
  const dotG = (p, q) => norm(`(${p[0]})*(${q[0]})+(${p[1]})*(${q[1]})+(${p[2]})*(${q[2]})`);

  if (mode === 'cart') {
    if (!String(v.eq || '').trim()) throw new Error('Type the Cartesian equation, for example 2x − y + z = 5.');
    const pl = await parsePlane(E(v.eq));
    n = pl.n; d = pl.d;
    if (n.every(isZ)) throw new Error('The equation needs x, y or z in it.');
    steps.push({
      title: 'The Cartesian equation', note: 'In ax + by + cz = d the numbers a, b, c are the components of a normal vector n.',
      blocks: [`${await texOf(await norm(`${n[0]}*x+(${n[1]})*y+(${n[2]})*z`))} = ${await texOf(d)}`, `${BS}mathbf{n} = ${col3(await compT(n))}`], text: `n=(${n.join(', ')}), d=${d}`,
    });
  } else {
    const first = await parseVec(v.a), second = await parseVec(v.b);
    A = first;
    if (mode === 'pn') {
      n = second;
      if (n.every(isZ)) throw new Error('The normal vector must not be the zero vector.');
      steps.push({ title: 'A point and the normal vector', blocks: [`${BS}mathbf{a} = ${col3(await compT(A))},${BS}quad ${BS}mathbf{n} = ${col3(await compT(n))}`], text: `a=(${A.join(', ')}), n=(${n.join(', ')})` });
    } else {
      const third = await parseVec(v.c || '');
      if (mode === 'p3') {
        b = await Promise.all(second.map((x, i) => norm(`(${x})-(${A[i]})`)));
        c = await Promise.all(third.map((x, i) => norm(`(${x})-(${A[i]})`)));
        const [AT, BT, CT] = await Promise.all([A, second, third].map(compT));
        steps.push({
          title: 'Two vectors in the plane', note: 'Three points A, B, C that are not on a line fix a plane. AB and AC lie in the plane.',
          blocks: [`A = ${col3(AT)},${BS}quad B = ${col3(BT)},${BS}quad C = ${col3(CT)}`, `${BS}overrightarrow{AB} = ${col3(await compT(b))},${BS}quad ${BS}overrightarrow{AC} = ${col3(await compT(c))}`], text: `AB=(${b.join(', ')}), AC=(${c.join(', ')})`,
        });
      } else { b = second; c = third; }
      n = await crossG(b, c);
      if (n.every(isZ)) throw new Error(mode === 'p3' ? 'The three points are on one line, so they do not fix a plane.' : 'The two direction vectors are parallel, so they do not fix a plane.');
      const [bT, cT, nT] = await Promise.all([b, c, n].map(compT));
      const exp = [`${wrap(bT[1])}${BS}cdot ${wrap(cT[2])} - ${wrap(bT[2])}${BS}cdot ${wrap(cT[1])}`, `${wrap(bT[2])}${BS}cdot ${wrap(cT[0])} - ${wrap(bT[0])}${BS}cdot ${wrap(cT[2])}`, `${wrap(bT[0])}${BS}cdot ${wrap(cT[1])} - ${wrap(bT[1])}${BS}cdot ${wrap(cT[0])}`];
      steps.push({
        title: 'The normal vector  n = b × c', note: 'The normal vector is perpendicular to both direction vectors, so it is their cross product.',
        blocks: [`${BS}mathbf{n} = ${col3(bT)} ${BS}times ${col3(cT)} = ${col3(exp)} = ${color(GREEN, col3(nT))}`], text: `n=(${n.join(', ')})`,
      });
    }
    d = await dotG(A, n);
    const [aT, nT2, dT0] = await Promise.all([compT(A), compT(n), texOf(d)]);
    steps.push({
      title: 'The scalar product form  r · n = a · n', note: 'Every point r of the plane gives the same value of r · n: the one you get from the known point a.',
      blocks: [`${BS}mathbf{r}${BS}cdot ${BS}mathbf{n} = ${BS}mathbf{a}${BS}cdot ${BS}mathbf{n}`, `${BS}mathbf{a}${BS}cdot ${BS}mathbf{n} = ${col3(aT)}${BS}cdot ${col3(nT2)} = ${color(GREEN, dT0)}`, `${BS}mathbf{r}${BS}cdot ${col3(nT2)} = ${dT0}`], text: `r.n = ${d}`,
    });
  }

  // Cartesian equation
  const nT = await Promise.all(n.map(texOf)), dT = await texOf(d);
  const lhs = await texOf(await norm(`(${n[0]})*x+(${n[1]})*y+(${n[2]})*z`));
  if (mode !== 'cart') {
    steps.push({ title: 'The Cartesian equation', note: 'Put r = (x, y, z): the dot product r · n = d becomes ax + by + cz = d.', blocks: [`${col3(['x', 'y', 'z'])}${BS}cdot ${col3(nT)} = ${dT} ${BS}Rightarrow ${color(GREEN, `${lhs} = ${dT}`)}`], text: `${n.map((q, i) => `(${q})*${'xyz'[i]}`).join('+')}=${d}` });
  }

  // vector (parametric) form
  if (!b) {
    // two vectors in the plane: perpendicular to n
    const nn = await Promise.all(n.map(numOf));
    const k = nn.map(Math.abs).indexOf(Math.min(...nn.map(Math.abs)));
    const e = [0, 0, 0].map((_, i) => (i === k ? '1' : '0'));
    b = await crossG(n, e); c = await crossG(n, b);
    // a point on the plane: the foot of the perpendicular from the origin
    const nn2 = await dotG(n, n);
    if (!A) A = await Promise.all(n.map((q) => norm(`(${q})*(${d})/(${nn2})`)));   // a given point stays; otherwise the foot of the perpendicular from the origin
    const [aT, bT, cT] = await Promise.all([A, b, c].map(compT));
    steps.push({
      title: 'The vector (parametric) form  r = a + λb + μc', note: 'Choose a point on the plane and two vectors perpendicular to n.',
      blocks: [`${BS}mathbf{r} = ${col3(aT)} + ${BS}lambda ${col3(bT)} + ${BS}mu ${col3(cT)}`], text: `r=(${A.join(', ')})+λ(${b.join(', ')})+μ(${c.join(', ')})`,
    });
  } else if (mode === 'p3' || mode === 'pvv') {
    const [aT, bT, cT] = await Promise.all([A, b, c].map(compT));
    steps.push({ title: 'The vector (parametric) form  r = a + λb + μc', blocks: [`${BS}mathbf{r} = ${col3(aT)} + ${BS}lambda ${col3(bT)} + ${BS}mu ${col3(cT)}`], text: 'vector form' });
  }

  // intercepts, distance, unit normal
  const len = await norm(`sqrt(${(await dotG(n, n))})`);
  const lines = [];
  for (let i = 0; i < 3; i++) {
    lines.push(isZ(n[i]) ? `${BS}text{${'xyz'[i]}-axis: parallel to the plane or in it}` : `${BS}text{${'xyz'[i]}-intercept: }${'xyz'[i]} = ${BS}frac{${dT}}{${wrap(nT[i])}} = ${await texOf(await norm(`(${d})/(${n[i]})`))}`);
  }
  const dist = await norm(`abs(${d})/(${len})`);
  steps.push({
    title: 'Intercepts, unit normal and distance from the origin',
    blocks: [`${BS}begin{aligned}${lines.join(` ${BS}${BS} `)}${BS}end{aligned}`, `|${BS}mathbf{n}| = ${await texOf(len)},${BS}quad ${BS}hat{${BS}mathbf{n}} = ${col3(await Promise.all(n.map(async (q) => texOf(await norm(`(${q})/(${len})`)))))}`, `${BS}text{distance from the origin} = ${BS}frac{|d|}{|${BS}mathbf{n}|} = ${color(GREEN, await texOf(dist))}`],
    text: `distance from origin ${dist}`,
  });

  // the picture
  const an = A ? await Promise.all(A.map(numOf)) : null, nn3 = await Promise.all(n.map(numOf)), dn = await numOf(d);
  if (nn3.every(Number.isFinite) && Number.isFinite(dn)) {
    // a point on the plane to start the normal from
    const n2 = nn3[0] ** 2 + nn3[1] ** 2 + nn3[2] ** 2;
    const foot = nn3.map((q) => (q * dn) / n2);
    const from = an && an.every(Number.isFinite) ? an : foot;
    const nlen = Math.max(1, Math.sqrt(n2));
    const tip = from.map((x, i) => x + (nn3[i] / nlen) * 2);
    steps.push({
      title: '3D graph of the plane',
      note: 'Drag to rotate, scroll or pinch to zoom. The purple sheet is the plane; the orange arrow is its normal vector, drawn from a point on the plane.',
      blocks: [`${lhs} = ${dT}`],
      widget: (box) => {
        const g = createGraph3D(box);
        g.setScene({
          planes: [{ n: nn3, d: dn, color: '#7b3fc4', label: 'plane' }],
          vectors: [{ from, to: tip, color: '#e8590c', label: 'n' }],
          points: [{ p: from, color: '#e8590c', label: `(${from.map((x) => Math.round(x * 100) / 100).join(', ')})` }],
        });
      },
      text: '3D graph of the plane',
    });
  }
  return steps;
}

// ---------------------------------------------------------------------------------------------
const expr = (key, label, placeholder, hint) => ({ key, label, type: 'expr', placeholder, hint });

export const STEP_WIZARDS = {
  quadratic: {
    title: 'Quadratic equation',
    intro: 'Factorisation whenever possible, completing the square or the quadratic formula, with the graph.',
    fields: [expr('eq', 'Equation in x', 'x^2 - 5x + 6 = 0', 'e.g. 2x^2 + 3x = 5   (anything that reduces to a quadratic)'),
      { ...sel('method', 'Method', [['auto', 'automatic: factorise if possible'], ['factor', 'factorisation'], ['square', 'completing the square'], ['formula', 'quadratic formula'], ['derive', 'why the formula works (derivation)']], 'auto'), optional: true }],
    example: { eq: '2x^2 + 3x - 5 = 0' },
    build: quadratic,
  },
  remainder: {
    title: 'Remainder & factor theorem',
    intro: 'Finds the remainder when f(x) is divided by a linear expression, decides whether it is a factor, and divides.',
    fields: [expr('f', 'Polynomial f(x)', 'x^3 - 2x^2 - 5x + 6'), expr('d', 'Divisor (linear)', 'x - 3', 'e.g. x - 2   or   2x + 1')],
    example: { f: 'x^3 - 2x^2 - 5x + 6', d: 'x - 3' },
    build: remainder,
  },
  partial: {
    title: 'Partial fractions',
    intro: 'Splits a fraction into partial fractions: linear factors (also repeated) and quadratic factors. An improper fraction is divided first.',
    fields: [expr('f', 'Fraction in x', '(3x + 5)/((x - 1)(x + 2))', 'Type it as a fraction. The denominator may be given factorised or expanded.')],
    examples: [
      { f: '(3x + 5)/((x - 1)(x + 2))', about: 'two linear factors (A, B)' },
      { f: '(6x^2 - x - 1)/(x(x - 1)(x + 1))', about: 'three linear factors (A, B, C)' },
      { f: '(2x + 3)/((x - 1)^2)', about: 'a repeated factor (A, B)' },
      { f: '(2x^2 - 3x + 4)/((x + 1)(x - 2)^2)', about: 'one linear and one repeated factor (A, B, C)' },
      { f: '(3x^2 + x - 2)/((x - 1)(x^2 + 1))', about: 'a linear and a prime quadratic factor (A, B, C)' },
      { f: '(3x^2 - 2x - 1)/((x - 2)(x^2 + x + 1))', about: 'a prime quadratic with an x term (A, B, C)' },
      { f: '(x^3 + 2)/((x - 1)(x + 2))', about: 'improper fraction: divide first' },
      { f: '(5x + 1)/(x^2 + x - 2)', about: 'factorise the denominator first (A, B)' },
      { f: '(8x - 3)/((2x + 1)(x - 3))', about: 'a factor with a coefficient of x (A, B)' },
      { f: '(4x^2 + 3x + 2)/(x^2(x + 1))', about: 'a repeated factor x squared (A, B, C)' },
    ],
    build: async (v) => { const [first, ...rest] = await partial(v); return twoColumns(mainLine(first.title, first.blocks, '', first.text), rest); },
  },
  ap: {
    title: 'Arithmetic progression',
    intro: 'Finds the nth term and the sum of the first n terms of an arithmetic progression.',
    fields: [expr('a', 'First term  a', '3'), expr('d', 'Common difference  d', '4'), expr('n', 'Number of terms  n', '10')],
    example: { a: '3', d: '4', n: '10' },
    build: ap,
  },
  gp: {
    title: 'Geometric progression',
    intro: 'Finds the nth term, the sum of the first n terms and (when |r| < 1) the sum to infinity.',
    fields: [expr('a', 'First term  a', '2'), expr('r', 'Common ratio  r', '1/2'), expr('n', 'Number of terms  n', '8')],
    example: { a: '2', r: '1/2', n: '8' },
    build: gp,
  },
  twoterms: {
    title: 'Find a and d (or r) from two terms',
    intro: 'Given two terms of a progression, finds the first term and the common difference (arithmetic) or common ratio (geometric).',
    fields: [sel('kind', 'Type of progression', [['ap', 'Arithmetic'], ['gp', 'Geometric']], 'ap'), expr('p', 'Position of the first known term  p', '3'), expr('tp', 'That term  Tₚ', '11'), expr('q', 'Position of the second known term  q', '7'), expr('tq', 'That term  T_q', '27')],
    example: { p: '3', tp: '11', q: '7', tq: '27' },
    build: twoTerms,
  },
  sigma: {
    title: 'Sigma notation  Σ',
    intro: 'Evaluates a sum Σ f(k): writes out terms, then uses the standard sums (polynomial in k up to k³) or the geometric series formula.',
    fields: [expr('f', 'Term  f(k) =', '2k^2 + 3k'), { ...expr('lo', 'From  k =', '1'), value: '1' }, expr('up', 'To  k =', 'n', 'a number or a letter such as n')],
    example: { f: '2k^2 + 3k', lo: '1', up: 'n' },
    build: sigma,
  },
  binomialint: {
    title: 'Binomial expansion  (a + b)ⁿ',
    intro: 'Expands (a + b)ⁿ for a positive whole number n with the binomial theorem; optionally picks out the coefficient of one power of x.',
    fields: [expr('a', 'a', '2x'), expr('b', 'b', '3'), expr('n', 'n  (1 to 12)', '4'), { ...expr('r', 'Coefficient of x^ (optional)', '2'), optional: true }],
    example: { a: '2x', b: '3', n: '4', r: '2' },
    build: binomialInt,
  },
  vecline: {
    title: 'Vector equation of a line  (3D graph)',
    intro: 'Writes the line r = a + λb in vector, parametric and Cartesian form, finds points and intersections with the coordinate planes, and draws it in 3D.',
    fields: [
      sel('mode', 'The line is given by', [['pd', 'a point A and a direction b'], ['p2', 'two points A and B']], 'pd'),
      vec3('a', 'Position vector a  (point A)'),
      vec3('b', 'Direction vector b   (or point B for two points)'),
    ],
    example: { a: '(1, 2, 3)', b: '(2, -1, 1)' },
    build: vecLine,
  },
  vecplane: {
    title: 'Vector equation of a plane  (3D graph)',
    intro: 'Finds the normal vector, the scalar product form r·n = d, the Cartesian equation and the vector form, then draws the plane. Fill in only what your type needs: point + normal (A, n), three points (A, B, C), point + two directions (A, b, c), or just the equation.',
    fields: [
      sel('mode', 'The plane is given by', [['pn', 'a point and the normal vector'], ['p3', 'three points'], ['pvv', 'a point and two direction vectors'], ['cart', 'its Cartesian equation']], 'pn'),
      { ...vec3('a', 'A  (a point)'), optional: true },
      { ...vec3('b', 'n   or   B   or   b   (see the type above)'), optional: true },
      { ...vec3('c', 'C   or   c   (three points / two directions only)'), optional: true },
      { ...expr('eq', 'Equation  (Cartesian type only)', '2x - y + z = 5'), optional: true },
    ],
    example: { a: '(1, 2, 3)', b: '(2, -1, 1)' },
    build: (v) => { if (v.mode !== 'cart' && !String(v.a || '').trim()) v.a = '(0,0,0)'; return vecPlane(v); },
  },
  maclaurin: {
    title: 'Maclaurin / Taylor series',
    intro: 'Expands f(x) by successive differentiation: derivatives, their values at x = a (a = 0 gives the Maclaurin series), the formula, and the simplified series.',
    fields: [expr('f', 'f(x) =', 'e^x sin x', 'e.g. e^x, sin x, ln(1+x), (1+x)^(1/2), e^x sin x'), { ...expr('a', 'Expand about x =  (leave empty for 0)', '0', 'Empty or 0 gives the Maclaurin series.'), optional: true }, sel('n', 'Number of terms', termsOpts, '4')],
    examples: [{ f: 'e^x sin x' }, { f: 'ln(1+x)' }, { f: 'cos(x)' }, { f: '(1+x)^(1/2)' }, { f: 'e^(2*x)' }, { f: 'sin(x)*cos(x)' }],
    build: maclaurin,
  },
  stdseries: {
    title: 'Series from the standard series',
    intro: 'Builds a series from eˣ, sin x, cos x, ln(1+x), 1/(1−x) or 1/(1+x) by substitution, multiplication of two series, or differentiating / integrating term by term.',
    fields: [
      sel('f1', 'Standard series', STD_OPTIONS, 'exp'), { ...expr('u1', 'Replace u by', 'x', 'e.g. 2x, x^2, -x/2  (must be 0 when x = 0)'), value: 'x' },
      sel('f2', 'Multiply by a second series', [['none', 'none'], ...STD_OPTIONS], 'none'), { ...expr('u2', 'Replace u by (second series)', 'x'), optional: true },
      sel('op', 'Then', [['none', 'nothing more'], ['diff', 'differentiate term by term'], ['int', 'integrate term by term']], 'none'), { ...expr('c', 'Constant of integration (value at x = 0)', '0'), optional: true },
      sel('n', 'Result up to', termsOpts, '4'),
    ],
    example: { u1: '2x' },
    build: stdSeries,
  },
  binomialseries: {
    title: 'Binomial series  (a + bx)ⁿ',
    intro: 'Expands (a + bx)ⁿ for any rational n: take out aⁿ, use the binomial series for (1 + X)ⁿ, substitute X, and state where it is valid.',
    fields: [{ ...expr('a', 'a  (constant term)', '1'), value: '1' }, expr('b', 'b  (coefficient of x)', '2'), expr('n', 'n  (the power)', '1/2', 'e.g. 1/2, −1, −2, 3/2, 5'), sel('k', 'Number of terms', termsOpts, '4')],
    examples: [{ a: '1', b: '2', n: '1/2', k: '4' }, { a: '1', b: '-3', n: '-1', k: '4' }, { a: '1', b: '1', n: '-2', k: '5' }, { a: '4', b: '2', n: '1/2', k: '4' }, { a: '1', b: '3', n: '5', k: '6' }, { a: '1', b: '-1', n: '-1/2', k: '4' }],
    build: binomialSeries,
  },
  composite: {
    title: 'Composite functions',
    intro: 'Forms f∘g and g∘f.',
    fields: [expr('f', 'f(x) =', '2x + 1'), expr('g', 'g(x) =', 'x^2 - 3')],
    example: { f: '2x + 1', g: 'x^2 - 3' },
    build: composite,
  },
  inverse: {
    title: 'Inverse function',
    intro: 'Finds f⁻¹(x) by swapping x and y and making y the subject.',
    fields: [expr('f', 'f(x) =', '(2x + 1)/(x - 3)')],
    example: { f: '(2x + 1)/(x - 3)' },
    build: inverse,
  },
};

// ---- test cases for /wizards.html (one list for all wizards; modules in src/wiz/ add theirs) ----------------
export const ALL_TESTS = [
  ['quadratic', { eq: '2x^2 + 3x - 5 = 0', method: 'derive' }], ['quadratic', { eq: 'x^2 + 2x + 5 = 0', method: 'derive' }], ['quadratic', { eq: 'x^2 - 4x + 1 = 0', method: 'square' }], ['quadratic', { eq: '2x^2 + 3x - 5 = 0' }], ['quadratic', { eq: 'x^2 + 2x + 5 = 0' }], ['quadratic', { eq: 'x^2 - 2 = 0' }], ['quadratic', { eq: 'x^2 - 4x + 4 = 0' }], ['quadratic', { eq: '4x^2 = 9' }], ['quadratic', { eq: '-x^2 + 3x = 0' }],
  ['remainder', { f: 'x^3 - 2x^2 - 5x + 6', d: 'x - 3' }], ['remainder', { f: '2x^3 - x + 4', d: '2x + 1' }], ['remainder', { f: 'x^4 - 1', d: 'x + 1' }], ['remainder', { f: '3x^3 + x^2 - 2', d: '3x - 2' }],
  ...[['(6x^2-x-1)/(x*(x-1)*(x+1))'], ['(2x+3)/((x-1)^2)'], ['(2x^2-3x+4)/((x+1)*(x-2)^2)'], ['(3x^2+x-2)/((x-1)*(x^2+1))'], ['(3x^2-2x-1)/((x-2)*(x^2+x+1))'], ['(x^3+2)/((x-1)*(x+2))'], ['(5x+1)/(x^2+x-2)'], ['(8x-3)/((2x+1)*(x-3))'], ['(4x^2+3x+2)/(x^2*(x+1))'], ['(x^3+1)/((x-1)*(x+1))'], ['(x^2-1)/(x-1)']].map(([f]) => ['partial', { f }]), ['partial', { f: '(3x+5)/((x-1)*(x+2))' }], ['partial', { f: '(2x^2+3)/((x+1)*(x^2+1))' }], ['partial', { f: '(x^3+1)/(x^2-1)' }], ['partial', { f: '(x^2+1)/((x-1)^2*(x+2))' }],
  ['composite', { f: '2x + 1', g: 'x^2 - 3' }], ['inverse', { f: '(2x + 1)/(x - 3)' }],
  ['maclaurin', { f: 'exp(sin(x))', a: '', n: '5' }], ['maclaurin', { f: 'tan(x)', a: '', n: '5' }], ['maclaurin', { f: 'ln(1+sin(x))', a: '', n: '5' }], ['maclaurin', { f: 'exp(cos(x))', a: '', n: '4' }],
  ['maclaurin', { f: 'sqrt(sin(x)^2+9)', a: '', n: '4' }], ['maclaurin', { f: '1/sqrt(cos(x)^2+3)', a: '', n: '4' }], ['maclaurin', { f: '(1+exp(x))^(1/3)', a: '', n: '4' }], ['maclaurin', { f: 'sqrt(1+x)', a: '', n: '3' }], ['maclaurin', { f: 'sqrt(1+x^2+sin(x))', a: '', n: '5' }],
  ['maclaurin', { f: 'exp(x)*sin(x)', a: '', n: '4' }], ['maclaurin', { f: 'ln(x)', a: '1', n: '3' }],
  ['binomialseries', { a: '1', b: '2', n: '1/2', k: '4' }],
  ['stdseries', { f1: 'exp', u1: '2*x', f2: 'none', u2: '', op: 'none', c: '', n: '4' }], ['stdseries', { f1: 'geon', u1: 'x^2', f2: 'none', u2: '', op: 'int', c: '0', n: '5' }],
  ['ap', { a: '3', d: '4', n: '10' }], ['gp', { a: '2', r: '1/2', n: '8' }], ['twoterms', { kind: 'gp', p: '1', tp: '3', q: '3', tq: '12' }],
  ['sigma', { f: '2*k^2+3*k', lo: '1', up: 'n' }], ['sigma', { f: '3*2^k', lo: '1', up: '6' }], ['binomialint', { a: '2*x', b: '3', n: '4', r: '2' }],
  ['vecline', { mode: 'pd', a: '(1,2,3)', b: '(2,-1,1)' }], ['vecline', { mode: 'p2', a: '(1,0,2)', b: '(3,4,-2)' }],
  ['vecplane', { mode: 'pn', a: '(1,2,3)', b: '(2,-1,1)' }], ['vecplane', { mode: 'p3', a: '(1,0,0)', b: '(0,2,0)', c: '(0,0,3)' }], ['vecplane', { mode: 'cart', eq: '2*x-y+z=5' }],
];

// ---- wizard modules (src/wiz/*.js): each exports SPECS and TESTS --------------------------------------------
hooks.partial = partial;
const MODULES = [M_T1B, M_T3B, M_T4, M_T5, M_T6B, M_T78, M_T910, M_DEADV, M_DEMOD, M_T12, M_T1318, M_T1318B, M_SOLVE, M_SER, M_T1C, M_MATDET, M_ROWOPS];
for (const m of MODULES) { Object.assign(STEP_WIZARDS, m.SPECS); ALL_TESTS.push(...m.TESTS); }
for (const [id, sp] of Object.entries(STEP_WIZARDS)) sp.id = id;   // the colour key (wiz/paint.js) is looked up by id
// the numbered examples (ten or more each) are kept together in wiz/examples.js
for (const [id, list] of Object.entries(EXAMPLES)) if (STEP_WIZARDS[id]) { STEP_WIZARDS[id].examples = list; delete STEP_WIZARDS[id].example; }

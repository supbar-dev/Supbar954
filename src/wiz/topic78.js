// Topics 7 and 8: limits, continuity, differentiation (rules, implicit, first principles, tangent and normal,
// stationary points with the graph).
import {
  BS, GREEN, ORANGE, BLUE, PURPLE, color, text, wrap, isZ, E, giac, norm, texOf, listItems, expr, sel, opt, lines, inRadians, numOf, joinTerms,
} from './common.js';
import { parseGiac, printGiac } from '../giactex.js';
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

    let result = (await giac(`limit(${f},x,${a}${dirArg})`)).trim();
    if (!infinite && side === 'both') {
      // the two-sided limit exists only when the two one-sided limits agree
      const l0 = (await giac(`limit(${f},x,${a},-1)`)).trim(), r0 = (await giac(`limit(${f},x,${a},1)`)).trim();
      if (l0 !== r0) result = 'undef';
    }
    if (!/undef|inf/i.test(result)) result = await norm(result);
    const resT = await limTex(result);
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
        if (!technique && form === '0/0' && hasDen) {
          const nF = await norm(`factor(${num})`), dF = await norm(`factor(${den})`);
          steps.push({ title: 'Factorise the numerator and the denominator', note: 'Both are 0 at x = a, so (x − a) is a factor of each.', blocks: [`${wrap(fT)} = ${BS}frac{${await texOf(nF)}}{${await texOf(dF)}}`], text: `factorised ${nF} / ${dF}` });
          const canc = await norm(`normal(${f})`);
          steps.push({ title: 'Cancel the common factor', note: 'We are interested in x → a, x ≠ a, so the common factor can be cancelled.', blocks: [`${BS}frac{${await texOf(nF)}}{${await texOf(dF)}} = ${await texOf(canc)}`], text: `cancelled ${canc}` });
          const again = (await giac(`subst(${canc},x=${a})`)).trim();
          steps.push({ title: 'Substitute again', blocks: [`${BS}lim_{x ${BS}to ${await texOf(a)}} ${await texOf(canc)} = ${color(GREEN, await limTex(again))}`], text: `value ${again}` });
          technique = 'factor';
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
    steps.push({ title: 'The limit', blocks: [`${BS}lim_{x ${BS}to ${aT}${infinite ? '' : dirTex}} ${wrap(fT)} = ${color(GREEN, resT)}`], text: `limit = ${result}` });
    return steps;
  });
}

// ---- continuity ------------------------------------------------------------------------------------------------------------------------
async function continuity(v) {
  return inRadians(async () => {
    const f1 = await norm(E(v.f1)), f2 = await norm(E(v.f2));
    const a = await norm(E(v.a));
    const unknown = (v.k || '').trim() ? (v.k || '').trim() : /(^|[^A-Za-z_])k([^A-Za-z_]|$)/.test(`${f1}${f2}`) ? 'k' : '';
    const [f1T, f2T, aT] = await Promise.all([f1, f2, a].map(texOf));
    const steps = [];
    steps.push({ title: 'The function', note: 'A function defined in two pieces is continuous at x = a when the left-hand limit, the right-hand limit and f(a) are all equal.', blocks: [`f(x) = ${BS}begin{cases}${f1T} & x < ${aT} ${BS}${BS} ${f2T} & x ${BS}ge ${aT}${BS}end{cases}`], text: `f = ${f1} for x<${a}, ${f2} for x>=${a}` });
    const L = await norm(`limit(${f1},x,${a},-1)`), R = await norm(`limit(${f2},x,${a},1)`), val = await norm(`subst(${f2},x=${a})`);
    steps.push({ title: 'The one-sided limits and f(a)', blocks: [`${BS}lim_{x ${BS}to ${aT}^{-}} f(x) = ${await texOf(L)}`, `${BS}lim_{x ${BS}to ${aT}^{+}} f(x) = ${await texOf(R)}`, `f(${aT}) = ${await texOf(val)}`], text: `left ${L}, right ${R}, f(a)=${val}` });
    if (unknown) {
      const eq = await norm(`normal((${L})-(${R}))`);
      const sol = listItems((await giac(`solve(${eq}=0,${unknown})`)).trim()).filter((q) => q && !/error/i.test(q));
      const ks = [];
      for (const s of sol) ks.push(await norm(s.replace(new RegExp(`^${unknown}=`), '')));
      steps.push({ title: `Choose ${unknown} so that the function is continuous`, note: 'Make the left-hand limit equal to the right-hand limit and solve.', blocks: [`${await texOf(L)} = ${await texOf(R)}`, ks.length ? `${unknown} = ${color(GREEN, (await Promise.all(ks.map(texOf))).join(`${BS}quad ${text('or')}${BS}quad `))}` : text('no value of the constant makes it continuous')], text: ks.length ? ks.map((q) => `${unknown}=${q}`).join(' or ') : 'none' });
      return steps;
    }
    const same = isZ(await norm(`(${L})-(${R})`)) && isZ(await norm(`(${R})-(${val})`));
    steps.push({ title: 'Conclusion', blocks: [same ? `${text('left limit = right limit = f(a), so f is continuous at x = ')}${aT} ${color(GREEN, BS + 'checkmark')}` : `${text('The values are not all equal, so f is not continuous at x = ')}${aT}`], text: same ? 'continuous' : 'not continuous' });
    return steps;
  });
}

// ---- derivative with the rules --------------------------------------------------------------------------------------------------------
const PRIME = { sin: (u) => `cos(${u})`, cos: (u) => `-sin(${u})`, tan: (u) => `1/cos(${u})^2`, exp: (u) => `exp(${u})`, ln: (u) => `1/(${u})`, sqrt: (u) => `1/(2*sqrt(${u}))`, asin: (u) => `1/sqrt(1-(${u})^2)`, acos: (u) => `-1/sqrt(1-(${u})^2)`, atan: (u) => `1/(1+(${u})^2)`, sinh: (u) => `cosh(${u})`, cosh: (u) => `sinh(${u})`, tanh: (u) => `1-tanh(${u})^2`, log10: (u) => `1/((${u})*ln(10))`, abs: (u) => `(${u})/abs(${u})` };
const strip = (n) => (n.t === 'paren' ? strip(n.x) : n);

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
        if (op === '+' || op === '-') { const d1 = D(l), d2 = D(r); log.push({ rule: 'Sum / difference rule', node: S(m), note: 'Differentiate term by term.' }); return `(${d1})${op}(${d2})`; }
        if (op === '*') {
          if (!dep(l)) { log.push({ rule: 'Constant multiple', node: S(m), note: `${S(l)} is a constant factor.` }); return `(${S(l)})*(${D(r)})`; }
          if (!dep(r)) { log.push({ rule: 'Constant multiple', node: S(m), note: `${S(r)} is a constant factor.` }); return `(${D(l)})*(${S(r)})`; }
          const du = D(l), dv = D(r);
          log.push({ rule: 'Product rule', node: S(m), note: `u = ${S(strip(l))},  v = ${S(strip(r))}:  (uv)′ = u′v + uv′`, parts: [`u = ${S(strip(l))}`, `v = ${S(strip(r))}`, `u′ = ${du}`, `v′ = ${dv}`] });
          return `(${du})*(${S(r)})+(${S(l)})*(${dv})`;
        }
        if (op === '/') {
          if (!dep(r)) { log.push({ rule: 'Constant divisor', node: S(m), note: `Divide by the constant ${S(r)} after differentiating.` }); return `(${D(l)})/(${S(r)})`; }
          const du = D(l), dv = D(r);
          log.push({ rule: 'Quotient rule', node: S(m), note: `u = ${S(strip(l))},  v = ${S(strip(r))}:  (u/v)′ = (u′v − uv′) / v²`, parts: [`u = ${S(strip(l))}`, `v = ${S(strip(r))}`, `u′ = ${du}`, `v′ = ${dv}`] });
          return `((${du})*(${S(r)})-(${S(l)})*(${dv}))/(${S(r)})^2`;
        }
        if (op === '^') {
          if (!dep(r)) {
            const d = D(l);
            const simple = strip(l).t === 'id' && strip(l).v === v;
            log.push({ rule: simple ? 'Power rule' : 'Power rule with the chain rule', node: S(m), note: simple ? 'd/dx (xⁿ) = n xⁿ⁻¹' : 'd/dx (uⁿ) = n uⁿ⁻¹ · u′' });
            return simple ? `(${S(r)})*(${S(l)})^((${S(r)})-1)` : `(${S(r)})*(${S(l)})^((${S(r)})-1)*(${d})`;
          }
          if (!dep(l)) {
            const d = D(r);
            const isE = strip(l).t === 'id' && strip(l).v === 'e';
            log.push({ rule: 'Exponential', node: S(m), note: isE ? 'd/dx (e^u) = e^u · u′' : 'd/dx (aᵘ) = aᵘ ln a · u′' });
            return isE ? `(${S(m)})*(${d})` : `(${S(m)})*ln(${S(l)})*(${d})`;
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
          return simple ? outer : `(${outer})*(${d})`;
        }
        throw new Error(`The function ${m.name} is not supported by this wizard.`);
      }
      default: throw new Error('Could not differentiate this expression.');
    }
  };
  return D(n);
}

async function deriv(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f));
    const ast = parseGiac(f);
    if (!ast) throw new Error('Could not read this expression.');
    const fT = await texOf(f);
    const steps = [];
    steps.push({ title: 'The function', blocks: [`y = ${fT}`], text: `y=${f}` });
    const log = [];
    const raw = diffAst(ast, 'x', log);
    const uniq = [];
    for (const l of log) if (!uniq.some((q) => q.node === l.node && q.rule === l.rule)) uniq.push(l);
    const ruleLines = [];
    let idx = 0;
    for (const l of uniq.slice(0, 7)) {
      idx++;
      const nd = await texOf(await norm(l.node));
      let row = `${idx}.${BS}quad ${text(l.rule)}:${BS}quad ${BS}frac{d}{dx}${BS}left[${nd}${BS}right]`;
      if (l.parts) {
        const ps = [];
        for (const p of l.parts) { const [k, ...rest] = p.split(' = '); ps.push(`${k.replace('′', "'")} = ${await texOf(await norm(rest.join(' = ')))}`); }
        row += `${BS}quad ${BS}left(${ps.join(`,${BS};`)}${BS}right)`;
      }
      ruleLines.push(row);
    }
    steps.push({
      title: 'Choose the rules', note: 'Work from the outside in: decide the rule for the whole expression, then for each part.',
      blocks: [lines(ruleLines)], text: uniq.map((l) => l.rule).join(', '),
    });
    const resultRaw = await norm(raw);
    steps.push({ title: 'Apply the rules', blocks: [`${BS}frac{dy}{dx} = ${await texOf(resultRaw)}`], text: `dy/dx = ${resultRaw}` });
    const dg = await norm(`diff(${f},x)`);
    const simp = await norm(`factor(${dg})`);
    steps.push({ title: 'Simplify', blocks: [`${BS}frac{dy}{dx} = ${color(GREEN, await texOf(simp))}`], text: `dy/dx = ${simp}` });
    // check: the rule-based expression and the CAS derivative must have the same values
    let ok = true;
    for (const x of [0.37, 0.71, 1.3, -0.45, 2.2]) {
      const p = await numOf(`subst(${resultRaw},x=${x})`), q = await numOf(`subst(${dg},x=${x})`);
      if (Number.isFinite(p) && Number.isFinite(q) && Math.abs(p - q) > 1e-7 * Math.max(1, Math.abs(q))) ok = false;
    }
    steps.push({ title: 'Check', note: 'The answer is compared with the CAS derivative at several values of x.', blocks: [ok ? `${text('Agrees with the CAS ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree.')], text: ok ? 'check ok' : 'check failed' });
    return steps;
  });
}

// ---- implicit differentiation ------------------------------------------------------------------------------------------------------------
async function implicit(v) {
  return inRadians(async () => {
    const src = E(v.eq);
    const i = src.indexOf('=');
    if (i < 0) throw new Error('Type an equation in x and y, for example x^2 + y^2 = 25.');
    const L = await norm(src.slice(0, i)), R = await norm(src.slice(i + 1));
    const [LT, RT] = await Promise.all([L, R].map(texOf));
    const steps = [];
    steps.push({ title: 'The equation', blocks: [`${LT} = ${RT}`], text: `${L} = ${R}` });
    const log = [];
    const dl = diffAst(parseGiac(L), 'x', log, true), dr = diffAst(parseGiac(R), 'x', log, true);
    const dlN = await norm(dl), drN = await norm(dr);
    const sub = (t) => t.replace(/(?<![A-Za-z\\])yp(?![A-Za-z])/g, `${BS}frac{dy}{dx}`);
    steps.push({
      title: 'Differentiate both sides with respect to x', note: 'Treat y as a function of x: every time you differentiate a y term, the chain rule adds a factor dy/dx.',
      blocks: [`${BS}frac{d}{dx}${BS}left(${LT}${BS}right) = ${BS}frac{d}{dx}${BS}left(${RT}${BS}right)`, `${sub(await texOf(dlN))} = ${sub(await texOf(drN))}`], text: `${dlN} = ${drN}`,
    });
    const sol = listItems((await giac(`solve((${dlN})=(${drN}),yp)`)).trim());
    if (!sol.length || /error/i.test(sol[0])) throw new Error('Could not solve for dy/dx.');
    const dydx = await norm(`factor(${sol[0].replace(/^yp=/, '')})`);
    steps.push({ title: 'Collect the dy/dx terms and solve', note: 'Move every term containing dy/dx to one side, factorise it out, and divide.', blocks: [`${BS}frac{dy}{dx} = ${color(GREEN, await texOf(dydx))}`], text: `dy/dx = ${dydx}` });
    if ((v.x0 || '').trim() && (v.y0 || '').trim()) {
      const x0 = await norm(E(v.x0)), y0 = await norm(E(v.y0));
      const onC = await norm(`simplify(subst((${L})-(${R}),[x,y]=[${x0},${y0}]))`);
      if (onC !== '0') throw new Error('The point is not on the curve.');
      const m = await norm(`subst(${dydx},[x,y]=[${x0},${y0}])`);
      steps.push({ title: `The gradient at (${x0}, ${y0})`, blocks: [`${BS}left.${BS}frac{dy}{dx}${BS}right|_{(${await texOf(x0)},${await texOf(y0)})} = ${color(GREEN, await texOf(m))}`], text: `m=${m}` });
      if (!/undef|inf/.test(m)) steps.push({ title: 'The tangent', blocks: [`y - ${wrap(await texOf(y0))} = ${wrap(await texOf(m))}(x - ${wrap(await texOf(x0))}) ${BS}Rightarrow y = ${color(GREEN, await texOf(await norm(`expand((${m})*(x-(${x0}))+(${y0}))`)))}`], text: 'tangent' });
    }
    return steps;
  });
}

// ---- first principles ----------------------------------------------------------------------------------------------------------------------
async function firstPrinciples(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f));
    const fT = await texOf(f);
    const steps = [];
    steps.push({ title: 'The definition', note: 'The derivative is the limit of the gradient of a chord as the chord shrinks to a point.', blocks: [`f(x) = ${fT}`, `f'(x) = ${BS}lim_{h ${BS}to 0}${BS}frac{f(x+h) - f(x)}{h}`], text: `f(x)=${f}` });
    const fxh = await norm(`subst(${f},x=x+h)`);
    steps.push({ title: 'Write f(x + h)', blocks: [`f(x+h) = ${await texOf(fxh)}`, `f(x+h) - f(x) = ${await texOf(await norm(`expand(${fxh}-(${f}))`))}`], text: `f(x+h)=${fxh}` });
    const quo = await norm(`simplify(expand((${fxh}-(${f}))/h))`);
    steps.push({ title: 'Divide by h', note: 'Expand and cancel h, so that h is no longer in the denominator.', blocks: [`${BS}frac{f(x+h)-f(x)}{h} = ${await texOf(quo)}`], text: `quotient ${quo}` });
    const res = await norm(`factor(limit(${quo},h,0))`);
    steps.push({ title: 'Let h → 0', blocks: [`f'(x) = ${BS}lim_{h ${BS}to 0} ${wrap(await texOf(quo))} = ${color(GREEN, await texOf(res))}`], text: `f'(x)=${res}` });
    const chk = await norm(`normal(simplify((${res})-diff(${f},x)))`);
    steps.push({ title: 'Check', blocks: [isZ(chk) ? `${text('Agrees with the usual rules ')}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree.')], text: isZ(chk) ? 'check ok' : 'check failed' });
    return steps;
  });
}

// ---- tangent and normal to y = f(x) -------------------------------------------------------------------------------------------------------------
async function tangentNormal(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f)), a = await norm(E(v.a));
    const fT = await texOf(f), aT = await texOf(a);
    const steps = [];
    const y0 = await norm(`subst(${f},x=${a})`);
    steps.push({ title: 'The point on the curve', blocks: [`y = ${fT},${BS}quad x = ${aT} ${BS}Rightarrow y = ${await texOf(y0)}`, `P(${aT}, ${await texOf(y0)})`], text: `P=(${a}, ${y0})` });
    const d = await norm(`diff(${f},x)`), m = await norm(`subst(${d},x=${a})`);
    steps.push({ title: 'The gradient of the tangent', blocks: [`${BS}frac{dy}{dx} = ${await texOf(d)}`, `m = ${BS}left.${BS}frac{dy}{dx}${BS}right|_{x=${aT}} = ${color(GREEN, await texOf(m))}`], text: `m=${m}` });
    const tang = await norm(`expand((${m})*(x-(${a}))+(${y0}))`);
    steps.push({ title: 'The tangent', note: 'y − y₁ = m(x − x₁)', blocks: [`y - ${wrap(await texOf(y0))} = ${wrap(await texOf(m))}(x - ${wrap(aT)}) ${BS}Rightarrow ${color(GREEN, `y = ${await texOf(tang)}`)}`], text: `tangent y=${tang}` });
    let norml;
    if (isZ(m)) { norml = null; steps.push({ title: 'The normal', note: 'The tangent is horizontal, so the normal is vertical.', blocks: [color(GREEN, `x = ${aT}`)], text: `normal x=${a}` }); }
    else {
      const nm = await norm(`-1/(${m})`);
      norml = await norm(`expand((${nm})*(x-(${a}))+(${y0}))`);
      steps.push({ title: 'The normal', note: 'The normal is perpendicular to the tangent: its gradient is −1/m.', blocks: [`m_{normal} = -${BS}frac{1}{${wrap(await texOf(m))}} = ${await texOf(nm)}`, `y - ${wrap(await texOf(y0))} = ${wrap(await texOf(nm))}(x - ${wrap(aT)}) ${BS}Rightarrow ${color(GREEN, `y = ${await texOf(norml)}`)}`], text: `normal y=${norml}` });
    }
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
    const fT = await texOf(f);
    const steps = [];
    steps.push({ title: 'The function', blocks: [`y = ${fT}`], text: `y=${f}` });
    const d1 = await norm(`diff(${f},x)`), d2 = await norm(`diff(${f},x,2)`);
    steps.push({ title: 'The first and second derivatives', blocks: [`y' = ${await texOf(d1)}`, `y'' = ${await texOf(d2)}`], text: `y'=${d1}, y''=${d2}` });
    const roots = await realRoots(await norm(`numer(normal(${d1}))`));
    const stationary = [];
    for (const r of roots) { const y = await norm(`subst(${f},x=${r.s})`); if (!/undef|inf/.test(y)) stationary.push({ ...r, y }); }
    steps.push({
      title: 'Stationary points:  y′ = 0', note: 'At a stationary point the tangent is horizontal.',
      blocks: [`${await texOf(d1)} = 0`, stationary.length ? lines(await Promise.all(stationary.map(async (s) => `x &= ${await texOf(s.s)},${BS}quad y = ${await texOf(s.y)}`))) : text('There is no real solution, so there are no stationary points.')],
      text: stationary.map((s) => `(${s.s}, ${s.y})`).join(' ') || 'none',
    });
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
    steps.push({ title: 'The nature of each stationary point', note: 'y″ > 0: minimum.  y″ < 0: maximum.  y″ = 0: the test fails, so look at the sign of y′ on both sides.', blocks: [nature.length ? lines(await Promise.all(nature.map(async (s) => `${text(`x = ${s.s}:  ${s.why}`)} ${BS}Rightarrow ${color(s.kind === 'minimum' ? BLUE : s.kind === 'maximum' ? ORANGE : PURPLE, text(`${s.kind} at (${s.s}, ${s.y})`))}`))) : text('There are no stationary points.')], text: nature.map((s) => `${s.kind} at (${s.s}, ${s.y})`).join('; ') || 'none' });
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
    const ylo = Math.min(...sample, ...ysn), yhi = Math.max(...sample, ...ysn), yc = (ylo + yhi) / 2, yh = Math.max((yhi - ylo) / 2, 2) * 1.2;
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
    example: { f: '(x^2-4)/(x-2)', a: '2' },
    build: limit,
  },
  continuity: {
    title: 'Continuity of a function in two pieces',
    intro: 'Left-hand limit, right-hand limit and f(a) at the join; or find the constant k that makes the function continuous.',
    fields: [expr('f1', 'f(x) for x < a', 'x^2 + k'), expr('f2', 'f(x) for x ≥ a', '3x - 1'), expr('a', 'a =', '2'), opt(expr('k', 'Constant to find (optional)', 'k'))],
    example: { f1: 'x^2+k', f2: '3*x-1', a: '2' },
    build: continuity,
  },
  deriv: {
    title: 'Differentiation  (rules)',
    intro: 'Finds dy/dx and says which rule is used for each part: constant multiple, sum, product, quotient, power, chain, exponential, logarithmic, trigonometric.',
    fields: [expr('f', 'y =', 'x^2 sin(3x)', 'e.g. x^3 e^(2x),  (x^2+1)/(x-1),  ln(1 + x^2),  sqrt(1 - x^2)')],
    example: { f: 'x^2*sin(3*x)' },
    build: deriv,
  },
  implicit: {
    title: 'Implicit differentiation',
    intro: 'Differentiates both sides of an equation in x and y, solves for dy/dx and (optionally) finds the tangent at a point.',
    fields: [expr('eq', 'Equation', 'x^2 + y^2 = 25'), opt(expr('x0', 'x of a point (optional)', '3')), opt(expr('y0', 'y of the point (optional)', '4'))],
    example: { eq: 'x^2+y^2=25', x0: '3', y0: '4' },
    build: implicit,
  },
  firstprinciples: {
    title: 'Differentiation from first principles',
    intro: 'f′(x) = lim (f(x + h) − f(x)) / h, with the algebra written out.',
    fields: [expr('f', 'f(x) =', 'x^3 - 2x')],
    example: { f: 'x^3-2*x' },
    build: firstPrinciples,
  },
  tangent: {
    title: 'Tangent and normal to y = f(x)',
    intro: 'The gradient at x = a, the equations of the tangent and the normal, and a graph.',
    fields: [expr('f', 'y =', 'x^3 - 3x + 1'), expr('a', 'x =', '2')],
    example: { f: 'x^3-3*x+1', a: '2' },
    build: tangentNormal,
  },
  stationary: {
    title: 'Stationary points and curve sketching',
    intro: 'Stationary points, their nature (second derivative test), where the function increases or decreases, points of inflexion, and a graph.',
    fields: [expr('f', 'y =', 'x^3 - 3x + 1')],
    example: { f: 'x^3-3*x+1' },
    build: stationary,
  },
};

export const TESTS = [
  ['limit', { f: '(x^2-4)/(x-2)', a: '2', side: 'both' }], ['limit', { f: '(sqrt(x+1)-1)/x', a: '0', side: 'both' }], ['limit', { f: '(3*x^2+1)/(2*x^2-x)', a: 'inf', side: 'both' }], ['limit', { f: 'sin(3*x)/x', a: '0', side: 'both' }],
  ['limit', { f: '1/x', a: '0', side: 'both' }], ['limit', { f: 'x^2+3*x', a: '2', side: 'both' }], ['limit', { f: '(2*x+1)/(x-3)', a: '3', side: 'right' }], ['limit', { f: 'exp(-x)', a: 'inf', side: 'both' }],
  ['continuity', { f1: 'x^2+k', f2: '3*x-1', a: '2', k: '' }], ['continuity', { f1: 'x^2', f2: '2*x', a: '2', k: '' }],
  ['deriv', { f: 'x^2*sin(3*x)' }], ['deriv', { f: '(x^2+1)/(x-1)' }], ['deriv', { f: 'ln(1+x^2)' }], ['deriv', { f: 'sqrt(1-x^2)' }], ['deriv', { f: 'x^3*exp(2*x)' }], ['deriv', { f: 'x^x' }], ['deriv', { f: '3*x^4-5*x+2' }],
  ['implicit', { eq: 'x^2+y^2=25', x0: '3', y0: '4' }], ['implicit', { eq: 'x*y+y^2=x^3', x0: '', y0: '' }],
  ['firstprinciples', { f: 'x^3-2*x' }], ['firstprinciples', { f: '1/x' }],
  ['tangent', { f: 'x^3-3*x+1', a: '2' }], ['tangent', { f: 'x^2-4*x+3', a: '2' }],
  ['stationary', { f: 'x^3-3*x+1' }], ['stationary', { f: 'x^4-2*x^2' }], ['stationary', { f: 'x^3' }],
];

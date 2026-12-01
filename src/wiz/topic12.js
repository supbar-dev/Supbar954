// Topic 12: numerical methods - Newton-Raphson, bisection, fixed-point iteration, trapezium rule, Simpson's rule.
import { BS, GREEN, color, text, wrap, E, norm, texOf, expr, sel, opt, inRadians, numOf } from './common.js';
import { createPlot2D } from '../plot2d.js';
import { toFunction } from '../tofn.js';

const r = (x, d = 6) => (Number.isFinite(x) ? String(Math.round(x * 10 ** d) / 10 ** d) : 'undefined');
const table = (head, rows) => `${BS}begin{array}{${'c'.repeat(head.length)}}${head.join(' & ')} ${BS}${BS} ${BS}hline ${rows.map((q) => q.join(' & ')).join(` ${BS}${BS} `)}${BS}end{array}`;
const plot = (scene) => (box) => { createPlot2D(box).setScene(scene); };

async function newton(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f)), d = await norm(`diff(${f},x)`);
    const x0 = await numOf(await norm(E(v.x0)));
    const n = Math.min(12, Math.max(1, Number(v.n) || 6));
    const dp = Math.min(10, Math.max(1, Number(v.dp) || 4));
    const ff = toFunction(f, 'x'), df = toFunction(d, 'x');
    const [fT, dT] = [await texOf(f), await texOf(d)];
    const put = (tex, val) => tex.replace(/\^\{x\}/g, `^{${val}}`).replace(/(^|[^A-Za-z\\])x(?![A-Za-z])/g, (m, pre) => `${pre}(${val})`);
    const steps = [];

    // iterate first (the root is needed to choose the interval)
    let x = x0; const rows = [[0, r(x), r(ff(x)), r(df(x))]];
    for (let i = 1; i <= n; i++) {
      const nx = x - ff(x) / df(x);
      if (!Number.isFinite(nx)) throw new Error('The iteration broke down (f′ is 0 or the value left the domain). Try another start.');
      x = nx; rows.push([i, r(x, 8), r(ff(x), 8), r(df(x), 6)]);
      if (Math.abs(ff(x)) < 1e-13) break;
    }

    // 1. is there a root?  the Intermediate Value Theorem
    const given = (v.a || '').trim() && (v.b || '').trim();
    let lo = given ? await numOf(await norm(E(v.a))) : Math.floor(x), hi = given ? await numOf(await norm(E(v.b))) : Math.floor(x) + 1;
    if (!given && !(ff(lo) * ff(hi) < 0)) { lo = Math.floor(x * 10) / 10; hi = lo + 0.1; }
    if (ff(lo) * ff(hi) < 0) {
      steps.push({
        title: 'Does f(x) = 0 have a root there?', goal: `f(x) = ${fT} = 0`,
        note: 'The Intermediate Value Theorem: if f is continuous on [a, b] and f(a), f(b) have opposite signs, the graph must cross the x-axis between them.',
        blocks: [
          `f(x) = ${fT}`,
          `f(${r(lo)}) = ${put(fT, r(lo))} = ${r(ff(lo), 5)}${BS}quad ${text(ff(lo) < 0 ? '(negative)' : '(positive)')}`,
          `f(${r(hi)}) = ${put(fT, r(hi))} = ${r(ff(hi), 5)}${BS}quad ${text(ff(hi) < 0 ? '(negative)' : '(positive)')}`,
          text(`f(${r(lo)}) and f(${r(hi)}) have opposite signs,`),
          text(`and f is continuous, so there is a root in [${r(lo)}, ${r(hi)}].`),
        ], text: `IVT: root in [${r(lo)}, ${r(hi)}]`,
      });
    }

    // 2. where the formula comes from
    steps.push({
      title: 'The idea: slide down the tangent', link: 'We cannot solve f(x) = 0 exactly. Instead take a guess xₙ and replace the curve by its tangent there; the tangent is a straight line, whose zero we can find.',
      note: 'Where the tangent meets the x-axis is usually closer to the root than xₙ was.',
      blocks: [
        `y - f(x_n) = f'(x_n)${BS},(x - x_n)`,
        text('The tangent at xₙ meets the x-axis where y = 0. Call that x:'),
        `0 - f(x_n) = f'(x_n)${BS},(x - x_n) ${BS}quad ${BS}Rightarrow ${BS}quad x = x_n - ${BS}frac{f(x_n)}{f'(x_n)}`,
        text('This x is the next, better approximation:'),
        color(GREEN, `x_{n+1} = x_n - ${BS}frac{f(x_n)}{f'(x_n)}`),
      ],
      text: 'x_{n+1} = x_n - f(x_n)/f\'(x_n)',
    });
    steps.push({ title: 'The function and its derivative', link: 'The formula needs f(x) and f′(x).', blocks: [`f(x) = ${fT}`, `f'(x) = ${dT}`], text: `f=${f}, f'=${d}` });

    // 3. the first step with the numbers in
    const x1 = x0 - ff(x0) / df(x0);
    steps.push({
      title: `The first step, from x₀ = ${r(x0)}`, link: 'Put x₀ into f and f′, then into the formula.',
      blocks: [
        `f(x_0) = ${put(fT, r(x0))} = ${r(ff(x0), 6)}`,
        `f'(x_0) = ${put(dT, r(x0))} = ${r(df(x0), 6)}`,
        `x_1 = x_0 - ${BS}frac{f(x_0)}{f'(x_0)} = ${r(x0)} - ${BS}frac{${r(ff(x0), 6)}}{${r(df(x0), 6)}} = ${color(GREEN, r(x1, 6))}`,
      ], text: `x1=${r(x1, 6)}`,
    });

    // 4. keep going
    steps.push({ title: 'Repeat with each new value', link: 'Use x₁ in the same formula to get x₂, and so on.', blocks: [table(['n', 'x_n', 'f(x_n)', "f'(x_n)"], rows)], text: `iterates ${rows.map((q) => q[1]).join(', ')}` });
    const last = rows.length - 1;
    const prev = rows.length > 1 ? Number(rows[last - 1][1]) : x0;
    steps.push({
      title: `Stop when the values agree to ${dp} decimal places`, link: 'The question asks for a certain accuracy: stop when two successive approximations agree to that many decimal places.',
      blocks: [`x_{${Math.max(last - 1, 0)}} = ${r(prev, dp + 2)},${BS}quad x_{${last}} = ${r(x, dp + 2)}`, `x ${BS}approx ${color(GREEN, r(x, dp))}${BS}quad ${text(`(to ${dp} decimal places)`)}`],
      text: `root ${r(x, dp)}`,
    });
    const w = Math.max(1, Math.abs(x - x0) * 1.5);
    steps.push({ title: 'Graph', blocks: [`y = ${fT}`], widget: plot({ curves: [{ f: ff, color: '#1769c9', label: 'y = f(x)' }], points: [{ p: [x0, 0], label: 'x₀', color: '#e8590c' }, { p: [x, 0], label: `root ${r(x, 4)}`, color: '#1e8e3e' }], view: { xmin: Math.min(x, x0) - w, xmax: Math.max(x, x0) + w, ymin: -w * 2, ymax: w * 2 } }), text: 'graph' });
    return steps;
  });
}

async function bisection(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f)); const ff = toFunction(f, 'x');
    let a = await numOf(await norm(E(v.a))), b = await numOf(await norm(E(v.b)));
    const tol = Number(v.tol) || 0.001;
    const steps = [];
    steps.push({ title: 'The method', note: 'If f(a) and f(b) have opposite signs, a root lies between them. Halve the interval and keep the half where the sign still changes.', blocks: [`f(x) = ${await texOf(f)}`, `f(${r(a)}) = ${r(ff(a))},${BS}quad f(${r(b)}) = ${r(ff(b))}`], text: `f=${f}` });
    if (ff(a) * ff(b) > 0) throw new Error('f(a) and f(b) have the same sign: choose an interval that brackets a root.');
    const rows = [];
    for (let i = 1; i <= 40 && b - a > tol; i++) { const m = (a + b) / 2, fm = ff(m); rows.push([i, r(a, 5), r(b, 5), r(m, 5), r(fm, 5)]); if (ff(a) * fm <= 0) b = m; else a = m; }
    steps.push({ title: 'Halve the interval repeatedly', blocks: [table(['n', 'a', 'b', 'm', 'f(m)'], rows)], text: `${rows.length} halvings` });
    steps.push({ title: 'The root', blocks: [`${r(a, 5)} < x < ${r(b, 5)} ${BS}Rightarrow x ${BS}approx ${color(GREEN, r((a + b) / 2, 4))}`], text: `root ${r((a + b) / 2, 4)}` });
    return steps;
  });
}

async function fixedPoint(v) {
  return inRadians(async () => {
    const g = await norm(E(v.g)); const gg = toFunction(g, 'x');
    let x = await numOf(await norm(E(v.x0)));
    const n = Math.min(15, Math.max(1, Number(v.n) || 8));
    const steps = [];
    steps.push({ title: 'The iteration', note: 'Rearrange f(x) = 0 into x = g(x), then repeat x_{n+1} = g(x_n). It converges when |g′(x)| < 1 near the root.', blocks: [`x_{n+1} = ${await texOf(g)}`], text: `x_{n+1}=${g}` });
    const rows = [[0, r(x, 8)]];
    for (let i = 1; i <= n; i++) { x = gg(x); rows.push([i, r(x, 8)]); }
    steps.push({ title: 'Iterate', blocks: [table(['n', 'x_n'], rows)], text: rows.map((q) => q[1]).join(', ') });
    const dg = await norm(`diff(${g},x)`);
    const slope = await numOf(await norm(`subst(${dg},x=${x})`));
    steps.push({ title: 'Does it converge?', blocks: [`g'(x) = ${await texOf(dg)},${BS}quad |g'(${r(x, 4)})| = ${r(Math.abs(slope), 4)} ${Math.abs(slope) < 1 ? '<' : BS + 'ge'} 1`, Math.abs(slope) < 1 ? `${text('converges to ')}${color(GREEN, r(x, 6))}` : text('does not converge to this root')], text: Math.abs(slope) < 1 ? `converges ${r(x, 6)}` : 'diverges' });
    return steps;
  });
}

async function trapSimp(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f)); const ff = toFunction(f, 'x');
    const a = await numOf(await norm(E(v.a))), b = await numOf(await norm(E(v.b)));
    let n = Math.max(1, Math.round(Number(v.n) || 4));
    const rule = v.rule || 'trap';
    if (rule === 'simp' && n % 2) n += 1;
    const h = (b - a) / n;
    const steps = [];
    steps.push({ title: 'The integral and the strips', blocks: [`${BS}int_{${r(a)}}^{${r(b)}} ${wrap(await texOf(f))}${BS},dx`, `h = ${BS}frac{b - a}{n} = ${BS}frac{${r(b)} - ${r(a)}}{${n}} = ${r(h)}`], text: `h=${r(h)}, n=${n}` });
    const xs = Array.from({ length: n + 1 }, (_, i) => a + i * h), ys = xs.map(ff);
    steps.push({ title: 'The table of values', blocks: [table(['i', 'x_i', 'y_i'], xs.map((x, i) => [i, r(x, 5), r(ys[i], 6)]))], text: 'table' });
    let val;
    if (rule === 'trap') {
      const inner = ys.slice(1, -1).reduce((s, y) => s + y, 0);
      val = (h / 2) * (ys[0] + ys[n] + 2 * inner);
      steps.push({ title: 'The trapezium rule', note: 'Each strip is a trapezium. End values count once, the middle values twice.', blocks: [`${BS}frac{h}{2}${BS}left[y_0 + y_n + 2(y_1 + ... + y_{n-1})${BS}right]`, `= ${BS}frac{${r(h)}}{2}[${r(ys[0])} + ${r(ys[n])} + 2(${r(inner)})] = ${color(GREEN, r(val, 6))}`], text: `T=${r(val, 6)}` });
    } else {
      let odd = 0, even = 0;
      for (let i = 1; i < n; i++) { if (i % 2) odd += ys[i]; else even += ys[i]; }
      val = (h / 3) * (ys[0] + ys[n] + 4 * odd + 2 * even);
      steps.push({ title: "Simpson's rule", note: 'Needs an even number of strips. Odd-position values count 4 times, even-position values 2 times.', blocks: [`${BS}frac{h}{3}${BS}left[y_0 + y_n + 4(y_1 + y_3 + ...) + 2(y_2 + y_4 + ...)${BS}right]`, `= ${BS}frac{${r(h)}}{3}[${r(ys[0])} + ${r(ys[n])} + 4(${r(odd)}) + 2(${r(even)})] = ${color(GREEN, r(val, 6))}`], text: `S=${r(val, 6)}` });
    }
    const exact = await numOf(await norm(`integrate(${f},x,${a},${b})`));
    if (Number.isFinite(exact)) steps.push({ title: 'Compare with the exact value', blocks: [`${text('exact')} = ${r(exact, 6)},${BS}quad ${text('error')} = ${r(Math.abs(val - exact), 6)}`], text: `exact ${r(exact, 6)}` });
    const m = Math.max(...ys.map(Math.abs), 1);
    steps.push({ title: 'Graph', blocks: [`n = ${n}`], widget: plot({ curves: [{ f: ff, color: '#1769c9', label: 'y = f(x)' }], segments: rule === 'trap' ? xs.slice(0, -1).map((x, i) => ({ a: [x, ys[i]], b: [xs[i + 1], ys[i + 1]], color: '#e8590c' })) : [], points: xs.map((x, i) => ({ p: [x, ys[i]], color: '#e8590c' })), fills: [{ f1: ff, f2: () => 0, x0: a, x1: b, color: '#1769c9' }], view: { xmin: a - (b - a) * 0.2, xmax: b + (b - a) * 0.2, ymin: Math.min(0, ...ys) - m * 0.3, ymax: Math.max(0, ...ys) + m * 0.3 } }), text: 'graph' });
    return steps;
  });
}

export const SPECS = {
  newton: {
    title: 'Newton-Raphson',
    intro: 'Shows that a root exists (Intermediate Value Theorem), why the formula comes from the tangent line, the first step with the numbers in, the iterations and when to stop.',
    fields: [expr('f', 'f(x) =', 'x^3 - 2x - 5'), expr('x0', 'Start x₀ =', '2'), expr('n', 'Number of iterations', '5'), opt(expr('dp', 'Decimal places needed (default 4)', '4')), opt(expr('a', 'Interval for the root: from (optional)', '2')), opt(expr('b', 'to (optional)', '3'))],
    examples: [
      { f: 'x^3-2*x-5', x0: '2', n: '5', dp: '4', a: '', b: '' }, { f: '4*exp(x)+x-2', x0: '-0.5', n: '4', dp: '4', a: '-1', b: '0' }, { f: 'x^3+x-1', x0: '1', n: '5', dp: '5', a: '', b: '' },
      { f: 'cos(x)-x', x0: '1', n: '5', dp: '4', a: '0', b: '1' }, { f: 'x^2-2', x0: '1.5', n: '4', dp: '6', a: '1', b: '2' }, { f: 'ln(x)+x-2', x0: '1.5', n: '5', dp: '4', a: '1', b: '2' },
    ],
    build: newton,
  },
  bisection: { title: 'Bisection', intro: 'Halves an interval that brackets a root until it is small enough.', fields: [expr('f', 'f(x) =', 'x^3 - 2x - 5'), expr('a', 'a =', '2'), expr('b', 'b =', '3'), expr('tol', 'Stop when interval <', '0.01')], example: { f: 'x^3-2*x-5', a: '2', b: '3', tol: '0.01' }, build: bisection },
  fixedpoint: { title: 'Fixed-point iteration', intro: 'x_{n+1} = g(x_n) with a convergence check.', fields: [expr('g', 'g(x) =', '(2x + 5)^(1/3)'), expr('x0', 'Start x₀ =', '2'), expr('n', 'Number of iterations', '6')], example: { g: '(2*x+5)^(1/3)', x0: '2', n: '6' }, build: fixedPoint },
  trapsimp: { title: "Trapezium and Simpson's rule", intro: 'Numerical estimate of a definite integral with the table of values and the exact value for comparison.', fields: [sel('rule', 'Rule', [['trap', 'Trapezium rule'], ['simp', "Simpson's rule"]], 'trap'), expr('f', 'f(x) =', '1/(1+x^2)'), expr('a', 'From x =', '0'), expr('b', 'To x =', '1'), expr('n', 'Number of strips n', '4')], example: { rule: 'trap', f: '1/(1+x^2)', a: '0', b: '1', n: '4' }, build: trapSimp },
};
export const TESTS = [
  ['newton', { f: 'x^3-2*x-5', x0: '2', n: '5' }], ['newton', { f: '4*exp(x)+x-2', x0: '-0.5', n: '4', dp: '4', a: '-1', b: '0' }], ['newton', { f: 'cos(x)-x', x0: '1', n: '5', dp: '4', a: '0', b: '1' }], ['newton', { f: 'x^3+x-1', x0: '1', n: '5', dp: '5' }], ['bisection', { f: 'x^3-2*x-5', a: '2', b: '3', tol: '0.01' }], ['fixedpoint', { g: '(2*x+5)^(1/3)', x0: '2', n: '6' }],
  ['trapsimp', { rule: 'trap', f: '1/(1+x^2)', a: '0', b: '1', n: '4' }], ['trapsimp', { rule: 'simp', f: 'exp(x)', a: '0', b: '1', n: '4' }],
];

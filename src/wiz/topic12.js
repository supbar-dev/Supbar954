// Topic 12: numerical methods - Newton-Raphson, bisection, fixed-point iteration, trapezium rule, Simpson's rule.
import { BS, GREEN, BLUE, ORANGE, color, text, wrap, lines, E, norm, texOf, expr, sel, opt, inRadians, numOf } from './common.js';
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
    let x = x0, prev = x0, failure = '';
    const seen = [x0], rows = [[0, r(x), r(ff(x)), r(df(x))]];
    for (let i = 1; i <= n; i++) {
      if (ff(x) !== 0 && df(x) === 0) {
        failure = `The tangent at x${i - 1} = ${r(x)} is horizontal, so the next step would divide by zero.`;
        break;
      }
      if (ff(x) === 0) break;
      const nx = x - ff(x) / df(x);
      if (!Number.isFinite(nx) || !Number.isFinite(ff(nx))) {
        failure = 'The next iterate is undefined or lies outside the domain of f.';
        break;
      }
      prev = x;
      x = nx; rows.push([i, r(x, 8), r(ff(x), 8), r(df(x), 6)]);
      if (Math.abs(ff(x)) < 1e-13) break;
      if (x !== prev && seen.slice(0, -1).includes(x)) {
        failure = 'The iterates repeat a cycle instead of settling at a root.';
        break;
      }
      seen.push(x);
    }

    // 0. "sketch two graphs to show there is exactly one root": the equation is written as g(x) = h(x)
    if ((v.g || '').trim() && (v.h || '').trim()) {
      const gS = await norm(E(v.g)), hS = await norm(E(v.h));
      const gf = toFunction(gS, 'x'), hf = toFunction(hS, 'x');
      const same = (s) => [-1.3, -0.4, 0.3, 0.9, 1.7, 2.6].every((t) => { const a = ff(t), b = gf(t) - hf(t); return !Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a - s * b) < 1e-7 * (1 + Math.abs(a)); });
      if (!same(1) && !same(-1)) throw new Error('g(x) − h(x) must equal f(x), so that f(x) = 0 is the same equation as g(x) = h(x).');
      const [gT, hT] = [await texOf(gS), await texOf(hS)];
      // how many times do the curves meet? count sign changes of g - h over a wide range
      const meets = [];
      let pv = null;
      for (let i = 0; i <= 8000; i++) {
        const t = -40 + (i * 80) / 8000, dv = gf(t) - hf(t);
        if (Number.isFinite(dv) && pv && Number.isFinite(pv.d) && pv.d * dv < 0 && Math.abs(pv.d - dv) < 50) meets.push(t);
        pv = { t, d: dv };
      }
      const w = 4, cx = Math.round(x);
      const ys = [];
      for (let i = 0; i <= 160; i++) { const t = cx - w + (i * 2 * w) / 160; for (const q of [gf(t), hf(t)]) if (Number.isFinite(q) && Math.abs(q) < 30) ys.push(q); }
      const ylo = ys.length ? Math.min(...ys, 0) - 1 : -5, yhi = ys.length ? Math.max(...ys, 0) + 1 : 5;
      const one = meets.length === 1;
      steps.push({
        title: 'Sketch both sides on the same axes', goal: `f(x) = ${fT} = 0`,
        link: 'A root of f(x) = 0 is where f(x) crosses zero. Write the equation as two simpler curves that are easy to sketch; their intersections are the roots.',
        note: 'Sketch each side on its own, using its known shape, then see how many times they meet.',
        blocks: [
          `${fT} = 0 ${BS}quad ${BS}Longleftrightarrow ${BS}quad ${color(BLUE, gT)} = ${color(ORANGE, hT)}`,
          `y = ${color(BLUE, gT)}${BS}qquad ${text('and')}${BS}qquad y = ${color(ORANGE, hT)}`,
          text('The x-coordinate of each point where the two curves meet is a root of the equation.'),
          one ? text(`The curves meet at exactly one point, so the equation has exactly one real root (near x = ${r(x, 2)}).`)
            : text(meets.length ? `In this sketch the curves meet ${meets.length} times, so there are ${meets.length} roots.` : 'The curves do not meet, so there is no real root.'),
        ],
        widget: plot({ curves: [{ f: gf, color: '#1769c9', label: `y = ${gS}` }, { f: hf, color: '#e8590c', label: `y = ${hS}` }], points: meets.slice(0, 4).map((t) => ({ p: [t, gf(t)], label: `x ≈ ${r(t, 2)}`, color: '#1e8e3e' })), view: { xmin: cx - w, xmax: cx + w, ymin: ylo, ymax: yhi } }),
        text: one ? 'two curves meet exactly once: exactly one root' : `curves meet ${meets.length} time(s)`,
      });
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
        text('This x is the next approximation:'),
        color(GREEN, `x_{n+1} = x_n - ${BS}frac{f(x_n)}{f'(x_n)}`),
      ],
      text: 'x_{n+1} = x_n - f(x_n)/f\'(x_n)',
    });
    steps.push({ title: 'The function and its derivative', link: 'The formula needs f(x) and f′(x).', blocks: [`f(x) = ${fT}`, `f'(x) = ${dT}`], text: `f=${f}, f'=${d}` });

    // 3. the first step with the numbers in
    const x1 = x0 - ff(x0) / df(x0);
    if (rows.length > 1) steps.push({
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
    const converged = !failure && (Math.abs(ff(x)) < 1e-13 || (last > 0 && x !== prev && r(x, dp) === r(prev, dp)));
    if (converged) steps.push({
      title: `Stop when the values agree to ${dp} decimal places`, link: 'The question asks for a certain accuracy: stop when two successive approximations agree to that many decimal places.',
      blocks: [`x_{${Math.max(last - 1, 0)}} = ${r(prev, dp + 2)},${BS}quad x_{${last}} = ${r(x, dp + 2)}`, `x ${BS}approx ${color(GREEN, r(x, dp))}${BS}quad ${text(`(to ${dp} decimal places)`)}`],
      text: `root ${r(x, dp)}`,
    });
    else steps.push({ title: failure ? 'Why this start fails' : 'Accuracy has not been confirmed', blocks: [text(failure || `The iterates have not agreed to ${dp} decimal places within ${n} steps.`)], text: failure || 'accuracy not confirmed' });
    const w = Math.max(1, Math.abs(x - x0) * 1.5);
    steps.push({ title: 'Graph', blocks: [`y = ${fT}`], widget: plot({ curves: [{ f: ff, color: '#1769c9', label: 'y = f(x)' }], points: [{ p: [x0, 0], label: 'x₀', color: '#e8590c' }, ...(converged ? [{ p: [x, 0], label: `root ${r(x, 4)}`, color: '#1e8e3e' }] : [])], view: { xmin: Math.min(x, x0) - w, xmax: Math.max(x, x0) + w, ymin: -w * 2, ymax: w * 2 } }), text: 'graph' });
    return steps;
  });
}

async function bisection(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f)); const ff = toFunction(f, 'x');
    const fT = await texOf(f);
    let a = await numOf(await norm(E(v.a))), b = await numOf(await norm(E(v.b)));
    const a0 = a, b0 = b;
    const tol = Number(v.tol) || 0.001;
    const sg = (y) => (y < 0 ? '−' : '+');
    const steps = [];
    if (ff(a) * ff(b) > 0) throw new Error('f(a) and f(b) have the same sign: choose an interval that brackets a root.');
    steps.push({
      title: 'A root lies between a and b', goal: `f(x) = ${fT} = 0`,
      note: 'If f is continuous and f(a), f(b) have opposite signs, the graph crosses the x-axis between a and b (the Intermediate Value Theorem).',
      blocks: [`f(x) = ${fT}`, `f(${r(a)}) = ${r(ff(a), 5)}${BS}quad (${sg(ff(a))}),${BS}qquad f(${r(b)}) = ${r(ff(b), 5)}${BS}quad (${sg(ff(b))})`, text('opposite signs, so there is a root in the interval')], text: `f(a)=${r(ff(a))}, f(b)=${r(ff(b))}`,
    });
    // the first halving, worked
    const m1 = (a + b) / 2;
    steps.push({
      title: 'Halve the interval once', link: 'Look at the middle of the interval: the root is in the half where the sign still changes.',
      blocks: [
        `m = ${BS}frac{a + b}{2} = ${BS}frac{${r(a)} + ${r(b)}}{2} = ${r(m1)}`,
        `f(${r(m1)}) = ${r(ff(m1), 5)}${BS}quad (${sg(ff(m1))})`,
        ff(a) * ff(m1) <= 0 ? text(`f(a) and f(m) have opposite signs: the root is in [${r(a)}, ${r(m1)}]. Keep this half.`) : text(`f(m) and f(b) have opposite signs: the root is in [${r(m1)}, ${r(b)}]. Keep this half.`),
      ], text: `m=${r(m1)}`,
    });
    const rows = [];
    for (let i = 1; i <= 40 && b - a > tol; i++) {
      const m = (a + b) / 2, fm = ff(m);
      rows.push([i, r(a, 5), r(b, 5), r(m, 5), `${sg(ff(a))} ${sg(fm)}`, r(b - a, 5)]);
      if (ff(a) * fm <= 0) b = m; else a = m;
    }
    steps.push({
      title: 'Repeat: the interval halves every time', link: 'Do the same with the new interval, again and again.',
      note: 'After n halvings the interval is (b − a) / 2ⁿ long.',
      blocks: [table(['n', 'a', 'b', 'm', 'signs of f(a), f(m)', 'length'], rows)], text: `${rows.length} halvings`,
    });
    const mid = (a + b) / 2, half = (b - a) / 2;
    steps.push({
      title: 'Stop and give the root', link: `Stop when the interval is shorter than ${tol}: its middle is the answer, and the error is at most half its length.`,
      blocks: [`${r(a, 5)} < x < ${r(b, 5)}`, `x ${BS}approx ${color(GREEN, r(mid, 4))} ${BS}pm ${r(half, 5)}`, text(`The interval has length ${r(b - a, 5)}, after ${rows.length} halvings of the original ${r(b0 - a0)}.`)], text: `root ${r(mid, 4)}`,
    });
    return steps;
  });
}

async function fixedPoint(v) {
  return inRadians(async () => {
    const g = await norm(E(v.g)); const gg = toFunction(g, 'x');
    const gT = await texOf(g);
    let x = await numOf(await norm(E(v.x0)));
    const x0 = x;
    const n = Math.min(15, Math.max(1, Number(v.n) || 8));
    const steps = [];
    const dg = await norm(`diff(${g},x)`);
    const dgf = toFunction(dg, 'x');
    steps.push({
      title: 'The iteration', goal: `x_{n+1} = ${gT}`,
      note: 'To solve f(x) = 0, rearrange it into x = g(x). A root is a point where the curves y = x and y = g(x) meet. Start with a guess, put it into g, and use the result as the next guess.',
      blocks: [`x = g(x) ${BS}quad ${BS}Rightarrow ${BS}quad x_{n+1} = g(x_n)`, `g(x) = ${gT}`], text: `x_{n+1}=${g}`,
    });
    const x1 = gg(x0);
    steps.push({
      title: `The first step, from x₀ = ${r(x0)}`, link: 'Put x₀ into g: the result is x₁.',
      blocks: [`x_1 = g(x_0) = ${(await texOf(g)).replace(/(^|[^A-Za-z\\])x(?![A-Za-z])/g, (m, pre) => `${pre}(${r(x0)})`)} = ${color(GREEN, r(x1, 6))}`], text: `x1=${r(x1, 6)}`,
    });
    const rows = [[0, r(x, 8), '']];
    for (let i = 1; i <= n; i++) { const nx = gg(x); rows.push([i, r(nx, 8), r(Math.abs(nx - x), 8)]); x = nx; }
    steps.push({ title: 'Repeat with each new value', link: 'Use x₁ in the same way to get x₂, and so on.', note: 'The last column is the change from the previous value: it should get smaller.', blocks: [table(['n', 'x_n', 'change'], rows)], text: rows.map((q) => q[1]).join(', ') });
    const slope = dgf(x), slope0 = dgf(x0);
    const conv = Math.abs(slope) < 1;
    steps.push({
      title: 'Does it settle down?', link: 'The iteration only works when each step brings the guess closer to the root.',
      note: 'If |g′(x)| < 1 near the root, each step makes the error smaller by about that factor, and the iteration converges. If |g′(x)| > 1 the error grows.',
      blocks: [`g'(x) = ${await texOf(dg)}`, `|g'(${r(x0, 3)})| = ${r(Math.abs(slope0), 4)},${BS}quad |g'(${r(x, 4)})| = ${r(Math.abs(slope), 4)} ${conv ? '<' : BS + 'ge'} 1`, conv ? `${text('converges to ')}${color(GREEN, r(x, 6))}` : text('does not converge to this root: rearrange f(x) = 0 differently')], text: conv ? `converges ${r(x, 6)}` : 'diverges',
    });
    return steps;
  });
}

async function trapSimp(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f)); const ff = toFunction(f, 'x');
    const a = await numOf(await norm(E(v.a))), b = await numOf(await norm(E(v.b)));
    let n = Math.max(1, Math.round(Number(v.n) || 4));
    const rule = v.rule || 'both';
    const doTrap = rule === 'trap' || rule === 'both', doSimp = rule === 'simp' || rule === 'both';
    let evened = false;
    if (doSimp && n % 2) { n += 1; evened = true; }
    const h = (b - a) / n;
    const fT = await texOf(f);
    const steps = [];
    const xs = Array.from({ length: n + 1 }, (_, i) => a + i * h), ys = xs.map(ff);
    steps.push({
      title: 'The integral, the strips and the ordinates', goal: `${BS}int_{${r(a)}}^{${r(b)}} ${wrap(fT)}${BS},dx`,
      note: `The area is cut into ${n} strips of equal width h. ${n} strips have ${n + 1} ordinates (the heights y₀, y₁, …, y${n === 1 ? '₁' : String(n).split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[c]).join('')}).${evened ? " Simpson's rule needs an even number of strips, so n was raised by 1." : ''}`,
      blocks: [`${BS}int_{${r(a)}}^{${r(b)}} ${wrap(fT)}${BS},dx`, `h = ${BS}frac{b - a}{n} = ${BS}frac{${r(b)} - ${r(a)}}{${n}} = ${r(h)}`], text: `h=${r(h)}, n=${n}`,
    });
    steps.push({ title: 'The ordinates', link: 'The heights of the curve at x₀ = a, x₁ = a + h, …, xₙ = b.', blocks: [table(['i', 'x_i', 'y_i'], xs.map((x, i) => [i, r(x, 5), r(ys[i], 6)]))], text: 'table' });
    const shown = (arr) => (arr.length <= 4 ? arr.map((y) => r(y, 6)).join(' + ') : `${arr.slice(0, 2).map((y) => r(y, 6)).join(' + ')} + ${BS}cdots + ${r(arr[arr.length - 1], 6)}`);
    let trapVal = null, simpVal = null;
    if (doTrap) {
      const innerArr = ys.slice(1, -1);
      const inner = innerArr.reduce((s2, y) => s2 + y, 0);
      trapVal = (h / 2) * (ys[0] + ys[n] + 2 * inner);
      steps.push({
        title: 'Trapezium rule: why it works', link: 'Each strip is almost a trapezium. Its area is the width times the average of its two parallel sides.',
        note: 'Every inner ordinate is a side shared by two neighbouring strips, so it is counted twice; the first and the last only once.',
        blocks: [
          `${BS}text{one strip: } ${BS}frac{h}{2}(y_{i-1} + y_i)`,
          `A ${BS}approx ${BS}frac{h}{2}(y_0 + y_1) + ${BS}frac{h}{2}(y_1 + y_2) + ${BS}cdots + ${BS}frac{h}{2}(y_{n-1} + y_n)`,
          color(GREEN, `A ${BS}approx ${BS}frac{h}{2}${BS}left[y_0 + y_n + 2(y_1 + y_2 + ${BS}cdots + y_{n-1})${BS}right]`),
        ], text: 'trapezium rule formula',
      });
      steps.push({
        title: 'Trapezium rule with the numbers', link: 'Put in the ordinates: the two ends once, the inner ones twice.',
        blocks: [
          `y_0 + y_n = ${r(ys[0], 6)} + ${r(ys[n], 6)} = ${r(ys[0] + ys[n], 6)}`,
          ...(innerArr.length ? [`y_1 + ${BS}cdots + y_{n-1} = ${shown(innerArr)} = ${r(inner, 6)}`] : []),
          `A ${BS}approx ${BS}frac{${r(h)}}{2}${BS}left[${r(ys[0] + ys[n], 6)} + 2(${r(inner, 6)})${BS}right] = ${color(GREEN, r(trapVal, 6))}`,
        ], text: `T=${r(trapVal, 6)}`,
      });
    }
    if (doSimp) {
      let odd = 0, even = 0; const oddA = [], evenA = [];
      for (let i = 1; i < n; i++) { if (i % 2) { odd += ys[i]; oddA.push(ys[i]); } else { even += ys[i]; evenA.push(ys[i]); } }
      simpVal = (h / 3) * (ys[0] + ys[n] + 4 * odd + 2 * even);
      steps.push({
        title: "Simpson's rule: why it works", link: 'Instead of a straight top (a trapezium), fit a parabola through three neighbouring ordinates. That follows the curve more closely.',
        note: 'The area under a parabola through three ordinates a distance h apart is (h/3)(y₀ + 4y₁ + y₂). Take the strips in pairs, so n must be even.',
        blocks: [
          `${BS}text{one pair of strips: } ${BS}frac{h}{3}(y_0 + 4y_1 + y_2)`,
          `A ${BS}approx ${BS}frac{h}{3}(y_0 + 4y_1 + y_2) + ${BS}frac{h}{3}(y_2 + 4y_3 + y_4) + ${BS}cdots`,
          color(GREEN, `A ${BS}approx ${BS}frac{h}{3}${BS}left[y_0 + y_n + 4(y_1 + y_3 + ${BS}cdots) + 2(y_2 + y_4 + ${BS}cdots)${BS}right]`),
        ], text: "Simpson's rule formula",
      });
      steps.push({
        title: "Simpson's rule with the numbers", link: 'The ends once, the odd-numbered ordinates four times, the even-numbered inner ones twice.',
        blocks: [
          `y_0 + y_n = ${r(ys[0] + ys[n], 6)}`,
          `4 ${BS}times (y_1 + y_3 + ${BS}cdots) = 4(${shown(oddA)}) = 4(${r(odd, 6)}) = ${r(4 * odd, 6)}`,
          ...(evenA.length ? [`2 ${BS}times (y_2 + y_4 + ${BS}cdots) = 2(${shown(evenA)}) = 2(${r(even, 6)}) = ${r(2 * even, 6)}`] : []),
          `A ${BS}approx ${BS}frac{${r(h)}}{3}${BS}left[${r(ys[0] + ys[n], 6)} + ${r(4 * odd, 6)} + ${r(2 * even, 6)}${BS}right] = ${color(GREEN, r(simpVal, 6))}`,
        ], text: `S=${r(simpVal, 6)}`,
      });
    }
    const exact = await numOf(await norm(`integrate(${f},x,${a},${b})`));
    if (Number.isFinite(exact)) {
      const rows = [];
      const pct = (est) => (Math.abs(exact) > 1e-12 ? `,${BS}quad ${text('percentage error')} = ${BS}frac{|${r(est, 6)} - ${r(exact, 6)}|}{|${r(exact, 6)}|} ${BS}times 100 = ${r((Math.abs(est - exact) / Math.abs(exact)) * 100, 4)}${BS}%` : '');
      if (doTrap) rows.push(`${text('trapezium')} &= ${r(trapVal, 6)},${BS}quad ${text('error')} = ${r(Math.abs(trapVal - exact), 6)}${pct(trapVal)}`);
      if (doSimp) rows.push(`${text("Simpson")} &= ${r(simpVal, 6)},${BS}quad ${text('error')} = ${r(Math.abs(simpVal - exact), 6)}${pct(simpVal)}`);
      rows.push(`${text('exact (calculator)')} &= ${r(exact, 6)}`);
      const better = doTrap && doSimp ? (Math.abs(simpVal - exact) < Math.abs(trapVal - exact) ? "Simpson's rule is closer to the exact value: it follows the curve with parabolas, not straight lines." : 'The trapezium rule is closer here.') : '';
      steps.push({
        title: 'Compare with the exact value', link: 'A good estimate is close to the value found by the calculator.',
        note: doTrap && doSimp ? 'Simpson’s rule is usually the better of the two for the same number of strips.' : undefined,
        blocks: [lines(rows), ...(better ? [text(better)] : [])], text: `exact ${r(exact, 6)}`,
      });
    }
    const m = Math.max(...ys.map(Math.abs), 1);
    steps.push({ title: 'Graph', note: doTrap ? 'The orange lines are the tops of the trapezia.' : 'The dots are the ordinates.', blocks: [`n = ${n}`], widget: plot({ curves: [{ f: ff, color: '#1769c9', label: 'y = f(x)' }], segments: doTrap ? xs.slice(0, -1).map((x, i) => ({ a: [x, ys[i]], b: [xs[i + 1], ys[i + 1]], color: '#e8590c' })) : [], points: xs.map((x, i) => ({ p: [x, ys[i]], color: '#e8590c' })), fills: [{ f1: ff, f2: () => 0, x0: a, x1: b, color: '#1769c9' }], view: { xmin: a - (b - a) * 0.2, xmax: b + (b - a) * 0.2, ymin: Math.min(0, ...ys) - m * 0.3, ymax: Math.max(0, ...ys) + m * 0.3 } }), text: 'graph' });
    if (doTrap) {
      const midpointSum = xs.slice(0, -1).reduce((sum, x) => sum + ff(x + h / 2), 0);
      const refined = (trapVal + h * midpointSum) / 2;
      if (Number.isFinite(refined)) {
        const error = trapVal - exact;
        const verdict = Math.abs(error) < 1e-10 ? 'agrees to the displayed accuracy' : error > 0 ? 'overestimates the integral' : 'underestimates the integral';
        steps.push({
          title: 'Predict from the sketch, then double the strips',
          link: 'Where the orange chords lie above the curve they contribute an overestimate. Where they lie below, they contribute an underestimate. If both occur, compare the estimates numerically.',
          blocks: [`T_{${n}}=${r(trapVal, 8)},${BS}qquad T_{${2 * n}}=${r(refined, 8)}`, ...(Number.isFinite(exact) ? [
            text(`For this interval, the ${n}-strip result ${verdict}.`),
            `|T_{${n}}-I|=${r(Math.abs(error), 8)},${BS}qquad |T_{${2 * n}}-I|=${r(Math.abs(refined - exact), 8)}`,
          ] : [])], text: 'trapezium refinement',
        });
      }
    }
    return steps;
  });
}

export const SPECS = {
  newton: {
    title: 'Newton-Raphson',
    intro: 'Shows that a root exists (Intermediate Value Theorem), why the formula comes from the tangent line, the first step with the numbers in, the iterations and when to stop.',
    fields: [expr('f', 'f(x) =', 'x^3 - 2x - 5'), expr('x0', 'Start x₀ =', '2'), expr('n', 'Number of iterations', '5'), opt(expr('dp', 'Decimal places needed (default 4)', '4')), opt(expr('a', 'Interval for the root: from (optional)', '2')), opt(expr('b', 'to (optional)', '3')), opt(expr('g', 'Left side g(x) =', 'ln x', 'with f(x) = g(x) − h(x)')), opt(expr('h', 'Right side h(x) =', '2 − x'))],
    examples: [
      { f: 'x^3-2*x-5', x0: '2', n: '5', dp: '4', a: '', b: '' }, { f: '3*exp(x)+x-2', x0: '-0.5', n: '4', dp: '4', a: '-1', b: '0' }, { f: 'x^3+x-1', x0: '1', n: '5', dp: '5', a: '', b: '' },
      { f: 'cos(x)-x', x0: '1', n: '5', dp: '4', a: '0', b: '1' }, { f: 'x^2-2', x0: '1.5', n: '4', dp: '6', a: '1', b: '2' }, { f: 'ln(x)+x-2', x0: '1.5', n: '5', dp: '4', a: '1', b: '2' },
    ],
    build: newton,
  },
  bisection: {
    title: 'Bisection',
    intro: 'Shows why a root lies in the interval (the signs of f(a) and f(b)), halves the interval once in detail, repeats, and stops when the interval is short enough.',
    fields: [expr('f', 'f(x) =', 'x^3 - 2x - 5'), expr('a', 'a =', '2'), expr('b', 'b =', '3'), expr('tol', 'Stop when interval <', '0.01')],
    examples: [{ f: 'x^3-2*x-5', a: '2', b: '3', tol: '0.01' }, { f: 'cos(x)-x', a: '0', b: '1', tol: '0.01' }, { f: 'x^2-2', a: '1', b: '2', tol: '0.01' }, { f: 'exp(x)+x-3', a: '0', b: '1', tol: '0.001' }],
    build: bisection,
  },
  fixedpoint: {
    title: 'Fixed-point iteration',
    intro: 'x_{n+1} = g(x_n): why the rearrangement x = g(x) works, the first step, the iterations, and the test |g′(x)| < 1 for convergence.',
    fields: [expr('g', 'g(x) =', '(2x + 5)^(1/3)'), expr('x0', 'Start x₀ =', '2'), expr('n', 'Number of iterations', '6')],
    examples: [{ g: '(2*x+5)^(1/3)', x0: '2', n: '6' }, { g: 'cos(x)', x0: '1', n: '8' }, { g: 'sqrt(x+2)', x0: '1', n: '6' }, { g: '1/(x^2+1)', x0: '1', n: '8' }, { g: 'x^2-2', x0: '1.5', n: '5' }],
    build: fixedPoint,
  },
  trapsimp: {
    title: "Trapezium and Simpson's rule",
    intro: 'The ordinates, why the trapezium rule and Simpson’s rule work (the area of one strip, then all the strips), the numbers put in, and a comparison with the exact value.',
    fields: [sel('rule', 'Rule', [['both', 'Both (compare them)'], ['trap', 'Trapezium rule'], ['simp', "Simpson's rule"]], 'both'), expr('f', 'f(x) =', '1/(1+x^2)'), expr('a', 'From x =', '0'), expr('b', 'To x =', '1'), expr('n', 'Number of strips n  (ordinates = n + 1)', '4')],
    examples: [
      { rule: 'both', f: 'ln(x^2+5)', a: '0', b: '3', n: '6' }, { rule: 'both', f: '1/(3+sqrt(x))', a: '0', b: '4', n: '6' }, { rule: 'trap', f: '1/(1+x^2)', a: '0', b: '1', n: '4' },
      { rule: 'simp', f: 'exp(-x^2)', a: '0', b: '1', n: '4' }, { rule: 'both', f: 'sqrt(1+x^3)', a: '0', b: '2', n: '4' }, { rule: 'both', f: '1/x', a: '1', b: '2', n: '4' },
    ],
    build: trapSimp,
  },
};
export const TESTS = [
  ['newton', { f: 'x^3-4', x0: '0', n: '5' }],
  ['newton', { f: 'x^3-2*x+2', x0: '0', n: '6' }],
  ['trapsimp', { rule: 'trap', f: 'sqrt(1+x)', a: '0', b: '3', n: '4' }],
  ['newton', { f: 'x^3-2*x-5', x0: '2', n: '5' }], ['newton', { f: '3*exp(x)+x-2', x0: '-0.5', n: '4', dp: '4', a: '-1', b: '0' }], ['newton', { f: 'cos(x)-x', x0: '1', n: '5', dp: '4', a: '0', b: '1' }], ['newton', { f: 'x^3+x-1', x0: '1', n: '5', dp: '5' }], ['bisection', { f: 'x^3-2*x-5', a: '2', b: '3', tol: '0.01' }], ['fixedpoint', { g: '(2*x+5)^(1/3)', x0: '2', n: '6' }],
  ['trapsimp', { rule: 'trap', f: '1/(1+x^2)', a: '0', b: '1', n: '4' }], ['trapsimp', { rule: 'simp', f: 'exp(x)', a: '0', b: '1', n: '4' }], ['trapsimp', { rule: 'both', f: 'ln(x^2+5)', a: '0', b: '3', n: '6' }], ['trapsimp', { rule: 'both', f: '1/(3+sqrt(x))', a: '0', b: '4', n: '6' }], ['trapsimp', { rule: 'both', f: '1/x', a: '1', b: '2', n: '5' }], ['bisection', { f: 'cos(x)-x', a: '0', b: '1', tol: '0.01' }], ['fixedpoint', { g: 'cos(x)', x0: '1', n: '8' }], ['fixedpoint', { g: 'x^2-2', x0: '1.5', n: '5' }],
];

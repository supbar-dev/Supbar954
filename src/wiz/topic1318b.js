// Term 3, concept wizards: normal approximation (continuity correction), finding mu and sigma from probabilities,
// sample size and confidence level, unbiased estimates, and the exact binomial test (critical region, Type I / II error).
// Colour code in this file: green = an answer, orange = the continuity correction / the quantity being changed, blue = the curve.
import { BS, GREEN, ORANGE, BLUE, color, text, E, norm, expr, sel, opt, numOf } from './common.js';
import { createPlot2D } from '../plot2d.js';
import * as S from './statlib.js';

const r = (x, d = 4) => (Number.isFinite(x) ? String(Math.round(x * 10 ** d) / 10 ** d) : 'undefined');
const num = async (s) => { const n = await numOf(await norm(E(s))); if (!Number.isFinite(n)) throw new Error(`"${s}" is not a number.`); return n; };
const plot = (scene) => (box) => { createPlot2D(box).setScene(scene); };
const ans = (t) => color(GREEN, t);
const table = (head, rows) => `${BS}begin{array}{${'c'.repeat(head.length)}}${head.join(' & ')} ${BS}${BS} ${BS}hline ${rows.map((q) => q.join(' & ')).join(` ${BS}${BS} `)}${BS}end{array}`;
const pct = (c) => `${r(c * 100, 2)}${BS}%`;
const cc = (t) => color(ORANGE, t);                       // the continuity correction

// =====================================================================================================================
// 1. Normal approximation to the binomial / Poisson, with the continuity correction
// =====================================================================================================================
async function normApprox(v) {
  const dist = v.dist || 'bin', mode = v.mode || 'le';
  const k = Math.round(await num(v.k));
  const k2 = (v.k2 || '').trim() ? Math.round(await num(v.k2)) : k;
  let mean, vr, pmf, top, nameTex, condNote, condOk, condTex;
  if (dist === 'bin') {
    const n = Math.round(await num(v.n)), p = await num(v.p);
    if (n < 1 || p <= 0 || p >= 1) throw new Error('Need n ≥ 1 and 0 < p < 1.');
    const q = 1 - p; mean = n * p; vr = n * p * q; top = n; pmf = (x) => S.dbinom(n, p, x);
    nameTex = `X ${BS}sim B(${n}, ${r(p)})`;
    condOk = mean > 5 && n * q > 5;
    condTex = [`np = ${n}${BS}times ${r(p)} = ${r(mean)},${BS}quad nq = ${n}${BS}times ${r(q)} = ${r(n * q)}`];
    condNote = 'The bars of a binomial bar chart look like a bell when n is large and p is not too close to 0 or 1: the usual rule is np > 5 and nq > 5.';
  } else {
    const m = await num(v.m);
    if (m <= 0) throw new Error('The mean must be positive.');
    mean = m; vr = m; top = Infinity; pmf = (x) => S.dpois(m, x);
    nameTex = `X ${BS}sim Po(${r(m)})`;
    condOk = m > 10; condTex = [`${BS}lambda = ${r(m)}`];
    condNote = 'The bars of a Poisson bar chart look like a bell when the mean is large (the usual rule is λ > 10).';
  }
  const sd = Math.sqrt(vr);
  // the whole numbers the question asks for
  const rng = { eq: [k, k], le: [0, k], lt: [0, k - 1], ge: [k, top], gt: [k + 1, top], between: [k, k2] }[mode];
  if (!rng) throw new Error('Choose what to find.');
  const [lo, hi] = rng;
  if (hi < lo) throw new Error('The upper whole number is smaller than the lower one.');
  const lab = { eq: `P(X = ${k})`, le: `P(X ${BS}le ${k})`, lt: `P(X < ${k})`, ge: `P(X ${BS}ge ${k})`, gt: `P(X > ${k})`, between: `P(${k} ${BS}le X ${BS}le ${k2})` }[mode];
  // exact value
  let exact = 0;
  if (hi === Infinity) { for (let x = 0; x < lo; x++) exact += pmf(x); exact = 1 - exact; } else for (let x = Math.max(lo, 0); x <= Math.min(hi, top); x++) exact += pmf(x);
  // boundaries with and without the correction (an end that is a natural end of the distribution stays at infinity)
  const a = lo <= 0 ? -Infinity : lo - 0.5, b = hi >= top ? Infinity : hi + 0.5;
  const a0 = lo <= 0 ? -Infinity : lo, b0 = hi >= top ? Infinity : hi;      // what you get by forgetting the correction
  const area = (x0, x1) => (x1 === Infinity ? 1 : S.pnorm((x1 - mean) / sd)) - (x0 === -Infinity ? 0 : S.pnorm((x0 - mean) / sd));
  const approx = area(a, b), naive = area(a0, b0);
  const steps = [];
  steps.push({
    title: 'Can the normal curve stand in?', link: 'Adding many binomial / Poisson terms is long: the bar chart looks like a bell, so use the bell',
    note: condNote, blocks: [nameTex, ...condTex, condOk ? `${text('Both conditions hold')}${BS}; ${ans(BS + 'checkmark')}` : text('The conditions are NOT met: the approximation will be poor, so treat the answer with care.')], text: `${nameTex}; conditions ${condOk ? 'ok' : 'not met'}`,
  });
  steps.push({
    title: 'Give the normal curve the same mean and variance', link: 'Choose the one normal curve that sits on the bars',
    note: 'A normal curve is fixed by its mean and variance, so take the mean and variance of the original distribution.',
    blocks: dist === 'bin'
      ? [`E(X) = np = ${ans(r(mean, 5))},${BS}quad Var(X) = npq = ${ans(r(vr, 5))}`, `Y ${BS}sim N(${r(mean, 4)}, ${r(vr, 4)}),${BS}quad ${BS}sigma = ${r(sd, 4)}`]
      : [`E(X) = Var(X) = ${BS}lambda = ${ans(r(mean, 5))}`, `Y ${BS}sim N(${r(mean, 4)}, ${r(vr, 4)}),${BS}quad ${BS}sigma = ${r(sd, 4)}`],
    text: `Y~N(${mean},${vr})`,
  });
  // graph: bars (orange = wanted) and the normal curve
  const xlo = Math.max(-1, Math.floor(mean - 4 * sd)), xhi = Math.min(top === Infinity ? 1e9 : top + 1, Math.ceil(mean + 4 * sd) + 1);
  const bars = [];
  for (let x = Math.max(0, xlo); x <= xhi; x++) { const want = x >= lo && x <= hi; bars.push({ f1: () => pmf(x), f2: () => 0, x0: x - 0.5, x1: x + 0.5, color: want ? ORANGE : '#9db4d4' }); }
  const ncurve = (x) => S.dnorm((x - mean) / sd) / sd;
  const ymax = Math.max(ncurve(mean), ...bars.map((q) => q.f1())) * 1.25;
  const scene = { curves: [{ f: ncurve, color: BLUE, label: 'N' }], fills: bars, view: { xmin: xlo - 1, xmax: xhi + 1, ymin: -ymax * 0.05, ymax } };
  const mapTex = { eq: `P(X = ${k}) ${BS}to P(${cc(r(k - 0.5, 1))} < Y < ${cc(r(k + 0.5, 1))})`, le: `P(X ${BS}le ${k}) ${BS}to P(Y < ${cc(r(k + 0.5, 1))})`, lt: `P(X < ${k}) = P(X ${BS}le ${k - 1}) ${BS}to P(Y < ${cc(r(k - 0.5, 1))})`, ge: `P(X ${BS}ge ${k}) ${BS}to P(Y > ${cc(r(k - 0.5, 1))})`, gt: `P(X > ${k}) = P(X ${BS}ge ${k + 1}) ${BS}to P(Y > ${cc(r(k + 0.5, 1))})`, between: `P(${k} ${BS}le X ${BS}le ${k2}) ${BS}to P(${cc(r(k - 0.5, 1))} < Y < ${cc(r(k2 + 0.5, 1))})` }[mode];
  steps.push({
    title: 'The continuity correction', link: 'A discrete variable is bars; a normal variable is a smooth curve: the bars need a little extra width',
    note: 'The whole number x is a bar that runs from x − 0.5 to x + 0.5. To take in the whole bar at each end, go half a unit beyond the number: this is the continuity correction. Orange bars = the values asked for.',
    blocks: [mapTex, `${text('first bar starts at')}${BS}; ${a === -Infinity ? text('(nothing below)') : cc(r(a, 1))},${BS}quad ${text('last bar ends at')}${BS}; ${b === Infinity ? text('(nothing above)') : cc(r(b, 1))}`], widget: plot(scene), text: `continuity: ${a === -Infinity ? '-∞' : a} to ${b === Infinity ? '∞' : b}`,
  });
  const za = a === -Infinity ? -Infinity : (a - mean) / sd, zb = b === Infinity ? Infinity : (b - mean) / sd;
  steps.push({
    title: 'Standardise', link: 'Tables and calculators only know the standard normal Z',
    note: 'Z = (Y − μ)/σ turns Y ~ N(μ, σ²) into Z ~ N(0, 1).',
    blocks: [`P(${a === -Infinity ? '' : `${r(a, 1)} < `}Y${b === Infinity ? '' : ` < ${r(b, 1)}`}) = P(${a === -Infinity ? '' : `${r(za, 4)} < `}Z${b === Infinity ? '' : ` < ${r(zb, 4)}`})`], text: `z from ${za === -Infinity ? '-∞' : r(za)} to ${zb === Infinity ? '∞' : r(zb)}`,
  });
  steps.push({
    title: 'Look up the area', link: 'Area between = Φ(upper) − Φ(lower)',
    blocks: [`${lab} ${BS}approx ${b === Infinity ? '1' : `${BS}Phi(${r(zb, 4)}) = ${r(S.pnorm(zb), 5)}`}${a === -Infinity ? '' : ` - ${BS}Phi(${r(za, 4)}) = ${r(S.pnorm(za), 5)}`} = ${ans(r(approx, 5))}`], text: `${lab} ~ ${approx}`,
  });
  steps.push({
    title: 'Compare with the exact value and with no correction', link: 'Is the approximation any good, and did the correction help?',
    note: 'The exact value adds the individual probabilities. Without the correction the whole-number ends are cut in half a bar: for P(X = k) the "area" is zero!',
    blocks: [table(['', 'value', 'error'], [['exact', r(exact, 5), '-'], [text('with correction'), r(approx, 5), r(approx - exact, 5)], [text('no correction'), r(naive, 5), r(naive - exact, 5)]])],
    text: `exact ${exact}; approx ${approx}; no correction ${naive}`,
  });
  return steps;
}

// =====================================================================================================================
// 2. Find mu and / or sigma from given probabilities
// =====================================================================================================================
async function normFind(v) {
  const kind = v.kind || 'mu';
  const x1 = await num(v.x1), p1 = await num(v.p1), side1 = v.side1 || 'below';
  const bad = (p) => !(p > 0 && p < 1);
  if (bad(p1)) throw new Error('A probability must be between 0 and 1.');
  const zOf = (p, side) => (side === 'below' ? S.qnorm(p) : S.qnorm(1 - p));
  const lab = (x, p, side) => (side === 'below' ? `P(X < ${r(x)}) = ${r(p, 5)}` : `P(X > ${r(x)}) = ${r(p, 5)}`);
  const z1 = zOf(p1, side1);
  const steps = [];
  let mu, sd, x2, p2, side2, z2;
  if (kind === 'both') {
    x2 = await num(v.x2); p2 = await num(v.p2); side2 = v.side2 || 'above';
    if (bad(p2)) throw new Error('A probability must be between 0 and 1.');
    z2 = zOf(p2, side2);
  } else if (kind === 'mu') sd = await num(v.known); else mu = await num(v.known);
  if (sd !== undefined && sd <= 0) throw new Error('The standard deviation must be positive.');
  const given = kind === 'both' ? [lab(x1, p1, side1), lab(x2, p2, side2)] : [lab(x1, p1, side1), kind === 'mu' ? `${BS}sigma = ${r(sd)}` : `${BS}mu = ${r(mu)}`];
  steps.push({ title: 'What we know', link: 'X is normal but its mean and / or standard deviation are unknown', note: 'The probability tells us where x sits on the bell; that fixes z, and z links x to μ and σ.', blocks: [`X ${BS}sim N(${kind === 'sd' ? r(mu) : BS + 'mu'}, ${kind === 'mu' ? `${r(sd)}^{2}` : BS + 'sigma^{2}'})`, ...given], text: given.join('; ') });
  const zlines = (x, p, side, z, name) => (side === 'below'
    ? `P(Z < ${name}) = ${r(p, 5)} ${BS}Rightarrow ${name} = ${ans(r(z, 4))}`
    : `P(Z > ${name}) = ${r(p, 5)} ${BS}Rightarrow P(Z < ${name}) = ${r(1 - p, 5)} ${BS}Rightarrow ${name} = ${ans(r(z, 4))}`);
  const bell = (z) => plot({ curves: [{ f: S.dnorm, color: BLUE, label: 'Z' }], fills: [{ f1: S.dnorm, f2: () => 0, x0: -4, x1: z, color: ORANGE }], view: { xmin: -4, xmax: 4, ymin: -0.03, ymax: 0.45 } });
  steps.push({
    title: 'Turn the probability into a z-value', link: 'Standardising: first find the z that has this area (inverse normal)',
    note: 'Work with the area to the LEFT of z (that is what Φ and the inverse normal give). A tail to the right is 1 − p on the left.',
    blocks: [zlines(x1, p1, side1, z1, kind === 'both' ? 'z_{1}' : 'z'), ...(kind === 'both' ? [zlines(x2, p2, side2, z2, 'z_{2}')] : [])], widget: bell(z1), text: `z1=${z1}${kind === 'both' ? `, z2=${z2}` : ''}`,
  });
  if (kind === 'both') {
    if (Math.abs(z1 - z2) < 1e-9) throw new Error('The two probabilities give the same z, so μ and σ cannot be found separately: use two different probabilities.');
    sd = (x1 - x2) / (z1 - z2); mu = x1 - z1 * sd;
    if (sd <= 0) throw new Error('These conditions give a negative σ: check which side of x each probability is on.');
    steps.push({ title: 'Write z = (x − μ)/σ for each condition', link: 'z links x to the two unknowns', blocks: [`${r(z1, 4)} = ${BS}frac{${r(x1)} - ${BS}mu}{${BS}sigma} ${BS}Rightarrow ${r(x1)} - ${BS}mu = ${r(z1, 4)}${BS}sigma`, `${r(z2, 4)} = ${BS}frac{${r(x2)} - ${BS}mu}{${BS}sigma} ${BS}Rightarrow ${r(x2)} - ${BS}mu = ${r(z2, 4)}${BS}sigma`], text: 'two equations' });
    steps.push({ title: 'Subtract to remove μ', link: 'Two equations, two unknowns: subtract to eliminate μ', blocks: [`${r(x1)} - ${r(x2)} = (${r(z1, 4)} - ${r(z2, 4)})${BS}sigma`, `${BS}sigma = ${BS}frac{${r(x1 - x2)}}{${r(z1 - z2, 4)}} = ${ans(r(sd, 4))}`], text: `sigma=${sd}` });
    steps.push({ title: 'Put σ back to find μ', blocks: [`${BS}mu = ${r(x1)} - ${r(z1, 4)}${BS}times ${r(sd, 4)} = ${ans(r(mu, 4))}`], text: `mu=${mu}` });
  } else if (kind === 'mu') {
    mu = x1 - z1 * sd;
    steps.push({ title: 'Solve z = (x − μ)/σ for μ', link: 'z = (x − μ)/σ has one unknown, μ', blocks: [`${r(z1, 4)} = ${BS}frac{${r(x1)} - ${BS}mu}{${r(sd)}}`, `${BS}mu = ${r(x1)} - ${r(z1, 4)}${BS}times ${r(sd)} = ${ans(r(mu, 4))}`], text: `mu=${mu}` });
  } else {
    if (Math.abs(z1) < 1e-9) throw new Error('z = 0 here (the probability is 0.5), so x equals μ and σ cannot be found.');
    sd = (x1 - mu) / z1;
    if (sd <= 0) throw new Error('This gives a negative σ: check which side of x the probability is on.');
    steps.push({ title: 'Solve z = (x − μ)/σ for σ', link: 'z = (x − μ)/σ has one unknown, σ', blocks: [`${r(z1, 4)} = ${BS}frac{${r(x1)} - ${r(mu)}}{${BS}sigma}`, `${BS}sigma = ${BS}frac{${r(x1)} - ${r(mu)}}{${r(z1, 4)}} = ${ans(r(sd, 4))}`], text: `sigma=${sd}` });
  }
  const chk = (x, side) => (side === 'below' ? S.pnorm((x - mu) / sd) : 1 - S.pnorm((x - mu) / sd));
  const ok1 = Math.abs(chk(x1, side1) - p1) < 1e-6, ok2 = kind !== 'both' || Math.abs(chk(x2, side2) - p2) < 1e-6;
  steps.push({ title: 'Check', link: 'Put μ and σ back: do we get the probabilities we started with?', blocks: [`X ${BS}sim N(${r(mu, 4)}, ${r(sd, 4)}^{2})`, `${side1 === 'below' ? `P(X < ${r(x1)})` : `P(X > ${r(x1)})`} = ${r(chk(x1, side1), 5)}${kind === 'both' ? `,${BS}quad ${side2 === 'below' ? `P(X < ${r(x2)})` : `P(X > ${r(x2)})`} = ${r(chk(x2, side2), 5)}` : ''} ${ok1 && ok2 ? ans(BS + 'checkmark') : text('check failed')}`], text: ok1 && ok2 ? 'check ok' : 'check failed' });
  return steps;
}

// =====================================================================================================================
// 3. Sample size, confidence level
// =====================================================================================================================
async function ciSize(v) {
  const kind = v.kind || 'nmean';
  const steps = [];
  if (kind === 'level') {
    const lo = await num(v.lo), hi = await num(v.hi), sigma = await num(v.sigma), n = await num(v.n);
    if (hi <= lo) throw new Error('The upper end must be larger than the lower end.');
    if (sigma <= 0 || n < 1) throw new Error('Need σ > 0 and n ≥ 1.');
    const xbar = (lo + hi) / 2, E0 = (hi - lo) / 2, z = (E0 * Math.sqrt(n)) / sigma, level = 2 * S.pnorm(z) - 1;
    steps.push({ title: 'Read the interval', link: 'A confidence interval is x̄ ± E: it is symmetric about x̄', note: 'The interval is x̄ ± E, so the middle is x̄ and half the width is the margin of error E.', blocks: [`(${r(lo)}, ${r(hi)}) ${BS}Rightarrow ${BS}bar{x} = ${BS}frac{${r(lo)} + ${r(hi)}}{2} = ${r(xbar, 5)}`, `E = ${BS}frac{${r(hi)} - ${r(lo)}}{2} = ${ans(r(E0, 5))}`], text: `xbar=${xbar}, E=${E0}` });
    steps.push({ title: 'Margin of error  E = zσ/√n', link: 'E is built from z, σ and n; only z is unknown', blocks: [`E = z${BS}frac{${BS}sigma}{${BS}sqrt{n}} ${BS}Rightarrow z = ${BS}frac{E${BS}sqrt{n}}{${BS}sigma} = ${BS}frac{${r(E0, 5)}${BS}times ${BS}sqrt{${r(n)}}}{${r(sigma)}} = ${ans(r(z, 4))}`], text: `z=${z}` });
    steps.push({ title: 'The confidence level is the area between −z and z', link: 'The confidence level is the probability that Z lands inside (−z, z)', note: 'Confidence level = P(−z < Z < z) = 2Φ(z) − 1.', blocks: [`P(-${r(z, 4)} < Z < ${r(z, 4)}) = 2${BS}Phi(${r(z, 4)}) - 1 = 2(${r(S.pnorm(z), 5)}) - 1 = ${ans(r(level, 5))}`, `${text('The confidence level is')}${BS}; ${ans(pct(level))}`], widget: plot({ curves: [{ f: S.dnorm, color: BLUE, label: 'Z' }], fills: [{ f1: S.dnorm, f2: () => 0, x0: -z, x1: z, color: ORANGE }], view: { xmin: -4, xmax: 4, ymin: -0.03, ymax: 0.45 } }), text: `level=${level}` });
    return steps;
  }
  const conf = await num(v.conf);
  if (conf <= 0 || conf >= 1) throw new Error('The confidence level is a proportion such as 0.95.');
  const E0 = await num(v.E);
  if (E0 <= 0) throw new Error('The margin of error must be positive.');
  const alpha = 1 - conf, zc = (c) => S.qnorm(1 - (1 - c) / 2);
  const z = zc(conf);
  let spread2, spreadTex, spreadInfo;
  if (kind === 'nprop') {
    const ph = await num(v.sigma);
    if (ph <= 0 || ph >= 1) throw new Error('The preliminary proportion must be between 0 and 1 (for example 15/400).');
    spread2 = ph * (1 - ph); spreadTex = `${BS}hat{p}(1-${BS}hat{p})`; spreadInfo = `${BS}hat{p} = ${r(ph, 5)},${BS}quad ${BS}hat{p}(1-${BS}hat{p}) = ${r(spread2, 6)}`;
  } else {
    const sg = await num(v.sigma);
    if (sg <= 0) throw new Error('σ must be positive.');
    spread2 = sg * sg; spreadTex = BS + 'sigma^{2}'; spreadInfo = `${BS}sigma = ${r(sg)},${BS}quad ${BS}sigma^{2} = ${r(spread2, 6)}`;
  }
  const nreal = (z * z * spread2) / (E0 * E0), nmin = Math.ceil(nreal - 1e-9);
  steps.push({
    title: 'What is being asked', link: 'The margin of error E is half the width of the interval',
    note: kind === 'nprop' ? 'The interval is p̂ ± z√(p̂q̂/n). We want that margin E to be no bigger than the value given.' : 'The interval is x̄ ± zσ/√n. We want the margin of error E to be no bigger than the value given.',
    blocks: [kind === 'nprop' ? `E = z${BS}sqrt{${BS}frac{${spreadTex}}{n}}${BS}le ${r(E0, 5)}` : `E = z${BS}frac{${BS}sigma}{${BS}sqrt{n}} ${BS}le ${r(E0, 5)}`, `${text('confidence')} ${pct(conf)},${BS}quad ${spreadInfo}`], text: `E<=${E0}, conf=${conf}`,
  });
  steps.push({ title: 'The critical value z', link: `${pct(conf)} confidence leaves ${r(alpha / 2, 4)} in each tail`, note: `The two tails together hold ${r(alpha, 4)}, so each holds ${r(alpha / 2, 4)}.`, blocks: [`z_{${r(1 - alpha / 2, 4)}} = ${ans(r(z, 4))}`], text: `z=${z}` });
  steps.push({
    title: 'Solve for n', link: 'Make n the subject of the margin of error formula',
    note: 'Square both sides: n is on the bottom, so a SMALLER margin needs a much BIGGER n.',
    blocks: [kind === 'nprop'
      ? `n ${BS}ge ${BS}frac{z^{2}${spreadTex}}{E^{2}} = ${BS}frac{${r(z, 4)}^{2}${BS}times ${r(spread2, 6)}}{${r(E0, 5)}^{2}} = ${r(nreal, 4)}`
      : `n ${BS}ge ${BS}left(${BS}frac{z${BS}sigma}{E}${BS}right)^{2} = ${BS}left(${BS}frac{${r(z, 4)}${BS}times ${r(Math.sqrt(spread2), 5)}}{${r(E0, 5)}}${BS}right)^{2} = ${r(nreal, 4)}`], text: `n>=${nreal}`,
  });
  const marginAt = (n) => z * Math.sqrt(spread2 / n);
  steps.push({
    title: 'Round UP to a whole number', link: 'n must be a whole number, and rounding down would make the margin too big',
    note: 'The sample size must be at least this value, so always round UP (even if the decimal is 0.1).',
    blocks: [`n = ${ans(String(nmin))}`, `${text('with')}${BS}; n = ${nmin}: E = ${r(marginAt(nmin), 5)} ${BS}le ${r(E0, 5)} ${ans(BS + 'checkmark')}`, nmin > 1 ? `${text('with')}${BS}; n = ${nmin - 1}: E = ${r(marginAt(nmin - 1), 5)} > ${r(E0, 5)}` : ' '].filter((x) => x.trim()), text: `n=${nmin}`,
  });
  const need = (c, sp2, e) => Math.ceil((zc(c) ** 2 * sp2) / (e * e) - 1e-9);
  const rows = [[text('this question'), pct(conf), r(Math.sqrt(spread2), 4), r(E0, 4), String(nmin)], [`${text('E halved')}`, pct(conf), r(Math.sqrt(spread2), 4), cc(r(E0 / 2, 4)), String(need(conf, spread2, E0 / 2))], [text('higher confidence'), cc(pct(conf < 0.99 ? 0.99 : 0.999)), r(Math.sqrt(spread2), 4), r(E0, 4), String(need(conf < 0.99 ? 0.99 : 0.999, spread2, E0))], [text('more spread'), pct(conf), cc(r(Math.sqrt(spread2) * 2, 4)), r(E0, 4), String(need(conf, spread2 * 4, E0))]];
  steps.push({
    title: 'What makes n bigger?', link: 'The formula tells us how n reacts when one thing changes',
    note: 'Halving the margin of error needs FOUR times the sample (n depends on 1/E²). A higher confidence level or a more spread-out population also needs a bigger n. Orange = the one thing changed.',
    blocks: [table([text('case'), text('confidence'), kind === 'nprop' ? BS + 'sqrt{pq}' : BS + 'sigma', 'E', 'n'], rows)], text: 'what-if table',
  });
  return steps;
}

// =====================================================================================================================
// 4. Unbiased estimates of the population mean and variance
// =====================================================================================================================
async function unbiased(v) {
  const how = v.how || 'var';
  const n = Math.round(await num(v.n));
  if (n < 2) throw new Error('The sample size n must be at least 2.');
  const a = await num(v.a), b = await num(v.b);
  let xbar, sn2, sumx, sumx2;
  if (how === 'sums') { sumx = a; sumx2 = b; xbar = sumx / n; sn2 = sumx2 / n - xbar * xbar; } else { xbar = a; sn2 = b; }
  if (sn2 < 0) throw new Error('A variance cannot be negative: check the numbers.');
  const steps = [];
  steps.push({ title: 'What we have and what we want', link: 'A sample is used to estimate the population, which we cannot measure', note: 'The population mean μ and variance σ² are unknown. We estimate them from a sample of n values.', blocks: how === 'sums' ? [`n = ${n},${BS}quad ${BS}sum x = ${r(sumx)},${BS}quad ${BS}sum x^{2} = ${r(sumx2)}`] : [`n = ${n},${BS}quad ${BS}bar{x} = ${r(xbar, 5)},${BS}quad ${text('sample variance (divide by n)')}= ${r(sn2, 6)}`], text: 'sample information' });
  // why n-1: all samples of size 2 (with replacement) from the population {1, 2, 3}
  const pop = [1, 2, 3], mu0 = 2, sig2 = 2 / 3, smp = [];
  for (const x of pop) for (const y of pop) { const m = (x + y) / 2, d = ((x - m) ** 2 + (y - m) ** 2) / 2; smp.push([`${x}, ${y}`, r(m, 2), r(d, 3), r(d * 2, 3)]); }
  const avgN = smp.reduce((s, q) => s + Number(q[2]), 0) / smp.length, avgN1 = smp.reduce((s, q) => s + Number(q[3]), 0) / smp.length;
  steps.push({
    title: 'Why divide by n − 1?', link: 'Is the sample variance a fair estimate of σ²? Test it on a tiny population',
    note: 'Population {1, 2, 3}: μ = 2 and σ² = 2/3. Take EVERY sample of size 2. Dividing by n underestimates σ² on average (it gives 1/3); dividing by n − 1 averages exactly 2/3. A sample varies less around its own mean x̄ than around the true μ, so the divisor is reduced.',
    blocks: [table([text('sample'), BS + 'bar{x}', text('divide by n'), text('divide by n−1')], smp), `${text('average')}: ${r(avgN, 4)} ${BS}ne ${BS}sigma^{2} = ${r(sig2, 4)},${BS}quad ${text('average')}: ${ans(r(avgN1, 4))} = ${BS}sigma^{2}`], text: `avg÷n=${avgN}, avg÷(n-1)=${avgN1}`,
  });
  const s2 = how === 'sums' ? (sumx2 - (sumx * sumx) / n) / (n - 1) : (n * sn2) / (n - 1);
  steps.push({
    title: 'The unbiased estimates', link: 'Use x̄ for μ and the n − 1 version for σ²', note: 'x̄ is an unbiased estimate of μ. The unbiased estimate of σ² is s² (divisor n − 1).',
    blocks: [`${BS}hat{${BS}mu} = ${BS}bar{x} = ${ans(r(xbar, 5))}`, how === 'sums' ? `s^{2} = ${BS}frac{1}{n-1}${BS}left(${BS}sum x^{2} - ${BS}frac{(${BS}sum x)^{2}}{n}${BS}right) = ${BS}frac{1}{${n - 1}}${BS}left(${r(sumx2)} - ${BS}frac{${sumx < 0 ? `(${r(sumx)})` : r(sumx)}^{2}}{${n}}${BS}right) = ${ans(r(s2, 6))}` : `s^{2} = ${BS}frac{n}{n-1}${BS}times ${text('(sample variance)')} = ${BS}frac{${n}}{${n - 1}}${BS}times ${r(sn2, 6)} = ${ans(r(s2, 6))}`, `s = ${r(Math.sqrt(s2), 5)}`], text: `mu^=${xbar}, s2=${s2}`,
  });
  steps.push({ title: 'Next: the confidence interval', link: 'These estimates feed the interval for μ when σ is unknown', note: 'With σ unknown, use s in place of σ and the t-distribution with n − 1 degrees of freedom (the Confidence interval wizard).', blocks: [`${BS}bar{x} = ${r(xbar, 5)},${BS}quad s = ${r(Math.sqrt(s2), 5)},${BS}quad ${text('degrees of freedom')} = ${n - 1}`], text: 'ready for the interval' });
  return steps;
}

// =====================================================================================================================
// 5. Exact binomial test: critical region, Type I and Type II errors
// =====================================================================================================================
async function binTest(v) {
  const n = Math.round(await num(v.n)), p0 = await num(v.p0), alt = v.alt || 'gt', alpha = await num(v.alpha || '0.05');
  if (n < 1 || p0 <= 0 || p0 >= 1) throw new Error('Need n ≥ 1 and 0 < p₀ < 1.');
  if (alpha <= 0 || alpha >= 1) throw new Error('The significance level must be between 0 and 1, for example 0.05.');
  const pmf0 = (x) => S.dbinom(n, p0, x);
  const up = (c, pm = pmf0) => { let s = 0; for (let x = c; x <= n; x++) s += pm(x); return s; };      // P(X >= c)
  const low = (c, pm = pmf0) => { let s = 0; for (let x = 0; x <= c; x++) s += pm(x); return s; };      // P(X <= c)
  const sym = { gt: '>', lt: '<', two: BS + 'ne' }[alt];
  const steps = [];
  steps.push({ title: 'State the hypotheses', link: 'The claim to test goes in H₀; H₁ says how p differs', note: 'H₀ is the claim being tested (always "="). H₁ says how the true proportion differs.', blocks: [`H_{0}: p = ${r(p0)}`, `H_{1}: p ${sym} ${r(p0)}`, `${BS}alpha = ${r(alpha)},${BS}quad n = ${n}`], text: 'hypotheses' });
  steps.push({ title: 'If H₀ is true, X is binomial', link: 'To decide what counts as "too many" we need the distribution of X when H₀ is true', note: 'X = number of "successes" in the sample. We use exact binomial probabilities (the sample proportion test with z is only an approximation).', blocks: [`X ${BS}sim B(${n}, ${r(p0)}) ${text('under')} H_{0}`, `E(X) = ${r(n * p0)}`], text: `X~B(${n},${p0})` });
  // critical region
  let cLo = -1, cHi = n + 1, shown = [], regionTex, sig;
  if (alt === 'gt') { cHi = n + 1; for (let c = 0; c <= n; c++) if (up(c) <= alpha) { cHi = c; break; } }
  else if (alt === 'lt') { cLo = -1; for (let c = n; c >= 0; c--) if (low(c) <= alpha) { cLo = c; break; } }
  else { cLo = -1; for (let c = n; c >= 0; c--) if (low(c) <= alpha / 2) { cLo = c; break; } cHi = n + 1; for (let c = 0; c <= n; c++) if (up(c) <= alpha / 2) { cHi = c; break; } }
  const inRegion = (x) => (alt === 'gt' ? x >= cHi : alt === 'lt' ? x <= cLo : x <= cLo || x >= cHi);
  if (alt === 'gt') {
    if (cHi > n) throw new Error('Even X = n has probability bigger than α under H₀: there is no critical region at this level.');
    for (let x = Math.max(0, cHi - 3); x <= Math.min(n, cHi + 1); x++) shown.push([String(x), r(up(x), 5), up(x) <= alpha ? `${BS}le ${r(alpha)}` : `> ${r(alpha)}`]);
    regionTex = `X ${BS}ge ${cHi}`; sig = up(cHi);
  } else if (alt === 'lt') {
    if (cLo < 0) throw new Error('Even X = 0 has probability bigger than α under H₀: there is no critical region at this level.');
    for (let x = Math.max(0, cLo - 1); x <= Math.min(n, cLo + 3); x++) shown.push([String(x), r(low(x), 5), low(x) <= alpha ? `${BS}le ${r(alpha)}` : `> ${r(alpha)}`]);
    regionTex = `X ${BS}le ${cLo}`; sig = low(cLo);
  } else {
    for (let x = Math.max(0, cLo - 1); x <= Math.min(n, cLo + 1); x++) shown.push([`P(X${BS}le ${x})`, r(low(x), 5), low(x) <= alpha / 2 ? `${BS}le ${r(alpha / 2)}` : `> ${r(alpha / 2)}`]);
    for (let x = Math.max(0, cHi - 1); x <= Math.min(n, cHi + 1); x++) shown.push([`P(X${BS}ge ${x})`, r(up(x), 5), up(x) <= alpha / 2 ? `${BS}le ${r(alpha / 2)}` : `> ${r(alpha / 2)}`]);
    regionTex = `X ${BS}le ${cLo} ${text('or')} X ${BS}ge ${cHi}`; sig = (cLo >= 0 ? low(cLo) : 0) + (cHi <= n ? up(cHi) : 0);
  }
  const given = (v.k || '').trim() ? Math.round(await num(v.k)) : null;
  steps.push({
    title: 'Find the critical region', link: 'Reject H₀ only for outcomes so extreme that they would have probability at most α if H₀ were true',
    note: alt === 'two' ? 'Two-tailed: each tail may hold at most α/2. Take the smallest upper tail value and the largest lower tail value that qualify.' : alt === 'gt' ? 'Start from the top and go down while the tail probability P(X ≥ x) is still ≤ α. The smallest such x starts the critical region.' : 'Start from 0 and go up while the tail probability P(X ≤ x) is still ≤ α. The largest such x ends the critical region.',
    blocks: [table([alt === 'two' ? '' : 'x', alt === 'two' ? '' : (alt === 'gt' ? 'P(X ' + BS + 'ge x)' : 'P(X ' + BS + 'le x)'), alt === 'two' ? `${text('compare with')}${BS}; ${r(alpha / 2)}` : `${text('compare with')}${BS}; ${r(alpha)}`], shown), `${text('Critical region')}:  ${ans(regionTex)}`], text: `critical region ${regionTex.replace(/\\[a-z]+ ?/g, ' ')}`,
  });
  if (given !== null && alt === 'gt') {
    const ok = up(given) <= alpha && (given === 0 || up(given - 1) > alpha);
    steps.push({ title: `Show that the smallest value is k = ${given}`, link: '"Show that" means: check that k works and that k − 1 does not', blocks: [`P(X ${BS}ge ${given}) = ${r(up(given), 5)} ${BS}le ${r(alpha)} ${up(given) <= alpha ? ans(BS + 'checkmark') : ''}`, `P(X ${BS}ge ${given - 1}) = ${r(up(given - 1), 5)} > ${r(alpha)} ${up(given - 1) > alpha ? ans(BS + 'checkmark') : ''}`, text(ok ? `So k = ${given} is the smallest value.` : `This does not give k = ${given}: the smallest value is ${cHi}.`)], text: ok ? `k=${given} confirmed` : `k=${cHi}, not ${given}` });
  }
  steps.push({
    title: 'The real significance level  (Type I error)', link: 'The probability of wrongly rejecting a true H₀',
    note: 'A Type I error is rejecting H₀ when it is true. Because X is discrete, its probability is usually a little LESS than α.',
    blocks: [`P(${text('Type I error')}) = P(X ${text('in critical region')} | p = ${r(p0)}) = ${ans(r(sig, 5))}`, `${r(sig, 5)} ${BS}le ${r(alpha)}`], text: `typeI=${sig}`,
  });
  const p1 = (v.p1 || '').trim() ? await num(v.p1) : null;
  if (p1 !== null) {
    if (p1 <= 0 || p1 >= 1) throw new Error('The true proportion p₁ must be between 0 and 1.');
    const beta = (pp) => { const pm = (x) => S.dbinom(n, pp, x); let s = 0; for (let x = 0; x <= n; x++) if (!inRegion(x)) s += pm(x); return s; };
    const b1 = beta(p1);
    steps.push({
      title: 'Type II error: missing a real change', link: 'What if H₀ is actually false? Will the test notice?',
      note: 'A Type II error is NOT rejecting H₀ when it is false. Its probability depends on the TRUE value of p: here p = p₁.',
      blocks: [`P(${text('Type II error')}) = P(X ${text('not in critical region')} | p = ${r(p1)}) = ${ans(r(b1, 5))}`, `${text('power')}${BS}; = 1 - ${r(b1, 5)} = ${ans(r(1 - b1, 5))}`], text: `typeII=${b1}, power=${1 - b1}`,
    });
    const rows = [p0 * 0.8, p0 * 1.2, p0 * 1.6, p0 * 2].filter((q) => q > 0 && q < 1).map((q) => [r(q, 4), r(beta(q), 4), r(1 - beta(q), 4)]);
    steps.push({ title: 'The further from p₀, the easier to spot', link: 'The risk of a Type II error changes with the true p', note: 'A true p close to p₀ is hard to tell apart from p₀, so the test often misses it (large Type II error). A true p far from p₀ is found easily.', blocks: [table([text('true p'), BS + 'beta', text('power')], rows)], text: 'power table' });
  }
  if ((v.x || '').trim()) {
    const x = Math.round(await num(v.x)), rej = inRegion(x);
    steps.push({ title: 'Decision', link: 'Compare the observed value with the critical region', blocks: [`${text(`Observed X = ${x}; critical region`)}: ${regionTex}`, text(rej ? `X = ${x} is in the critical region: reject H0. There is sufficient evidence at the ${r(alpha * 100, 2)} percent level that p ${alt === 'gt' ? 'is greater than' : alt === 'lt' ? 'is less than' : 'differs from'} ${r(p0)}.` : `X = ${x} is not in the critical region: do not reject H0. There is not enough evidence at the ${r(alpha * 100, 2)} percent level that p ${alt === 'gt' ? 'is greater than' : alt === 'lt' ? 'is less than' : 'differs from'} ${r(p0)}.`)], text: rej ? 'reject H0' : 'do not reject H0' });
  }
  // graph: B(n, p0) bars, critical region red, true p1 as dots
  const lo = Math.max(0, Math.floor(n * p0 - 4 * Math.sqrt(n * p0 * (1 - p0))) - 1), hi = Math.min(n, Math.ceil(n * p0 + 4 * Math.sqrt(n * p0 * (1 - p0))) + (p1 !== null ? Math.ceil(Math.abs(n * (p1 - p0))) : 1) + 1);
  const bars = []; for (let x = lo; x <= hi; x++) bars.push({ f1: () => pmf0(x), f2: () => 0, x0: x - 0.4, x1: x + 0.4, color: inRegion(x) ? '#d6342b' : '#9db4d4' });
  const pts = p1 !== null ? Array.from({ length: hi - lo + 1 }, (_, i) => ({ p: [lo + i, S.dbinom(n, p1, lo + i)], color: ORANGE })) : [];
  const ymax = Math.max(...Array.from({ length: hi - lo + 1 }, (_, i) => Math.max(pmf0(lo + i), p1 !== null ? S.dbinom(n, p1, lo + i) : 0))) * 1.25;
  steps.push({ title: 'Graph', note: `Blue bars: B(${n}, ${r(p0)}) if H₀ is true. Red bars: the critical region.${p1 !== null ? ' Orange dots: the true distribution B(n, p₁): the part of it outside the red region is the Type II error.' : ''}`, blocks: [`${text('critical region')}: ${regionTex}`], widget: plot({ fills: bars, points: pts, view: { xmin: lo - 1, xmax: hi + 1, ymin: -ymax * 0.05, ymax } }), text: 'graph' });
  return steps;
}

// =====================================================================================================================
const num1 = (key, label, ph, hint) => expr(key, label, ph, hint);
export const SPECS = {
  normapprox: {
    title: 'Normal approximation (binomial / Poisson)', intro: 'Replaces a long binomial or Poisson sum by an area under a normal curve. The continuity correction is shown on the bars, and the answer is compared with the exact value.',
    fields: [sel('dist', 'Approximate', [['bin', 'a binomial B(n, p)'], ['poi', 'a Poisson Po(λ)']], 'bin'), opt(num1('n', 'n =', '200')), opt(num1('p', 'p =', '0.6')), opt(num1('m', 'λ  (Poisson only)', '15')),
      sel('mode', 'Find', [['between', 'P(k ≤ X ≤ k₂)'], ['eq', 'P(X = k)'], ['le', 'P(X ≤ k)'], ['lt', 'P(X < k)'], ['ge', 'P(X ≥ k)'], ['gt', 'P(X > k)']], 'between'), num1('k', 'k =', '130'), opt(num1('k2', 'k₂  (between only)', '145'))],
    examples: [{ dist: 'bin', n: '200', p: '0.6827', m: '', mode: 'between', k: '130', k2: '145' }, { dist: 'bin', n: '50', p: '0.4', m: '', mode: 'le', k: '15', k2: '' }, { dist: 'bin', n: '40', p: '0.5', m: '', mode: 'eq', k: '20', k2: '' }, { dist: 'poi', n: '', p: '', m: '16', mode: 'ge', k: '20', k2: '' }, { dist: 'bin', n: '100', p: '0.3', m: '', mode: 'gt', k: '35', k2: '' }],
    board: true, build: normApprox,
  },
  normfind: {
    title: 'Find μ and σ from probabilities', intro: 'Standardise backwards: the probability gives z, and z = (x − μ)/σ gives the unknown. With two conditions you get two equations for μ and σ.',
    fields: [sel('kind', 'Unknown', [['mu', 'μ  (σ is known)'], ['sd', 'σ  (μ is known)'], ['both', 'both μ and σ  (two conditions)']], 'mu'), opt(num1('known', 'The known σ (or μ)', '0.5')),
      num1('x1', 'x₁ =', '4.0', 'a value of X'), num1('p1', 'its probability', '228/10000', 'a number between 0 and 1 (fractions are fine)'), sel('side1', 'P(X < x₁) or P(X > x₁)', [['below', 'P(X < x₁)'], ['above', 'P(X > x₁)']], 'below'),
      opt(num1('x2', 'x₂ = (two conditions)', '')), opt(num1('p2', 'its probability', '')), opt(sel('side2', 'second condition', [['below', 'P(X < x₂)'], ['above', 'P(X > x₂)']], 'above'))],
    examples: [{ kind: 'mu', known: '0.5', x1: '4.0', p1: '228/10000', side1: 'below', x2: '', p2: '', side2: 'above' }, { kind: 'both', known: '', x1: '30', p1: '0.1', side1: 'below', x2: '60', p2: '0.2', side2: 'above' }, { kind: 'sd', known: '50', x1: '60', p1: '0.15', side1: 'above', x2: '', p2: '', side2: 'above' }],
    board: true, build: normFind,
  },
  cisize: {
    title: 'Confidence interval: sample size and level', intro: 'Margin of error E = zσ/√n: find the least sample size for a given E (mean or proportion), or the confidence level of a given interval.',
    fields: [sel('kind', 'Find', [['nmean', 'least n for a mean  (σ known)'], ['nprop', 'least n for a proportion'], ['level', 'the confidence level of an interval']], 'nmean'), opt(num1('conf', 'Confidence level', '0.95')), opt(num1('sigma', 'σ  (mean)  or  p̂  (proportion)', '4', 'a proportion may be a fraction, e.g. 15/400')), opt(num1('E', 'Margin of error E', '0.4')),
      opt(num1('lo', 'Interval from', '9.45')), opt(num1('hi', 'to', '10.55')), opt(num1('n', 'Sample size n  (level)', '81'))],
    examples: [{ kind: 'nmean', conf: '0.95', sigma: '4', E: '0.4', lo: '', hi: '', n: '' }, { kind: 'nprop', conf: '0.95', sigma: '15/400', E: '0.035', lo: '', hi: '', n: '' }, { kind: 'level', conf: '', sigma: '3', E: '', lo: '9.45', hi: '10.55', n: '81' }],
    board: true, build: ciSize,
  },
  unbiased: {
    title: 'Unbiased estimates of μ and σ²', intro: 'From a sample: x̄ estimates μ, and σ² is estimated with the divisor n − 1. A table of every sample from a tiny population shows WHY n − 1.',
    fields: [sel('how', 'You are given', [['var', 'x̄ and the sample variance (÷ n)'], ['sums', 'Σx and Σx²']], 'var'), num1('n', 'Sample size n', '25'), num1('a', 'x̄   (or Σx)', '10.8'), num1('b', 'sample variance  (or Σx²)', '0.96')],
    examples: [{ how: 'var', n: '25', a: '10.8', b: '0.96' }, { how: 'sums', n: '10', a: '75', b: '620' }],
    board: true, build: unbiased,
  },
  bintest: {
    title: 'Binomial test: critical region, Type I and II errors', intro: 'Exact test for a proportion with small probabilities: find the critical region from the binomial distribution, the real significance level (Type I error), and the Type II error and power for a true p.',
    fields: [num1('n', 'Sample size n', '100'), num1('p0', 'H₀:  p =', '0.05'), sel('alt', 'H₁', [['gt', 'p >  (upper tail)'], ['lt', 'p <  (lower tail)'], ['two', 'p ≠  (two-tailed)']], 'gt'), num1('alpha', 'Significance level α', '0.05'),
      opt(num1('k', 'Show that the critical value is k =', '10')), opt(num1('p1', 'True p  (for the Type II error)', '0.08')), opt(num1('x', 'Observed number of successes', '8'))],
    examples: [{ n: '100', p0: '0.05', alt: 'gt', alpha: '0.05', k: '10', p1: '0.08', x: '8' }, { n: '20', p0: '0.3', alt: 'two', alpha: '0.1', k: '', p1: '0.5', x: '' }, { n: '15', p0: '0.5', alt: 'lt', alpha: '0.05', k: '', p1: '0.3', x: '3' }],
    board: true, build: binTest,
  },
};

export const TESTS = [
  ['normapprox', { dist: 'bin', n: '200', p: '0.6827', m: '', mode: 'between', k: '130', k2: '145' }], ['normapprox', { dist: 'bin', n: '40', p: '0.5', m: '', mode: 'eq', k: '20', k2: '' }], ['normapprox', { dist: 'bin', n: '50', p: '0.4', m: '', mode: 'le', k: '15', k2: '' }],
  ['normapprox', { dist: 'poi', n: '', p: '', m: '16', mode: 'ge', k: '20', k2: '' }], ['normapprox', { dist: 'bin', n: '100', p: '0.3', m: '', mode: 'gt', k: '35', k2: '' }], ['normapprox', { dist: 'bin', n: '60', p: '0.5', m: '', mode: 'lt', k: '25', k2: '' }],
  ['normfind', { kind: 'mu', known: '0.5', x1: '4.0', p1: '228/10000', side1: 'below', x2: '', p2: '', side2: 'above' }], ['normfind', { kind: 'both', known: '', x1: '30', p1: '0.1', side1: 'below', x2: '60', p2: '0.2', side2: 'above' }], ['normfind', { kind: 'sd', known: '50', x1: '60', p1: '0.15', side1: 'above', x2: '', p2: '', side2: 'above' }],
  ['cisize', { kind: 'nmean', conf: '0.95', sigma: '4', E: '0.4', lo: '', hi: '', n: '' }], ['cisize', { kind: 'nprop', conf: '0.95', sigma: '15/400', E: '0.035', lo: '', hi: '', n: '' }], ['cisize', { kind: 'level', conf: '', sigma: '3', E: '', lo: '9.45', hi: '10.55', n: '81' }],
  ['unbiased', { how: 'var', n: '25', a: '10.8', b: '0.96' }], ['unbiased', { how: 'sums', n: '10', a: '75', b: '620' }],
  ['bintest', { n: '100', p0: '0.05', alt: 'gt', alpha: '0.05', k: '10', p1: '0.08', x: '8' }], ['bintest', { n: '20', p0: '0.3', alt: 'two', alpha: '0.1', k: '', p1: '0.5', x: '' }], ['bintest', { n: '15', p0: '0.5', alt: 'lt', alpha: '0.05', k: '', p1: '0.3', x: '3' }],
];

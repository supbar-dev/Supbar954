// Curve sketching as the papers ask it: domain breaks and asymptotes, where the curve cuts the axes, increasing /
// decreasing, concavity, the values of y that the graph never takes, the number of roots of f(x) = k, and the sketch.
import { BS, GREEN, color, text, giac, norm, texOf, lines, numOf } from './common.js';
import { parseGiac, printGiac } from '../giactex.js';
import { createPlot2D } from '../plot2d.js';
import { toFunction } from '../tofn.js';
import { realRoots } from './topic1b.js';

const cdotOff = (t) => t.replace(/([\da-z}])\s*\\cdot\s*(?=[a-z]|\\left\()/g, '$1 ');
const T = async (g) => cdotOff(await texOf(g));
const raw = async (g) => String(await giac(g)).trim();
const hasX = (g) => /(?<![A-Za-z_])x(?![A-Za-z_(])/.test(g);
const finite = (s) => !/inf|undef|error|(?<![A-Za-z_])i(?![A-Za-z_])|x/i.test(s);
const OR = `${BS}quad ${BS}text{or}${BS}quad `;

/** arguments of ln / sqrt and the denominators that contain x: their zeros are where the domain can break */
function suspects(n, out = []) {
  if (!n || typeof n !== 'object') return out;
  if (n.t === 'call' && /^(ln|log|log10|sqrt)$/.test(n.name)) out.push(printGiac(n.args[0]));
  if (n.t === 'bin' && n.op === '/') out.push(printGiac(n.r));
  for (const key of ['x', 'l', 'r']) suspects(n[key], out);
  for (const a of n.args || []) suspects(a, out);
  return out;
}
const unique = (list) => list.sort((a, b) => a.n - b.n).filter((p, i, all) => !i || Math.abs(p.n - all[i - 1].n) > 1e-9);
const mid = (lo, hi) => (lo === -Infinity && hi === Infinity ? 0.3137 : lo === -Infinity ? hi - 1 : hi === Infinity ? lo + 1 : (lo + hi) / 2);

/** "x < a", "a < x < b", "x > b" (v is the letter; loT / hiT are LaTeX, null at the open ends) */
export const ineq = (v, loT, hiT) => (loT === null && hiT === null ? text(`every real ${v}`) : loT === null ? `${v} < ${hiT}` : hiT === null ? `${v} > ${loT}` : `${loT} < ${v} < ${hiT}`);

async function breakPoints(typed) {
  const ast = parseGiac(typed);
  const pts = [];
  for (const g of suspects(ast)) {
    if (!hasX(g)) continue;
    try { pts.push(...await realRoots(await norm(g))); } catch { /* no exact zeros */ }
  }
  return unique(pts);
}

/** where g(x) is positive / negative between the cuts -> [{ lo, hi, loT, hiT, sign }] */
async function signPieces(g, fn, cuts) {
  const gf = toFunction(g, 'x');
  const out = [];
  for (let i = 0; i <= cuts.length; i++) {
    const lo = i ? cuts[i - 1] : null, hi = i < cuts.length ? cuts[i] : null;
    const x = mid(lo ? lo.n : -Infinity, hi ? hi.n : Infinity);
    if (!Number.isFinite(fn(x))) continue;
    const y = gf(x);
    if (!Number.isFinite(y)) continue;
    out.push({ lo, hi, loT: lo ? await T(lo.s) : null, hiT: hi ? await T(hi.s) : null, sign: y > 0 ? 1 : y < 0 ? -1 : 0 });
  }
  return out;
}
const where = (pieces, sign) => { const p = pieces.filter((q) => q.sign === sign); return p.length ? p.map((q) => ineq('x', q.loT, q.hiT)).join(OR) : null; };

/** divide a fraction by the highest power x^k, keeping every term separate */
async function dividedForm(num, den) {
  const deg = async (p) => Number(await raw(`degree(${p},x)`));
  const k = Math.max(await deg(num), await deg(den));
  const small = [];
  const over = async (p) => {
    const now = [], then = [];
    for (let d = await deg(p); d >= 0; d--) {
      const c = await norm(`coeff(${p},x,${d})`);
      if (c === '0') continue;
      if (d === k) { now.push(await T(c)); then.push(await T(c)); continue; }
      const minus = /^-/.test(c), term = `${BS}frac{${await T(minus ? c.slice(1) : c)}}{${k - d === 1 ? 'x' : `x^{${k - d}}`}}`;
      now.push(`${minus ? '- ' : ''}${term}`); then.push('0'); small.push(term);
    }
    const join = (q) => q.join(' + ').replace(/\+ -/g, '- ');
    return { now: join(now), then: join(then) };
  };
  const top = await over(num), bot = await over(den);
  return { top, bot, small: [...new Set(small)] };
}

/** everything about the curve that does not need the derivatives */
export async function curveFacts(typed, f) {
  const fn = toFunction(f, 'x');
  const breaks = await breakPoints(typed);
  const whole = await norm(`normal(${f})`);
  const num = await norm(`numer(${whole})`), den = await norm(`denom(${whole})`);
  const rational = !/sin|cos|tan|exp|ln|log|sqrt|abs|\^\s*\(?\s*x/.test(f) && hasX(den);

  const vertical = [];
  for (const b of breaks) {
    const l = await raw(`limit(${f},x,${b.s},-1)`), r = await raw(`limit(${f},x,${b.s},1)`);
    const big = (s, side) => /inf/.test(s) && Number.isFinite(fn(b.n + side * 1e-4));
    if (big(l, -1) || big(r, 1)) vertical.push(b);
  }
  const horizontal = [];
  for (const [end, sample] of [['inf', 400], ['-inf', -400]]) {
    if (Number.isNaN(fn(sample))) continue;
    const L = await raw(`limit(${f},x,${end})`);
    if (finite(L)) horizontal.push({ end, y: await norm(L), n: await numOf(L) });
  }
  let oblique = null;
  if (rational && Number(await raw(`degree(${num},x)`)) === Number(await raw(`degree(${den},x)`)) + 1) {
    const q = await norm(`quo(${num},${den},x)`), r = await norm(`rem(${num},${den},x)`);
    if (r !== '0') oblique = { q, r, den };
  }
  const axis = [];
  const f0 = fn(0);
  if (Number.isFinite(f0)) { const y0 = await norm(`subst(${f},x=0)`); if (finite(y0)) axis.push({ x: '0', y: y0, nx: 0, ny: f0 }); }
  try {
    for (const r of await realRoots(num)) if (Number.isFinite(fn(r.n + 1e-9)) && Math.abs(fn(r.n + 1e-9)) < 1e-5 && Math.abs(r.n) > 1e-12) axis.push({ x: r.s, y: '0', nx: r.n, ny: 0 });
  } catch { /* no exact zeros */ }
  return { fn, breaks, vertical, horizontal, oblique, axis, rational, num, den };
}

export async function asymptoteStep(facts, fT) {
  const { vertical, horizontal, oblique, rational, num, den } = facts;
  const blocks = [];
  for (const v of vertical) blocks.push(`${text('the denominator or logarithm breaks at ')} x = ${await T(v.s)}:${BS}quad y ${BS}to ${BS}pm${BS}infty${BS}quad ${BS}Rightarrow ${color(GREEN, `x = ${await T(v.s)}`)}`);
  const seen = new Set();
  for (const h of horizontal) {
    const both = horizontal.length === 2 && horizontal[0].y === horizontal[1].y;
    if (seen.has(h.y)) continue;
    seen.add(h.y);
    const to = both ? `${BS}pm${BS}infty` : h.end === 'inf' ? `${BS}infty` : `-${BS}infty`;
    if (rational) {
      const d = await dividedForm(num, den);
      const tends = d.small.map((t) => `${t} ${BS}to 0`).join(`,${BS}quad `);
      blocks.push(`y = ${BS}frac{${d.top.now}}{${d.bot.now}}${tends ? `,${BS}qquad ${text(`as x → ${both ? '±∞' : h.end === 'inf' ? '∞' : '−∞'}:  `)}${tends}` : ''}`);
      blocks.push(`y ${BS}to ${BS}frac{${d.top.then}}{${d.bot.then}} = ${await T(h.y)}${BS}quad ${BS}Rightarrow ${color(GREEN, `y = ${await T(h.y)}`)}`);
    } else blocks.push(`${text('as ')}x ${BS}to ${to},${BS}quad y ${BS}to ${await T(h.y)}${BS}quad ${BS}Rightarrow ${color(GREEN, `y = ${await T(h.y)}`)}`);
  }
  if (oblique) {
    const rest = `${BS}frac{${await T(oblique.r)}}{${await T(oblique.den)}}`;
    blocks.push(`y = ${await T(oblique.q)} + ${rest},${BS}qquad ${text('as x → ±∞ the fraction → 0')}`);
    blocks.push(color(GREEN, `y = ${await T(oblique.q)}`));
  }
  const names = [...vertical.map((v) => `x=${v.s}`), ...[...seen].map((y) => `y=${y}`), ...(oblique ? [`y=${oblique.q}`] : [])];
  return { title: 'Asymptotes', note: 'Vertical: where y grows without bound. Horizontal or oblique: the line the curve approaches as x → ±∞.', blocks: blocks.length ? blocks : [text('This curve has no asymptotes.')], text: names.join(', ') || 'none' };
}

export async function axisStep(facts) {
  const { axis } = facts;
  const list = await Promise.all(axis.map(async (p) => `(${await T(p.x)}, ${await T(p.y)})`));
  return { title: 'Where the curve cuts the axes', note: 'x = 0 gives the cut with the y-axis; y = 0 gives the cuts with the x-axis.', blocks: [list.length ? color(GREEN, list.join(`,${BS}quad `)) : text('The curve does not cut either axis.')], text: axis.map((p) => `(${p.x}, ${p.y})`).join(' ') || 'none' };
}

export async function slopeSteps(f, facts, d1, d2, stationary) {
  const steps = [];
  const cuts = unique([...facts.breaks, ...stationary.map((s) => ({ s: s.s, n: s.n }))]);
  const p1 = await signPieces(d1, facts.fn, cuts);
  const up = where(p1, 1), down = where(p1, -1);
  steps.push({ title: 'Where is the function increasing or decreasing?', note: 'y′ > 0: increasing.  y′ < 0: decreasing.', blocks: [lines([`${text('increasing:')}${BS}quad &${up || text('nowhere')}`, `${text('decreasing:')}${BS}quad &${down || text('nowhere')}`])], text: 'increasing and decreasing' });
  let zeros = [];
  try { zeros = (await realRoots(await norm(`numer(normal(${d2}))`))).filter((r) => Number.isFinite(facts.fn(r.n))).map((r) => (/rootof/.test(r.s) ? { ...r, s: String(Math.round(r.n * 1000) / 1000) } : r)); } catch { zeros = []; }   // no neat form: a decimal
  const p2 = await signPieces(d2, facts.fn, unique([...facts.breaks, ...zeros]));
  const cu = where(p2, 1), cd = where(p2, -1);
  const infl = [];
  for (const r of zeros) {
    const before = p2.find((q) => q.hi && Math.abs(q.hi.n - r.n) < 1e-9), after = p2.find((q) => q.lo && Math.abs(q.lo.n - r.n) < 1e-9);
    if (before && after && before.sign * after.sign < 0) infl.push({ ...r, y: await norm(`subst(${f},x=${r.s})`) });
  }
  steps.push({ title: 'Concave upwards or downwards', link: 'The second derivative tells how the gradient changes.', note: 'y″ > 0: concave upwards.  y″ < 0: concave downwards.', blocks: [lines([`${text('concave upwards:')}${BS}quad &${cu || text('nowhere')}`, `${text('concave downwards:')}${BS}quad &${cd || text('nowhere')}`])], text: 'concavity' });
  steps.push({ title: 'Points of inflexion', note: 'A point of inflexion is where y″ = 0 and y″ changes sign.', blocks: [infl.length ? color(GREEN, (await Promise.all(infl.map(async (s) => `(${await T(s.s)}, ${await T(s.y)})`))).join(`,${BS}quad `)) : text('No point of inflexion.')], text: infl.map((s) => `(${s.s}, ${s.y})`).join(' ') || 'none' });
  return { steps, infl };
}

/** rational curves with at most quadratic parts: the values of y for which there is no x (discriminant < 0) */
export async function gapStep(facts) {
  const { rational, num, den } = facts;
  if (!rational) return null;
  const deg = async (p) => Number(await raw(`degree(${p},x)`));
  if ((await deg(num)) > 2 || (await deg(den)) > 2 || (await norm(`gcd(${num},${den})`)) !== '1') return null;
  const co = async (k) => norm(`coeff(${den},x,${k})*yy-coeff(${num},x,${k})`);
  const A = await co(2), B = await co(1), C = await co(0);
  if (A === '0') return null;
  const disc = await norm(`expand((${B})^2-4*(${A})*(${C}))`);
  const inY = disc.replace(/(?<![A-Za-z_])yy(?![A-Za-z_])/g, 'x');
  let roots = [];
  try { roots = hasX(inY) ? await realRoots(inY) : []; } catch { return null; }
  const df = toFunction(inY, 'x');
  const bad = [];
  for (let i = 0; i <= roots.length; i++) {
    const lo = i ? roots[i - 1] : null, hi = i < roots.length ? roots[i] : null;
    if (df(mid(lo ? lo.n : -Infinity, hi ? hi.n : Infinity)) < 0) bad.push(ineq('y', lo ? await T(lo.s) : null, hi ? await T(hi.s) : null));
  }
  const y = (s) => s.replace(/(?<![A-Za-z_])yy(?![A-Za-z_])/g, 'y');
  // where the x² term vanishes the equation is linear; it has no root when the x term vanishes too
  const lone = [];
  const inX = (g) => g.replace(/(?<![A-Za-z_])yy(?![A-Za-z_])/g, 'x');
  if (hasX(inX(A))) {
    for (const r of await realRoots(inX(A))) {
      const at = async (g) => numOf(`subst(${inX(g)},x=${r.s})`);
      if (Math.abs(await at(B)) < 1e-9 && Math.abs(await at(C)) > 1e-9) lone.push(r);
    }
  }
  for (const r of lone) {
    const yT = await T(r.s);
    // join y = r to the range that starts or ends there
    const k = bad.findIndex((t) => t === `y > ${yT}` || t === `y < ${yT}`);
    if (k >= 0) bad[k] = bad[k].replace('>', `${BS}ge`).replace('<', `${BS}le`); else bad.push(`y = ${yT}`);
  }
  const term = async (c, x) => `${BS}left(${await T(y(c))}${BS}right)${x}`;
  return {
    title: 'The values of y where there is no graph', link: 'Cross-multiply and read the equation as a quadratic in x.', note: 'There is no point on the curve when that quadratic has no real root: discriminant < 0.',
    blocks: [
      `${await term(A, 'x^2')} + ${await term(B, 'x')} + ${await term(C, '')} = 0`,
      `b^2 - 4ac = ${await T(y(disc))}`,
      bad.length ? `b^2 - 4ac < 0 ${BS}quad ${BS}Rightarrow ${BS}quad ${color(GREEN, bad.join(OR))}` : text('The discriminant is never negative, so y takes every real value.'),
    ],
    text: bad.length ? 'range with no graph' : 'every real y',
  };
}

/** number of real roots of f(x) = k, from the pieces on which f only rises or only falls */
export async function rootsOfK(f, facts, stationary) {
  const { fn, breaks } = facts;
  const cuts = unique([...breaks, ...stationary.map((s) => ({ s: s.s, n: s.n }))]);
  const pieces = [], values = [];
  const add = async (g) => {
    if (/inf/.test(g)) return /^-/.test(g) ? -Infinity : Infinity;
    const s = await norm(g), n = await numOf(s);
    if (Number.isFinite(n) && !values.some((v) => Math.abs(v.n - n) < 1e-9)) values.push({ s, n });
    return n;
  };
  for (let i = 0; i <= cuts.length; i++) {
    const lo = i ? cuts[i - 1] : null, hi = i < cuts.length ? cuts[i] : null;
    if (!Number.isFinite(fn(mid(lo ? lo.n : -Infinity, hi ? hi.n : Infinity)))) continue;
    const a = await add(await raw(lo ? `limit(${f},x,${lo.s},1)` : `limit(${f},x,-inf)`));
    const b = await add(await raw(hi ? `limit(${f},x,${hi.s},-1)` : `limit(${f},x,inf)`));
    if (Number.isNaN(a) || Number.isNaN(b)) return null;
    pieces.push({ min: Math.min(a, b), max: Math.max(a, b) });
  }
  const at = [];
  for (const s of stationary) at.push(await add(s.y));
  values.sort((p, q) => p.n - q.n);
  const count = (k) => pieces.filter((p) => k > p.min + 1e-9 && k < p.max - 1e-9).length + at.filter((y) => Math.abs(y - k) < 1e-9).length
    // a value reached exactly at the end of the domain
    + breaks.filter((b) => !stationary.some((s) => Math.abs(s.n - b.n) < 1e-9) && Number.isFinite(fn(b.n)) && Math.abs(fn(b.n) - k) < 1e-9).length;
  const groups = new Map();
  const put = (n, tex) => { if (!groups.has(n)) groups.set(n, []); groups.get(n).push(tex); };
  for (let i = 0; i <= values.length; i++) {
    const lo = i ? values[i - 1] : null, hi = i < values.length ? values[i] : null;
    put(count(mid(lo ? lo.n : -Infinity, hi ? hi.n : Infinity)), ineq('k', lo ? await T(lo.s) : null, hi ? await T(hi.s) : null));
    if (hi) put(count(hi.n), `k = ${await T(hi.s)}`);
  }
  const rows = [...groups.keys()].sort((a, b) => a - b).map((n) => `${text(n === 0 ? 'no root:' : n === 1 ? '1 root:' : `${n} roots:`)}${BS}quad &${groups.get(n).join(`,${BS};`)}`);
  return { title: 'The number of roots of f(x) = k', link: 'Each root is a point where the horizontal line y = k cuts the curve.', note: 'Slide the line y = k up the sketch and count the cuts.', blocks: [lines(rows)], text: [...groups.keys()].sort().map((n) => `${n} root(s)`).join(', ') };
}

export function sketchStep(facts, fT, stationary, infl, points) {
  const { fn, vertical, horizontal, oblique, breaks, axis } = facts;
  const xs = [...points.map((p) => p.nx), ...vertical.map((v) => v.n), ...axis.map((p) => p.nx), ...breaks.map((b) => b.n)];
  const lo = xs.length ? Math.min(...xs) : -3, hi = xs.length ? Math.max(...xs) : 3;
  const span = Math.max(hi - lo, 4), xmin = lo - span * 0.8, xmax = hi + span * 0.8;
  const cuts = [-Infinity, ...breaks.map((b) => b.n), Infinity];
  const curves = [];
  for (let i = 0; i + 1 < cuts.length; i++) curves.push({ f: (x) => (x > cuts[i] && x < cuts[i + 1] ? fn(x) : NaN), color: '#1769c9' });
  const ys = [...points.map((p) => p.ny), ...axis.map((p) => p.ny), ...horizontal.map((h) => h.n)].filter(Number.isFinite);
  const sample = [];
  for (let i = 0; i <= 200; i++) { const y = fn(xmin + ((xmax - xmin) * i) / 200); if (Number.isFinite(y)) sample.push(y); }
  sample.sort((a, b) => a - b);
  const q = (p) => sample[Math.floor(p * (sample.length - 1))] ?? 0;
  let ymin = Math.min(...ys, q(0.08), 0), ymax = Math.max(...ys, q(0.92), 0);
  const pad = Math.max((ymax - ymin) * 0.25, 1);
  ymin -= pad; ymax += pad;
  const dashed = [
    ...vertical.map((v) => ({ a: [v.n, ymin - 50], b: [v.n, ymax + 50], color: '#888', dash: true })),
    ...horizontal.map((h) => ({ a: [xmin - 50, h.n], b: [xmax + 50, h.n], color: '#888', dash: true })),
  ];
  if (oblique) curves.push({ f: toFunction(oblique.q, 'x'), color: '#888', dash: [6, 4] });
  const short = (n) => String(Math.round(n * 100) / 100);
  const scene = {
    curves, segments: dashed,
    points: [...stationary.map((s) => ({ p: [s.nx, s.ny], label: `(${short(s.nx)}, ${short(s.ny)})`, color: '#e8590c' })), ...infl.map((s) => ({ p: [s.nx, s.ny], label: 'inflexion', color: '#7b3fc4' }))],
    view: { xmin, xmax, ymin, ymax },
  };
  return { title: 'Sketch', note: 'Dashed lines: asymptotes. Orange: stationary points. Purple: points of inflexion.', blocks: [`y = ${fT}`], widget: (box) => { createPlot2D(box).setScene(scene); }, text: 'graph' };
}

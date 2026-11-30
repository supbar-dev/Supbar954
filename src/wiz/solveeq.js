// General "solve an equation" wizard: linear, quadratic, higher polynomial, rational, radical, modulus, exponential,
// logarithmic and trigonometric equations in x, with the working, a check of every answer and a graph.
import { BS, GREEN, ORANGE, BLUE, PURPLE, color, text, wrap, isZ, E, giac, norm, texOf, listItems, expr, sel, opt, lines, inRadians, numOf } from './common.js';
import { parseGiac, printGiac } from '../giactex.js';
import { createPlot2D } from '../plot2d.js';
import { toFunction } from '../tofn.js';

const r4 = (x) => String(Math.round(x * 1e4) / 1e4);
const isCx = (s) => /(^|[^A-Za-z_])i([^A-Za-z_]|$)/.test(String(s));
const plot = (scene) => (box) => { createPlot2D(box).setScene(scene); };
const strip = (n) => (n && n.t === 'paren' ? strip(n.x) : n);

// ---- AST helpers -----------------------------------------------------------------------------------------------------------------
function walk(n, fn) {
  if (!n) return;
  fn(n);
  if (n.t === 'paren' || n.t === 'neg' || n.t === 'fact') walk(n.x, fn);
  else if (n.t === 'bin') { walk(n.l, fn); walk(n.r, fn); }
  else if (n.t === 'call') n.args.forEach((a) => walk(a, fn));
  else if (n.t === 'list') n.items.forEach((a) => walk(a, fn));
}
const dep = (n) => { let d = false; walk(n, (m) => { if (m.t === 'id' && m.v === 'x') d = true; }); return d; };
const has = (n, pred) => { let h = false; walk(n, (m) => { if (pred(m)) h = true; }); return h; };
const callsOf = (n, names) => { const out = []; walk(n, (m) => { if (m.t === 'call' && names.includes(m.name)) out.push(m); }); return out; };
const isExpX = (m) => m.t === 'bin' && m.op === '^' && dep(m.r) || (m.t === 'call' && m.name === 'exp' && m.args.some(dep));

function classify(ast) {
  if (has(ast, (m) => m.t === 'call' && ['sin', 'cos', 'tan', 'sec', 'csc', 'cot'].includes(m.name) && m.args.some(dep))) return 'trig';
  if (has(ast, (m) => m.t === 'call' && ['ln', 'log', 'log10', 'logb'].includes(m.name) && m.args.some(dep))) return 'log';
  if (has(ast, isExpX)) return 'exp';
  if (has(ast, (m) => m.t === 'call' && m.name === 'abs' && m.args.some(dep))) return 'abs';
  if (has(ast, (m) => m.t === 'call' && m.name === 'sqrt' && m.args.some(dep))) return 'radical';
  if (has(ast, (m) => m.t === 'bin' && m.op === '/' && dep(m.r))) return 'rational';
  return 'poly';
}

// ---- solution helpers --------------------------------------------------------------------------------------------------------
async function csolveRoots(g) {
  const res = (await giac(`csolve(${g}=0,x)`)).trim();
  let items = /error|undef/i.test(res) ? [] : listItems(res);
  if (!items.length || items.some((q) => /error/i.test(q))) {
    const res2 = (await giac(`solve(${g}=0,x)`)).trim();
    items = /error/i.test(res2) ? [] : listItems(res2);
  }
  const out = [];
  for (const q of items) {
    if (!q) continue;
    const s = await norm(q.replace(/^x=/, ''));
    if (!out.some((o) => o.s === s)) out.push({ s, n: await numOf(s), cx: isCx(s) });
  }
  out.sort((a, b) => (a.cx - b.cx) || ((a.n || 0) - (b.n || 0)));
  return out;
}
const rootsTex = async (roots) => (roots.length ? (await Promise.all(roots.map((q) => texOf(q.s)))).join(`,${BS}; `) : text('none'));
async function residual(f, s) {
  const v = await numOf(await norm(`abs(subst(${f},x=${s}))`));
  return Number.isFinite(v) ? v : Infinity;
}
async function checkRows(f, lhs, rhs, roots) {
  const rows = [];
  for (const q of roots) {
    const a = await norm(`subst(${lhs},x=${q.s})`), b = await norm(`subst(${rhs},x=${q.s})`);
    const ok = (await residual(f, q.s)) < 1e-7;
    rows.push({ s: q.s, ok, tex: `x = ${await texOf(q.s)}:${BS}quad ${await texOf(a)} ${ok ? '=' : BS + 'neq'} ${await texOf(b)} ${ok ? color(GREEN, BS + 'checkmark') : color(ORANGE, BS + 'times')}` });
  }
  return rows;
}

// ---- numeric scan (trig and anything Giac cannot do exactly) -----------------------------------------------------------------------
function scanRoots(fn, lo, hi) {
  const N = 6000, xs = [], ys = [];
  for (let i = 0; i <= N; i++) { const x = lo + ((hi - lo) * i) / N; xs.push(x); ys.push(fn(x)); }
  const roots = [];
  const add = (x) => { if (!roots.some((q) => Math.abs(q - x) < 1e-6)) roots.push(x); };
  for (let i = 0; i < N; i++) {
    const a = ys[i], b = ys[i + 1];
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    if (Math.abs(a) < 1e-10) add(xs[i]);
    else if (a * b < 0) {
      let l = xs[i], h = xs[i + 1], fl = a;
      for (let k = 0; k < 80; k++) { const m = (l + h) / 2, fm = fn(m); if (fl * fm <= 0) h = m; else { l = m; fl = fm; } }
      const x = (l + h) / 2;
      if (Math.abs(fn(x)) < 1e-6) add(x);          // reject jumps across poles (tan, 1/x)
    }
  }
  if (Number.isFinite(ys[N]) && Math.abs(ys[N]) < 1e-10) add(xs[N]);   // a root exactly at the end of the interval
  for (let i = 1; i < N; i++) {                    // touching roots (double roots): a local minimum of |f| that is ~0
    const a = Math.abs(ys[i - 1]), b = Math.abs(ys[i]), c = Math.abs(ys[i + 1]);
    if (b < a && b <= c && b < 1e-3) {
      let l = xs[i - 1], h = xs[i + 1];
      for (let k = 0; k < 100; k++) { const m1 = l + (h - l) / 3, m2 = h - (h - l) / 3; if (Math.abs(fn(m1)) < Math.abs(fn(m2))) h = m2; else l = m1; }
      const x = (l + h) / 2;
      if (Math.abs(fn(x)) < 1e-9) add(x);
    }
  }
  return roots.sort((p, q) => p - q);
}
function piForm(n) {
  const rr = n / Math.PI;
  for (let q = 1; q <= 24; q++) {
    const p = Math.round(rr * q);
    if (Math.abs(rr * q - p) < 1e-8) {
      const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)), d = g(p, q) || 1, pp = p / d, qq = q / d;
      if (pp === 0) return '0';
      const num = Math.abs(pp) === 1 ? `${pp < 0 ? '-' : ''}${BS}pi` : `${pp}${BS}pi`;
      return qq === 1 ? num : `${pp < 0 ? '-' : ''}${BS}frac{${Math.abs(pp) === 1 ? '' : Math.abs(pp)}${BS}pi}{${qq}}`;
    }
  }
  return null;
}
const angleTex = (n, unit) => (unit === 'deg' ? `${r4((n * 180) / Math.PI)}^{${BS}circ}` : (piForm(n) ?? r4(n)));

// ---- the wizard ----------------------------------------------------------------------------------------------------------------------
async function solveEq(v) {
  return inRadians(async () => {
    const src = E(v.eq);
    const i = src.indexOf('=');
    const lhs = await norm(i < 0 ? src : src.slice(0, i)), rhs = await norm(i < 0 ? '0' : src.slice(i + 1));
    const unit = v.unit || 'deg';
    const [lT, rT] = await Promise.all([lhs, rhs].map(texOf));
    const steps = [];
    steps.push({ title: 'The equation', blocks: [`${lT} = ${rT}`], text: `${lhs} = ${rhs}` });
    const f = await norm(`normal((${lhs})-(${rhs}))`);
    const ast = parseGiac(`(${lhs})-(${rhs})`);
    if (!ast) throw new Error('Could not read this equation.');
    const kind = classify(ast);
    const KIND = { poly: 'a polynomial equation', rational: 'a rational equation (x in a denominator)', radical: 'an equation with a square root', abs: 'an equation with a modulus', exp: 'an exponential equation', log: 'a logarithmic equation', trig: 'a trigonometric equation' };
    let roots = [], graphLo = -6, graphHi = 6;
    let valid = null;                       // set when candidates are filtered

    // ---------- polynomial family
    if (kind === 'poly') {
      const deg = Number((await giac(`degree(${f},x)`)).trim());
      const poly = await norm(`expand(${f})`);
      steps.push({ title: 'Move everything to one side', note: 'Write the equation as f(x) = 0 with the terms in order.', blocks: [`${await texOf(poly)} = 0`], text: `${poly} = 0` });
      if (!Number.isFinite(deg) || deg < 1) {
        steps.push({ title: 'No x left', blocks: [text(isZ(poly) ? 'The equation is true for every x (an identity).' : 'The x terms cancel and the statement is false: there is no solution.')], text: isZ(poly) ? 'identity' : 'no solution' });
        return steps;
      }
      steps.push({ title: `Type: ${deg === 1 ? 'linear' : deg === 2 ? 'quadratic' : `polynomial of degree ${deg}`}`, blocks: [text(deg === 1 ? 'Collect x on one side and divide by its coefficient.' : deg === 2 ? 'Factorise, or use the quadratic formula.' : 'Find a factor with the factor theorem, divide, and repeat; or factorise by grouping.')], text: `degree ${deg}` });
      const co = await Promise.all(Array.from({ length: deg + 1 }, (_, k) => norm(`coeff(${poly},x,${k})`)));
      if (deg === 1) {
        const x0 = await norm(`-(${co[0]})/(${co[1]})`);
        steps.push({ title: 'Solve for x', blocks: [`${await texOf(co[1])}x = ${await texOf(await norm(`-(${co[0]})`))} ${BS}Rightarrow x = ${color(GREEN, await texOf(x0))}`], text: `x=${x0}` });
      } else if (deg === 2) {
        const [a, b, c] = [co[2], co[1], co[0]];
        const D = await norm(`(${b})^2-4*(${a})*(${c})`), dn = await numOf(D);
        const fac = (await giac(`factor(${poly})`)).trim();
        steps.push({ title: 'The discriminant', note: 'D = b² − 4ac decides the kind of roots: D > 0 two real, D = 0 one repeated, D < 0 complex.', blocks: [`D = ${wrap(await texOf(b))}^{2} - 4(${await texOf(a)})(${await texOf(c)}) = ${await texOf(D)} ${BS}Rightarrow ${text(dn > 0 ? 'two real roots' : dn === 0 ? 'one repeated root' : 'two complex roots')}`], text: `D=${D}` });
        if (!/error/i.test(fac) && /\(/.test(fac) && !/sqrt/.test(fac) && dn >= 0 && Number.isInteger(Math.sqrt(dn)) === true) steps.push({ title: 'Factorise', blocks: [`${await texOf(poly)} = ${await texOf(fac)} = 0`], text: `factorised ${fac}` });
        steps.push({ title: 'The quadratic formula', blocks: [`x = ${BS}frac{-b ${BS}pm ${BS}sqrt{D}}{2a} = ${BS}frac{-(${await texOf(b)}) ${BS}pm ${BS}sqrt{${await texOf(D)}}}{2(${await texOf(a)})}`], text: 'quadratic formula' });
      } else {
        const fac = (await giac(`factor(${poly})`)).trim();
        if (!/error/i.test(fac)) steps.push({ title: 'Factorise', note: 'Use the factor theorem to find a root, divide it out, and continue with the quotient. Then each factor gives its own solutions.', blocks: [`${await texOf(poly)} = ${await texOf(fac)} = 0`], text: `factorised ${fac}` });
      }
      roots = await csolveRoots(poly);
    }

    // ---------- rational
    else if (kind === 'rational') {
      const g = await norm(`normal(${f})`);
      const N = await norm(`numer(${g})`), D = await norm(`denom(${g})`);
      const bad = await csolveRoots(D);
      steps.push({ title: 'Which values of x are not allowed?', note: 'The denominator cannot be 0. These x are excluded from the start.', blocks: [`${await texOf(D)} = 0 ${BS}Rightarrow x = ${await rootsTex(bad)}`, text('x cannot take these values')], text: `excluded ${bad.map((q) => q.s).join(', ')}` });
      steps.push({ title: 'Multiply through by the common denominator', note: 'Put everything over one denominator; an equation is zero when its numerator is zero.', blocks: [`${await texOf(g)} = 0 ${BS}Rightarrow ${await texOf(N)} = 0`], text: `numerator ${N} = 0` });
      const cand = await csolveRoots(N);
      steps.push({ title: 'Solve the numerator', blocks: [`x = ${await rootsTex(cand)}`], text: `candidates ${cand.map((q) => q.s).join(', ')}` });
      roots = cand.filter((q) => !bad.some((b) => b.s === q.s));
      const dropped = cand.filter((q) => bad.some((b) => b.s === q.s));
      steps.push({ title: 'Remove excluded values', blocks: [dropped.length ? `${text('Rejected (makes a denominator 0): ')}x = ${await rootsTex(dropped)}` : text('None of the candidates is excluded.')], text: dropped.length ? 'extraneous removed' : 'none excluded' });
    }

    // ---------- radical (one isolated square root) and modulus
    else if (kind === 'radical' || kind === 'abs') {
      const name = kind === 'radical' ? 'sqrt' : 'abs';
      const sides = [parseGiac(lhs), parseGiac(rhs)];
      let inner = null, other = null;
      for (let k = 0; k < 2; k++) { const t = strip(sides[k]); if (t && t.t === 'call' && t.name === name && !dep(sides[1 - k])) { inner = printGiac(t.args[0]); other = printGiac(sides[1 - k]); } else if (t && t.t === 'call' && t.name === name && dep(sides[1 - k]) && inner === null) { inner = printGiac(t.args[0]); other = printGiac(sides[1 - k]); } }
      if (inner === null) {
        steps.push({ title: 'Solve', note: kind === 'radical' ? 'Isolate the square root, square both sides, solve, and check every answer in the original equation.' : 'Split into the cases where the inside is positive or negative.', blocks: [text('This form is not a single isolated term, so the CAS finds the candidates.')], text: 'general' });
        roots = await csolveRoots(f);
      } else {
        const iT = await texOf(await norm(inner)), oT = await texOf(await norm(other));
        let candEq;
        if (kind === 'radical') {
          steps.push({ title: 'Isolate the square root', blocks: [`${BS}sqrt{${iT}} = ${oT}`], text: `sqrt(${inner}) = ${other}` });
          candEq = await norm(`expand((${inner})-(${other})^2)`);
          steps.push({ title: 'Square both sides', note: 'Squaring can create extra answers (extraneous roots), so every answer must be checked at the end.', blocks: [`${iT} = (${oT})^{2} ${BS}Rightarrow ${await texOf(candEq)} = 0`], text: `${inner} = (${other})^2` });
        } else {
          steps.push({ title: 'Two cases', note: '|A| = B means A = B or A = −B, and B must be at least 0.', blocks: [`${iT} = ${oT}${BS}quad ${text('or')}${BS}quad ${iT} = -(${oT})`], text: `|A|=B cases` });
          candEq = await norm(`expand(((${inner})-(${other}))*((${inner})+(${other})))`);
        }
        const cand = await csolveRoots(candEq);
        steps.push({ title: 'Solve for the candidates', blocks: [`x = ${await rootsTex(cand)}`], text: `candidates ${cand.map((q) => q.s).join(', ')}` });
        const rows = await checkRows(f, lhs, rhs, cand);
        steps.push({ title: 'Test each candidate in the ORIGINAL equation', note: 'Keep only the ones that work.', blocks: rows.length ? [lines(rows.map((q) => q.tex))] : [text('no candidates')], text: rows.map((q) => `${q.s}: ${q.ok}`).join('; ') });
        roots = cand.filter((q, k) => rows[k].ok);
        valid = true;
      }
    }

    // ---------- exponential and logarithmic
    else if (kind === 'exp' || kind === 'log') {
      if (kind === 'log') {
        const args = callsOf(ast, ['ln', 'log', 'log10', 'logb']).map((c) => printGiac(c.args[0]));
        const doms = [];
        for (const a of new Set(args)) doms.push(`${await texOf(await norm(a))} > 0`);
        steps.push({ title: 'The domain', note: 'A logarithm needs a positive argument. Any answer outside the domain is rejected.', blocks: [doms.length ? doms.join(`,${BS}quad `) : ' '], text: `domain ${args.join(', ')} > 0` });
      } else {
        const sides = [parseGiac(lhs), parseGiac(rhs)];
        const ex = sides.findIndex((t) => { const m = strip(t); return m && m.t === 'bin' && m.op === '^' && !dep(m.l) && dep(m.r); });
        if (ex >= 0 && !dep(sides[1 - ex])) {
          const m = strip(sides[ex]), base = printGiac(m.l), expo = printGiac(m.r), c = printGiac(sides[1 - ex]);
          steps.push({ title: 'Take logarithms of both sides', note: 'To bring the power down use ln(aᵏ) = k ln a.', blocks: [`${wrap(await texOf(await norm(expo)))}${BS}ln ${wrap(await texOf(await norm(base)))} = ${BS}ln ${wrap(await texOf(await norm(c)))}`, `${await texOf(await norm(expo))} = ${BS}frac{${BS}ln ${wrap(await texOf(await norm(c)))}}{${BS}ln ${wrap(await texOf(await norm(base)))}}`], text: 'take logs' });
        } else {
          steps.push({ title: 'Method', note: 'Equations with a variable exponent: take logarithms, or when the same power appears twice (for example 4ˣ and 2ˣ) substitute u = 2ˣ and solve the quadratic in u. The CAS finds the solutions below; the Exponentials and logarithms wizard shows the substitution in detail.', blocks: [text('exponential equation')], text: 'exp method' });
        }
      }
      const res = (await giac(`solve(${lhs}=${rhs},x)`)).trim();
      const cand = /error/i.test(res) ? [] : (await Promise.all(listItems(res).filter(Boolean).map(async (q) => { const s = await norm(q.replace(/^x=/, '')); return { s, n: await numOf(s), cx: isCx(s) }; })));
      steps.push({ title: 'Solve', blocks: [`x = ${await rootsTex(cand)} ${cand.filter((q) => !q.cx).length ? BS + 'approx ' + cand.filter((q) => !q.cx).map((q) => r4(q.n)).join(`,${BS}; `) : ''}`], text: `candidates ${cand.map((q) => q.s).join(', ')}` });
      roots = [];
      const rej = [];
      for (const q of cand) { if (q.cx || (await residual(f, q.s)) < 1e-7) roots.push(q); else rej.push(q); }
      if (rej.length) steps.push({ title: 'Reject answers outside the domain', blocks: [`${text('Rejected: ')}x = ${await rootsTex(rej)}`], text: 'rejected' });
      roots.sort((a, b) => (a.cx - b.cx) || ((a.n || 0) - (b.n || 0)));
    }

    // ---------- trigonometric
    else {
      const lo = (v.lo || '').trim() ? await numOf(await norm(E(v.lo))) : (unit === 'deg' ? 0 : 0);
      const hi = (v.hi || '').trim() ? await numOf(await norm(E(v.hi))) : (unit === 'deg' ? 360 : 2 * Math.PI);
      if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) throw new Error('The interval needs two numbers with the first smaller.');
      const toRad = unit === 'deg' ? Math.PI / 180 : 1;
      const [loR, hiR] = [lo * toRad, hi * toRad];
      steps.push({ title: 'The interval', note: 'A trigonometric equation has infinitely many solutions; we find those in the given interval.', blocks: [`${r4(lo)}${unit === 'deg' ? BS + 'circ' : ''} ${BS}le x ${BS}le ${r4(hi)}${unit === 'deg' ? BS + 'circ' : ''}`], text: `interval ${lo} to ${hi}` });
      // polynomial in one trig function?  e.g. 2sin^2 x - sin x - 1 = 0
      let sub = null;
      for (const t of ['sin', 'cos', 'tan']) {
        const g = await norm(`subst(${f},${t}(x)=u)`);
        if (!/(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(g) && /(^|[^A-Za-z_])u([^A-Za-z_]|$)/.test(g)) { sub = { t, g }; break; }
      }
      const us = [];
      if (sub) {
        steps.push({ title: `Let u = ${sub.t} x`, note: 'The equation is a polynomial in one trigonometric function: solve it as an ordinary equation in u.', blocks: [`${await texOf(sub.g)} = 0`], text: `u=${sub.t} x: ${sub.g}=0` });
        const res = (await giac(`solve(${sub.g}=0,u)`)).trim();
        for (const q of /error/i.test(res) ? [] : listItems(res)) { const s = await norm(q.replace(/^u=/, '')); us.push({ s, n: await numOf(s) }); }
        const okU = us.filter((q) => Number.isFinite(q.n) && (sub.t === 'tan' || Math.abs(q.n) <= 1 + 1e-12));
        steps.push({ title: `Solve for ${sub.t} x`, note: sub.t === 'tan' ? '' : 'Remember −1 ≤ sin x ≤ 1 and −1 ≤ cos x ≤ 1: values outside have no solution.', blocks: [`${sub.t === 'sin' ? BS + 'sin' : sub.t === 'cos' ? BS + 'cos' : BS + 'tan'} x = ${(await Promise.all(us.map((q) => texOf(q.s)))).join(`${BS}quad ${text('or')}${BS}quad `)}`, us.length > okU.length ? text('Values outside [−1, 1] are rejected.') : ' '].filter((b) => b.trim()), text: `${sub.t} x = ${us.map((q) => q.s).join(' or ')}` });
      } else {
        steps.push({ title: 'Method', note: 'Isolate the trigonometric function, find the basic (principal) angle with the inverse function, then use symmetry (sin: 180° − α; cos: −α; tan: +180°) and the period to list every solution in the interval.', blocks: [`${await texOf(f)} = 0`], text: 'isolate and use symmetry' });
      }
      const fn = toFunction(f, 'x');
      const found = scanRoots(fn, loR, hiR);
      roots = found.map((n) => ({ s: String(n), n, trig: true }));
      steps.push({ title: 'All the solutions in the interval', note: unit === 'deg' ? 'Basic angle, then the symmetric angles, then add or subtract full periods while staying inside the interval.' : 'Exact values are shown in terms of π when they are recognisable.', blocks: [found.length ? lines(found.map((n) => `x &= ${color(GREEN, angleTex(n, unit))}`)) : text('There is no solution in this interval.')], text: found.length ? found.map((n) => `x=${angleTex(n, unit).replace(/\\circ/g, 'deg')}`).join(', ') : 'no solution in the interval' });
      // check
      const fl = toFunction(lhs, 'x'), fr = toFunction(rhs, 'x');
      steps.push({ title: 'Check by substitution', note: 'Put each answer back into the original equation: both sides must agree.', blocks: found.length ? [lines(found.map((n) => `x = ${angleTex(n, unit)}:${BS}quad ${r4(fl(n))} = ${r4(fr(n))} ${Math.abs(fl(n) - fr(n)) < 1e-6 ? color(GREEN, BS + 'checkmark') : color(ORANGE, BS + 'times')}`))] : [text('nothing to check')], text: 'check' });
      graphLo = loR; graphHi = hiR;
      const ys = []; for (let k = 0; k <= 200; k++) { const y = fl(loR + ((hiR - loR) * k) / 200); if (Number.isFinite(y) && Math.abs(y) < 50) ys.push(y); }
      const yr = fr(0);
      const ymin = Math.min(...ys, Number.isFinite(yr) ? yr : 0), ymax = Math.max(...ys, Number.isFinite(yr) ? yr : 0), ph = Math.max(1, (ymax - ymin) * 0.2);
      steps.push({ title: 'Graph', note: 'Blue: left side. Red: right side. The solutions are where they cross.', blocks: [`${lT} = ${rT}`], widget: plot({ curves: [{ f: fl, color: '#1769c9', label: 'left side' }, { f: fr, color: '#d6342b', label: 'right side' }], points: found.map((n) => ({ p: [n, fr(n)], color: '#e8590c' })), view: { xmin: loR - (hiR - loR) * 0.06, xmax: hiR + (hiR - loR) * 0.06, ymin: ymin - ph, ymax: ymax + ph } }), text: 'graph' });
      return steps;
    }

    // ---------- answers, check and graph (algebraic types)
    const real = roots.filter((q) => !q.cx), cxr = roots.filter((q) => q.cx);
    steps.push({
      title: 'The solutions', blocks: [roots.length ? `x = ${color(GREEN, await rootsTex(roots))}${real.some((q) => !/^-?\d+$/.test(q.s)) ? `${BS}quad ${BS}approx ${real.map((q) => r4(q.n)).join(`,${BS}; `)}` : ''}` : text('There is no solution.'), cxr.length ? text(`${cxr.length} complex (non-real) solution${cxr.length > 1 ? 's' : ''}`) : ' '].filter((b) => b.trim()),
      text: roots.length ? `x = ${roots.map((q) => q.s).join(', ')}` : 'no solution',
    });
    if (roots.length && valid === null) {
      const rows = await checkRows(f, lhs, rhs, roots);
      steps.push({ title: 'Check by substitution', note: 'Put each answer into both sides of the original equation.', blocks: [lines(rows.map((q) => q.tex))], text: rows.every((q) => q.ok) ? 'all answers check' : 'a check failed' });
    }
    // graph: left and right sides, intersection marked
    try {
      const fl = toFunction(lhs, 'x'), fr = toFunction(rhs, 'x');
      const ns = real.map((q) => q.n);
      const c = ns.length ? (Math.min(...ns) + Math.max(...ns)) / 2 : 0, w = Math.max(ns.length ? (Math.max(...ns) - Math.min(...ns)) / 2 + 2 : 5, 3);
      graphLo = c - w; graphHi = c + w;
      const ys = []; for (let k = 0; k <= 160; k++) for (const q of [fl, fr]) { const y = q(graphLo + ((graphHi - graphLo) * k) / 160); if (Number.isFinite(y) && Math.abs(y) < 200) ys.push(y); }
      ns.forEach((n) => { const y = fl(n); if (Number.isFinite(y)) ys.push(y); });
      ys.sort((p, q) => p - q);
      const lo = ys.length ? ys[Math.floor(ys.length * 0.04)] : -5, hi = ys.length ? ys[Math.floor(ys.length * 0.96)] : 5, ph = Math.max(1, (hi - lo) * 0.25);
      steps.push({ title: 'Graph', note: 'Blue: left side. Red: right side. The solutions are the x-values where the curves meet.', blocks: [`${lT} = ${rT}`], widget: plot({ curves: [{ f: fl, color: '#1769c9', label: 'left side' }, { f: fr, color: '#d6342b', label: 'right side' }], points: real.map((q) => ({ p: [q.n, fl(q.n)], label: `x = ${r4(q.n)}`, color: '#e8590c' })), view: { xmin: graphLo, xmax: graphHi, ymin: lo - ph, ymax: hi + ph } }), text: 'graph' });
    } catch { /* graph is optional */ }
    void KIND; void BLUE; void PURPLE;
    return steps;
  });
}

export const SPECS = {
  solveeq: {
    title: 'Solve an equation',
    intro: 'Linear, quadratic, higher polynomial, rational, square-root, modulus, exponential, logarithmic and trigonometric equations in x, with the working, a check of every answer and a graph.',
    fields: [
      expr('eq', 'Equation  (in x)', 'x^2 - 5x + 6 = 0', 'e.g. 2x + 3 = 11,  (x + 1)/(x − 2) = 3,  sqrt(x + 3) = x − 3,  2 sin x = 1'),
      opt(sel('unit', 'Angles in  (trigonometric equations)', [['deg', 'degrees'], ['rad', 'radians']], 'deg')),
      opt(expr('lo', 'Interval from  (trigonometric only)', '0', 'default 0 to 360° (or 0 to 2π)')),
      opt(expr('hi', 'Interval to', '360')),
    ],
    example: { eq: 'x^2-5*x+6=0' },
    build: solveEq,
  },
};

export const TESTS = [
  ['solveeq', { eq: '2*x+3=11' }], ['solveeq', { eq: 'x^2-5*x+6=0' }], ['solveeq', { eq: 'x^2+2*x+5=0' }], ['solveeq', { eq: 'x^3-6*x^2+11*x-6=0' }], ['solveeq', { eq: 'x^2=2' }],
  ['solveeq', { eq: '(x+1)/(x-2)=3' }], ['solveeq', { eq: 'x/(x-1)=2/(x+1)' }], ['solveeq', { eq: '1/x+1/(x-1)=3/2' }],
  ['solveeq', { eq: 'sqrt(x+3)=x-3' }], ['solveeq', { eq: 'abs(2*x-1)=5' }], ['solveeq', { eq: 'abs(x-1)=2*x+3' }],
  ['solveeq', { eq: '2^x=7' }], ['solveeq', { eq: 'ln(x)+ln(x-2)=ln(3)' }], ['solveeq', { eq: '4^x-3*2^x+2=0' }],
  ['solveeq', { eq: '2*sin(x)=1', unit: 'deg' }], ['solveeq', { eq: '2*cos(x)^2-cos(x)-1=0', unit: 'deg' }], ['solveeq', { eq: 'tan(x)=2', unit: 'deg', lo: '0', hi: '360' }], ['solveeq', { eq: 'sin(x)=1/2', unit: 'rad', lo: '0', hi: '2*pi' }], ['solveeq', { eq: 'cos(2*x)=1/2', unit: 'deg' }], ['solveeq', { eq: 'sin(x)=2', unit: 'deg' }],
];

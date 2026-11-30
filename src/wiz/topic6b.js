// Topic 6 (continued): vector products and projections, distances, position of two lines, a line and a plane,
// two planes. Every wizard ends with a 3D graph when the numbers are plain numbers.
import {
  BS, GREEN, ORANGE, BLUE, PURPLE, color, text, wrap, isZ, E, giac, norm, texOf, expr, vec3, sel, opt, lines, col3, numOf, parseVec, parsePlane, inRadians,
} from './common.js';
import { createGraph3D } from '../graph3d.js';

const T3 = (c) => Promise.all(c.map(texOf));
const dotG = (p, q) => norm(`(${p[0]})*(${q[0]})+(${p[1]})*(${q[1]})+(${p[2]})*(${q[2]})`);
const crossG = (p, q) => Promise.all([[1, 2], [2, 0], [0, 1]].map(([i, j]) => norm(`(${p[i]})*(${q[j]})-(${p[j]})*(${q[i]})`)));
const subG = (p, q) => Promise.all(p.map((x, i) => norm(`(${x})-(${q[i]})`)));
const addG = (p, q) => Promise.all(p.map((x, i) => norm(`(${x})+(${q[i]})`)));
const scaleG = (k, p) => Promise.all(p.map((x) => norm(`(${k})*(${x})`)));
const nums = (v) => Promise.all(v.map(numOf));
const finite = (arr) => arr.every((x) => x.every(Number.isFinite));
const r2 = (x) => Math.round(x * 100) / 100;
const pt = (p) => `(${p.map(r2).join(', ')})`;
const lenG = (p) => norm(`sqrt((${p[0]})^2+(${p[1]})^2+(${p[2]})^2)`);
const ang = async (c) => `${r2((Math.acos(Math.min(1, Math.max(-1, c))) * 180) / Math.PI)}`;
const widget = (scene) => (box) => { createGraph3D(box).setScene(scene); };
const cdot = (a, b) => `${a}${BS}cdot ${b}`;
const sum3 = (a, b) => `${wrap(a[0])}${BS}cdot ${wrap(b[0])} + ${wrap(a[1])}${BS}cdot ${wrap(b[1])} + ${wrap(a[2])}${BS}cdot ${wrap(b[2])}`;

// ---- vector products, projection, triple product -------------------------------------------------------------------------
async function vecOps(v) {
  const what = v.what || 'dot';
  const a = await parseVec(v.a), b = await parseVec(v.b);
  const [aT, bT] = await Promise.all([T3(a), T3(b)]);
  const steps = [];
  steps.push({ title: 'The vectors', blocks: [`${BS}mathbf{a} = ${col3(aT)},${BS}quad ${BS}mathbf{b} = ${col3(bT)}`], text: `a=(${a.join(', ')}), b=(${b.join(', ')})` });
  const la = await lenG(a), lb = await lenG(b), dot = await dotG(a, b);
  const [laT, lbT, dotT] = await Promise.all([la, lb, dot].map(texOf));
  let scene = null;
  if (what === 'dot') {
    steps.push({ title: 'The scalar (dot) product', note: 'a · b = a₁b₁ + a₂b₂ + a₃b₃, a single number.', blocks: [`${BS}mathbf{a}${BS}cdot ${BS}mathbf{b} = ${sum3(aT, bT)} = ${color(GREEN, dotT)}`], text: `a.b=${dot}` });
    steps.push({ title: 'The lengths', blocks: [`|${BS}mathbf{a}| = ${laT},${BS}quad |${BS}mathbf{b}| = ${lbT}`], text: `|a|=${la}, |b|=${lb}` });
    if (isZ(la) || isZ(lb)) throw new Error('The angle needs two non-zero vectors.');
    const c = await norm(`(${dot})/((${la})*(${lb}))`);
    const cn = await numOf(c);
    steps.push({ title: 'The angle between the vectors', note: 'cos θ = a·b / (|a||b|). The angle is acute when a·b > 0, a right angle when a·b = 0 and obtuse when a·b < 0.', blocks: [`${BS}cos ${BS}theta = ${BS}frac{${dotT}}{${wrap(laT)}${BS}cdot ${wrap(lbT)}} = ${await texOf(c)}`, `${BS}theta = ${color(GREEN, `${await ang(cn)}^{${BS}circ}`)}`, isZ(dot) ? text('a · b = 0, so the vectors are perpendicular') : ' '].filter((x) => x.trim()), text: `theta=${await ang(cn)} degrees` });
    scene = { vectors: [{ from: [0, 0, 0], to: await nums(a), color: BLUE, label: 'a' }, { from: [0, 0, 0], to: await nums(b), color: ORANGE, label: 'b' }] };
  } else if (what === 'cross') {
    const n = await crossG(a, b), nT = await T3(n);
    const ex = [`${wrap(aT[1])}${BS}cdot ${wrap(bT[2])} - ${wrap(aT[2])}${BS}cdot ${wrap(bT[1])}`, `${wrap(aT[2])}${BS}cdot ${wrap(bT[0])} - ${wrap(aT[0])}${BS}cdot ${wrap(bT[2])}`, `${wrap(aT[0])}${BS}cdot ${wrap(bT[1])} - ${wrap(aT[1])}${BS}cdot ${wrap(bT[0])}`];
    steps.push({ title: 'The vector (cross) product', note: 'a × b = (a₂b₃ − a₃b₂, a₃b₁ − a₁b₃, a₁b₂ − a₂b₁). It is perpendicular to both a and b.', blocks: [`${BS}mathbf{a}${BS}times ${BS}mathbf{b} = ${col3(ex)} = ${color(GREEN, col3(nT))}`], text: `axb=(${n.join(', ')})` });
    const d1 = await dotG(n, a), d2 = await dotG(n, b);
    steps.push({ title: 'Check that it is perpendicular to both', blocks: [`(${BS}mathbf{a}${BS}times ${BS}mathbf{b})${BS}cdot ${BS}mathbf{a} = ${await texOf(d1)},${BS}quad (${BS}mathbf{a}${BS}times ${BS}mathbf{b})${BS}cdot ${BS}mathbf{b} = ${await texOf(d2)} ${isZ(d1) && isZ(d2) ? color(GREEN, BS + 'checkmark') : ''}`], text: isZ(d1) && isZ(d2) ? 'perpendicular' : 'not perpendicular?' });
    const area = await lenG(n);
    steps.push({ title: 'Areas', note: '|a × b| is the area of the parallelogram with sides a and b; the triangle is half of it.', blocks: [`|${BS}mathbf{a}${BS}times ${BS}mathbf{b}| = ${color(GREEN, await texOf(area))} ${BS}quad ${text('(parallelogram)')},${BS}quad ${BS}frac{1}{2}|${BS}mathbf{a}${BS}times ${BS}mathbf{b}| = ${color(GREEN, await texOf(await norm(`(${area})/2`)))} ${BS}quad ${text('(triangle)')}`], text: `parallelogram area ${area}` });
    scene = { vectors: [{ from: [0, 0, 0], to: await nums(a), color: BLUE, label: 'a' }, { from: [0, 0, 0], to: await nums(b), color: ORANGE, label: 'b' }, { from: [0, 0, 0], to: await nums(n), color: PURPLE, label: 'a×b' }] };
  } else if (what === 'proj') {
    if (isZ(await dotG(b, b))) throw new Error('b must not be the zero vector.');
    const bb = await dotG(b, b), k = await norm(`(${dot})/(${bb})`);
    const p = await scaleG(k, b), perp = await subG(a, p);
    steps.push({ title: 'The projection of a onto b', note: 'proj_b a = (a·b / b·b) b is the part of a that lies along b.', blocks: [`${BS}text{proj}_{${BS}mathbf{b}}${BS}mathbf{a} = ${BS}frac{${BS}mathbf{a}${BS}cdot ${BS}mathbf{b}}{${BS}mathbf{b}${BS}cdot ${BS}mathbf{b}}${BS}mathbf{b} = ${BS}frac{${dotT}}{${await texOf(bb)}}${col3(bT)} = ${color(GREEN, col3(await T3(p)))}`], text: `proj=(${p.join(', ')})` });
    steps.push({ title: 'The scalar component and the perpendicular part', blocks: [`${BS}text{scalar component} = ${BS}frac{${BS}mathbf{a}${BS}cdot ${BS}mathbf{b}}{|${BS}mathbf{b}|} = ${await texOf(await norm(`(${dot})/(${lb})`))}`, `${BS}mathbf{a} - ${BS}text{proj} = ${col3(await T3(perp))}`], text: 'perpendicular part' });
    scene = { vectors: [{ from: [0, 0, 0], to: await nums(a), color: BLUE, label: 'a' }, { from: [0, 0, 0], to: await nums(b), color: ORANGE, label: 'b' }, { from: [0, 0, 0], to: await nums(p), color: GREEN, label: 'proj' }, { from: await nums(p), to: await nums(a), color: '#999', dash: true, noHead: true }] };
  } else {
    const c = await parseVec(v.c || '');
    const cT = await T3(c), bc = await crossG(b, c), tri = await dotG(a, bc);
    steps.push({ title: 'The scalar triple product  a · (b × c)', note: '|a · (b × c)| is the volume of the parallelepiped with edges a, b, c.', blocks: [`${BS}mathbf{c} = ${col3(cT)}`, `${BS}mathbf{b}${BS}times ${BS}mathbf{c} = ${col3(await T3(bc))}`, `${BS}mathbf{a}${BS}cdot(${BS}mathbf{b}${BS}times ${BS}mathbf{c}) = ${color(GREEN, await texOf(tri))}`], text: `triple=${tri}` });
    steps.push({ title: 'Volume', blocks: [`V = |${await texOf(tri)}| = ${color(GREEN, await texOf(await norm(`abs(${tri})`)))},${BS}quad ${isZ(tri) ? text('0 means a, b, c are in one plane') : ' '}`.replace(/,\\quad\s*$/, '')], text: `volume ${await norm(`abs(${tri})`)}` });
    scene = { vectors: [{ from: [0, 0, 0], to: await nums(a), color: BLUE, label: 'a' }, { from: [0, 0, 0], to: await nums(b), color: ORANGE, label: 'b' }, { from: [0, 0, 0], to: await nums(c), color: GREEN, label: 'c' }] };
  }
  if (scene && finite([...scene.vectors.map((q) => q.to)])) steps.push({ title: '3D graph', note: 'Drag to rotate, scroll or pinch to zoom.', blocks: [`${BS}mathbf{a} = ${col3(aT)},${BS}quad ${BS}mathbf{b} = ${col3(bT)}`], widget: widget(scene), text: '3D graph' });
  return steps;
}

// ---- distances ----------------------------------------------------------------------------------------------------------------------
async function distance(v) {
  const kind = v.kind || 'pl';
  const P = await parseVec(v.p);
  const steps = [];
  const PT = await T3(P);
  if (kind === 'pl') {
    const A = await parseVec(v.a), b = await parseVec(v.b);
    if (b.every(isZ)) throw new Error('The direction vector must not be zero.');
    const [AT, bT] = await Promise.all([T3(A), T3(b)]);
    steps.push({ title: 'The point and the line', blocks: [`P = ${col3(PT)},${BS}quad ${BS}mathbf{r} = ${col3(AT)} + ${BS}lambda ${col3(bT)}`], text: `P=(${P.join(', ')}), line through (${A.join(', ')}) direction (${b.join(', ')})` });
    const AP = await subG(P, A), cr = await crossG(AP, b), lcr = await lenG(cr), lb = await lenG(b);
    steps.push({ title: 'The vector from A to P and the cross product', note: 'The distance is |AP × b| ÷ |b|: the area of the parallelogram divided by its base.', blocks: [`${BS}overrightarrow{AP} = ${col3(await T3(AP))}`, `${BS}overrightarrow{AP}${BS}times ${BS}mathbf{b} = ${col3(await T3(cr))},${BS}quad |${BS}overrightarrow{AP}${BS}times ${BS}mathbf{b}| = ${await texOf(lcr)}`, `|${BS}mathbf{b}| = ${await texOf(lb)}`], text: 'AP x b' });
    const d = await norm(`(${lcr})/(${lb})`);
    steps.push({ title: 'The distance', blocks: [`d = ${BS}frac{|${BS}overrightarrow{AP}${BS}times ${BS}mathbf{b}|}{|${BS}mathbf{b}|} = ${BS}frac{${await texOf(lcr)}}{${await texOf(lb)}} = ${color(GREEN, await texOf(d))} ${BS}approx ${r2(await numOf(d))}`], text: `distance=${d}` });
    const lam = await norm(`(${await dotG(AP, b)})/(${await dotG(b, b)})`);
    const F = await addG(A, await scaleG(lam, b));
    steps.push({ title: 'The foot of the perpendicular', note: 'The foot F is the point of the line closest to P: put λ = (AP·b)/(b·b).', blocks: [`${BS}lambda = ${BS}frac{${BS}overrightarrow{AP}${BS}cdot ${BS}mathbf{b}}{${BS}mathbf{b}${BS}cdot ${BS}mathbf{b}} = ${await texOf(lam)} ${BS}Rightarrow F = ${col3(await T3(F))}`], text: `F=(${F.join(', ')})` });
    const [an, bn, pn, fn] = await Promise.all([nums(A), nums(b), nums(P), nums(F)]);
    if (finite([an, bn, pn, fn])) steps.push({ title: '3D graph', note: 'The dashed segment is the shortest distance, drawn from P to the foot F.', blocks: [`d = ${await texOf(d)}`], widget: widget({ lines: [{ a: an, b: bn, color: BLUE, label: 'line' }], points: [{ p: pn, label: `P${pt(pn)}`, color: ORANGE }, { p: fn, label: `F${pt(fn)}`, color: GREEN }], vectors: [{ from: pn, to: fn, color: '#d6342b', dash: true, noHead: true }] }), text: '3D graph' });
    return steps;
  }
  if (kind === 'pp') {
    const pl = await parsePlane(E(v.eq || ''));
    const n = pl.n, d0 = pl.d;
    if (n.every(isZ)) throw new Error('The equation needs x, y or z in it.');
    const nT = await T3(n);
    steps.push({ title: 'The point and the plane', blocks: [`P = ${col3(PT)},${BS}quad ${BS}mathbf{r}${BS}cdot ${col3(nT)} = ${await texOf(d0)}`], text: `P=(${P.join(', ')}), plane n=(${n.join(', ')}), d=${d0}` });
    const nP = await dotG(n, P), ln = await lenG(n), num = await norm(`(${nP})-(${d0})`);
    steps.push({ title: 'Substitute P into  n · r − d', note: 'The distance from P to the plane is |n · p − d| ÷ |n|.', blocks: [`${BS}mathbf{n}${BS}cdot ${BS}mathbf{p} - d = ${sum3(nT, PT)} - ${wrap(await texOf(d0))} = ${await texOf(num)}`, `|${BS}mathbf{n}| = ${await texOf(ln)}`], text: `n.p-d = ${num}` });
    const dist = await norm(`abs(${num})/(${ln})`);
    steps.push({ title: 'The distance', blocks: [`d = ${BS}frac{|${await texOf(num)}|}{${await texOf(ln)}} = ${color(GREEN, await texOf(dist))} ${BS}approx ${r2(await numOf(dist))}`], text: `distance=${dist}` });
    const nn = await dotG(n, n), k = await norm(`(${num})/(${nn})`);
    const F = await subG(P, await scaleG(k, n));
    steps.push({ title: 'The foot of the perpendicular', note: 'Move from P along the normal to the plane: F = P − ((n·p − d)/|n|²) n.', blocks: [`F = ${col3(PT)} - ${BS}frac{${await texOf(num)}}{${await texOf(nn)}}${col3(nT)} = ${color(GREEN, col3(await T3(F)))}`], text: `F=(${F.join(', ')})` });
    const [nnum, dn, pn, fn] = await Promise.all([nums(n), numOf(d0), nums(P), nums(F)]);
    if (finite([nnum, pn, fn]) && Number.isFinite(dn)) steps.push({ title: '3D graph', note: 'The dashed segment is the shortest distance from P to the plane.', blocks: [`d = ${await texOf(dist)}`], widget: widget({ planes: [{ n: nnum, d: dn, color: PURPLE, label: 'plane' }], points: [{ p: pn, label: `P${pt(pn)}`, color: ORANGE }, { p: fn, label: `F${pt(fn)}`, color: GREEN }], vectors: [{ from: pn, to: fn, color: '#d6342b', dash: true, noHead: true }] }), text: '3D graph' });
    return steps;
  }
  // two lines
  const a1 = await parseVec(v.a), b1 = await parseVec(v.b), a2 = await parseVec(v.a2), b2 = await parseVec(v.b2);
  steps.push({ title: 'The two lines', blocks: [`l_{1}: ${BS}mathbf{r} = ${col3(await T3(a1))} + ${BS}lambda ${col3(await T3(b1))}`, `l_{2}: ${BS}mathbf{r} = ${col3(await T3(a2))} + ${BS}mu ${col3(await T3(b2))}`], text: 'two lines' });
  const n = await crossG(b1, b2), ln = await lenG(n), ab = await subG(a2, a1);
  const parallel = isZ(ln);
  if (parallel) {
    const cr = await crossG(ab, b1), d = await norm(`(${await lenG(cr)})/(${await lenG(b1)})`);
    steps.push({ title: 'The lines are parallel', note: 'b₁ × b₂ = 0. The distance between parallel lines is |A₁A₂ × b| ÷ |b|.', blocks: [`${BS}overrightarrow{A_{1}A_{2}} = ${col3(await T3(ab))},${BS}quad d = ${BS}frac{|${BS}overrightarrow{A_{1}A_{2}}${BS}times ${BS}mathbf{b}_{1}|}{|${BS}mathbf{b}_{1}|} = ${color(GREEN, await texOf(d))}`], text: `distance=${d}` });
  } else {
    const nT = await T3(n), num = await dotG(ab, n), d = await norm(`abs(${num})/(${ln})`);
    steps.push({ title: 'A vector perpendicular to both lines', note: 'n = b₁ × b₂ is perpendicular to both directions.', blocks: [`${BS}mathbf{n} = ${BS}mathbf{b}_{1}${BS}times ${BS}mathbf{b}_{2} = ${col3(nT)},${BS}quad |${BS}mathbf{n}| = ${await texOf(ln)}`], text: `n=(${n.join(', ')})` });
    steps.push({ title: 'The shortest distance', note: 'Project A₁A₂ onto n: d = |A₁A₂ · n| ÷ |n|.', blocks: [`${BS}overrightarrow{A_{1}A_{2}} = ${col3(await T3(ab))}`, `d = ${BS}frac{|${BS}overrightarrow{A_{1}A_{2}}${BS}cdot ${BS}mathbf{n}|}{|${BS}mathbf{n}|} = ${BS}frac{|${await texOf(num)}|}{${await texOf(ln)}} = ${color(GREEN, await texOf(d))} ${BS}approx ${r2(await numOf(d))}`], text: `distance=${d}` });
  }
  const [x1, y1, x2, y2] = await Promise.all([a1, b1, a2, b2].map(nums));
  if (finite([x1, y1, x2, y2])) steps.push({ title: '3D graph', blocks: [text(parallel ? 'two parallel lines' : 'two skew lines')], widget: widget({ lines: [{ a: x1, b: y1, color: BLUE, label: 'l₁' }, { a: x2, b: y2, color: ORANGE, label: 'l₂' }] }), text: '3D graph' });
  return steps;
}

// ---- position of two lines --------------------------------------------------------------------------------------------------------------------
async function lineRel(v) {
  const a1 = await parseVec(v.a1), b1 = await parseVec(v.b1), a2 = await parseVec(v.a2), b2 = await parseVec(v.b2);
  const steps = [];
  const [a1T, b1T, a2T, b2T] = await Promise.all([a1, b1, a2, b2].map(T3));
  steps.push({ title: 'The two lines', blocks: [`l_{1}: ${BS}mathbf{r} = ${col3(a1T)} + ${BS}lambda ${col3(b1T)}`, `l_{2}: ${BS}mathbf{r} = ${col3(a2T)} + ${BS}mu ${col3(b2T)}`], text: `l1: (${a1.join(',')}) + λ(${b1.join(',')}); l2: (${a2.join(',')}) + μ(${b2.join(',')})` });
  const c = await crossG(b1, b2), ab = await subG(a2, a1);
  const parallel = isZ(await lenG(c));
  steps.push({ title: 'Are the directions parallel?', note: 'Two lines are parallel when their direction vectors are multiples of each other (b₁ × b₂ = 0).', blocks: [`${BS}mathbf{b}_{1}${BS}times ${BS}mathbf{b}_{2} = ${col3(await T3(c))} ${BS}Rightarrow ${text(parallel ? 'parallel' : 'not parallel')}`], text: parallel ? 'parallel' : 'not parallel' });
  let relation = '', point = null;
  if (parallel) {
    const off = await crossG(ab, b1);
    if (isZ(await lenG(off))) relation = 'The lines are the same line (coincident).';
    else relation = `The lines are parallel and distinct, ${r2(await numOf(await norm(`(${await lenG(off)})/(${await lenG(b1)})`)))} apart.`;
    steps.push({ title: 'Is a point of l₂ on l₁?', note: 'If A₂ − A₁ is also a multiple of b₁ the lines coincide.', blocks: [`${BS}overrightarrow{A_{1}A_{2}} = ${col3(await T3(ab))},${BS}quad ${BS}overrightarrow{A_{1}A_{2}}${BS}times ${BS}mathbf{b}_{1} = ${col3(await T3(off))}`, text(relation)], text: relation });
  } else {
    const eqs = [0, 1, 2].map((i) => `(${a1[i]})+L*(${b1[i]})=(${a2[i]})+M*(${b2[i]})`);
    steps.push({ title: 'Equate the components', note: 'A common point needs a value of λ and a value of μ that satisfy all three component equations.', blocks: [lines(await Promise.all([0, 1, 2].map(async (i) => `${'xyz'[i]}: ${await texOf(await norm(`(${a1[i]})+t*(${b1[i]})`))
      .then((q) => q.replace(/(?<![A-Za-z\\])t(?![A-Za-z])/g, `${BS}lambda `))} &= ${(await texOf(await norm(`(${a2[i]})+t*(${b2[i]})`))).replace(/(?<![A-Za-z\\])t(?![A-Za-z])/g, `${BS}mu `)}`)))], text: eqs.join('; ') });
    // solve using two equations that are independent, then test the third
    let sol = null;
    for (const [i, j, k] of [[0, 1, 2], [0, 2, 1], [1, 2, 0]]) {
      const s = (await giac(`solve([${eqs[i]},${eqs[j]}],[L,M])`)).trim();
      const m = s.match(/\[\[(.+),(.+)\]\]/);
      if (m) { sol = { L: await norm(m[1]), M: await norm(m[2]), third: k, used: [i, j] }; break; }
    }
    if (!sol) throw new Error('Could not solve for λ and μ.');
    steps.push({ title: 'Solve two of the equations', blocks: [`${BS}lambda = ${await texOf(sol.L)},${BS}quad ${BS}mu = ${await texOf(sol.M)}`], text: `L=${sol.L}, M=${sol.M}` });
    const lhs = await norm(`(${a1[sol.third]})+(${sol.L})*(${b1[sol.third]})`), rhs = await norm(`(${a2[sol.third]})+(${sol.M})*(${b2[sol.third]})`);
    const consistent = lhs === rhs || isZ(await norm(`(${lhs})-(${rhs})`));
    steps.push({ title: `Test the ${'xyz'[sol.third]}-equation`, note: 'If the values also satisfy the remaining equation the lines meet; if not they are skew (they do not meet and are not parallel).', blocks: [`${'xyz'[sol.third]}: ${await texOf(lhs)} ${consistent ? '=' : BS + 'neq'} ${await texOf(rhs)} ${BS}Rightarrow ${text(consistent ? 'consistent' : 'not consistent')}`], text: consistent ? 'consistent' : 'not consistent' });
    if (consistent) { point = await addG(a1, await scaleG(sol.L, b1)); relation = `The lines intersect at (${point.join(', ')}).`; steps.push({ title: 'The point of intersection', blocks: [`${BS}mathbf{r} = ${col3(a1T)} + ${wrap(await texOf(sol.L))}${col3(b1T)} = ${color(GREEN, col3(await T3(point)))}`], text: relation }); }
    else { relation = 'The lines are skew: they do not meet and are not parallel.'; steps.push({ title: 'Conclusion', blocks: [text(relation)], text: relation }); }
  }
  const dot = await dotG(b1, b2), l1 = await lenG(b1), l2 = await lenG(b2);
  const cn = await numOf(`abs(${dot})/((${l1})*(${l2}))`);
  steps.push({ title: 'The angle between the lines', note: 'cos θ = |b₁ · b₂| ÷ (|b₁||b₂|), the acute (or right) angle.', blocks: [`${BS}cos ${BS}theta = ${BS}frac{|${await texOf(dot)}|}{${wrap(await texOf(l1))}${BS}cdot ${wrap(await texOf(l2))}} = ${r2(cn)} ${BS}Rightarrow ${BS}theta = ${color(GREEN, `${await ang(cn)}^{${BS}circ}`)}`], text: `angle ${await ang(cn)} degrees` });
  const [x1, y1, x2, y2] = await Promise.all([a1, b1, a2, b2].map(nums));
  if (finite([x1, y1, x2, y2])) {
    const sc = { lines: [{ a: x1, b: y1, color: BLUE, label: 'l₁' }, { a: x2, b: y2, color: ORANGE, label: 'l₂' }], points: [] };
    if (point) sc.points.push({ p: await nums(point), label: `(${(await nums(point)).map(r2).join(', ')})`, color: '#d6342b' });
    steps.push({ title: '3D graph', blocks: [text(relation)], widget: widget(sc), text: '3D graph' });
  }
  return steps;
}

// ---- a line and a plane --------------------------------------------------------------------------------------------------------------------------
async function linePlane(v) {
  const a = await parseVec(v.a), b = await parseVec(v.b), pl = await parsePlane(E(v.eq || ''));
  const n = pl.n, d = pl.d;
  if (n.every(isZ)) throw new Error('The equation needs x, y or z in it.');
  const [aT, bT, nT] = await Promise.all([a, b, n].map(T3));
  const steps = [];
  steps.push({ title: 'The line and the plane', blocks: [`${BS}mathbf{r} = ${col3(aT)} + ${BS}lambda ${col3(bT)}`, `${BS}mathbf{r}${BS}cdot ${col3(nT)} = ${await texOf(d)}`], text: `line (${a.join(',')}) + λ(${b.join(',')}); plane n=(${n.join(',')}), d=${d}` });
  const bn = await dotG(b, n), an = await dotG(a, n);
  steps.push({ title: 'Compare the direction with the normal', note: 'If b · n = 0 the line is parallel to the plane (or lies in it).', blocks: [`${BS}mathbf{b}${BS}cdot ${BS}mathbf{n} = ${sum3(bT, nT)} = ${await texOf(bn)}`], text: `b.n=${bn}` });
  let conclusion = '', point = null;
  if (isZ(bn)) {
    const diff = await norm(`(${an})-(${d})`);
    const inPlane = isZ(diff);
    conclusion = inPlane ? 'a · n = d as well, so the line lies in the plane.' : `a · n ≠ d, so the line is parallel to the plane and does not meet it. Distance ${r2(await numOf(await norm(`abs(${diff})/(${await lenG(n)})`)))}.`;
    steps.push({ title: 'Is the point A on the plane?', blocks: [`${BS}mathbf{a}${BS}cdot ${BS}mathbf{n} = ${await texOf(an)}${BS}quad ${text('and d = ')}${await texOf(d)}`, text(conclusion)], text: conclusion });
  } else {
    const lam = await norm(`((${d})-(${an}))/(${bn})`);
    steps.push({ title: 'Substitute the line into the plane', note: '(a + λb) · n = d  gives  a·n + λ(b·n) = d.', blocks: [`${await texOf(an)} + ${BS}lambda ${wrap(await texOf(bn))} = ${await texOf(d)} ${BS}Rightarrow ${BS}lambda = ${color(GREEN, await texOf(lam))}`], text: `lambda=${lam}` });
    point = await addG(a, await scaleG(lam, b));
    steps.push({ title: 'The point of intersection', blocks: [`${BS}mathbf{r} = ${col3(aT)} + ${wrap(await texOf(lam))}${col3(bT)} = ${color(GREEN, col3(await T3(point)))}`], text: `point (${point.join(', ')})` });
    conclusion = `The line meets the plane at (${point.join(', ')}).`;
  }
  const sinT = await numOf(`abs(${bn})/((${await lenG(b)})*(${await lenG(n)}))`);
  steps.push({ title: 'The angle between the line and the plane', note: 'The angle θ between a line and a plane satisfies sin θ = |b · n| ÷ (|b||n|) (the angle between the line and the normal is 90° − θ).', blocks: [`${BS}sin ${BS}theta = ${BS}frac{|${await texOf(bn)}|}{|${BS}mathbf{b}||${BS}mathbf{n}|} = ${r2(sinT)} ${BS}Rightarrow ${BS}theta = ${color(GREEN, `${r2((Math.asin(Math.min(1, sinT)) * 180) / Math.PI)}^{${BS}circ}`)}`], text: `angle ${r2((Math.asin(Math.min(1, sinT)) * 180) / Math.PI)} degrees` });
  const [an2, bn2, nn, dn] = await Promise.all([nums(a), nums(b), nums(n), numOf(d)]);
  if (finite([an2, bn2, nn]) && Number.isFinite(dn)) {
    const sc = { lines: [{ a: an2, b: bn2, color: BLUE, label: 'line' }], planes: [{ n: nn, d: dn, color: PURPLE, label: 'plane' }], points: [] };
    if (point) sc.points.push({ p: await nums(point), label: `(${(await nums(point)).map(r2).join(', ')})`, color: '#d6342b' });
    steps.push({ title: '3D graph', blocks: [text(conclusion)], widget: widget(sc), text: '3D graph' });
  }
  return steps;
}

// ---- two planes -----------------------------------------------------------------------------------------------------------------------------------------
async function planePlane(v) {
  const p1 = await parsePlane(E(v.e1 || '')), p2 = await parsePlane(E(v.e2 || ''));
  const [n1T, n2T] = await Promise.all([p1.n, p2.n].map(T3));
  const steps = [];
  steps.push({ title: 'The two planes', blocks: [`${BS}mathbf{r}${BS}cdot ${col3(n1T)} = ${await texOf(p1.d)}`, `${BS}mathbf{r}${BS}cdot ${col3(n2T)} = ${await texOf(p2.d)}`], text: `n1=(${p1.n.join(',')}), d1=${p1.d}; n2=(${p2.n.join(',')}), d2=${p2.d}` });
  const dir = await crossG(p1.n, p2.n), parallel = isZ(await lenG(dir));
  const dot = await dotG(p1.n, p2.n), l1 = await lenG(p1.n), l2 = await lenG(p2.n);
  let relation = '', line = null;
  const cn = await numOf(`abs(${dot})/((${l1})*(${l2}))`);
  steps.push({ title: 'The angle between the planes', note: 'The angle between two planes equals the angle between their normals: cos θ = |n₁ · n₂| ÷ (|n₁||n₂|).', blocks: [`${BS}cos ${BS}theta = ${BS}frac{|${await texOf(dot)}|}{${wrap(await texOf(l1))}${BS}cdot ${wrap(await texOf(l2))}} = ${r2(cn)} ${BS}Rightarrow ${BS}theta = ${color(GREEN, `${await ang(cn)}^{${BS}circ}`)}`], text: `angle ${await ang(cn)} degrees` });
  if (parallel) {
    const k = await norm(`(${p2.n[0]})/(${p1.n[0] === '0' ? (p1.n[1] === '0' ? p1.n[2] : p1.n[1]) : p1.n[0]})`);
    void k;
    const d1 = await norm(`(${p1.d})/(${l1})`), d2 = await norm(`((${p2.d})/(${l2}))*sign(${dot})`);
    const dd = await norm(`abs((${d1})-(${d2}))`);
    relation = isZ(dd) ? 'The planes are the same plane.' : `The planes are parallel, distance apart ${r2(await numOf(dd))}.`;
    steps.push({ title: 'The normals are parallel', note: 'n₁ × n₂ = 0, so the planes are parallel (or the same plane).', blocks: [`${BS}mathbf{n}_{1}${BS}times ${BS}mathbf{n}_{2} = ${col3(await T3(dir))}`, text(relation)], text: relation });
  } else {
    steps.push({ title: 'The direction of the line of intersection', note: 'The line lies in both planes, so it is perpendicular to both normals: b = n₁ × n₂.', blocks: [`${BS}mathbf{b} = ${BS}mathbf{n}_{1}${BS}times ${BS}mathbf{n}_{2} = ${color(GREEN, col3(await T3(dir)))}`], text: `b=(${dir.join(', ')})` });
    // a point on both planes: set the coordinate with the largest |b_i| to 0
    const dn = await nums(dir);
    const k = dn.map(Math.abs).indexOf(Math.max(...dn.map(Math.abs)));
    const vars = ['x', 'y', 'z'].filter((_, i) => i !== k);
    const s = (await giac(`solve([${p1.n.map((q, i) => `(${q})*${'xyz'[i]}`).join('+')}=${p1.d},${p2.n.map((q, i) => `(${q})*${'xyz'[i]}`).join('+')}=${p2.d},${'xyz'[k]}=0],[x,y,z])`)).trim();
    const m = s.match(/\[\[(.+),(.+),(.+)\]\]/);
    if (!m) throw new Error('Could not find a point on both planes.');
    const pt0 = await Promise.all([m[1], m[2], m[3]].map(norm));
    void vars;
    steps.push({ title: 'A point on both planes', note: `Put ${'xyz'[k]} = 0 and solve the two plane equations for the other two coordinates.`, blocks: [`${text(`${'xyz'[k]} = 0`)}:${BS}quad ${col3(await T3(pt0))}`], text: `point (${pt0.join(', ')})` });
    line = { a: pt0, b: dir };
    relation = `The planes meet in the line r = (${pt0.join(', ')}) + λ(${dir.join(', ')}).`;
    steps.push({ title: 'The line of intersection', blocks: [`${BS}mathbf{r} = ${col3(await T3(pt0))} + ${BS}lambda ${col3(await T3(dir))}`], text: relation });
  }
  const [n1, n2, d1, d2] = await Promise.all([nums(p1.n), nums(p2.n), numOf(p1.d), numOf(p2.d)]);
  if (finite([n1, n2]) && Number.isFinite(d1) && Number.isFinite(d2)) {
    const sc = { planes: [{ n: n1, d: d1, color: BLUE, label: 'plane 1' }, { n: n2, d: d2, color: ORANGE, label: 'plane 2' }], lines: [] };
    if (line) sc.lines.push({ a: await nums(line.a), b: await nums(line.b), color: '#d6342b', label: 'line' });
    steps.push({ title: '3D graph', blocks: [text(relation)], widget: widget(sc), text: '3D graph' });
  }
  return steps;
}

const vec = (key, label) => vec3(key, label);
export const SPECS = {
  vecops: {
    title: 'Vector products and projection',
    intro: 'Scalar product with the angle, vector product with the areas, projection of a on b, or the scalar triple product (volume).',
    fields: [sel('what', 'Find', [['dot', 'a · b and the angle'], ['cross', 'a × b and the areas'], ['proj', 'the projection of a onto b'], ['triple', 'a · (b × c)  (volume)']], 'dot'), vec('a', 'a =', '(1, 2, 3)'), vec('b', 'b =', '(4, -1, 2)'), opt(vec('c', 'c =  (triple product only)', '(0, 1, 1)'))],
    example: { a: '(1, 2, 3)', b: '(4, -1, 2)' },
    build: vecOps,
  },
  vecdist: {
    title: 'Distance  (point to line, point to plane, two lines)',
    intro: 'Shortest distance with the foot of the perpendicular, and a 3D graph. Fill in the boxes your choice needs.',
    fields: [
      sel('kind', 'Distance from a point to', [['pl', 'a line'], ['pp', 'a plane'], ['ll', 'between two lines (parallel or skew)']], 'pl'),
      opt(vec('p', 'Point P  (point to line / plane)', '(1, 2, 3)')),
      opt(vec('a', 'Line:  point A   (first line for two lines)', '(0, 0, 0)')), opt(vec('b', 'Line:  direction b   (first line for two lines)', '(1, 1, 0)')),
      opt(expr('eq', 'Plane equation  (point to plane only)', '2x - y + z = 5')),
      opt(vec('a2', 'Second line: point A₂  (two lines only)', '(1, 0, 1)')), opt(vec('b2', 'Second line: direction b₂  (two lines only)', '(0, 1, 1)')),
    ],
    example: { p: '(1, 2, 3)', a: '(0, 0, 0)', b: '(1, 1, 0)' },
    build: async (v) => { for (const k of ['p', 'a', 'a2']) if (!String(v[k] || '').trim() && (k !== 'a2' || v.kind === 'll') && (k !== 'p' || v.kind === 'll' || true)) v[k] = '(0,0,0)'; return distance(v); },
  },
  linerel: {
    title: 'Position of two lines',
    intro: 'Parallel, intersecting or skew? Solves for λ and μ, finds the intersection point and the angle, and draws both lines.',
    fields: [vec('a1', 'Line 1: point A₁', '(1, 2, 3)'), vec('b1', 'Line 1: direction b₁', '(2, -1, 1)'), vec('a2', 'Line 2: point A₂', '(3, 1, 4)'), vec('b2', 'Line 2: direction b₂', '(1, 1, 0)')],
    example: { a1: '(1,2,3)', b1: '(2,-1,1)', a2: '(3,1,4)', b2: '(1,1,0)' },
    build: lineRel,
  },
  lineplane: {
    title: 'A line and a plane',
    intro: 'Where does the line meet the plane (or is it parallel / inside it)? Gives the intersection point and the angle, with a 3D graph.',
    fields: [vec('a', 'Line: point A', '(1, 2, 3)'), vec('b', 'Line: direction b', '(2, -1, 1)'), expr('eq', 'Plane equation', 'x + 2y - z = 4', 'e.g. 2x − y + z = 5')],
    example: { a: '(1,2,3)', b: '(2,-1,1)', eq: 'x+2*y-z=4' },
    build: linePlane,
  },
  planeplane: {
    title: 'Two planes',
    intro: 'The angle between the planes and their line of intersection (or the distance if they are parallel), with a 3D graph.',
    fields: [expr('e1', 'Plane 1', 'x + 2y - z = 4'), expr('e2', 'Plane 2', '2x - y + z = 3')],
    example: { e1: 'x+2*y-z=4', e2: '2*x-y+z=3' },
    build: planePlane,
  },
};

export const TESTS = [
  ['vecops', { what: 'dot', a: '(1,2,3)', b: '(4,-1,2)' }], ['vecops', { what: 'cross', a: '(1,2,3)', b: '(4,-1,2)' }], ['vecops', { what: 'proj', a: '(1,2,3)', b: '(4,-1,2)' }], ['vecops', { what: 'triple', a: '(1,0,0)', b: '(0,2,0)', c: '(0,0,3)' }],
  ['vecdist', { kind: 'pl', p: '(1,2,3)', a: '(0,0,0)', b: '(1,1,0)' }], ['vecdist', { kind: 'pp', p: '(1,2,3)', eq: '2*x-y+z=5' }], ['vecdist', { kind: 'll', a: '(0,0,0)', b: '(1,1,0)', a2: '(1,0,1)', b2: '(0,1,1)' }],
  ['linerel', { a1: '(1,2,3)', b1: '(2,-1,1)', a2: '(3,1,4)', b2: '(1,1,0)' }], ['linerel', { a1: '(0,0,0)', b1: '(1,1,1)', a2: '(1,0,0)', b2: '(0,1,0)' }], ['linerel', { a1: '(0,0,0)', b1: '(1,1,1)', a2: '(1,1,1)', b2: '(2,2,2)' }],
  ['lineplane', { a: '(1,2,3)', b: '(2,-1,1)', eq: 'x+2*y-z=4' }], ['lineplane', { a: '(0,0,0)', b: '(1,1,0)', eq: 'z=3' }],
  ['planeplane', { e1: 'x+2*y-z=4', e2: '2*x-y+z=3' }], ['planeplane', { e1: 'x+y+z=1', e2: '2*x+2*y+2*z=5' }],
];

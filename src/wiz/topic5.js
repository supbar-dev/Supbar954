// Topic 5: analytic geometry. Conics (completing the square, properties, graph), parametric equations,
// polar curves and polar/Cartesian conversion, tangent and normal to a curve F(x, y) = 0.
import {
  BS, GREEN, ORANGE, BLUE, color, text, wrap, isZ, E, giac, norm, texOf, listItems, splitTop, expr, sel, opt, lines, inRadians, numOf, joinTerms,
} from './common.js';
import { createPlot2D } from '../plot2d.js';
import { toFunction } from '../tofn.js';

const fx = (n, d = 3) => String(Math.round(n * 10 ** d) / 10 ** d);
const plot = (scene) => (box) => { createPlot2D(box).setScene(scene); };

// ---- conics ------------------------------------------------------------------------------------------------------------
async function conicCoeffs(src) {
  const i = src.indexOf('=');
  const l = i < 0 ? src : src.slice(0, i), r = i < 0 ? '0' : src.slice(i + 1);
  // clear any denominators first (x^2/9 + y^2/4 = 1 becomes 4x^2 + 9y^2 - 36 = 0): coeff() cannot read a fraction
  const e = await norm(`expand(numer(normal(expand((${l})-(${r || '0'})))))`);
  const cf = async (px, py) => norm(`coeff(coeff(${e},x,${px}),y,${py})`);
  const [A, B, C, D, F, XY] = await Promise.all([cf(2, 0), cf(0, 2), cf(1, 0), cf(0, 1), cf(0, 0), cf(1, 1)]);
  const rebuilt = `(${A})*x^2+(${B})*y^2+(${XY})*x*y+(${C})*x+(${D})*y+(${F})`;
  if ((await norm(`normal((${e})-(${rebuilt}))`)) !== '0') throw new Error('The equation must have only the terms x², y², x, y and a constant (and no xy term), like x² + 4y² − 4x + 8y + 4 = 0.');
  if (!isZ(XY)) throw new Error('This wizard handles conics whose axes are parallel to the x and y axes (no xy term).');
  return { A, B, C, D, F, e };
}

/** the two foci; with a surd c they are written centre first, 2 - √13, not -(√13) + 2 */
async function fociTex(h, k, c, horiz, foci) {
  const surd = !/^-?\d+(\/\d+)?$/.test(c), cT = await texOf(c), centre = horiz ? h : k;
  const shifted = async (i) => (centre === '0' ? `${i ? '' : '-'}${cT}` : `${await texOf(centre)} ${i ? '+' : '-'} ${cT}`);
  const point = async (i) => {
    const xy = await Promise.all(foci[i].map(texOf));
    if (surd) xy[horiz ? 0 : 1] = await shifted(i);
    return `(${xy.join(', ')})`;
  };
  return `${await point(0)} ${BS}text{ and } ${await point(1)}`;
}

async function conic(v) {
  const { A, B, C, D, F, e } = await conicCoeffs(E(v.eq));
  const eT = await texOf(e);
  const steps = [];
  steps.push({ title: 'Write in the form  Ax² + By² + Cx + Dy + F = 0', blocks: [`${eT} = 0`, `A = ${await texOf(A)},${BS}; B = ${await texOf(B)},${BS}; C = ${await texOf(C)},${BS}; D = ${await texOf(D)},${BS}; F = ${await texOf(F)}`], text: `A=${A}, B=${B}, C=${C}, D=${D}, F=${F}` });
  const aZ = isZ(A), bZ = isZ(B);
  if (aZ && bZ) throw new Error('There is no x² or y² term: this is a straight line, not a conic.');
  const sA = aZ ? 0 : Number(await norm(`sign(${A})`)), sB = bZ ? 0 : Number(await norm(`sign(${B})`));
  const kind = aZ || bZ ? 'parabola' : (await norm(`normal((${A})-(${B}))`)) === '0' ? 'circle' : sA * sB > 0 ? 'ellipse' : 'hyperbola';
  steps.push({
    title: 'Identify the conic', note: 'Look at the coefficients of x² and y²: equal → circle; same sign → ellipse; opposite signs → hyperbola; only one of them → parabola.',
    blocks: [text(`A = ${A}, B = ${B}  ⇒  ${kind}`)], text: kind,
  });
  const h = aZ ? null : await norm(`-(${C})/(2*(${A}))`), k = bZ ? null : await norm(`-(${D})/(2*(${B}))`);
  const hT = h && (await texOf(h)), kT = k && (await texOf(k));
  const half = [];
  if (!aZ) half.push(`${wrap(await texOf(A))}${BS}left[x^{2} + ${BS}frac{${wrap(await texOf(C))}}{${wrap(await texOf(A))}}x${BS}right] = ${wrap(await texOf(A))}${BS}left[${BS}left(x ${h === '0' ? '' : (await norm(`-(${h})`)).startsWith('-') ? `- ${await texOf((await norm(`-(${h})`)).slice(1))}` : `+ ${await texOf(await norm(`-(${h})`))}`}${BS}right)^{2} - ${wrap(await texOf(await norm(`(${h})^2`)))}${BS}right]`);
  if (!bZ) half.push(`${wrap(await texOf(B))}${BS}left[y^{2} + ${BS}frac{${wrap(await texOf(D))}}{${wrap(await texOf(B))}}y${BS}right] = ${wrap(await texOf(B))}${BS}left[${BS}left(y ${k === '0' ? '' : (await norm(`-(${k})`)).startsWith('-') ? `- ${await texOf((await norm(`-(${k})`)).slice(1))}` : `+ ${await texOf(await norm(`-(${k})`))}`}${BS}right)^{2} - ${wrap(await texOf(await norm(`(${k})^2`)))}${BS}right]`);
  steps.push({ title: 'Complete the square', note: 'Group the x terms and the y terms; add and subtract the square of half the coefficient.', blocks: [lines(half.map((x) => x.replace(` = `, ` &= `)))], text: 'complete the square' });

  // standard forms and properties
  const plotScene = { points: [], segments: [], param: [], equal: true };
  let blocksStd = [], props = [], txt = kind;
  const K = await norm(`${aZ ? 0 : `(${A})*(${h})^2`}+${bZ ? 0 : `(${B})*(${k})^2`}-(${F})`);   // A(x-h)^2 + B(y-k)^2 = K
  const KT = await texOf(K);
  const num = (s) => numOf(s);
  if (kind === 'circle') {
    const r2 = await norm(`(${K})/(${A})`), r2n = await num(r2);
    if (r2n < 0) throw new Error('The equation has no real points (r² is negative).');
    if (r2n === 0) { blocksStd = [`(x-${hT})^{2} + (y-${kT})^{2} = 0`]; props = [text('a single point')]; txt = 'a point'; }
    else {
      const r = await norm(`sqrt(${r2})`), rn = await num(r);
      blocksStd = [`(x ${(await norm(`-(${h})`)).startsWith('-') ? '-' : '+'} ${await texOf(await norm(`abs(${h})`))})^{2} + (y ${(await norm(`-(${k})`)).startsWith('-') ? '-' : '+'} ${await texOf(await norm(`abs(${k})`))})^{2} = ${await texOf(r2)}`.replace('+ 0)', ')').replace(/\(x \+ 0\)/, 'x').replace(/\(y \+ 0\)/, 'y')];
      props = [`${BS}text{centre } (${hT}, ${kT})`, `${BS}text{radius } r = ${await texOf(r)}`];
      const [hn, kn] = await Promise.all([num(h), num(k)]);
      plotScene.param.push({ x: (t) => hn + rn * Math.cos(t), y: (t) => kn + rn * Math.sin(t), t0: 0, t1: 2 * Math.PI, color: '#1769c9' });
      plotScene.points.push({ p: [hn, kn], label: 'centre', color: '#e8590c' });
      txt = `circle centre (${h}, ${k}), radius ${r}`;
    }
  } else if (kind === 'ellipse') {
    const a2x = await norm(`(${K})/(${A})`), b2y = await norm(`(${K})/(${B})`);
    const [ax2, by2] = await Promise.all([a2x, b2y].map(num));
    if (ax2 <= 0 || by2 <= 0) throw new Error(ax2 === 0 ? 'The equation represents a single point.' : 'The equation has no real points.');
    const horiz = ax2 >= by2;
    const a2 = horiz ? a2x : b2y, b2 = horiz ? b2y : a2x;
    const a = await norm(`sqrt(${a2})`), b = await norm(`sqrt(${b2})`), c = await norm(`sqrt((${a2})-(${b2}))`), ecc = await norm(`(${c})/(${a})`);
    const sgn = async (q) => ((await norm(`-(${q})`)).startsWith('-') ? '-' : '+');
    blocksStd = [`${BS}frac{(x ${await sgn(h)} ${await texOf(await norm(`abs(${h})`))})^{2}}{${await texOf(a2x)}} + ${BS}frac{(y ${await sgn(k)} ${await texOf(await norm(`abs(${k})`))})^{2}}{${await texOf(b2y)}} = 1`.replace(/\(x \+ 0\)/, 'x').replace(/\(y \+ 0\)/, 'y')];
    const foci = horiz ? [[await norm(`(${h})-(${c})`), k], [await norm(`(${h})+(${c})`), k]] : [[h, await norm(`(${k})-(${c})`)], [h, await norm(`(${k})+(${c})`)]];
    props = [`${BS}text{centre } (${hT}, ${kT})`, `a = ${await texOf(a)},${BS}quad b = ${await texOf(b)},${BS}quad c = ${BS}sqrt{a^{2}-b^{2}} = ${await texOf(c)}`, `${BS}text{major axis is ${horiz ? 'horizontal' : 'vertical'}}`, `${BS}text{foci } ${await fociTex(h, k, c, horiz, foci)}`, `e = ${BS}frac{c}{a} = ${await texOf(ecc)}`];
    const [hn, kn, an, bn] = await Promise.all([num(h), num(k), num(a), num(b)]);
    const [rx, ry] = horiz ? [an, bn] : [bn, an];
    plotScene.param.push({ x: (t) => hn + rx * Math.cos(t), y: (t) => kn + ry * Math.sin(t), t0: 0, t1: 2 * Math.PI, color: '#1769c9' });
    for (const f of foci) plotScene.points.push({ p: [Number(0), 0].map((_, i) => 0), label: '', color: '#e8590c' });
    plotScene.points.length = 0;
    plotScene.points.push({ p: [hn, kn], label: 'centre', color: '#7b3fc4' });
    for (const f of foci) plotScene.points.push({ p: [await num(f[0]), await num(f[1])], label: 'F', color: '#e8590c' });
    txt = `ellipse centre (${h}, ${k}), a=${a}, b=${b}, e=${ecc}`;
  } else if (kind === 'hyperbola') {
    const Ax = await norm(`(${K})/(${A})`), By = await norm(`(${K})/(${B})`);
    const [axn, byn] = await Promise.all([Ax, By].map(num));
    if (axn === 0 && byn === 0) throw new Error('K = 0: the equation represents two straight lines through the centre.');
    const horiz = axn > 0;                       // (x-h)^2/a^2 - (y-k)^2/b^2 = 1
    const a2 = horiz ? Ax : By, b2 = await norm(`-(${horiz ? By : Ax})`);
    const a = await norm(`sqrt(${a2})`), b = await norm(`sqrt(${b2})`), c = await norm(`sqrt((${a2})+(${b2}))`), ecc = await norm(`(${c})/(${a})`);
    const sgn = async (q) => ((await norm(`-(${q})`)).startsWith('-') ? '-' : '+');
    const off = async (v, q) => (q === '0' ? v : `${v} ${await sgn(q)} ${await texOf(await norm(`abs(${q})`))}`);   // y + 1, not y - -1
    const first = horiz ? `(x ${await sgn(h)} ${await texOf(await norm(`abs(${h})`))})^{2}` : `(y ${await sgn(k)} ${await texOf(await norm(`abs(${k})`))})^{2}`;
    const second = horiz ? `(y ${await sgn(k)} ${await texOf(await norm(`abs(${k})`))})^{2}` : `(x ${await sgn(h)} ${await texOf(await norm(`abs(${h})`))})^{2}`;
    blocksStd = [`${BS}frac{${first}}{${await texOf(a2)}} - ${BS}frac{${second}}{${await texOf(b2)}} = 1`.replace(/\((x|y) \+ 0\)/g, '$1')];
    const foci = horiz ? [[await norm(`(${h})-(${c})`), k], [await norm(`(${h})+(${c})`), k]] : [[h, await norm(`(${k})-(${c})`)], [h, await norm(`(${k})+(${c})`)]];
    const slope = horiz ? await norm(`(${b})/(${a})`) : await norm(`(${a})/(${b})`);
    props = [`${BS}text{centre } (${hT}, ${kT})`, `a = ${await texOf(a)},${BS}quad b = ${await texOf(b)},${BS}quad c = ${BS}sqrt{a^{2}+b^{2}} = ${await texOf(c)}`, `${BS}text{transverse axis is ${horiz ? 'horizontal' : 'vertical'}}`, `${BS}text{foci } ${await fociTex(h, k, c, horiz, foci)}`, `e = ${BS}frac{c}{a} = ${await texOf(ecc)}`, `${BS}text{asymptotes: } ${await off('y', k)} = ${BS}pm ${slope === '1' ? '' : await texOf(slope)}${h === '0' ? 'x' : `(${await off('x', h)})`}`];
    const [hn, kn, an, bn, sn] = await Promise.all([num(h), num(k), num(a), num(b), num(slope)]);
    const L = Math.max(an, bn) * 4;
    for (const sg of [1, -1]) {
      plotScene.param.push(horiz
        ? { x: (t) => hn + sg * an * Math.cosh(t), y: (t) => kn + bn * Math.sinh(t), t0: -2.4, t1: 2.4, color: '#1769c9' }
        : { x: (t) => hn + bn * Math.sinh(t), y: (t) => kn + sg * an * Math.cosh(t), t0: -2.4, t1: 2.4, color: '#1769c9' });
      plotScene.segments.push({ a: [hn - L, kn - sg * sn * L], b: [hn + L, kn + sg * sn * L], color: '#9db4d4', dash: true });
    }
    plotScene.points.push({ p: [hn, kn], label: 'centre', color: '#7b3fc4' });
    for (const f of foci) plotScene.points.push({ p: [await num(f[0]), await num(f[1])], label: 'F', color: '#e8590c' });
    txt = `hyperbola centre (${h}, ${k}), a=${a}, b=${b}, e=${ecc}`;
  } else {
    // parabola
    const xType = !aZ;                               // x² term present: (x-h)^2 = 4p (y-k)
    const lin = xType ? D : C, sq = xType ? A : B;
    if (isZ(lin)) throw new Error('The equation has only one squared variable and no term in the other: it is a pair of parallel lines or a single line, not a parabola.');
    const hh = xType ? h : null, kk = xType ? null : k;
    const g = xType ? hh : kk;
    const fourP = await norm(`-(${lin})/(${sq})`), p = await norm(`(${fourP})/4`);
    const other = await norm(`-((${F})-(${sq})*(${g})^2)/(${lin})`);   // k for the x-type, h for the y-type
    const vx = xType ? h : other, vy = xType ? other : k;
    const [vxT, vyT, pT] = await Promise.all([vx, vy, p].map(texOf));
    const sgn = async (q) => ((await norm(`-(${q})`)).startsWith('-') ? '-' : '+');
    blocksStd = [xType
      ? `(x ${await sgn(vx)} ${await texOf(await norm(`abs(${vx})`))})^{2} = ${await texOf(fourP)}(y ${await sgn(vy)} ${await texOf(await norm(`abs(${vy})`))})`.replace(/\(x \+ 0\)/, 'x').replace(/\(y \+ 0\)/, 'y')
      : `(y ${await sgn(vy)} ${await texOf(await norm(`abs(${vy})`))})^{2} = ${await texOf(fourP)}(x ${await sgn(vx)} ${await texOf(await norm(`abs(${vx})`))})`.replace(/\(x \+ 0\)/, 'x').replace(/\(y \+ 0\)/, 'y')];
    const focus = xType ? [vx, await norm(`(${vy})+(${p})`)] : [await norm(`(${vx})+(${p})`), vy];
    const directrix = xType ? `y = ${await texOf(await norm(`(${vy})-(${p})`))}` : `x = ${await texOf(await norm(`(${vx})-(${p})`))}`;
    props = [`${BS}text{vertex } (${vxT}, ${vyT})`, `4p = ${await texOf(fourP)} ${BS}Rightarrow p = ${pT}`, `${BS}text{focus } (${await texOf(focus[0])}, ${await texOf(focus[1])})`, `${BS}text{directrix: } ${directrix}`, `${BS}text{axis: } ${xType ? `x = ${vxT}` : `y = ${vyT}`}, ${BS}text{ opens ${(await num(p)) > 0 ? (xType ? 'upwards' : 'to the right') : (xType ? 'downwards' : 'to the left')}}`];
    const [vxn, vyn, pn] = await Promise.all([num(vx), num(vy), num(p)]);
    const span = Math.max(4, Math.abs(pn) * 8);
    plotScene.param.push(xType ? { x: (t) => vxn + t, y: (t) => vyn + (t * t) / (4 * pn), t0: -span, t1: span, color: '#1769c9' } : { x: (t) => vxn + (t * t) / (4 * pn), y: (t) => vyn + t, t0: -span, t1: span, color: '#1769c9' });
    plotScene.points.push({ p: [vxn, vyn], label: 'vertex', color: '#7b3fc4' }, { p: [await num(focus[0]), await num(focus[1])], label: 'F', color: '#e8590c' });
    txt = `parabola vertex (${vx}, ${vy}), p=${p}`;
  }
  void KT; void ORANGE; void BLUE; void GREEN; void color; void joinTerms; void splitTop; void listItems; void giac; void opt; void sel; void inRadians; void toFunction; void fx;
  steps.push({ title: 'Standard form', blocks: blocksStd.map((b) => `${color(GREEN, b)}`), text: `standard form: ${txt}` });
  steps.push({ title: 'Properties', blocks: [lines(props.map((x) => `${x}`))], text: txt });
  if (plotScene.param.length) {
    // window around the conic
    const xs = [], ys = [];
    for (const c of plotScene.param) for (let i = 0; i <= 120; i++) { const t = c.t0 + ((c.t1 - c.t0) * i) / 120; xs.push(c.x(t)); ys.push(c.y(t)); }
    const pad = 0.25;
    const xmin = Math.min(...xs), xmax = Math.max(...xs), ymin = Math.min(...ys), ymax = Math.max(...ys);
    const cx = (xmin + xmax) / 2, cy = (ymin + ymax) / 2, hw = Math.max((xmax - xmin) / 2, (ymax - ymin) / 2, 1) * (1 + pad);
    plotScene.view = { xmin: cx - hw * 1.5, xmax: cx + hw * 1.5, ymin: cy - hw, ymax: cy + hw };
    steps.push({ title: 'Graph', note: 'Drag to move, scroll or pinch to zoom.', blocks: [blocksStd[0] || ' '], widget: plot(plotScene), text: 'graph' });
  }
  return steps;
}

// ---- parametric equations -----------------------------------------------------------------------------------------------------
async function parametric(v) {
  const X = await norm(E(v.x)), Y = await norm(E(v.y));
  const t0 = v.t0 ? await norm(E(v.t0)) : '', t1 = v.t1 ? await norm(E(v.t1)) : '';
  const [XT, YT] = await Promise.all([X, Y].map(texOf));
  const steps = [];
  steps.push({ title: 'The parametric equations', blocks: [`x = ${XT},${BS}quad y = ${YT}`], text: `x=${X}, y=${Y}` });
  // eliminate t
  let cart = null;
  const el = listItems((await giac(`eliminate([x=${X},y=${Y}],t)`)).trim());
  if (el.length === 1 && !/(^|[^A-Za-z_])t([^A-Za-z_]|$)/.test(el[0])) cart = await norm(`expand(${el[0]})`);
  let trigText = '';
  if (!cart) {
    // x = c1 + a cos t, y = c2 + b sin t  (or the other way round): use cos² + sin² = 1
    for (const [fc, fs, C1, S1] of [['cos', 'sin', X, Y], ['sin', 'cos', Y, X]]) {
      const c1 = await norm(`subst(${C1},t=pi/2)`), a = await norm(`subst(${C1},t=0)-(${c1})`);
      const c2 = await norm(`subst(${S1},t=0)`), b = await norm(`subst(${S1},t=pi/2)-(${c2})`);
      const okC = await norm(`simplify((${C1})-((${c1})+(${a})*cos(t)))`), okS = await norm(`simplify((${S1})-((${c2})+(${b})*sin(t)))`);
      if (okC === '0' && okS === '0' && !isZ(a) && !isZ(b)) {
        const u = fc === 'cos' ? [X, c1, a, Y, c2, b] : [X, c2, b, Y, c1, a];
        void u;
        const xc = fc === 'cos' ? c1 : c2, xa = fc === 'cos' ? a : b, yc = fc === 'cos' ? c2 : c1, ya = fc === 'cos' ? b : a;
        cart = await norm(`expand(((x-(${xc}))/(${xa}))^2+((y-(${yc}))/(${ya}))^2-1)`);
        trigText = `cos t = (x − c)/a and sin t = (y − c')/b, then cos² t + sin² t = 1`;
        break;
      }
    }
  }
  if (cart) {
    steps.push({
      title: 'Eliminate the parameter t', note: trigText || 'Solve one equation for t (or combine the two equations) and substitute into the other, so that t disappears.',
      blocks: [`${await texOf(cart)} = 0`], text: `cartesian: ${cart} = 0`,
    });
  } else steps.push({ title: 'Eliminate the parameter t', note: 'The parameter could not be eliminated automatically for this pair.', blocks: [text('no simple Cartesian equation found')], text: 'no cartesian form' });
  if (cart) {
    let conicEq = cart;
    try {
      // a square root in the relation (y = 2 sqrt(9 - (x-3)^2)): square both sides to get a conic, and keep the sign condition
      const sm = cart.match(/sqrt\(((?:[^()]|\([^()]*\))*)\)/);
      if (sm) {
        const B = sm[1];
        const rr = await norm(`subst(${cart},sqrt(${B})=qq)`);
        const P = await norm(`subst(${rr},qq=0)`), Q = await norm(`coeff(${rr},qq,1)`);
        if (!isZ(Q) && (await norm(`normal((${rr})-(${P})-(${Q})*qq)`)) === '0') {
          const sq = await norm(`expand(numer(normal((${P})^2-(${Q})^2*(${B}))))`);
          const Qn = await numOf(Q);
          const side = Qn < 0 ? BS + 'ge' : BS + 'le';
          steps.push({
            title: 'Remove the square root by squaring', link: 'A conic equation has no square root: square both sides',
            note: 'Squaring can bring in a second half of the curve (the other sign of the square root). The original relation only has the half where the left side has the sign of the square root, so keep that condition.',
            blocks: [`${await texOf(P)} = ${await texOf(await norm(`-(${Q})`))}${BS}sqrt{${await texOf(B)}}`, `\left(${await texOf(P)}\right)^{2} = ${await texOf(await norm(`(${Q})^2*(${B})`))}`.split('\left').join(BS + 'left').split('\right').join(BS + 'right'), `${await texOf(sq)} = 0${BS}quad ${text('with')}${BS}; ${await texOf(P)} ${side} 0`], text: `squared: ${sq} = 0`,
          });
          conicEq = sq;
        }
      }
    } catch { /* leave the relation as it is */ }
    try {
      // is it a conic? reuse the conic wizard: identify, complete the square, standard form, properties (not its first and last steps)
      const cs = await conic({ eq: `${conicEq}=0` });
      const keep = cs.slice(1, -1);
      if (keep.length) {
        steps.push({ title: 'Which curve is it?', link: 'The Cartesian equation is of second degree: it is a conic section', note: 'Identify the conic, complete the square, and read off the vertex (or centre) and the focus.', blocks: [`${await texOf(conicEq)} = 0`], text: 'identify the curve' });
        steps.push(...keep);
      }
    } catch { /* not a conic (a line, or a higher-degree curve): nothing to add */ }
  }
  const dxdt = await norm(`diff(${X},t)`), dydt = await norm(`diff(${Y},t)`);
  const dydx = await norm(`simplify((${dydt})/(${dxdt}))`);
  steps.push({
    title: 'The gradient  dy/dx', note: 'dy/dx = (dy/dt) ÷ (dx/dt).',
    blocks: [`${BS}frac{dx}{dt} = ${await texOf(dxdt)},${BS}quad ${BS}frac{dy}{dt} = ${await texOf(dydt)}`, `${BS}frac{dy}{dx} = ${BS}frac{dy/dt}{dx/dt} = ${color(GREEN, await texOf(dydx))}`], text: `dy/dx = ${dydx}`,
  });
  const d2 = await norm(`simplify(diff(${dydx},t)/(${dxdt}))`);
  steps.push({ title: 'The second derivative', note: 'd²y/dx² = d/dt(dy/dx) ÷ (dx/dt).', blocks: [`${BS}frac{d^{2}y}{dx^{2}} = ${BS}frac{d}{dt}${BS}left(${BS}frac{dy}{dx}${BS}right) ${BS}div ${BS}frac{dx}{dt} = ${color(GREEN, await texOf(d2))}`], text: `d2y/dx2 = ${d2}` });
  // the picture first (the exam asks to sketch from the parametric form): a table of points, then the curve with its direction
  const loS = (t0 || '').trim() || '-3', hiS = (t1 || '').trim() || '3';
  const lo = await numOf(loS), hi = await numOf(hiS);
  const fxf = toFunction(X, 't'), fyf = toFunction(Y, 't');
  const visual = [];
  const samp = [], rowsT = [];
  for (let i = 0; i <= 5; i++) {
    const ti = await norm(`(${loS})+((${hiS})-(${loS}))*${i}/5`);
    const xi = await norm(`subst(${X},t=${ti})`), yi = await norm(`subst(${Y},t=${ti})`);
    const tn = lo + ((hi - lo) * i) / 5;
    rowsT.push(`${await texOf(ti)} & ${await texOf(xi)} & ${await texOf(yi)}`);
    samp.push({ t: tn, p: [fxf(tn), fyf(tn)] });
  }
  if (samp.every((q) => q.p.every(Number.isFinite))) {
    visual.push({
      title: 'Table of points', link: 'To sketch a curve from its parametric equations, choose values of t and plot the points',
      note: 'Choose several values of t, work out x and y for each, and plot the points in the order of increasing t. At least five points make a good sketch.',
      blocks: [`${BS}begin{array}{c|cc} t & x & y ${BS}${BS} ${BS}hline ${rowsT.join(` ${BS}${BS} `)} ${BS}end{array}`], text: 'table of points',
    });
  }
  const pts = [];
  for (let i = 0; i <= 200; i++) { const tt = lo + ((hi - lo) * i) / 200; const x = fxf(tt), y = fyf(tt); if (Number.isFinite(x) && Number.isFinite(y)) pts.push([x, y]); }
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  if (xs.length) {
    const hw = Math.max((Math.max(...xs) - Math.min(...xs)) / 2, (Math.max(...ys) - Math.min(...ys)) / 2, 1) * 1.3, cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    const dt = (hi - lo) / 14;   // long enough for the arrowhead to show the direction
    const arrows = samp.slice(0, 5).filter((q) => q.p.every(Number.isFinite)).map((q) => ({ a: q.p, b: [fxf(q.t + dt), fyf(q.t + dt)], color: '#e8590c', arrow: true })).filter((s) => s.b.every(Number.isFinite));
    visual.push({
      title: 'Sketch the curve and show the direction', link: 'Join the points in order of increasing t: the arrows show which way the point moves',
      note: `t runs from ${fx(lo)} to ${fx(hi)}. The orange arrows show the direction in which the point moves as t increases (the orientation of the curve).`, blocks: [`x = ${XT},${BS}quad y = ${YT},${BS}quad ${fx(lo)} ${BS}le t ${BS}le ${fx(hi)}`],
      widget: plot({ param: [{ x: fxf, y: fyf, t0: lo, t1: hi, color: '#1769c9' }], points: samp.filter((q) => q.p.every(Number.isFinite)).map((q, k) => ({ p: q.p, label: `t = ${fx(q.t)}`, color: k === 0 ? '#1e8e3e' : '#e8590c' })), segments: arrows, view: { xmin: cx - hw * 1.5, xmax: cx + hw * 1.5, ymin: cy - hw, ymax: cy + hw } }), text: 'graph',
    });
  }
  steps.splice(1, 0, ...visual);
  return steps;
}

// ---- polar curves and conversions -------------------------------------------------------------------------------------------------
async function polarCurve(v) {
  const rexp = await norm(E(v.r));
  const rT = await texOf(rexp);
  const steps = [];
  steps.push({ title: 'The polar curve', note: 'A point is given by its distance r from the pole and the angle θ from the initial line.', blocks: [`r = ${rT}`], text: `r=${rexp}` });
  const angles = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
  const rows = [], pts = [];
  const f = toFunction(rexp.replace(/\btheta\b/g, 't'), 't');
  for (const d of angles) {
    const th = (d * Math.PI) / 180;
    const rv = await inRadians(async () => norm(`evalf(subst(${rexp},theta=${th}))`).catch(() => 'undef'));
    const rn = f(th);
    if (!Number.isFinite(rn)) continue;
    pts.push([rn * Math.cos(th), rn * Math.sin(th)]);
    rows.push(`${d}^{${BS}circ} & ${fx(rn, 3)} & (${fx(rn * Math.cos(th), 2)}, ${fx(rn * Math.sin(th), 2)})`);
    void rv;
  }
  steps.push({ title: 'A table of values', note: 'Choose angles, find r, and convert each point to (x, y) with x = r cos θ, y = r sin θ.', blocks: [`${BS}begin{array}{c|c|c}${BS}theta & r & (x, y) ${BS}${BS} ${BS}hline ${rows.join(` ${BS}${BS} `)}${BS}end{array}`], text: 'table of values' });
  // symmetry
  const sym = [];
  const neg = await norm(`simplify(subst(${rexp},theta=-theta)-(${rexp}))`), pi = await norm(`simplify(subst(${rexp},theta=pi-theta)-(${rexp}))`);
  if (neg === '0') sym.push('r(−θ) = r(θ): symmetric about the initial line (the x-axis).');
  if (pi === '0') sym.push('r(π − θ) = r(θ): symmetric about the line θ = π/2 (the y-axis).');
  steps.push({ title: 'Symmetry', note: 'Replace θ by −θ, and θ by π − θ, to test the symmetry of the curve.', blocks: [text(sym.length ? sym.join(' ') : 'No simple symmetry found with these two tests.')], text: sym.join(' ') || 'no symmetry' });
  const rr = [];
  for (let i = 0; i <= 720; i++) { const r = f((i * Math.PI) / 360); if (Number.isFinite(r)) rr.push(Math.abs(r)); }
  const R = Math.max(...rr, 1) * 1.25;
  steps.push({ title: 'Graph', note: 'θ from 0 to 2π. Drag to move, scroll or pinch to zoom.', blocks: [`r = ${rT}`], widget: plot({ polar: [{ r: f, t0: 0, t1: 2 * Math.PI, color: '#1769c9' }], points: [{ p: [0, 0], label: 'pole', color: '#7b3fc4' }], view: { xmin: -R * 1.5, xmax: R * 1.5, ymin: -R, ymax: R } }), text: 'graph' });
  return steps;
}

async function polarConv(v) {
  const mode = v.mode || 'pt2polar';
  const steps = [];
  if (mode === 'pt2polar') {
    const x = await norm(E(v.a)), y = await norm(E(v.b));
    const [xT, yT] = await Promise.all([x, y].map(texOf));
    steps.push({ title: 'The point (x, y)', blocks: [`(x, y) = (${xT}, ${yT})`], text: `(${x}, ${y})` });
    const r = await norm(`sqrt((${x})^2+(${y})^2)`);
    steps.push({ title: 'The distance  r = √(x² + y²)', blocks: [`r = ${BS}sqrt{${wrap(xT)}^{2} + ${wrap(yT)}^{2}} = ${color(GREEN, await texOf(r))}`], text: `r=${r}` });
    const th = await inRadians(async () => norm(`arg((${x})+i*(${y}))`));
    const xn = await numOf(x), yn = await numOf(y);
    steps.push({ title: 'The angle θ', note: 'Decide the quadrant from the signs of x and y before choosing θ.', blocks: [`${BS}tan ${BS}theta = ${BS}frac{y}{x}`, `${BS}theta = ${color(GREEN, await texOf(th))} = ${fx((await numOf(th)) * 180 / Math.PI, 2)}^{${BS}circ}`], text: `theta=${th}` });
    steps.push({ title: 'The polar coordinates', blocks: [`(r, ${BS}theta) = ${color(GREEN, `${BS}left(${await texOf(r)}, ${await texOf(th)}${BS}right)`)}`], text: `(${r}, ${th})` });
    void xn; void yn;
    return steps;
  }
  if (mode === 'polar2pt') {
    const r = await norm(E(v.a)), th = await norm(E(v.b));
    steps.push({ title: 'The point (r, θ)', blocks: [`(r, ${BS}theta) = (${await texOf(r)}, ${await texOf(th)})`], text: `(${r}, ${th})` });
    const x = await inRadians(async () => norm(`simplify((${r})*cos(${th}))`)), y = await inRadians(async () => norm(`simplify((${r})*sin(${th}))`));
    steps.push({ title: 'Use x = r cos θ and y = r sin θ', blocks: [`x = ${await texOf(r)}${BS}cos ${wrap(await texOf(th))} = ${color(GREEN, await texOf(x))}`, `y = ${await texOf(r)}${BS}sin ${wrap(await texOf(th))} = ${color(GREEN, await texOf(y))}`], text: `(${x}, ${y})` });
    return steps;
  }
  // equation conversions
  const src = E(v.a);
  const i = src.indexOf('=');
  if (i < 0) throw new Error('Type an equation, for example  r = 2 cos(theta)  or  x^2 + y^2 = 4x.');
  const L = await norm(src.slice(0, i)), R = await norm(src.slice(i + 1));
  steps.push({ title: 'The equation', blocks: [`${await texOf(L)} = ${await texOf(R)}`], text: `${L} = ${R}` });
  if (mode === 'eq2cart') {
    steps.push({ title: 'Use  x = r cos θ,  y = r sin θ,  r² = x² + y²', note: 'Replace cos θ by x/r and sin θ by y/r, clear the fractions, then replace r² by x² + y².', blocks: [`${BS}cos ${BS}theta = ${BS}frac{x}{r},${BS}quad ${BS}sin ${BS}theta = ${BS}frac{y}{r},${BS}quad r^{2} = x^{2} + y^{2}`], text: 'substitution rules' });
    let ex = await norm(`texpand((${L})-(${R}))`);
    ex = await norm(`subst(${ex},[cos(theta),sin(theta),tan(theta)]=[x/r,y/r,y/x])`);
    const P = await norm(`numer(normal(${ex}))`);
    const red = await norm(`rem(${P},r^2-(x^2+y^2),r)`);
    const A0 = await norm(`coeff(${red},r,0)`), B0 = await norm(`coeff(${red},r,1)`);
    let cartEq;
    if (isZ(B0)) cartEq = await norm(`factor(${A0})`);
    else cartEq = await norm(`expand((${A0})^2-(${B0})^2*(x^2+y^2))`);
    steps.push({ title: 'Simplify', note: isZ(B0) ? '' : 'An odd power of r is left over, so isolate it and square both sides.', blocks: [`${await texOf(cartEq)} = 0`], text: `${cartEq} = 0` });
    return steps;
  }
  // eq2polar
  steps.push({ title: 'Put x = r cos θ and y = r sin θ', blocks: [`x = r${BS}cos ${BS}theta,${BS}quad y = r${BS}sin ${BS}theta`], text: 'substitute' });
  const sub = await norm(`expand(subst((${L})-(${R}),[x,y]=[r*cos(theta),r*sin(theta)]))`);
  const simp = await norm(`factor(simplify(${sub}))`);
  steps.push({ title: 'Simplify using cos²θ + sin²θ = 1', blocks: [`${await texOf(simp)} = 0`], text: `${simp} = 0` });
  const sol = listItems((await giac(`solve(${simp}=0,r)`)).trim()).filter((q) => q && !/error/i.test(q));
  const sols = [];
  for (const s of sol) sols.push(await norm(s.replace(/^r=/, '')));
  steps.push({ title: 'Solve for r', blocks: [sols.length ? lines(await Promise.all(sols.map(async (q) => `r &= ${color(GREEN, await texOf(q))}`))) : text('r cannot be isolated in a simple form')], text: sols.map((q) => `r=${q}`).join(' or ') || 'no simple solution' });
  return steps;
}

// ---- tangent and normal to a curve F(x, y) = 0 ----------------------------------------------------------------------------------
async function curveTangent(v) {
  const src = E(v.eq), i = src.indexOf('=');
  const F = await norm(`expand((${i < 0 ? src : src.slice(0, i)})-(${i < 0 ? '0' : src.slice(i + 1) || '0'}))`);
  const x0 = await norm(E(v.x0)), y0 = await norm(E(v.y0));
  const [FT, xT, yT] = await Promise.all([F, x0, y0].map(texOf));
  const steps = [];
  const onCurve = await norm(`simplify(subst(${F},[x,y]=[${x0},${y0}]))`);
  steps.push({ title: 'The curve and the point', blocks: [`${FT} = 0,${BS}quad P(${xT}, ${yT})`, onCurve === '0' ? `${text('P lies on the curve ')}${color(GREEN, BS + 'checkmark')}` : `${text('Substituting P gives ')}${await texOf(onCurve)} ${BS}neq 0 ${text(': P is not on the curve')}`], text: onCurve === '0' ? 'P is on the curve' : 'P is not on the curve' });
  if (onCurve !== '0') throw new Error('The point is not on the curve.');
  const Fx = await norm(`diff(${F},x)`), Fy = await norm(`diff(${F},y)`);
  steps.push({ title: 'Differentiate implicitly', note: 'Treat y as a function of x. With F(x, y) = 0 the gradient is dy/dx = −F_x / F_y (partial derivatives).', blocks: [`F_{x} = ${await texOf(Fx)},${BS}quad F_{y} = ${await texOf(Fy)}`, `${BS}frac{dy}{dx} = -${BS}frac{F_{x}}{F_{y}}`], text: `Fx=${Fx}, Fy=${Fy}` });
  const fxv = await norm(`subst(${Fx},[x,y]=[${x0},${y0}])`), fyv = await norm(`subst(${Fy},[x,y]=[${x0},${y0}])`);
  if (isZ(fyv) && isZ(fxv)) throw new Error('The gradient is undefined at this point (both partial derivatives are 0).');
  const vertical = isZ(fyv);
  const m = vertical ? null : await norm(`-(${fxv})/(${fyv})`);
  steps.push({ title: 'The gradient at P', blocks: [vertical ? `F_{y} = 0 ${BS}Rightarrow ${text('the tangent is vertical')}` : `m = -${BS}frac{${await texOf(fxv)}}{${await texOf(fyv)}} = ${color(GREEN, await texOf(m))}`], text: vertical ? 'vertical tangent' : `m=${m}` });
  let tang, norml;
  if (vertical) { tang = `x = ${xT}`; norml = `y = ${yT}`; }
  else {
    const mT = await texOf(m);
    const te = await norm(`expand((${m})*(x-(${x0}))+(${y0}))`);
    tang = `y = ${await texOf(te)}`;
    if (isZ(m)) norml = `x = ${xT}`;
    else { const nm = await norm(`-1/(${m})`); norml = `y = ${await texOf(await norm(`expand((${nm})*(x-(${x0}))+(${y0}))`))}`; }
    steps.push({ title: 'The tangent', note: 'y − y₁ = m(x − x₁).', blocks: [`y - ${wrap(yT)} = ${wrap(mT)}(x - ${wrap(xT)}) ${BS}Rightarrow ${color(GREEN, tang)}`], text: tang });
    steps.push({ title: 'The normal', note: 'The normal is perpendicular to the tangent, so its gradient is −1/m.', blocks: [isZ(m) ? `${text('the tangent is horizontal, so the normal is the vertical line ')}${norml}` : `m_{normal} = -${BS}frac{1}{${wrap(mT)}} = ${await texOf(await norm(`-1/(${m})`))},${BS}quad ${color(GREEN, norml)}`], text: norml });
    return steps;
  }
  steps.push({ title: 'The tangent and the normal', blocks: [`${text('tangent: ')}${color(GREEN, tang)},${BS}quad ${text('normal: ')}${color(GREEN, norml)}`], text: `tangent ${tang}; normal ${norml}` });
  return steps;
}

export const SPECS = {
  conic: {
    title: 'Conic section  (completing the square)',
    intro: 'For x² and y² terms with no xy term: completes the square, names the conic (circle, ellipse, hyperbola, parabola), gives its centre / vertex, foci, eccentricity, directrix or asymptotes, and draws it.',
    fields: [expr('eq', 'Equation', 'x^2 + 4y^2 - 4x + 8y + 4 = 0', 'e.g. x² + y² − 4x + 6y − 3 = 0,  9x² − 4y² − 36x − 8y − 4 = 0,  y² − 4y − 8x + 20 = 0')],
    example: { eq: 'x^2+4*y^2-4*x+8*y+4=0' },
    build: conic,
  },
  parametric: {
    title: 'Parametric equations',
    intro: 'Eliminates the parameter, finds dy/dx and d²y/dx² and draws the curve.',
    fields: [expr('x', 'x =', 't^2'), expr('y', 'y =', '2t'), opt(expr('t0', 't from (optional)', '-3')), opt(expr('t1', 't to (optional)', '3'))],
    example: { x: 't^2', y: '2t' },
    build: (v) => inRadians(() => parametric(v)),
  },
  polarcurve: {
    title: 'Polar curve  r = f(θ)',
    intro: 'A table of values, symmetry tests and the graph of a polar curve.',
    fields: [expr('r', 'r =', '2(1 + cos(theta))', 'Use theta for the angle, e.g. 2cos(theta), 1 + sin(theta), 3sin(2theta)')],
    example: { r: '2*(1+cos(theta))' },
    build: (v) => inRadians(() => polarCurve(v)),   // symmetry is tested with pi
  },
  polarconv: {
    title: 'Polar ↔ Cartesian',
    intro: 'Converts a point either way, or an equation r = f(θ) into x and y, or x and y into r and θ.',
    fields: [
      sel('mode', 'Convert', [['pt2polar', 'a point (x, y) → (r, θ)'], ['polar2pt', 'a point (r, θ) → (x, y)'], ['eq2cart', 'a polar equation → Cartesian'], ['eq2polar', 'a Cartesian equation → polar']], 'eq2cart'),
      expr('a', 'x  /  r  /  the equation', 'r = 2 cos(theta)', 'A point: type its first number here and the second below. An equation: type it here.'),
      opt(expr('b', 'y  /  θ  (points only)', '')),
    ],
    example: { a: 'r=2*cos(theta)' },
    build: polarConv,
  },
  ctangent: {
    title: 'Tangent and normal to a curve F(x, y) = 0',
    intro: 'Implicit differentiation at a point of the curve, then the equations of the tangent and the normal.',
    fields: [expr('eq', 'Equation of the curve', 'x^2 + y^2 - 4x + 6y - 3 = 0'), expr('x0', 'x of the point', '2'), expr('y0', 'y of the point', '1')],
    example: { eq: 'x^2+y^2-4*x+6*y-3=0', x0: '2', y0: '1' },
    build: curveTangent,
  },
};

export const TESTS = [
  ['conic', { eq: 'x^2+y^2-4*x+6*y-3=0' }], ['conic', { eq: 'x^2+4*y^2-4*x+8*y+4=0' }], ['conic', { eq: '9*x^2-4*y^2-36*x-8*y-4=0' }], ['conic', { eq: 'y^2-4*y-8*x+20=0' }],
  ['conic', { eq: 'x^2-4*x-8*y+12=0' }], ['conic', { eq: '4*y^2-x^2-8*y+2*x-1=0' }],
  ['parametric', { x: 't^2', y: '2*t', t0: '', t1: '' }], ['parametric', { x: '3*cos(t)', y: '2*sin(t)', t0: '0', t1: '2*pi' }], ['parametric', { x: '2*t+1', y: 't-3', t0: '', t1: '' }],
  ['polarcurve', { r: '2*(1+cos(theta))' }], ['polarcurve', { r: '3*sin(2*theta)' }],
  ['polarconv', { mode: 'pt2polar', a: '-1', b: 'sqrt(3)' }], ['polarconv', { mode: 'polar2pt', a: '2', b: 'pi/3' }], ['polarconv', { mode: 'eq2cart', a: 'r=2*cos(theta)' }], ['polarconv', { mode: 'eq2cart', a: 'r=1+cos(theta)' }], ['polarconv', { mode: 'eq2polar', a: 'x^2+y^2=4*x' }],
  ['ctangent', { eq: 'x^2+y^2-4*x+6*y-3=0', x0: '2', y0: '1' }], ['ctangent', { eq: 'x^2/4+y^2=2', x0: '2', y0: '1' }],
];

// A curve F(x, y) = 0 given implicitly:
//   - differentiate the first-derivative relation again (the "show that ... d2y/dx2" part of the exam question)
//   - stationary points: dy/dx = 0, put into the curve, nature from the second derivative
// `implicitFn` is the implicit differentiation wizard (topic78.js); it leaves the relation  A dy/dx + B = 0  in steps.rel.
import { BS, GREEN, color, text, wrap, isZ, E, giac, norm, texOf, listItems, lines, inRadians, numOf } from './common.js';
import { realRoots } from './topic1b.js';

const cdotOff = (t) => t.replace(/([\da-z}])\s*\\cdot\s*(?=[a-z(]|\\left\()/g, '$1 ');
const T = async (g) => cdotOff(await texOf(g));
const P1 = `${BS}frac{dy}{dx}`, P2 = `${BS}frac{d^{2}y}{dx^{2}}`, P1sq = `${BS}left(${P1}${BS}right)^{2}`;
const hasV = (t, v) => new RegExp(`(^|[^A-Za-z_])${v}([^A-Za-z_]|$)`).test(t);
const bad = (t) => /undef|infinity|error|\?/i.test(t);
const plain = (g) => String(g).replace(/\*/g, '');

/** terms joined with their signs; items [{ c: coefficient (Giac), base: LaTeX or '' }] */
async function joinSigned(items) {
  const out = [];
  for (const it of items) {
    if (isZ(it.c)) continue;
    let c = it.c, neg = false;
    if (/^-/.test(c) && !/[+-]/.test(c.slice(1))) { neg = true; c = c.slice(1); }
    const cT = c === '1' && it.base ? '' : await T(c);
    const body = it.base ? `${cT ? `${wrap(cT)}${BS},` : ''}${it.base}` : cT;
    out.push(`${out.length ? (neg ? '- ' : '+ ') : (neg ? '-' : '')}${body}`);
  }
  return out.join(' ') || '0';
}

/** the steps that differentiate  A y' + B = 0  once more, ending with  A y'' + Ay (y')^2 + (Ax + By) y' + Bx = 0 */
export async function secondRelation(A, B, relTex) {
  const [Ax, Ay, Bx, By] = [await norm(`diff(${A},x)`), await norm(`diff(${A},y)`), await norm(`diff(${B},x)`), await norm(`diff(${B},y)`)];
  const mid = await norm(`(${Ax})+(${By})`);
  const dA = await joinSigned([{ c: Ax, base: '' }, { c: Ay, base: P1 }]);
  const dB = await joinSigned([{ c: Bx, base: '' }, { c: By, base: P1 }]);
  const AT = await T(A);
  const full = await joinSigned([{ c: A, base: P2 }, { c: Ay, base: P1sq }, { c: mid, base: P1 }, { c: Bx, base: '' }]);
  return {
    Bx, Ax, Ay, By, A,
    steps: [{
      title: 'Differentiate the relation again',
      link: 'The relation holds for every point of the curve, so it can be differentiated again with respect to x, with y a function of x.',
      note: 'The first term is a product: use the product rule. Every y brings a factor dy/dx, and dy/dx itself brings d²y/dx².',
      blocks: [
        relTex,
        `${BS}frac{d}{dx}${BS}left[${wrap(AT)}${P1}${BS}right] = ${BS}left(${dA}${BS}right)${P1} + ${wrap(AT)}${P2}`,
        `${BS}frac{d}{dx}${BS}left[${await T(B)}${BS}right] = ${dB}`,
        text('Adding, and collecting the terms:'),
        color(GREEN, `${full} = 0`),
      ],
      text: 'second relation',
    }],
  };
}

export async function implicitStationary(v, implicitFn) {
  return inRadians(async () => {
    const base = await implicitFn({ eq: v.eq, x0: '', y0: '' });
    const rel = base.rel;
    if (!rel) throw new Error('Could not read this equation.');
    const { A, B, L, R, dydx, Lr, Rr } = rel;
    const steps = [...base];
    const [AT, BT] = [await T(A), await T(B)];
    const relTex = `${await joinSigned([{ c: A, base: P1 }, { c: B, base: '' }])} = 0`;

    // 1. the second relation (the "show that" part)
    const sec = await secondRelation(A, B, relTex);
    steps.push(...sec.steps);

    // 2. stationary points
    steps.push({
      title: 'Stationary points:  dy/dx = 0', link: 'A stationary point has dy/dx = 0. Put dy/dx = 0 into the relation from the first differentiation.',
      note: 'With dy/dx = 0 the term with dy/dx disappears.',
      blocks: [relTex, `${BS}frac{dy}{dx} = 0 ${BS}quad ${BS}Rightarrow ${BS}quad ${color(GREEN, `${BT} = 0`)}`],
      text: `${B} = 0`,
    });
    const F = `(${L})-(${R})`;
    const linY = !isZ(await norm(`diff(${B},y)`)) && isZ(await norm(`diff(${B},y,2)`));
    const linX = !isZ(await norm(`diff(${B},x)`)) && isZ(await norm(`diff(${B},x,2)`));
    let pts = [], subTex = [];
    const [LrT, RrT] = [cdotOff(await texOf(Lr)), cdotOff(await texOf(Rr))];
    const putIn = (tex, name, valT) => tex.replace(new RegExp(`(^|[^A-Za-z\\\\])${name}(?![A-Za-z])`, 'g'), (m, pre) => `${pre}(${valT})`);
    if (linY || linX) {
      const iv = linY ? 'y' : 'x', ov = linY ? 'x' : 'y';
      const sol = listItems((await giac(`solve(${B}=0,${iv})`)).trim()).map((q) => q.replace(new RegExp(`^${iv}=`), '')).filter((q) => q && !bad(q));
      if (!sol.length) throw new Error('Could not solve dy/dx = 0 for this curve.');
      const ex = await norm(sol[0]), exT = await T(ex);
      const eq2 = await norm(`expand(subst(${F},${iv}=${ex}))`);
      // realRoots solves for x: when the unknown left is y, write it as x for the solving only
      const polyX = await norm(`numer(normal(${ov === 'x' ? eq2 : await norm(`subst(${eq2},y=x)`)}))`);
      const roots = await realRoots(polyX);
      for (const r of roots) {
        const other = await norm(`simplify(subst(${ex},${ov}=${r.s}))`);
        pts.push(linY ? { x: r.s, y: other } : { x: other, y: r.s });
      }
      const roT = await Promise.all(roots.map(async (r) => `${ov} = ${await T(r.s)}`));
      steps.push({
        title: 'Put it into the equation of the curve', link: `Solve ${plain(B)} = 0 for ${iv}, then replace ${iv} in the equation of the curve: this leaves one unknown.`,
        blocks: [
          `${BT} = 0 ${BS}quad ${BS}Rightarrow ${BS}quad ${iv} = ${exT}`,
          `${putIn(LrT, iv, exT)} = ${putIn(RrT, iv, exT)}`,
          `${await T(eq2)} = 0`,
          roots.length ? roT.join(`${BS}quad ${text('or')}${BS}quad `) : text('There is no real solution, so there are no stationary points.'),
        ],
        text: pts.map((p) => `(${p.x}, ${p.y})`).join(' ') || 'none',
      });
    } else {
      const sol = String(await giac(`solve([${F}=0,${B}=0],[x,y])`)).trim();
      const m = listItems(sol).map((q) => q.replace(/[\[\]]/g, '').split(',').map((z) => z.trim()));
      for (const [px, py] of m) if (px && py && !bad(px + py)) pts.push({ x: await norm(px), y: await norm(py) });
      steps.push({ title: 'Solve with the equation of the curve', link: 'Solve the two equations together.', blocks: [lines([`${BT} &= 0`, `${await T(L)} &= ${await T(R)}`])], text: pts.map((p) => `(${p.x}, ${p.y})`).join(' ') || 'none' });
    }
    // dy/dx = -B/A is only 0 where A is not 0
    const ok = [];
    for (const p of pts) {
      const a = await norm(`subst(${A},[x,y]=[${p.x},${p.y}])`);
      if (!isZ(a)) ok.push({ ...p, a });
    }
    const pT = async (p) => `(${await T(p.x)}, ${await T(p.y)})`;
    steps.push({
      title: 'The stationary points', link: 'Write the x and y values together.',
      note: pts.length > ok.length ? 'A point where the coefficient of dy/dx is also 0 is not a stationary point: dy/dx is not 0 there.' : undefined,
      blocks: [ok.length ? color(GREEN, (await Promise.all(ok.map(pT))).join(`,${BS}quad `)) : text('There are no stationary points.')],
      text: ok.map((p) => `(${p.x}, ${p.y})`).join(' ') || 'none',
    });

    // 3. their nature
    if (ok.length) {
      const BxT = await T(sec.Bx);
      const formula = `-${BS}frac{${BxT}}{${wrap(AT)}}`;
      const rows = [];
      for (const p of ok) {
        const vv = await norm(`subst(-(${sec.Bx})/(${A}),[x,y]=[${p.x},${p.y}])`);
        const n = await numOf(vv);
        const xT = await T(p.x), yT = await T(p.y);
        const sub = putIn(putIn(formula, 'x', xT), 'y', yT);
        const kind = n < 0 ? 'maximum' : 'minimum';
        const col = n < 0 ? '#d9731a' : '#1769c9';
        rows.push(`${await pT(p)}:${BS}quad y'' = ${sub} = ${await T(vv)} ${n < 0 ? '< 0' : '> 0'} ${BS}Rightarrow ${color(col, text(kind))}`);
      }
      steps.push({
        title: 'The nature of each stationary point', link: 'With dy/dx = 0 the second relation reduces to A·y″ + Bx = 0, which gives y″. Its sign tells the nature.',
        note: 'y″ < 0: maximum.  y″ > 0: minimum.',
        blocks: [`${wrap(AT)}${P2} + ${await T(sec.Bx)} = 0 ${BS}quad ${BS}Rightarrow ${BS}quad ${P2} = ${formula}`, lines(rows)],
        text: ok.map((p) => `(${p.x}, ${p.y})`).join(' '),
      });
    }
    steps.rel = rel;
    return steps;
  });
}

/** the "second derivative" steps for the implicit differentiation wizard (the Also find d²y/dx² option) */
export async function implicitSecond(base) {
  const rel = base.rel;
  const relTex = `${await joinSigned([{ c: rel.A, base: P1 }, { c: rel.B, base: '' }])} = 0`;
  return (await secondRelation(rel.A, rel.B, relTex)).steps;
}
void E; void hasV;

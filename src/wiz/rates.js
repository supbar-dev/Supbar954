// Connected rates of change. As with maximum / minimum problems only the first part differs (the relation from the
// picture); then: differentiate it, chain rule  dQ/dt = dQ/dx × dx/dt, put the value in, solve for the rate wanted.
import { BS, GREEN, color, text, E, giac, norm, texOf, listItems, expr, sel, opt, inRadians, numOf } from './common.js';

const cdotOff = (t) => t.replace(/([\da-zA-Z}])\s*\\cdot\s*(?=[a-zA-Z]|\\left\(|\\pi|\\sqrt)/g, '$1 ');
const T = async (g) => cdotOff(await texOf(g));
const raw = async (g) => String(await giac(g)).trim();
const round = (n) => String(Math.round(n * 10000) / 10000);
const decimal = async (g) => { if (!/pi|sqrt|\//.test(g)) return ''; const n = await numOf(g); return Number.isFinite(n) ? ` ${BS}approx ${round(n)}` : ''; };
/** a number times a power of π, written as a fraction with π in the right place */
const hand = async (g) => {
  if (!/pi/.test(g)) return T(g);
  const c = await norm(`normal((${g})*pi)`);
  if (!/pi/.test(c)) return `${BS}frac{${await T(c)}}{${BS}pi}`;
  const d = await norm(`normal((${g})/pi)`);
  if (!/pi/.test(d) && /[+-]/.test(d.slice(1)) && !/^[(].*[)][/]/.test(d)) return `${BS}pi ${BS}left(${await T(d)}${BS}right)`;
  return T(g);
};

// ---- pictures -------------------------------------------------------------------------------------------------------
const svg = (body) => (box) => {
  box.innerHTML = `<svg viewBox="0 0 360 240" style="width:100%;max-width:440px;display:block;margin:auto;font:16px system-ui,sans-serif" fill="none" stroke="currentColor" stroke-width="1.8">${body}</svg>`;
};
const P = (d, more = '') => `<path d="${d}" ${more}/>`;
const S = (x, y, t, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" stroke="none" fill="currentColor">${t}</text>`;
const water = 'stroke="#1769c9" fill="#1769c9" fill-opacity="0.28"';
const mark = 'stroke="#e8590c" stroke-width="2.6"';
const tank = (R, H) => `${P('M80 40 L280 40 L180 215 Z')}${P('M123 115 L237 115 L180 215 Z', water)}${P('M180 40 L180 215', 'stroke-dasharray="5 4"')}${P('M180 40 L280 40', mark)}${P('M180 115 L237 115', mark)}${P('M237 115 L237 215', 'stroke-dasharray="3 3"')}${S(230, 32, R)}${S(208, 108, 'r')}${S(245, 170, 'h', 'start')}${S(170, 80, H, 'end')}`;

const SHAPES = {
  cone: {
    label: 'Conical tank (vertex down)', needs: 'RH', x: 'h', Q: 'V', quantity: 'volume of water',
    draw: (R, H) => svg(tank(R, H)),
    note: (R, H) => `Tank: top radius ${R}, height ${H}. Water: depth h, radius of the surface r.`,
    relation: async (R, H) => ({
      lines: [`${BS}frac{r}{h} = ${BS}frac{${await T(R)}}{${await T(H)}}${BS}quad ${text('(similar triangles)')}`, `r = ${await T(`(${R})*h/(${H})`)}`, `V = ${BS}frac{1}{3}${BS}pi r^{2} h`],
      f: `pi*((${R})*h/(${H}))^2*h/3`, area: ['A', 'area of the water surface', `pi*((${R})*h/(${H}))^2`, `${BS}pi r^{2}`],
    }),
  },
  pyramid: {
    label: 'Inverted square pyramid tank', needs: 'RH', side: true, x: 'h', Q: 'V', quantity: 'volume of water',
    draw: (a, H) => svg(`${P('M80 40 L280 40 L180 215 Z')}${P('M123 115 L237 115 L180 215 Z', water)}${P('M180 40 L180 215', 'stroke-dasharray="5 4"')}${P('M80 40 L280 40', mark)}${P('M123 115 L237 115', mark)}${P('M237 115 L237 215', 'stroke-dasharray="3 3"')}${S(230, 32, a)}${S(208, 108, 'x')}${S(245, 170, 'h', 'start')}${S(170, 80, H, 'end')}`),
    note: (a, H) => `Tank: square top of side ${a}, height ${H}. Water: depth h, side of the surface x.`,
    relation: async (a, H) => ({
      lines: [`${BS}frac{x}{h} = ${BS}frac{${await T(a)}}{${await T(H)}}${BS}quad ${text('(similar triangles)')}`, `x = ${await T(`(${a})*h/(${H})`)}`, `V = ${BS}frac{1}{3} x^{2} h`],
      f: `((${a})*h/(${H}))^2*h/3`, area: ['A', 'area of the water surface', `((${a})*h/(${H}))^2`, 'x^{2}'],
    }),
  },
  hemisphere: {
    label: 'Hemispherical bowl', needs: 'R', x: 'h', Q: 'V', quantity: 'volume of water',
    draw: (R) => svg(`${P('M60 60 A120 120 0 0 0 300 60 Z')}${P('M76 120 A120 120 0 0 0 284 120 Z', water)}${P('M180 60 L180 180', 'stroke-dasharray="5 4"')}${P('M180 60 L284 120 L180 120', mark)}${S(235, 82, R, 'start')}${S(230, 138, 'r')}${S(170, 155, 'h', 'end')}`),
    note: (R) => `Bowl of radius ${R}. Water: depth h, radius of the surface r.`,
    relation: async (R) => ({
      lines: [`r^{2} = ${await T(`(${R})^2`)} - ${BS}left(${await T(R)} - h${BS}right)^{2} = ${await T(`2*(${R})*h`)} - h^{2}`, `V = ${BS}frac{1}{3}${BS}pi h^{2}${BS}left(3${BS}left(${await T(R)}${BS}right) - h${BS}right)`],
      f: `pi*h^2*(3*(${R})-h)/3`, area: ['A', 'area of the water surface', `pi*(2*(${R})*h-h^2)`, `${BS}pi r^{2}`],
    }),
  },
  cylinder: {
    label: 'Cylindrical tank', needs: 'R', x: 'h', Q: 'V', quantity: 'volume of water',
    draw: (R) => svg(`<ellipse cx="180" cy="45" rx="90" ry="18"/>${P('M90 45 L90 200 A90 18 0 0 0 270 200 L270 45')}${P('M90 125 A90 18 0 0 0 270 125 L270 200 A90 18 0 0 1 90 200 Z', water)}${P('M180 45 L270 45', mark)}${S(235, 20, R)}${S(280, 165, 'h', 'start')}`),
    note: (R) => `Tank of radius ${R}. Water of depth h.`,
    relation: async (R) => ({ lines: [`V = ${BS}pi ${BS}left(${await T(R)}${BS}right)^{2} h`], f: `pi*(${R})^2*h` }),
  },
  sphere: {
    label: 'Sphere (balloon)', needs: '', x: 'r', Q: 'V', quantity: 'volume',
    draw: () => svg(`<circle cx="180" cy="120" r="95"/><ellipse cx="180" cy="120" rx="95" ry="24" stroke-dasharray="4 4"/>${P('M180 120 L275 120', mark)}${S(228, 112, 'r')}`),
    note: () => 'Sphere of radius r, growing or shrinking.',
    relation: async () => ({ lines: [`V = ${BS}frac{4}{3}${BS}pi r^{3}`], f: '4*pi*r^3/3', area: ['A', 'surface area', '4*pi*r^2', `4${BS}pi r^{2}`] }),
  },
  cube: {
    label: 'Cube', needs: '', x: 'x', Q: 'V', quantity: 'volume',
    draw: () => svg(`${P('M100 90 h120 v120 h-120 Z M100 90 l45 -45 h120 l-45 45 M265 45 v120 l-45 45')}${S(160, 232, 'x', 'middle')}`),
    note: () => 'Cube of side x.',
    relation: async () => ({ lines: ['V = x^{3}'], f: 'x^3', area: ['A', 'surface area', '6*x^2', '6x^{2}'] }),
  },
  circle: {
    label: 'Circle (ripple, oil patch)', needs: '', x: 'r', Q: 'A', quantity: 'area',
    draw: () => svg(`<circle cx="180" cy="120" r="95" ${water}/>${P('M180 120 L275 120', mark)}${S(228, 112, 'r')}`),
    note: () => 'Circle of radius r, spreading.',
    relation: async () => ({ lines: [`A = ${BS}pi r^{2}`], f: 'pi*r^2', area: ['C', 'circumference', '2*pi*r', `2${BS}pi r`] }),
  },
};

const FIND = [
  ['length', 'the rate of the volume (area) is given: find the rate of the length'],
  ['volume', 'the rate of the length is given: find the rate of the volume (area)'],
  ['out', 'water flows in and out; the rate of the depth is given: find the outflow rate'],
];

async function rates(v) {
  return inRadians(async () => {
    const steps = [];
    let x, Q, f, area = null;
    // the closing sentence: which quantity changes, and which way
    const says = async (what, g) => { const n = await numOf(g); return `${text(`so ${what} is ${n < 0 ? 'decreasing' : 'increasing'} at `)}${await hand(n < 0 ? await norm(`-(${g})`) : g)}${text(' units per unit time')}`; };
    let closing = null;
    if (v.shape === 'own') {
      const parts = E(String(v.rel || '')).split('=');
      const head = String(v.rel || '').split('=')[0].trim();
      if (parts.length !== 2 || !/^[A-Za-z]$/.test(head)) throw new Error('Write the relation as a letter = an expression, for example  y = x^2 + 3x.');
      Q = head; f = parts[1];
      const found = [...new Set(f.replace(/sqrt|sin|cos|tan|ln|exp|pi/g, ' ').match(/[A-Za-z]/g) || [])].filter((c) => c !== 'e');
      if (found.length !== 1) throw new Error('The right-hand side needs exactly one letter.');
      x = found[0];
      steps.push({ title: 'The relation', goal: false, blocks: [`${Q} = ${await T(f)}`], text: `${Q} = ${f}` });
      // a second quantity of the same length (for example the area of the water surface), when the question asks for its rate too
      if (v.also === 'yes' && String(v.rel2 || '').trim()) {
        const p2 = E(String(v.rel2)).split('=');
        const h2 = String(v.rel2).split('=')[0].trim();
        if (p2.length !== 2 || !/^[A-Za-z]$/.test(h2) || h2 === Q) throw new Error(`Write the second relation as another letter = an expression in ${x}, for example  A = pi*(2*x - x^2).`);
        const f2 = [...new Set(p2[1].replace(/sqrt|sin|cos|tan|ln|exp|pi/g, ' ').match(/[A-Za-z]/g) || [])].filter((ch) => ch !== 'e');
        if (f2.some((ch) => ch !== x)) throw new Error(`The second relation must use the same letter ${x} as the first.`);
        area = [h2, 'second quantity', p2[1], ''];
        steps.push({ title: 'The second quantity', goal: false, blocks: [`${h2} = ${await T(p2[1])}`], text: `${h2} = ${p2[1]}` });
      }
    } else {
      const shape = SHAPES[v.shape];
      x = shape.x; Q = shape.Q;
      let R = '', H = '';
      if (shape.needs) R = await norm(E(String(v.R || '').trim() || 'R'));
      if (shape.needs === 'RH') H = await norm(E(String(v.H || '').trim() || 'H'));
      const m = await shape.relation(R, H);
      f = m.f; area = m.area || null;
      const tidy = await norm(`normal(${f})`);
      steps.push({ title: 'Draw and name the lengths', goal: false, note: shape.note(R, H), blocks: [text(shape.label)], widget: shape.draw(R, H), text: shape.label });
      steps.push({ title: 'The relation from the picture', link: 'Write the quantity using one changing length only.', blocks: [...m.lines, color(GREEN, `${Q} = ${await hand(tidy)}`)], text: `${Q} = ${tidy}` });
      f = tidy;
    }
    const dQ = `${BS}frac{d${Q}}{dt}`, dx = `${BS}frac{d${x}}{dt}`, dQdx = `${BS}frac{d${Q}}{d${x}}`;
    const slope = await norm(`diff(${f},${x})`);
    steps.push({ title: `Differentiate with respect to ${x}`, link: 'The chain rule needs this derivative.', blocks: [`${dQdx} = ${await hand(slope)}`], text: `d${Q}/d${x} = ${slope}` });
    steps.push({ title: 'The chain rule', note: 'Both quantities change with time t.', blocks: [`${dQ} = ${dQdx} ${BS}times ${dx}`], text: 'chain rule' });

    // the instant asked about: the length itself, or the value of the quantity
    const given = await norm(E(v.at));
    let at = given;
    if (v.atkind === 'Q') {
      const sols = listItems(await raw(`solve((${f})=(${given}),${x})`)).map((s) => s.replace(new RegExp(`^${x}\\s*=\\s*`), ''));
      const real = [];
      for (const s of sols) { const n = await numOf(s); if (Number.isFinite(n) && n > 0) real.push(await norm(s)); }
      if (!real.length) throw new Error(`No positive value of ${x} gives ${Q} = ${given}.`);
      at = real[0];
      steps.push({ title: `Find ${x} at this instant`, link: `The rate is needed when ${Q} has a given value.`, blocks: [`${await hand(f)} = ${await hand(given)}`, color(GREEN, `${x} = ${await hand(at)}${await decimal(at)}`)], text: `${x} = ${at}` });
    }
    const atT = await hand(at);
    const slopeAt = await norm(`normal(subst(${slope},${x}=${at}))`);
    const rate = await norm(E(v.rate));
    const rateT = await hand(rate);
    const par = (t) => (/^-|[+]/.test(t) ? `${BS}left(${t}${BS}right)` : t);
    const when = `${text('When ')}${x} = ${atT}:${BS}quad ${dQdx} = ${await hand(slopeAt)}`;

    if (v.find === 'volume') {
      const out = await norm(`normal((${slopeAt})*(${rate}))`);
      closing = await says(Q, out);
      steps.push({ title: 'Put in the values', link: 'Substitute only after differentiating.', blocks: [when, `${dQ} = ${par(await hand(slopeAt))} ${BS}times ${par(rateT)}`, color(GREEN, `${dQ} = ${await hand(out)}${await decimal(out)}`)], text: `d${Q}/dt = ${out}` });
    } else if (v.find === 'out') {
      const inflow = await norm(E(String(v.inflow || '').trim() || '0'));
      const net = await norm(`normal((${slopeAt})*(${rate}))`);
      const outflow = await norm(`normal((${inflow})-(${net}))`);
      closing = `${text('so water flows out at ')}${await hand(outflow)}${text(' units of volume per unit time')}`;
      steps.push({ title: 'The rate at which the volume changes', link: 'The depth rate gives the net rate of the water.', blocks: [when, `${dQ} = ${par(await hand(slopeAt))} ${BS}times ${par(rateT)} = ${await hand(net)}`], text: `net ${net}` });
      steps.push({ title: 'Rate in minus rate out', link: 'The net rate is what flows in less what flows out.', blocks: [`${dQ} = ${text('rate in')} - ${text('rate out')}`, `${await hand(net)} = ${await hand(inflow)} - ${text('rate out')}`, color(GREEN, `${text('rate out')} = ${await hand(outflow)}${await decimal(outflow)}`)], text: `out ${outflow}` });
    } else {
      if (await raw(`normal(${slopeAt})`) === '0') throw new Error(`d${Q}/d${x} is 0 at this value, so the rate cannot be found.`);
      const found = await norm(`normal((${rate})/(${slopeAt}))`);
      closing = await says(x, found);
      steps.push({ title: 'Put in the values and solve', link: 'Substitute only after differentiating.', blocks: [when, `${rateT} = ${par(await hand(slopeAt))} ${BS}times ${dx}`, color(GREEN, `${dx} = ${await hand(found)}${await decimal(found)}`)], text: `d${x}/dt = ${found}` });
    }

    // a second quantity, e.g. the area of the water surface
    if (v.also === 'yes' && area) {
      const [name, what, g, formula] = area;
      const dxdt = v.find === 'length' ? await norm(`normal((${rate})/(${slopeAt}))`) : rate;
      const gs = await norm(`normal(${g})`);
      const d = await norm(`diff(${gs},${x})`), dAt = await norm(`normal(subst(${d},${x}=${at}))`);
      const result = await norm(`normal((${dAt})*(${dxdt}))`);
      steps.push({ title: `The rate of the ${what}`, link: 'The same chain rule, with the second quantity.', blocks: [`${name} = ${formula ? `${formula} = ` : ''}${await hand(gs)}`, `${BS}frac{d${name}}{dt} = ${BS}frac{d${name}}{d${x}} ${BS}times ${dx} = ${par(await hand(dAt))} ${BS}times ${par(await hand(dxdt))}`, color(GREEN, `${BS}frac{d${name}}{dt} = ${await hand(result)}${await decimal(result)}`)], text: `d${name}/dt = ${result}` });
    }
    steps.push({ title: 'Conclusion', note: 'A positive rate means increasing, a negative rate decreasing. Write the units used in the question.', blocks: [color(GREEN, closing)], text: 'conclusion' });
    return steps;
  });
}


// ---- two quantities that change together (a ladder sliding down a wall, x y = 24, ...) ---------------------------------------
const ladderPic = (L) => svg(`${P('M70 30 L70 210 L330 210')}${P('M70 75 L255 210', 'stroke="#1769c9" stroke-width="3.4"')}${P('M70 75 L70 210', mark)}${P('M70 210 L255 210', mark)}${S(52, 148, 'y', 'end')}${S(165, 232, 'x')}${S(185, 128, L, 'start')}`);

async function relRates(v) {
  return inRadians(async () => {
    const steps = [];
    let lhs, rhs, Ltex = '';
    if (v.shape === 'ladder') {
      const L = await norm(E(String(v.L || '').trim() || 'L'));
      lhs = 'x^2+y^2'; rhs = `(${L})^2`; Ltex = await T(L);
      steps.push({ title: 'Draw and name the lengths', goal: false, note: `The ladder has length ${Ltex}. Let x be the distance of its foot from the wall and y the height of its top on the wall. Both change with time t, but the ladder does not change length.`, blocks: [text('ladder against a wall')], widget: ladderPic(Ltex), text: 'ladder: x foot, y top' });
      steps.push({ title: 'The relation between x and y', link: 'The wall, the ground and the ladder make a right-angled triangle, so use Pythagoras.', blocks: [`x^{2} + y^{2} = ${await T(`(${L})^2`)}`], text: `x^2 + y^2 = (${L})^2` });
    } else {
      const parts = E(String(v.rel || '')).split('=');
      if (parts.length !== 2) throw new Error('Write the relation with one "=", for example  x*y = 24.');
      [lhs, rhs] = parts;
      steps.push({ title: 'The relation between x and y', goal: false, blocks: [`${await T(lhs)} = ${await T(rhs)}`], text: `${lhs} = ${rhs}` });
    }
    const G = await norm(`(${lhs})-(${rhs})`);
    if (!/(^|[^A-Za-z])x([^A-Za-z]|$)/.test(G) || !/(^|[^A-Za-z])y([^A-Za-z]|$)/.test(G)) throw new Error('The relation must contain both x and y.');
    const Gx = await norm(`diff(${G},x)`), Gy = await norm(`diff(${G},y)`);
    const dxdt = `${BS}frac{dx}{dt}`, dydt = `${BS}frac{dy}{dt}`;
    const term = async (c, d) => { const t = await T(c); return c === '1' ? d : c === '-1' ? `-${d}` : /[+-]/.test(t.slice(1)) ? `${BS}left(${t}${BS}right)${d}` : `${t}${d}`; };
    const [tx, ty] = [await term(Gx, dxdt), await term(Gy, dydt)];
    steps.push({
      title: 'Differentiate both sides with respect to t', link: 'x and y both depend on t, so each term needs the chain rule: for example d/dt (x²) = 2x · dx/dt.',
      note: 'A constant (such as the length of the ladder) has derivative 0.',
      blocks: [`${BS}frac{d}{dt}${BS}left(${await T(lhs)}${BS}right) = ${BS}frac{d}{dt}${BS}left(${await T(rhs)}${BS}right)`, `${tx} ${ty.startsWith('-') ? '-' : '+'} ${ty.replace(/^-/, '')} = 0`], text: `${Gx} dx/dt + ${Gy} dy/dt = 0`,
    });

    // the instant: one of x, y is given; the other comes from the relation
    const [known, other] = v.atvar === 'y' ? ['y', 'x'] : ['x', 'y'];
    const at = await norm(E(v.at));
    const sols = listItems(await raw(`solve(subst(${G},${known}=${at})=0,${other})`)).map((s) => s.replace(new RegExp(`^${other}\\s*=\\s*`), '').replace(/=.*$/, ''));
    const real = [];
    for (const s of sols) { const n = await numOf(s); if (Number.isFinite(n)) real.push({ s: await norm(s), n }); }
    const pos = real.filter((q) => q.n > 0);
    if (!real.length) throw new Error(`No real value of ${other} when ${known} = ${v.at}.`);
    const oth = (pos[0] || real[0]).s;
    const [atT, othT] = [await T(at), await T(oth)];
    steps.push({
      title: `Find ${other} at this instant`, link: `The rates are needed when ${known} = ${atT}: put it into the relation to get ${other}.`,
      note: pos.length > 1 ? `There is more than one positive value; the first is used.` : (v.shape === 'ladder' ? 'A length is positive, so take the positive root.' : undefined),
      blocks: [`${await T(subst(lhs, known, at))} = ${await T(subst(rhs, known, at))}`, color(GREEN, `${other} = ${othT}${await decimal(oth)}`)], text: `${other} = ${oth}`,
    });

    // put the values in and solve for the rate wanted
    const [xv, yv] = known === 'x' ? [at, oth] : [oth, at];
    const GxA = await norm(`normal(subst(subst(${Gx},x=${xv}),y=${yv}))`), GyA = await norm(`normal(subst(subst(${Gy},x=${xv}),y=${yv}))`);
    const rate = await norm(E(v.rate)), rateT = await hand(rate);
    const given = v.given === 'y' ? 'y' : 'x', wanted = given === 'x' ? 'y' : 'x';
    const [cg, cw] = given === 'x' ? [GxA, GyA] : [GyA, GxA];            // coefficient of the given rate, of the wanted rate
    if (await raw(`normal(${cw})`) === '0') throw new Error(`The coefficient of d${wanted}/dt is 0 at this instant, so the rate cannot be found.`);
    const found = await norm(`normal(-(${cg})*(${rate})/(${cw}))`);
    const par = (t) => (/^-|[+]/.test(t) ? `${BS}left(${t}${BS}right)` : t);
    const dw = wanted === 'x' ? dxdt : dydt;
    const lhsGiven = `${par(await hand(cg))} ${BS}times ${par(rateT)}`;
    steps.push({
      title: `Put in the values and solve for d${wanted}/dt`, link: 'Substitute only after differentiating.',
      blocks: [`${text('When ')}x = ${await T(xv)},${BS}quad y = ${await T(yv)}${text(':')}`, `${par(await hand(GxA))}${dxdt} ${(await numOf(GyA)) < 0 ? '-' : '+'} ${par(await hand((await numOf(GyA)) < 0 ? await norm(`-(${GyA})`) : GyA))}${dydt} = 0`, `${lhsGiven} + ${par(await hand(cw))}${dw} = 0`, color(GREEN, `${dw} = ${await hand(found)}${await decimal(found)}`)], text: `d${wanted}/dt = ${found}`,
    });
    const n = await numOf(found);
    const what = v.shape === 'ladder' ? (wanted === 'y' ? 'the top of the ladder' : 'the foot of the ladder') : wanted;
    const verb = v.shape === 'ladder' ? (n < 0 ? (wanted === 'y' ? 'is sliding down the wall' : 'is moving towards the wall') : (wanted === 'y' ? 'is rising up the wall' : 'is moving away from the wall')) : (n < 0 ? 'is decreasing' : 'is increasing');
    steps.push({ title: 'Conclusion', note: 'A negative rate means the quantity is decreasing. Write the units used in the question.', blocks: [color(GREEN, `${text(`so ${what} ${verb} at `)}${await hand(n < 0 ? await norm(`-(${found})`) : found)}${text(' units per unit time')}`)], text: 'conclusion' });
    return steps;
  });
}
const subst = (e, v, val) => e.replace(new RegExp(`(?<![A-Za-z])${v}(?![A-Za-z])`, 'g'), `(${val})`);

export const SPECS = {
  rates: {
    title: 'Rates of change',
    intro: 'Pick the picture, or type your own relation. Then: chain rule, substitute the values, solve for the rate wanted. A decreasing quantity has a negative rate.',
    fields: [
      sel('shape', 'Picture', [...Object.entries(SHAPES).map(([k, s]) => [k, s.label]), ['own', 'My own relation (below)']], 'cone'),
      opt(expr('R', 'Radius (or side of the top of the pyramid)', '3', 'tanks and bowls only')),
      opt(expr('H', 'Height of the tank  (cone and pyramid only)', '9')),
      opt(expr('rel', 'My own relation  (only for "my own")', 'y = x^2 + 3x')),
      sel('find', 'What is given and wanted', FIND, 'length'),
      expr('rate', 'The given rate  (negative if decreasing)', '2'),
      opt(expr('inflow', 'Rate of water flowing in  (outflow questions only)', '5')),
      expr('at', 'At the instant when', '4', 'the value of the length, or of the volume'),
      sel('atkind', 'That value is', [['x', 'the length (depth, radius, side)'], ['Q', 'the volume (area)']], 'x'),
      sel('also', 'Also the rate of the surface area (circumference)?', [['no', 'no'], ['yes', 'yes']], 'no'),
      opt(expr('rel2', 'The second relation  (only for "my own")', 'A = pi*(2*x - x^2)', 'same letter as the first relation')),
    ],
    examples: [{ shape: 'cone', R: '3', H: '9', rel: '', find: 'length', rate: '2', inflow: '', at: '3', atkind: 'x', also: 'no' }],
    build: rates,
  },
  relrates: {
    title: 'Related rates of two lengths',
    intro: 'Two quantities x and y change together, linked by a relation (a ladder sliding down a wall: x² + y² = L²). Differentiate the relation with respect to t, put in the values, solve for the rate wanted.',
    fields: [
      sel('shape', 'Picture', [['ladder', 'Ladder against a wall'], ['own', 'My own relation of x and y']], 'ladder'),
      opt(expr('L', 'Length of the ladder', '10')),
      opt(expr('rel', 'Relation between x and y', 'x*y = 24')),
      sel('given', 'The rate given is', [['x', 'dx/dt  (x changes at a known rate)'], ['y', 'dy/dt  (y changes at a known rate)']], 'x'),
      expr('rate', 'The given rate  (negative if decreasing)', '0.5'),
      sel('atvar', 'At the instant when', [['x', 'x has the value'], ['y', 'y has the value']], 'x'),
      expr('at', 'The value', '6'),
    ],
    examples: [{ shape: 'ladder', L: '13', rel: '', given: 'x', rate: '1/2', atvar: 'x', at: '5' }],
    build: relRates,
  },
};

export const TESTS = [
  ['relrates', { shape: 'ladder', L: '13', rel: '', given: 'x', rate: '1/2', atvar: 'x', at: '5' }],
  ['relrates', { shape: 'own', L: '', rel: 'x*y = 24', given: 'x', rate: '2', atvar: 'x', at: '3' }],
  ['rates', { shape: 'cone', R: '3', H: '9', rel: '', find: 'length', rate: '2', inflow: '', at: '3', atkind: 'x', also: 'yes' }],
  ['rates', { shape: 'own', R: '', H: '', rel: 'y = x^2+3x', find: 'volume', rate: '2', inflow: '', at: '1', atkind: 'x', also: 'no' }],
  ['rates', { shape: 'own', R: '', H: '', rel: 'V = pi*(x^2*(9-x))/3', find: 'length', rate: '-2', inflow: '', at: '2', atkind: 'x', also: 'yes', rel2: 'A = pi*(6*x-x^2)' }],
];

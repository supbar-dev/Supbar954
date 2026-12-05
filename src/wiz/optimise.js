// Maximum and minimum problems. Only the first part differs from question to question: the picture gives one relation.
// The shape cards write that part out line by line with a cross-section; "my own problem" takes the relation as typed.
// From there the working is always the same: one variable, differentiate, solve = 0, second derivative, answer.
import { BS, GREEN, color, text, E, giac, norm, texOf, listItems, expr, sel, opt, inRadians, numOf } from './common.js';

const cdotOff = (t) => t.replace(/([\da-zA-Z}])\s*\\cdot\s*(?=[a-zA-Z]|\\left\(|\\pi|\\sqrt)/g, '$1 ');
const T = async (g) => cdotOff(await texOf(g));
const raw = async (g) => String(await giac(g)).trim();
/** sizes are positive, so |R| is just R */
const positive = async (g) => (/abs[(]/.test(g) ? norm(g.replace(/abs[(]([A-Za-z])[)]/g, '$1')) : g);
/** as written by hand: π(…) with the π in front of the bracket */
const hand = async (g) => {
  if (!/pi/.test(g)) return T(g);
  const inner = await norm(`normal((${g})/pi)`);
  if (/pi/.test(inner) || !/[+-]/.test(inner.slice(1)) || /^[(].*[)][/]/.test(inner)) return T(g);
  return `${BS}pi ${BS}left(${await T(inner)}${BS}right)`;
};
const lettersOf = (g) => [...new Set(String(g).replace(/(sqrt|sin|cos|tan|ln|exp|pi)/g, ' ').match(/[A-Za-z]/g) || [])];
const has = (g, v) => lettersOf(g).includes(v);
const swap = (g, v, by) => g.replace(new RegExp(`(?<![A-Za-z])${v}(?![A-Za-z(])`, 'g'), `(${by})`);
/** a number for a test: every constant letter is given the value 3 */
const sample = async (g, v, x, consts) => {
  let s = swap(g, v, String(x));
  for (const c of consts) s = swap(s, c, '3');
  return numOf(s);
};

// ---- the shared working: Q(v) is already in one variable -----------------------------------------------------------
async function optimiseSteps({ Q, v, name, goal, lo, hi, consts, showRange, after }) {
  const steps = [];
  const hiT = hi === null ? null : await T(hi), loT = await T(lo);
  if (showRange) {
    steps.push({ title: `The possible values of ${v}`, note: 'Lengths are positive, and the shape must still fit.', blocks: [hi === null ? `${v} > ${loT}` : `${loT} < ${v} < ${hiT}`], text: `range of ${v}` });
  }
  const d1 = await norm(`diff(${Q},${v})`);
  const d1T = await hand(d1);
  steps.push({ title: `Differentiate ${name} with respect to ${v}`, link: 'At a maximum or minimum the rate of change is zero.', blocks: [`${BS}frac{d${name}}{d${v}} = ${d1T}`], text: `d${name}/d${v} = ${d1}` });

  const numer = await norm(`numer(normal(diff(${Q},${v})))`);
  const found = listItems(await raw(`solve((${numer})=0,${v})`)).map((s) => s.replace(new RegExp(`^${v}\\s*=\\s*`), ''));
  const loN = await sample(lo, v, 0, consts), hiN = hi === null ? Infinity : await sample(hi, v, 0, consts);
  const inside = [];
  for (const s of found) {
    if (!s || /undef|error/i.test(s)) continue;
    const n = await sample(s, v, 0, consts);
    if (Number.isFinite(n) && n > loN + 1e-9 && n < hiN - 1e-9 && !inside.some((p) => Math.abs(p.n - n) < 1e-9)) inside.push({ s: await norm(s), n });
  }
  if (!inside.length) throw new Error(`d${name}/d${v} = 0 has no solution in the range of ${v}. Check the relation and the range.`);
  if (inside.length > 1) throw new Error(`More than one value of ${v} lies in the range. Give a narrower range.`);
  const root = inside[0];
  const rootT = await T(root.s);
  const others = found.filter((s) => s && !/undef|error/i.test(s));
  steps.push({
    title: `Solve  d${name}/d${v} = 0`, note: 'Keep only the value that makes sense for the shape.',
    blocks: [`${d1T} = 0`, ...(others.length > 1 ? [`${v} = ${(await Promise.all(others.map(async (q) => T(await positive(q))))).join(`${BS}quad ${text('or')}${BS}quad ${v} = `)}`] : []), color(GREEN, `${v} = ${rootT}`)],
    text: `${v} = ${root.s}`,
  });

  const d2 = await norm(`diff(${Q},${v},2)`);
  const at = await norm(`normal(subst(${d2},${v}=${root.s}))`);
  const sign = await sample(at, v, 0, consts);
  if (!Number.isFinite(sign) || Math.abs(sign) < 1e-9) throw new Error('The second derivative is 0 here, so it does not decide.');
  const kind = sign < 0 ? 'maximum' : 'minimum';
  steps.push({
    title: 'The second derivative test', link: `Check that this value gives a ${goal === 'min' ? 'minimum' : 'maximum'}, not the other kind.`,
    blocks: [`${BS}frac{d^{2}${name}}{d${v}^{2}} = ${await hand(d2)}`, `${v} = ${rootT}:${BS}quad ${BS}frac{d^{2}${name}}{d${v}^{2}} = ${await T(at)} ${sign < 0 ? '< 0' : '> 0'}`, color(GREEN, text(`so ${name} is a ${kind}.`))],
    text: kind,
  });
  if (goal && kind !== (goal === 'min' ? 'minimum' : 'maximum')) throw new Error(`This value gives a ${kind}, not a ${goal === 'min' ? 'minimum' : 'maximum'}.`);

  const value = await positive(await norm(`factor(normal(subst(${Q},${v}=${root.s})))`));
  const approx = consts.length ? NaN : await numOf(value);
  const rows = [`${v} = ${rootT}`];
  for (const [other, g] of after || []) rows.push(`${other} = ${await T(await positive(await norm(`normal(${swap(g, v, root.s)})`)))}`);
  rows.push(`${kind === 'maximum' ? text('Greatest ') : text('Least ')}${name} = ${await T(value)}${Number.isFinite(approx) && /pi|sqrt|\//.test(value) ? ` ${BS}approx ${Math.round(approx * 1000) / 1000}` : ''}`);
  steps.push({ title: 'Answer', link: 'Put the value back to get what the question asks for.', blocks: rows.map((r, i) => (i === rows.length - 1 ? color(GREEN, r) : r)), text: `${v}=${root.s}, ${name}=${value}` });
  return steps;
}

// ---- cross-sections ------------------------------------------------------------------------------------------------
const L = (x1, y1, x2, y2, dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${dash ? ' stroke-dasharray="5 4"' : ''}/>`;
const P = (d, cls = '') => `<path d="${d}" ${cls}/>`;
const S = (x, y, t, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" stroke="none" fill="currentColor">${t}</text>`;
const BOX = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="#e8590c"/>`;
const svg = (body) => (box) => {
  box.innerHTML = `<svg viewBox="0 0 360 250" style="width:100%;max-width:520px;display:block;margin:auto;font:16px system-ui,sans-serif" fill="none" stroke="currentColor" stroke-width="1.8">${body}</svg>`;
};
const ORANGE = 'stroke="#e8590c" stroke-width="2.6"';

// ---- the shape cards -----------------------------------------------------------------------------------------------
// each card: lengths to name, the reason for the relation, the line(s) that give it, then the quantity in one variable
const CARDS = {
  cylcone: {
    label: 'Cylinder inside a cone', needs: 'RH', v: 'r', hi: (R) => R,
    draw: (R, H) => svg(`${P('M80 220 L280 220 L180 30 Z')}${BOX(130, 125, 100, 95)}${L(180, 30, 180, 220, true)}${S(232, 238, R)}${S(150, 238, '')}${S(170, 80, H, 'end')}${S(206, 119, 'r')}${S(238, 175, 'h', 'start')}${P('M230 125 L280 220', ORANGE)}${P('M230 220 L280 220', ORANGE)}${P('M230 125 L230 220', ORANGE)}`),
    set: (R, H) => `Cone: radius ${R}, height ${H}. Cylinder: radius r, height h.`,
    why: 'The small triangle beside the cylinder is similar to the half cross-section of the cone.',
    relation: async (R, H) => ({ lines: [`${BS}frac{h}{${await T(R)} - r} = ${BS}frac{${await T(H)}}{${await T(R)}}`, `h = ${BS}frac{${await T(H)}${BS}left(${await T(R)} - r${BS}right)}{${await T(R)}}`], h: `(${H})*((${R})-r)/(${R})` }),
    quantities: { V: ['V', 'Volume of the cylinder', `${BS}pi r^{2} h`, (m) => `pi*r^2*(${m.h})`], S: ['S', 'Curved surface area of the cylinder', `2${BS}pi r h`, (m) => `2*pi*r*(${m.h})`] },
    after: (m) => [['h', m.h]],
  },
  cylsphere: {
    label: 'Cylinder inside a sphere', needs: 'R', v: 'h', hi: (R) => R,
    draw: (R) => svg(`<circle cx="180" cy="125" r="105"/>${BOX(110, 47, 140, 156)}${P('M180 125 L180 47', ORANGE)}${P('M180 47 L250 47', ORANGE)}${P('M180 125 L250 47', ORANGE)}<circle cx="180" cy="125" r="2.5" fill="currentColor"/>${S(215, 40, 'r')}${S(170, 90, 'h', 'end')}${S(222, 95, R, 'start')}${L(180, 125, 180, 203, true)}${S(170, 170, 'h', 'end')}`),
    set: (R) => `Sphere: radius ${R}. Cylinder: radius r, height 2h (h above the centre, h below).`,
    why: 'Join the centre to a corner of the cylinder: this is a radius of the sphere. Use Pythagoras.',
    relation: async (R) => ({ lines: [`r^{2} + h^{2} = ${await T(`(${R})^2`)}`, `r^{2} = ${await T(`(${R})^2`)} - h^{2}`], r2: `(${R})^2-h^2` }),
    quantities: { V: ['V', 'Volume of the cylinder', `${BS}pi r^{2}(2h)`, (m) => `2*pi*(${m.r2})*h`], S: ['S', 'Curved surface area of the cylinder', `2${BS}pi r(2h)`, (m) => `4*pi*h*sqrt(${m.r2})`] },
    after: (m) => [['r', `sqrt(${m.r2})`], ['2h', '2*h']],
  },
  cylhemi: {
    label: 'Cylinder inside a hemisphere', needs: 'R', v: 'h', hi: (R) => R,
    draw: (R) => svg(`${P('M60 200 A120 120 0 0 1 300 200 Z')}${BOX(110, 103, 140, 97)}${P('M180 200 L250 200', ORANGE)}${P('M250 200 L250 103', ORANGE)}${P('M180 200 L250 103', ORANGE)}${S(215, 218, 'r')}${S(258, 150, 'h', 'start')}${S(205, 138, R, 'end')}`),
    set: (R) => `Hemisphere: radius ${R}. Cylinder: radius r, height h.`,
    why: 'Join the centre of the base to a top corner of the cylinder: this is a radius. Use Pythagoras.',
    relation: async (R) => ({ lines: [`r^{2} + h^{2} = ${await T(`(${R})^2`)}`, `r^{2} = ${await T(`(${R})^2`)} - h^{2}`], r2: `(${R})^2-h^2` }),
    quantities: { V: ['V', 'Volume of the cylinder', `${BS}pi r^{2} h`, (m) => `pi*(${m.r2})*h`], S: ['S', 'Curved surface area of the cylinder', `2${BS}pi r h`, (m) => `2*pi*h*sqrt(${m.r2})`] },
    after: (m) => [['r', `sqrt(${m.r2})`]],
  },
  conesphere: {
    label: 'Cone inside a sphere', needs: 'R', v: 'h', hi: (R) => `2*(${R})`,
    draw: (R) => svg(`<circle cx="180" cy="125" r="105"/><path d="M180 20 L89 178 L271 178 Z" stroke="#e8590c"/>${L(180, 20, 180, 178, true)}${P('M180 125 L180 178', ORANGE)}${P('M180 178 L271 178', ORANGE)}${P('M180 125 L271 178', ORANGE)}<circle cx="180" cy="125" r="2.5" fill="currentColor"/>${S(225, 195, 'r')}${S(232, 145, R, 'start')}${S(170, 160, `h − ${R}`, 'end')}${S(170, 75, R, 'end')}`),
    set: (R) => `Sphere: radius ${R}. Cone: base radius r, height h (from the top of the sphere).`,
    why: 'The base of the cone is h − R below the centre. Join the centre to the edge of the base and use Pythagoras.',
    relation: async (R) => ({ lines: [`r^{2} + ${BS}left(h - ${await T(R)}${BS}right)^{2} = ${await T(`(${R})^2`)}`, `r^{2} = ${await T(`2*(${R})*h`)} - h^{2}`], r2: `2*(${R})*h-h^2` }),
    quantities: { V: ['V', 'Volume of the cone', `${BS}frac{1}{3}${BS}pi r^{2} h`, (m) => `pi*(${m.r2})*h/3`] },
    after: (m) => [['r', `sqrt(${m.r2})`]],
  },
  boxpyramid: {
    label: 'Cuboid (square base) inside a square pyramid', needs: 'RH', side: true, v: 'x', hi: (a) => a,
    draw: (a, H) => svg(`${P('M80 220 L280 220 L180 30 Z')}${BOX(130, 125, 100, 95)}${L(180, 30, 180, 220, true)}${S(180, 240, a)}${S(170, 80, H, 'end')}${S(155, 117, 'x')}${S(238, 175, 'h', 'start')}${P('M180 30 L230 125 L180 125 Z', ORANGE)}`),
    set: (a, H) => `Pyramid: square base of side ${a}, height ${H}. Cuboid: square base of side x, height h.`,
    why: 'In the cross-section, the small pyramid above the cuboid (height H − h, base x) is similar to the whole pyramid.',
    relation: async (a, H) => ({ lines: [`${BS}frac{${await T(H)} - h}{x} = ${BS}frac{${await T(H)}}{${await T(a)}}`, `h = ${await T(H)} - ${BS}frac{${await T(H)} x}{${await T(a)}}`], h: `(${H})-(${H})*x/(${a})` }),
    quantities: { V: ['V', 'Volume of the cuboid', 'x^{2} h', (m) => `x^2*(${m.h})`] },
    after: (m) => [['h', m.h]],
  },
  pyrsphere: {
    label: 'Square pyramid inside a sphere', needs: 'R', v: 'h', hi: (R) => `2*(${R})`,
    draw: (R) => svg(`<circle cx="180" cy="125" r="105"/><path d="M180 20 L89 178 L271 178 Z" stroke="#e8590c"/>${L(180, 20, 180, 178, true)}${P('M180 125 L180 178', ORANGE)}${P('M180 178 L271 178', ORANGE)}${P('M180 125 L271 178', ORANGE)}<circle cx="180" cy="125" r="2.5" fill="currentColor"/>${S(225, 195, 'd')}${S(232, 145, R, 'start')}${S(170, 160, `h − ${R}`, 'end')}${S(180, 240, 'section through two opposite corners of the base')}`),
    set: (R) => `Sphere: radius ${R}. Pyramid: square base of side x, height h. d = half the diagonal of the base.`,
    why: 'Cut through two opposite corners of the base. Half the diagonal is d = x/√2; then use Pythagoras with the radius.',
    relation: async (R) => ({ lines: [`d^{2} + ${BS}left(h - ${await T(R)}${BS}right)^{2} = ${await T(`(${R})^2`)},${BS}quad d^{2} = ${BS}frac{x^{2}}{2}`, `x^{2} = 2${BS}left(${await T(`2*(${R})*h`)} - h^{2}${BS}right)`], x2: `2*(2*(${R})*h-h^2)` }),
    quantities: { V: ['V', 'Volume of the pyramid', `${BS}frac{1}{3} x^{2} h`, (m) => `(${m.x2})*h/3`] },
    after: (m) => [['x', `sqrt(${m.x2})`]],
  },
  rectsemi: {
    label: 'Rectangle inside a semicircle', needs: 'R', v: 'x', hi: (R) => R,
    draw: (R) => svg(`${P('M60 200 A120 120 0 0 1 300 200 Z')}${BOX(110, 103, 140, 97)}${P('M180 200 L250 200', ORANGE)}${P('M250 200 L250 103', ORANGE)}${P('M180 200 L250 103', ORANGE)}${S(215, 218, 'x')}${S(145, 218, 'x')}${S(258, 155, 'y', 'start')}${S(205, 145, R, 'end')}`),
    set: (R) => `Semicircle: radius ${R}. Rectangle: width 2x, height y.`,
    why: 'Join the centre to a top corner of the rectangle: this is a radius. Use Pythagoras.',
    relation: async (R) => ({ lines: [`x^{2} + y^{2} = ${await T(`(${R})^2`)}`, `y = ${BS}sqrt{${await T(`(${R})^2`)} - x^{2}}`], y: `sqrt((${R})^2-x^2)` }),
    quantities: { V: ['A', 'Area of the rectangle', '2xy', (m) => `2*x*(${m.y})`], S: ['P', 'Perimeter of the rectangle', '4x + 2y', (m) => `4*x+2*(${m.y})`] },
    after: (m) => [['y', m.y], ['2x', '2*x']],
  },
};

async function solid(v) {
  return inRadians(async () => {
    const card = CARDS[v.shape];
    const R = await norm(E(v.R || 'R'));
    const H = card.needs === 'RH' ? await norm(E(String(v.H || '').trim() || 'H')) : null;
    const [name, what, formula, make] = card.quantities[v.what] || card.quantities.V;
    const consts = [...new Set([...lettersOf(R), ...lettersOf(H || '')])];
    if (consts.includes(card.v)) throw new Error(`The letter ${card.v} is used for the variable: give the size another letter.`);
    const m = await card.relation(R, H);
    const Q = await norm(`normal(${make(m)})`);
    const QT = /sqrt/.test(Q) ? await T(make(m)) : await hand(Q);
    const steps = [
      { title: 'Draw the cross-section', goal: false, note: card.set(R, H), blocks: [text(card.label)], widget: card.draw(R, H), text: card.label },
      { title: `What is to be made greatest`, link: 'Start with the formula for what the question asks about.', note: what + '.', blocks: [`${name} = ${formula}`], text: `${name} formula` },
      { title: 'The relation from the picture', link: 'There are two unknown lengths. The picture gives one equation linking them.', note: card.why, blocks: m.lines, text: 'relation' },
      { title: `${name} in terms of ${card.v} only`, link: 'Substitute, so that only one variable is left.', blocks: [`${name} = ${formula}`, color(GREEN, `${name} = ${QT}`)], text: `${name} = ${Q}` },
    ];
    steps.push(...await optimiseSteps({ Q, v: card.v, name, goal: 'max', lo: '0', hi: card.hi(R), consts, showRange: v.range === 'yes', after: card.after(m) }));
    return steps;
  });
}

async function own(v) {
  return inRadians(async () => {
    const parts = String(v.q).split('=');
    if (parts.length !== 2 || !/^\s*[A-Za-z]\s*$/.test(parts[0])) throw new Error('Write the quantity as a letter = an expression, for example  A = x y.');
    const name = parts[0].trim();
    let Q = E(parts[1]);
    const steps = [{ title: 'The quantity', goal: false, note: `${v.goal === 'min' ? 'Make it as small' : 'Make it as large'} as possible.`, blocks: [`${name} = ${await T(Q)}`], text: `${name}` }];
    let variable, after = [];
    const rel = String(v.rel || '').trim();
    if (rel) {
      const side = E(rel).split('=');
      if (side.length !== 2) throw new Error('The relation needs one "=" sign.');
      const elim = String(v.elim || '').trim();
      if (!/^[A-Za-z]$/.test(elim)) throw new Error('Give the letter to remove, for example  y.');
      const sols = listItems(await raw(`solve((${side[0]})-(${side[1]})=0,${elim})`)).map((s) => s.replace(new RegExp(`^${elim}\\s*=\\s*`), '')).filter((s) => s && !/undef|error/i.test(s));
      if (!sols.length) throw new Error(`The relation could not be solved for ${elim}.`);
      // of two roots the length is the positive one
      let pick = sols[0];
      for (const s of sols) { let t = s; for (const c of lettersOf(s)) t = swap(t, c, c === elim ? '1' : lettersOf(s).indexOf(c) ? '5' : '1'); if ((await numOf(t)) > 0) { pick = s; break; } }
      pick = await norm(pick);
      steps.push({ title: `Make ${elim} the subject`, link: 'Use the relation to remove one variable.', blocks: [`${await T(side[0])} = ${await T(side[1])}`, `${elim} = ${await T(pick)}`], text: `${elim} = ${pick}` });
      after = [[elim, pick]];
      Q = swap(Q, elim, pick);
    }
    const given = String(v.var || '').trim();
    const candidates = lettersOf(await norm(Q));
    variable = given || ['x', 'r', 'h', 't', 'y'].find((c) => candidates.includes(c)) || candidates[0];
    if (!variable || !candidates.includes(variable)) throw new Error('Say which letter is the variable.');
    const Qn = await norm(`normal(${Q})`);
    if (rel) steps.push({ title: `${name} in terms of ${variable} only`, link: 'Substitute, so that only one variable is left.', blocks: [color(GREEN, `${name} = ${await hand(Qn)}`)], text: `${name} = ${Qn}` });
    const consts = candidates.filter((c) => c !== variable);
    const lo = String(v.lo || '').trim() ? await norm(E(v.lo)) : '0';
    const hi = String(v.hi || '').trim() ? await norm(E(v.hi)) : null;
    steps.push(...await optimiseSteps({ Q: Qn, v: variable, name, goal: v.goal || 'max', lo, hi, consts, showRange: v.range === 'yes', after }));
    return steps;
  });
}

export const SPECS = {
  maxsolid: {
    title: 'Max / min: solids and shapes',
    intro: 'Choose the picture. The cross-section and the relation are written out, then: one variable, derivative = 0, second derivative test. Sizes can be numbers or letters.',
    fields: [
      sel('shape', 'Picture', Object.entries(CARDS).map(([k, c]) => [k, c.label]), 'cylcone'),
      expr('R', 'Radius of the cone / sphere / semicircle, or side of the pyramid base', '6', 'a number or a letter such as R'),
      opt(expr('H', 'Height (cone and pyramid only)', '12')),
      sel('what', 'Make greatest', [['V', 'volume (rectangle: area)'], ['S', 'curved surface area (rectangle: perimeter)']], 'V'),
      sel('range', 'State the range of the variable?', [['no', 'no'], ['yes', 'yes']], 'no'),
    ],
    examples: [{ shape: 'cylcone', R: '6', H: '12', what: 'V', range: 'no' }, { shape: 'cylsphere', R: 'R', H: '', what: 'V', range: 'no' }],
    build: solid,
  },
  maxown: {
    title: 'Max / min: my own problem',
    intro: 'Type the quantity and the relation linking the two letters. The relation removes one letter; then derivative = 0 and the second derivative test.',
    fields: [
      expr('q', 'Quantity', 'A = x y', 'a letter = an expression'),
      opt(expr('rel', 'Relation between the letters  (if there are two)', '2x + y = 60')),
      opt(expr('elim', 'Letter to remove', 'y')),
      sel('goal', 'Find the', [['max', 'maximum'], ['min', 'minimum']], 'max'),
      opt(expr('lo', 'Variable is greater than  (default 0)', '0')),
      opt(expr('hi', 'and less than  (optional)', '30')),
      opt(expr('var', 'Letter that is the variable  (only if unclear)', 'x')),
      sel('range', 'State the range of the variable?', [['no', 'no'], ['yes', 'yes']], 'no'),
    ],
    examples: [{ q: 'A = x y', rel: '2x + y = 60', elim: 'y', goal: 'max', lo: '', hi: '30', var: '', range: 'no' }],
    build: own,
  },
};

export const TESTS = [
  ['maxsolid', { shape: 'cylcone', R: '6', H: '12', what: 'V', range: 'no' }],
  ['maxown', { q: 'A = x y', rel: '2x + y = 60', elim: 'y', goal: 'max', lo: '', hi: '30', var: '', range: 'no' }],
];

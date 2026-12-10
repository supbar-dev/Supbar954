// Topic 4: complex numbers. Arithmetic, modulus-argument form (with an Argand diagram), de Moivre's theorem,
// nth roots, square roots of a complex number.
import {
  BS, GREEN, ORANGE, BLUE, color, text, wrap, isZ, E, giac, norm, texOf, listItems, splitTop, expr, sel, opt, lines, inRadians, numOf,
} from './common.js';
import { createPlot2D } from '../plot2d.js';

const reim = async (z) => [await norm(`re(${z})`), await norm(`im(${z})`)];
const fix = (x, d = 4) => String(Math.round(x * 10 ** d) / 10 ** d);
/** a + bi from real and imaginary Giac parts, as LaTeX */
const abi = async (a, b) => {
  const bn = await numOf(b);
  const aT = await texOf(a), bAbs = await texOf(await norm(`abs(${b})`));
  if (isZ(b)) return aT;
  const im = bAbs === '1' ? 'i' : `${bAbs}i`;
  if (isZ(a)) return `${bn < 0 ? '-' : ''}${im}`;
  return `${aT} ${bn < 0 ? '-' : '+'} ${im}`;
};

// ---- arithmetic ----------------------------------------------------------------------------------------------------
async function cxArith(v) {
  const op = v.op || 'add';
  const z = await norm(`expand(${E(v.z)})`), w = await norm(`expand(${E(v.w)})`);
  const [a, b] = await reim(z), [c, d] = await reim(w);
  const [zT, wT] = await Promise.all([abi(a, b), abi(c, d)]);
  const steps = [];
  steps.push({ title: 'The two numbers', note: 'Write each number as a + bi.', blocks: [`z = ${zT},${BS}quad w = ${wT}`], text: `z=${z}, w=${w}` });
  if (op === 'add' || op === 'sub') {
    const sg = op === 'add' ? '+' : '-';
    const re = await norm(`(${a})${sg}(${c})`), im = await norm(`(${b})${sg}(${d})`);
    steps.push({
      title: op === 'add' ? 'Add the real parts and the imaginary parts' : 'Subtract the real parts and the imaginary parts',
      blocks: [`z ${sg} w = (${await texOf(a)} ${sg} ${wrap(await texOf(c))}) + (${await texOf(b)} ${sg} ${wrap(await texOf(d))})i = ${color(GREEN, await abi(re, im))}`], text: `z${sg}w = ${re}+(${im})i`,
    });
    return steps;
  }
  if (op === 'mul') {
    const re = await norm(`(${a})*(${c})-(${b})*(${d})`), im = await norm(`(${a})*(${d})+(${b})*(${c})`);
    steps.push({
      title: 'Expand the product', note: 'Multiply each part of z by each part of w and use i² = −1.',
      blocks: [`zw = (${zT})(${wT}) = ${await texOf(a)}${BS}cdot ${wrap(await texOf(c))} + ${await texOf(a)}${BS}cdot ${wrap(await texOf(d))}i + ${wrap(await texOf(b))}i${BS}cdot ${wrap(await texOf(c))} + ${wrap(await texOf(b))}i${BS}cdot ${wrap(await texOf(d))}i`, `${BS}phantom{zw} = (ac - bd) + (ad + bc)i = (${await texOf(re)}) + (${await texOf(im)})i`], text: 'expanded using i^2=-1',
    });
    steps.push({ title: 'The product', blocks: [`zw = ${color(GREEN, await abi(re, im))}`], text: `zw = ${re}+(${im})i` });
  } else {
    if (isZ(c) && isZ(d)) throw new Error('Cannot divide by 0.');
    const den = await norm(`(${c})^2+(${d})^2`);
    const conj = await abi(c, await norm(`-(${d})`));
    const nr = await norm(`(${a})*(${c})+(${b})*(${d})`), ni = await norm(`(${b})*(${c})-(${a})*(${d})`);
    steps.push({ title: 'Multiply top and bottom by the conjugate of the denominator', note: 'The conjugate of c + di is c − di. The product (c + di)(c − di) = c² + d² is real.', blocks: [`${BS}frac{z}{w} = ${BS}frac{${zT}}{${wT}}${BS}cdot ${BS}frac{${conj}}{${conj}}`], text: 'multiply by conjugate' });
    const squared = async (q) => (/[-/]/.test(q) ? `${BS}left(${await texOf(q)}${BS}right)^{2}` : `${await texOf(q)}^{2}`);   // (-4)², not -4²
    steps.push({
      title: 'Expand the numerator and the denominator',
      blocks: [`${BS}text{numerator: } (${zT})(${conj}) = ${await abi(nr, ni)}`, `${BS}text{denominator: } (${wT})(${conj}) = ${await squared(c)} + ${await squared(d)} = ${await texOf(den)}`], text: `numerator ${nr}+(${ni})i, denominator ${den}`,
    });
    const re = await norm(`(${nr})/(${den})`), im = await norm(`(${ni})/(${den})`);
    steps.push({ title: 'Divide', blocks: [`${BS}frac{z}{w} = ${BS}frac{${await abi(nr, ni)}}{${await texOf(den)}} = ${color(GREEN, await abi(re, im))}`], text: `z/w = ${re}+(${im})i` });
  }
  const expect = await norm(op === 'mul' ? `expand((${z})*(${w}))` : `normal((${z})/(${w}))`);
  const last = steps[steps.length - 1].text;
  steps.push({ title: 'Check', blocks: [`${text('The CAS gives ')}${await texOf(expect)} ${color(GREEN, BS + 'checkmark')}`], text: `CAS: ${expect}; ${last}` });
  return steps;
}

// ---- modulus-argument form ----------------------------------------------------------------------------------------------
// the range the argument is given in, chosen on the entry page; 'sym' is the default
const RANGE = { sym: '−π < θ ≤ π', pos: '0 ≤ θ < 2π' };
const rangeOf = (v) => (v.range === 'pos' ? 'pos' : 'sym');
const rangeField = sel('range', 'Range of θ', Object.entries(RANGE), 'sym');
/** the turns m for which angle − 2mπ lies in the range */
const turns = (angle, range) => (range === 'pos' ? Math.floor(angle / (2 * Math.PI) + 1e-9) : Math.ceil((angle - Math.PI) / (2 * Math.PI) - 1e-9));
async function polarSteps(z, steps, label = 'z', range = 'sym') {
  const [a, b] = await reim(z);
  const [aN, bN] = await Promise.all([a, b].map(numOf));
  const r = await norm(`sqrt((${a})^2+(${b})^2)`);
  const rT = await texOf(r);
  const [aT, bT] = await Promise.all([a, b].map(texOf));
  steps.push({ title: `The modulus  |${label}|`, note: 'The modulus is the distance from the origin on the Argand diagram.', blocks: [`|${label}| = r = ${BS}sqrt{a^{2}+b^{2}} = ${BS}sqrt{${wrap(aT)}^{2} + ${wrap(bT)}^{2}} = ${color(GREEN, rT)}`], text: `r=${r}` });
  const quad = aN >= 0 && bN >= 0 ? (aN === 0 && bN === 0 ? 'origin' : aN === 0 ? 'the positive imaginary axis' : bN === 0 ? 'the positive real axis' : 'the first quadrant')
    : aN < 0 && bN >= 0 ? (bN === 0 ? 'the negative real axis' : 'the second quadrant') : aN < 0 ? 'the third quadrant' : (aN === 0 ? 'the negative imaginary axis' : 'the fourth quadrant');
  if (aN === 0 && bN === 0) throw new Error('The argument of 0 is not defined.');
  const principal = await inRadians(async () => norm(`arg(${z})`));
  const turned = range === 'pos' && (await inRadians(async () => numOf(principal))) < 0;
  const th = turned ? await inRadians(async () => norm(`(${principal})+2*pi`)) : principal;
  const thT = await texOf(th), thN = await inRadians(async () => numOf(th));   // atan(4/3) must be read in radians
  const ref = await inRadians(async () => norm(`atan(abs((${b})/(${a})))`).catch(() => 'pi/2'));
  // how θ comes from the acute angle α, quadrant by quadrant, in the chosen range
  const onAxis = aN === 0 || bN === 0;
  const rule = onAxis ? '' : aN > 0 && bN > 0 ? `${BS}alpha` : aN < 0 && bN > 0 ? `${BS}pi - ${BS}alpha`
    : aN < 0 ? (range === 'pos' ? `${BS}pi + ${BS}alpha` : `-(${BS}pi - ${BS}alpha)`) : (range === 'pos' ? `2${BS}pi - ${BS}alpha` : `-${BS}alpha`);
  steps.push({
    title: `The argument  arg ${label}`, note: `Draw the number first: the quadrant decides which angle is right. Here ${RANGE[range]}.`,
    blocks: [`${BS}text{${label} lies on ${quad}.}`, onAxis ? ' ' : `${BS}alpha = ${BS}tan^{-1}${BS}left|${BS}frac{b}{a}${BS}right| = ${BS}tan^{-1}${BS}left|${BS}frac{${bT}}{${aT}}${BS}right| = ${await texOf(ref)}`, `${BS}theta = ${BS}arg ${label} = ${rule ? `${rule} = ` : ''}${color(GREEN, thT)} = ${fix(thN, 4)}${BS}text{ rad} = ${fix((thN * 180) / Math.PI, 2)}^{${BS}circ}`].filter((x) => x.trim()), text: `theta=${th}`,
  });
  steps.push({
    title: 'Modulus-argument (polar) form', note: 'r(cos θ + i sin θ), written shortly as r cis θ.',
    blocks: [`${label} = ${color(GREEN, `${rT === '1' ? '' : wrap(rT)}${BS}left(${BS}cos ${wrap(thT)} + i${BS}sin ${wrap(thT)}${BS}right)`)}`, `${label} = ${rT === '1' ? '' : `${wrap(rT)}${BS},`}${BS}operatorname{cis}${BS}left(${thT}${BS}right)`], text: `${label} = ${r}(cos(${th}) + i sin(${th}))`,
  });
  return { a: aN, b: bN, r, rN: await numOf(r), th, thN, rT, thT };
}
const argand = (pts, extra = {}) => (box) => {
  const g = createPlot2D(box);
  g.setScene({ equal: true, axes: ['Re', 'Im'], ...extra, ...pts });
};

async function cxPolar(v) {
  const z = await norm(`expand(${E(v.z)})`);
  const [a, b] = await reim(z);
  const steps = [];
  steps.push({ title: 'The complex number', blocks: [`z = ${await abi(a, b)}`], text: `z=${z}` });
  const p = await polarSteps(z, steps, 'z', rangeOf(v));
  const sc = Math.max(Math.abs(p.a), Math.abs(p.b), 1);
  steps.push({
    title: 'Argand diagram', note: 'The arrow from the origin has length |z| and makes the angle arg z with the positive real axis.',
    blocks: [`z = ${await abi(a, b)}`],
    widget: argand({
      points: [{ p: [p.a, p.b], label: `z (${fix(p.a, 2)}, ${fix(p.b, 2)})`, color: '#1769c9' }],
      segments: [{ a: [0, 0], b: [p.a, p.b], color: '#1769c9', arrow: true, label: `r = ${fix(p.rN, 3)}` }, { a: [p.a, 0], b: [p.a, p.b], color: '#999', dash: true }, { a: [0, p.b], b: [p.a, p.b], color: '#999', dash: true }],
      view: { xmin: -sc * 1.6, xmax: sc * 1.6, ymin: -sc * 1.3, ymax: sc * 1.3 },
    }),
    text: 'Argand diagram',
  });
  return steps;
}

// ---- de Moivre: powers and roots ----------------------------------------------------------------------------------------------
// mode 'pow' (the power wizard) or 'roots' (the roots wizard): both start from the modulus and argument
async function cxDeMoivre(v, mode) {
  const n = Number(v.n);
  if (!Number.isInteger(n) || n < 1 || n > 12) throw new Error('n must be a whole number from 1 to 12.');
  const z = await norm(`expand(${E(v.z)})`);
  const [a, b] = await reim(z);
  const steps = [];
  steps.push({ title: mode === 'pow' ? 'The number and the power' : 'The number whose roots are wanted', blocks: [mode === 'pow' ? `z = ${await abi(a, b)},${BS}quad z^{${n}}` : `w = ${await abi(a, b)},${BS}quad z^{${n}} = w`], text: `z=${z}, n=${n}` });
  const range = rangeOf(v);
  const p = await polarSteps(z, steps, mode === 'pow' ? 'z' : 'w', range);
  if (mode === 'pow') {
    steps.push({ title: "De Moivre's theorem", note: '(cos θ + i sin θ)ⁿ = cos nθ + i sin nθ, so zⁿ = rⁿ(cos nθ + i sin nθ).', blocks: [`z^{${n}} = ${wrap(p.rT)}^{${n}}${BS}left(${BS}cos ${n}${BS}theta + i${BS}sin ${n}${BS}theta${BS}right)`], text: 'de Moivre' });
    const rn = await norm(`(${p.r})^${n}`), nth = await inRadians(async () => norm(`${n}*(${p.th})`));
    const nthT = await texOf(nth);
    steps.push({ title: 'Raise the modulus and multiply the argument', blocks: [`z^{${n}} = ${await texOf(rn)}${BS}left(${BS}cos ${wrap(nthT)} + i${BS}sin ${wrap(nthT)}${BS}right)`], text: `z^n = ${rn}(cos(${nth})+ i sin(${nth}))` });
    const m = turns(await inRadians(async () => numOf(nth)), range);
    if (m) {
      const red = await inRadians(async () => norm(`(${nth})-(${2 * m})*pi`));
      const redT = await texOf(red);
      steps.push({ title: 'Bring the argument into the range', link: `The argument must satisfy ${RANGE[range]}`, note: 'Adding or subtracting a whole number of turns (2π) does not change cos or sin.', blocks: [`${nthT} ${m > 0 ? '-' : '+'} ${Math.abs(2 * m)}${BS}pi = ${redT}`, `z^{${n}} = ${await texOf(rn)}${BS}left(${BS}cos ${wrap(redT)} + i${BS}sin ${wrap(redT)}${BS}right)`], text: `arg = ${red}` });
    }
    const res = await inRadians(async () => norm(`normal(simplify(${rn}*(cos(${nth})+i*sin(${nth}))))`));
    const [ra, rb] = await reim(res);
    steps.push({ title: 'Back to the form a + bi', blocks: [`z^{${n}} = ${color(GREEN, await abi(ra, rb))}`], text: `z^n = ${ra}+(${rb})i` });
    const chk = await norm(`normal(expand((${z})^${n})-(${res}))`);
    steps.push({ title: 'Check', note: 'Multiplying z by itself the long way gives the same number.', blocks: [isZ(chk) ? `${text('Agrees with expanding (a + bi)')}^{${n}} ${color(GREEN, BS + 'checkmark')}` : text('The check did not agree.')], text: isZ(chk) ? 'check ok' : 'check failed' });
    return steps;
  }
  // nth roots
  const rho = await norm(`(${p.r})^(1/${n})`);
  // k is always 0 … n − 1, as in class; in the range −π < θ ≤ π an argument past π then has 2π taken off
  const ks = Array.from({ length: n }, (_, i) => i);
  const kList = n <= 6 ? ks.join(', ') : `0, 1, ${BS}ldots, ${n - 1}`;
  steps.push({ title: 'The nth roots formula', note: `If zⁿ = r(cos θ + i sin θ) then the n roots are r^{1/n}[cos((θ + 2kπ)/n) + i sin((θ + 2kπ)/n)] for k = 0, 1, …, n − 1.${range === 'pos' ? '' : ' An argument greater than π has 2π subtracted, so that it lies in −π < θ ≤ π.'}`, blocks: [`z_{k} = ${wrap(p.rT)}^{1/${n}}${BS}left[${BS}cos ${BS}frac{${BS}theta + 2k${BS}pi}{${n}} + i${BS}sin ${BS}frac{${BS}theta + 2k${BS}pi}{${n}}${BS}right]`, `k = ${kList}`], text: 'roots formula' });
  const rows = [], pts = [], outs = [];
  for (const k of ks) {
    const ang = await inRadians(async () => norm(`((${p.th})+2*${k}*pi)/${n}`));
    const val = await inRadians(async () => norm(`(${rho})*(cos(${ang})+i*sin(${ang}))`));
    const [ra, rb] = await reim(val);
    const [an, bn] = await inRadians(async () => Promise.all([ra, rb].map(numOf)));   // sin(pi/20) must be read in radians
    pts.push([an, bn]);
    outs.push(`${ra}+(${rb})i`);
    const exT = await abi(ra, rb), dec = `${fix(an, 4)} ${bn < 0 ? '-' : '+'} ${fix(Math.abs(bn), 4)}i`;
    // exact form first; with the decimal when it has a surd; decimal only when it still contains cos / sin
    const shown = /cos|sin/.test(`${ra} ${rb}`) || exT.length > 40 ? `${BS}approx ${dec}` : /sqrt|pi/.test(`${ra} ${rb}`) ? `${exT} ${BS}approx ${dec}` : exT;
    const rhoT = await texOf(rho);
    const cisAt = async (t) => { const tT = wrap(await texOf(t)); return `${rhoT === '1' ? '' : wrap(rhoT)}${BS}left(${BS}cos ${tT} + i${BS}sin ${tT}${BS}right)`; };
    const eq = shown.startsWith(`${BS}approx`) ? '' : '= ';   // a decimal-only root starts with its own ≈
    if (range === 'sym' && (p.thN + 2 * k * Math.PI) / n > Math.PI + 1e-9) {
      const red = await inRadians(async () => norm(`(${ang})-2*pi`));
      rows.push(`z_{${k}} &= ${await cisAt(ang)}`, `&= ${await cisAt(red)} ${eq}${color(GREEN, shown)}`);
    } else rows.push(`z_{${k}} &= ${await cisAt(ang)} ${eq}${color(GREEN, shown)}`);
  }
  steps.push({ title: `The ${n} roots`, note: 'The roots are equally spaced around a circle: the angle between neighbours is 2π/n.', blocks: [lines(rows)], text: outs.join('; ') });
  const rN = pts.length ? Math.hypot(pts[0][0], pts[0][1]) : 1;
  // the picture: every root on one circle, an arrow to each, and the equal angle between neighbours
  const gapT = n === 1 ? `2${BS}pi` : n === 2 ? `${BS}pi` : n % 2 ? `${BS}frac{2${BS}pi}{${n}}` : `${BS}frac{${BS}pi}{${n / 2}}`;
  const gapPlain = n === 2 ? 'π' : n % 2 ? `2π/${n}` : `π/${n / 2}`;
  const gap = (2 * Math.PI) / n, first = Math.atan2(pts[0][1], pts[0][0]), arc = rN * 0.32;
  const name = (i) => `z${[...String(i)].map((d) => '₀₁₂₃₄₅₆₇₈₉'[d]).join('')}`;
  const at = (q) => `(${fix(q[0], 2)}, ${fix(q[1], 2)})`;
  steps.push({
    title: 'Argand diagram of the roots',
    note: `All ${n} roots have modulus ${fix(rN, 3)}, so they lie on one circle. Each is ${gapPlain} further round than the one before: ${n > 2 ? `they are the corners of a regular ${n}-sided figure` : 'the two are at opposite ends of a diameter'}.`,
    blocks: [`|z_{k}| = ${await texOf(rho)},${BS}quad ${text('angle between neighbouring roots')} = ${gapT}`],
    widget: argand({
      param: [
        { x: (t) => rN * Math.cos(t), y: (t) => rN * Math.sin(t), t0: 0, t1: 2 * Math.PI, color: '#8a93a3' },
        ...(n > 1 ? [{ x: (t) => arc * Math.cos(t), y: (t) => arc * Math.sin(t), t0: first, t1: first + gap, color: '#e8590c' }] : []),
      ],
      segments: [
        ...pts.map((q) => ({ a: [0, 0], b: q, color: '#3b8beb', arrow: true })),
        ...(n > 2 ? pts.map((q, k) => ({ a: q, b: pts[(k + 1) % n], color: '#9db4d4', dash: true })) : []),
      ],
      points: [
        ...pts.map((q, k) => ({ p: q, label: n <= 6 ? `${name(k)} ${at(q)}` : name(k), color: '#3b8beb', out: true })),
        ...(n > 1 ? [{ p: [arc * 1.25 * Math.cos(first + gap / 2), arc * 1.25 * Math.sin(first + gap / 2)], label: gapPlain, color: '#e8590c', out: true, bare: true }] : []),
      ],
      view: { xmin: -rN * 1.35, xmax: rN * 1.35, ymin: -rN * 1.3, ymax: rN * 1.3 },
    }),
    text: 'Argand diagram of the roots',
  });
  const chk = await inRadians(async () => numOf(`abs(subst(${'z^' + n}-(${z}),z=${pts[0][0]}+${pts[0][1]}*i))`));
  steps.push({ title: 'Check', note: 'Raising the first root to the power n gives back w.', blocks: [Math.abs(chk) < 1e-6 ? `${text('(z')}_{0})^{${n}} = w ${color(GREEN, BS + 'checkmark')}` : text('The check did not agree.')], text: Math.abs(chk) < 1e-6 ? 'check ok' : 'check failed' });
  return steps;
}



export const SPECS = {
  cxarith: {
    title: 'Complex number arithmetic',
    intro: 'z + w, z − w, zw or z/w in the form a + bi, with the working (i² = −1; division by the conjugate).',
    fields: [sel('op', 'Operation', [['add', 'z + w'], ['sub', 'z − w'], ['mul', 'z × w'], ['div', 'z ÷ w']], 'mul'), expr('z', 'z =', '3 + 2i'), expr('w', 'w =', '1 - 4i')],
    example: { z: '3+2i', w: '1-4i' },
    build: cxArith,
  },
  cxpolar: {
    title: 'Modulus-argument form  (Argand diagram)',
    intro: 'Finds |z| and arg z (using the quadrant), writes z as r(cos θ + i sin θ) and r cis θ, and draws it on an Argand diagram.',
    fields: [rangeField, expr('z', 'z =', '-1 + sqrt(3) i')],
    example: { z: '-1+sqrt(3)*i' },
    build: cxPolar,
  },
  cxpower: {
    title: "De Moivre's theorem: powers",
    intro: 'Finds zⁿ: modulus and argument first, then de Moivre\'s theorem, then back to a + bi.',
    fields: [rangeField, expr('z', 'z =', '1 + i'), expr('n', 'n  (1 to 12)', '8')],
    example: { z: '1+i', n: '8' },
    build: (v) => cxDeMoivre(v, 'pow'),
  },
  cxroots: {
    title: "De Moivre's theorem: roots",
    intro: 'Finds all n roots of zⁿ = w, with their Argand diagram.',
    fields: [rangeField, expr('z', 'w =', '8'), expr('n', 'n  (1 to 12)', '3')],
    example: { z: '8', n: '3' },
    build: (v) => cxDeMoivre(v, 'roots'),
  },
};

export const TESTS = [
  ['cxarith', { op: 'add', z: '3+2*i', w: '1-4*i' }], ['cxarith', { op: 'mul', z: '3+2*i', w: '1-4*i' }], ['cxarith', { op: 'div', z: '3+2*i', w: '1-4*i' }], ['cxarith', { op: 'sub', z: '5*i', w: '2' }],
  ['cxpolar', { z: '-1+sqrt(3)*i' }], ['cxpolar', { z: '3-3*i' }], ['cxpolar', { z: '-2' }], ['cxpolar', { z: '4*i' }],
  ['cxpower', { z: '1+i', n: '8' }], ['cxpower', { z: 'sqrt(3)+i', n: '6' }], ['cxroots', { z: '8', n: '3' }], ['cxroots', { z: '1+i', n: '5' }], ['cxroots', { z: '-1+sqrt(3)*i', n: '4' }],
  ['cxpolar', { z: '-1-i', range: 'pos' }], ['cxpolar', { z: '3-3*i', range: 'pos' }], ['cxpower', { z: '1-i', n: '5', range: 'pos' }], ['cxroots', { z: '-8*i', n: '3', range: 'pos' }], ['cxroots', { z: '16', n: '4' }],
  
];

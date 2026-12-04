// Quadratic equations in the "Solve an equation" wizard, by the three methods taught in Malaysian schools:
// factorisation (cross multiplication), completing the square, and the formula.
// All start from the general form  ax² + bx + c = 0.
import { BS, GREEN, color, text, wrap, giac, norm, texOf, lines, joinTerms, numOf, approx4 } from './common.js';

const gcd = (p, q) => (q ? gcd(q, p % q) : Math.abs(p));
const isInt = (s) => /^-?\d+$/.test(s);
/** the minus sign in front of a fraction, not inside its numerator; surd answers as 2 + √3 and 2 − √3 */
const front = (t) => t.replace(/^\\frac\{\s*-\s*([^{}+\-]*)\}/, '-\\frac{$1}')
  .replace(/^-\s*\\left\(\s*(\\sqrt\{\d+\})\s*\\right\)\s*\+\s*(\d+)$/, '$2 - $1')
  .replace(/^(\\sqrt\{\d+\})\s*\+\s*(\d+)$/, '$2 + $1');
const squeeze = (t) => t.replace(/[\s{}]|\\cdot/g, '');
const T = async (e) => front(await texOf(await norm(e)));

/** k x² + ... as a school writes it: no 1 in front, no zero terms */
const mono = (k, v) => (k === 0 ? null : v === '' ? String(k) : `${k === 1 ? '' : k === -1 ? '-' : k}${v}`);
const poly = (a, b, c) => joinTerms([mono(a, 'x^{2}'), mono(b, 'x'), mono(c, '')].filter((t) => t !== null)) || '0';
const factor = (p, q) => (q === 0 ? mono(p, 'x') : `${BS}left(${joinTerms([mono(p, 'x'), mono(q, '')])}${BS}right)`);

/** coefficients a, b, c (Giac strings) of the quadratic; typed: LaTeX of the equation as entered */
export async function quadraticSteps([a0, b0, c0], typed, method, steps) {
  let [a, b, c] = [a0, b0, c0];

  // ---- general form, with whole numbers and a > 0 where possible
  const dens = [];
  for (const k of [a, b, c]) { const n = Number(await giac(`denom(${k})`)); if (!Number.isInteger(n)) { dens.length = 0; break; } dens.push(n); }
  const changes = [];
  let scale = dens.reduce((p, q) => (p * q) / gcd(p, q), 1);
  if (scale > 1) { [a, b, c] = await Promise.all([a, b, c].map((k) => norm(`${scale}*(${k})`))); changes.push(`multiply every term by ${scale}`); }
  let whole = [a, b, c].every(isInt);
  const negative = (await numOf(a)) < 0;
  let g = whole ? gcd(gcd(Number(a), Number(b)), Number(c)) : 1;
  if (g > 1) changes.push(`divide every term by ${g}`);
  if (negative) changes.push('change every sign (multiply by −1)');
  if (g > 1 || negative) [a, b, c] = await Promise.all([a, b, c].map((k) => norm(`(${k})/(${negative ? -g : g})`)));
  whole = [a, b, c].every(isInt);
  const [aT, bT, cT] = await Promise.all([a, b, c].map(T));
  const [A, B, C] = [a, b, c].map(Number);
  const general = whole ? poly(A, B, C) : `${await T(`(${a})*x^2+(${b})*x+(${c})`)}`;
  // typed already in general form: do not write the same line again, only read off a, b and c
  const already = squeeze(typed) === squeeze(`${general} = 0`);
  const values = `a = ${aT},${BS}quad b = ${bT},${BS}quad c = ${cT}`;
  steps.push({
    title: already ? 'Compare with  ax² + bx + c = 0' : 'General form  ax² + bx + c = 0',
    note: already ? 'The equation is already in general form.' : changes.length ? `Move every term to one side, then ${changes.join(', ')}.` : 'Move every term to one side so that the other side is 0.',
    blocks: already ? [values] : [`${general} = 0`, values],
    text: `a=${a}, b=${b}, c=${c}`,
  });

  const D = await norm(`(${b})^2-4*(${a})*(${c})`), dn = await numOf(D);
  const root = whole && dn >= 0 ? Math.round(Math.sqrt(dn)) : -1;
  const factorises = root >= 0 && root * root === dn;
  let use = method || 'auto';
  if (use === 'auto') use = factorises ? 'factor' : 'formula';

  if (use === 'factor' && !factorises) {
    steps.push({ title: 'It does not factorise', note: 'With whole numbers it factorises only when b² − 4ac is a perfect square.', blocks: [`b^{2} - 4ac = ${await T(D)} ${BS}quad ${text('is not a perfect square: use the formula.')}`], text: `D=${D}` });
    use = 'formula';
  }

  // ---- 1. factorisation
  if (use === 'factor') {
    // roots n/d in lowest terms; the quadratic (no common factor) is (d1 x - n1)(d2 x - n2)
    const parts = [root, -root].map((s) => { const num = -B + s, den = 2 * A, k = gcd(num, den) || 1; return [den / k, -num / k]; });
    const [[p, q], [r, s]] = parts;
    const lead = A / (p * r);                                   // 1 unless a common factor was left in
    let product;
    if (C === 0) {
      product = `x${factor(A, B)}`;
      if (B === 0) product = `${mono(A, 'x^{2}')}`;
      steps.push({ title: 'Factorise: take out the common factor x', blocks: [`${product} = 0`], text: 'common factor x' });
    } else {
      product = `${lead === 1 ? '' : lead}${p === r && q === s ? `${factor(p, q)}^{2}` : `${factor(p, q)}${factor(r, s)}`}`;
      const cross = `${BS}begin{array}{cc|c}${mono(p, 'x')} & ${q} & ${mono(q * r, 'x')} ${BS}${BS} ${mono(r, 'x')} & ${s} & ${mono(p * s, 'x')} ${BS}${BS} ${BS}hline ${mono(p * r, 'x^{2}')} & ${q * s} & ${mono(q * r + p * s, 'x') ?? '0x'} ${BS}end{array}`;
      steps.push({
        title: B === 0 ? 'Factorise: difference of two squares' : 'Factorise by cross multiplication',
        note: 'First column: factors of ax². Second column: factors of c. The cross products must add up to bx.',
        blocks: [...(B === 0 ? [] : [cross]), `${product} = 0`],
        text: `factors (${p}x+${q})(${r}x+${s})`,
      });
    }
    const pairs = C === 0 ? [[1, 0], [A, B]] : p === r && q === s ? [[p, q]] : [[p, q], [r, s]];
    const roots = await Promise.all(pairs.map(([m, n]) => T(`-(${n})/(${m || 1})`)));
    const decimals = await Promise.all(pairs.map(async ([m, n]) => approx4(await norm(`-(${n})/(${m || 1})`))));
    const zero = pairs.map(([m, n]) => `${joinTerms([mono(m, 'x'), mono(n, '')].filter((t) => t !== null))} = 0`);
    steps.push({
      title: 'Each factor can be zero',
      blocks: [zero.join(`${BS}quad ${text('or')}${BS}quad `), roots.map((t, k) => `x = ${color(GREEN, t)}${decimals[k]}`).join(`${BS}quad ${text('or')}${BS}quad `)],
      text: `x = ${roots.join(' or ')}`,
    });
    return;
  }

  // ---- 2. completing the square
  if (use === 'square') {
    const ba = await norm(`(${b})/(${a})`), mca = await norm(`-(${c})/(${a})`), h = await norm(`(${ba})/2`);
    const h2 = await norm(`(${h})^2`), k = await norm(`(${h2})+(${mca})`);
    const [baT, mcaT, hT, h2T, kT] = await Promise.all([ba, mca, h, h2, k].map(T));
    const signed = (value, t, v = '') => (value === '0' ? '' : `${value.startsWith('-') ? '' : '+'} ${v && value === '1' ? '' : v && value === '-1' ? '-' : t}${v}`);
    const left = `x^{2} ${signed(ba, baT, 'x')}`;
    const square = h === '0' ? 'x^{2}' : `${BS}left(x ${signed(h, hT)}${BS}right)^{2}`;
    steps.push({
      title: a === '1' ? 'Move the constant to the right' : `Divide by ${a}, then move the constant to the right`,
      note: 'The coefficient of x² must be 1 before completing the square.',
      blocks: [`${left} = ${mcaT}`], text: `x^2 + (${ba})x = ${mca}`,
    });
    if (h !== '0') {
      steps.push({
        title: 'Add (half the coefficient of x)² to both sides',
        blocks: [`${left} + ${BS}left(${hT}${BS}right)^{2} = ${mcaT} + ${BS}left(${hT}${BS}right)^{2}`, `${square} = ${kT}`],
        text: `(x+${h})^2 = ${k}`,
      });
    }
    if ((await numOf(k)) < 0) steps.push({ title: 'No real square root', blocks: [`${square} = ${kT} < 0 ${BS}quad ${text('so there is no real root.')}`], text: 'no real roots' });
    else {
      const s = await norm(`sqrt(${k})`), sT = await T(s);
      steps.push({ title: 'Square root of both sides', note: 'Keep both signs.', blocks: [`${h === '0' ? 'x' : `x ${signed(h, hT)}`} = ${BS}pm ${BS}sqrt{${kT}}`], text: 'square root' });
      const x1 = await T(`-(${h})+(${s})`), x2 = await T(`-(${h})-(${s})`);
      const [d1, d2] = await Promise.all([`-(${h})+(${s})`, `-(${h})-(${s})`].map(async (e) => approx4(await norm(e))));
      steps.push({
        title: 'Make x the subject',
        blocks: [...(h === '0' ? [] : [`x = ${await T(`-(${h})`)} ${BS}pm ${sT}`]), ...(x1 === x2 ? [`x = ${color(GREEN, x1)}${d1}`] : d1 || d2 ? [`x = ${color(GREEN, x1)}${d1}`, `x = ${color(GREEN, x2)}${d2}`] : [`x = ${color(GREEN, x1)}${BS}quad ${text('or')}${BS}quad x = ${color(GREEN, x2)}`])],
        text: `x = ${x1} or ${x2}`,
      });
    }
    return;
  }

  // ---- 3. the formula
  const DT = await T(D), minusB = await T(`-(${b})`), twoA = await T(`2*(${a})`);
  steps.push({
    title: 'Use the quadratic formula',
    blocks: [
      `x = ${BS}frac{-b ${BS}pm ${BS}sqrt{b^{2} - 4ac}}{2a}`,
      `x = ${BS}frac{-${wrap(bT)} ${BS}pm ${BS}sqrt{${wrap(bT)}^{2} - 4${BS}left(${aT}${BS}right)${BS}left(${cT}${BS}right)}}{2${BS}left(${aT}${BS}right)}`.replace(/-([0-9]+) \\pm/, '-($1) \\pm'),
      `x = ${BS}frac{${minusB} ${BS}pm ${BS}sqrt{${DT}}}{${twoA}}`,
    ],
    text: 'x=(-b±√D)/(2a)',
  });
  if (dn < 0) { steps.push({ title: 'No real square root', blocks: [`b^{2} - 4ac = ${DT} < 0 ${BS}quad ${text('so there is no real root.')}`], text: 'no real roots' }); return; }
  const x1 = `(-(${b})+sqrt(${D}))/(2*(${a}))`, x2 = `(-(${b})-sqrt(${D}))/(2*(${a}))`;
  const [t1, t2] = await Promise.all([x1, x2].map(T)), [d1, d2] = await Promise.all([x1, x2].map(async (x) => approx4(await norm(x))));
  const one = (t, d) => `x &= ${color(GREEN, t)}${d}`;
  steps.push({ title: 'The two values', blocks: [lines(t1 === t2 ? [one(t1, d1)] : [one(t1, d1), one(t2, d2)])], text: `x = ${t1} or ${t2}` });
}

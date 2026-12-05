// Integrals the term-by-term method cannot do but the papers ask:
//  - c / sqrt(quadratic with negative x^2): complete the square, then the sin^-1 form
//  - sec^3 x (by parts, the integral comes back) and sec x tan^2 x (hence)
import { BS, color, GREEN, text, giac, norm, texOf, numOf } from './common.js';
import { parseGiac, printGiac } from '../giactex.js';
import { toFunction } from '../tofn.js';

const T = async (g) => String(await texOf(g)).replace(/([\da-z}])\s*\\cdot\s*(?=[a-z(]|\\left\()/g, '$1 ');
const strip = (n) => (n && n.t === 'paren' ? strip(n.x) : n);
const hasX = (g) => /(?<![A-Za-z_])x(?![A-Za-z_(])/.test(g);

async function arcsine(raw) {
  let n = strip(parseGiac(raw));
  if (!n || n.t !== 'bin' || n.op !== '/') return null;
  const c = printGiac(n.l), bottom = strip(n.r);
  if (hasX(c) || !bottom || bottom.t !== 'call' || bottom.name !== 'sqrt') return null;
  const q = printGiac(bottom.args[0]);
  if (String(await giac(`degree(${q},x)`)).trim() !== '2') return null;
  const p2 = await norm(`coeff(${q},x,2)`), p1 = await norm(`coeff(${q},x,1)`), p0 = await norm(`coeff(${q},x,0)`);
  if (!((await numOf(p2)) < 0)) return null;
  const k = await norm(`-(${p2})`), h = await norm(`(${p1})/(2*(${k}))`), r2 = await norm(`(${p0})/(${k})+(${h})^2`);
  if (!((await numOf(r2)) > 0)) return null;
  const r = await norm(`sqrt(${r2})`);
  const shift = h === '0' ? 'x' : `x-(${h})`;
  const shiftT = h === '0' ? 'x' : /^-/.test(h) ? `x + ${await T(h.slice(1))}` : `x - ${await T(h)}`;
  const inside = h === '0' ? 'x^{2}' : `${BS}left(${shiftT}${BS}right)^{2}`;
  const outer = await norm(`(${c})/sqrt(${k})`);
  const F = `(${outer})*asin((${shift})/(${r}))`;
  const arg = r === '1' ? shiftT : `${BS}frac{${shiftT}}{${await T(r)}}`;
  const outerT = outer === '1' ? '' : outer === '-1' ? '-' : await T(outer);
  const FT = `${outerT}${BS}sin^{-1}${BS}left(${arg}${BS}right)`;
  const qT = await T(q), kT = k === '1' ? '' : await T(k);
  const steps = [
    { title: 'Complete the square under the root', note: 'The x² term is negative: write the quadratic as k [ a² − (x − h)² ].', blocks: [`${qT} = ${kT}${kT ? `${BS}left[` : ''}${await T(r2)} - ${inside}${kT ? `${BS}right]` : ''}`], text: `k=${k}, h=${h}, a=${r}` },
    { title: 'Use the standard result', note: '∫ 1 / √(a² − u²) du = sin⁻¹(u / a) + C, with u = x − h.', blocks: [`${BS}int ${BS}frac{1}{${BS}sqrt{a^{2} - u^{2}}}${BS},du = ${BS}sin^{-1}${BS}frac{u}{a} + C`, `a = ${await T(r)},${BS}quad u = ${shiftT}`, ...(outer === '1' ? [] : [`${text('constant in front: ')}${await T(outer)}`])], text: 'inverse sine form' },
  ];
  return { steps, F, FT };
}

const SEC = `${BS}sec x`, TAN = `${BS}tan x`;
const LOG = `${BS}ln|${SEC} + ${TAN}|`;

/** f(x) cos^3 x is 1 for sec^3 x, and sin^2 x for sec x tan^2 x */
function secKind(raw) {
  let f;
  try { f = toFunction(raw, 'x'); } catch { return null; }
  const same = (g) => [0.3, 0.7, 1.1, -0.4].every((x) => Math.abs(f(x) * Math.cos(x) ** 3 - g(x)) < 1e-9);
  return same(() => 1) ? 'sec3' : same((x) => Math.sin(x) ** 2) ? 'sectan2' : null;
}

function secant(kind) {
  const parts = [
    { title: 'Split sec³x for integration by parts', note: 'sec³x = sec x · sec²x, and sec²x can be integrated at once.', blocks: [`u = ${SEC},${BS}quad dv = ${BS}sec^{2}x${BS},dx`, `du = ${SEC}${BS},${TAN}${BS},dx,${BS}quad v = ${TAN}`], text: 'u=sec x' },
    { title: 'Apply  ∫u dv = uv − ∫v du', blocks: [`${BS}int ${BS}sec^{3}x${BS},dx = ${SEC}${BS},${TAN} - ${BS}int ${SEC}${BS},${BS}tan^{2}x${BS},dx`], text: 'by parts' },
    { title: 'Use  tan²x = sec²x − 1', link: 'The new integral contains the one we started with.', blocks: [`${BS}int ${BS}sec^{3}x${BS},dx = ${SEC}${BS},${TAN} - ${BS}int ${BS}sec^{3}x${BS},dx + ${BS}int ${SEC}${BS},dx`], text: 'the integral comes back' },
    { title: 'Collect the two integrals on the left', note: '∫ sec x dx = ln |sec x + tan x|.', blocks: [`2${BS}int ${BS}sec^{3}x${BS},dx = ${SEC}${BS},${TAN} + ${LOG}`, color(GREEN, `${BS}int ${BS}sec^{3}x${BS},dx = ${BS}frac{1}{2}${SEC}${BS},${TAN} + ${BS}frac{1}{2}${LOG} + C`)], text: 'sec cubed' },
  ];
  const half = 'sin(x)/cos(x)^2/2', log = 'ln(abs((1+sin(x))/cos(x)))/2';
  if (kind === 'sec3') return { integrandT: `${BS}sec^{3}x`, steps: parts, F: `${half}+${log}`, FT: `${BS}frac{1}{2}${SEC}${BS},${TAN} + ${BS}frac{1}{2}${LOG}` };
  return {
    integrandT: `${SEC}${BS},${BS}tan^{2}x`,
    steps: [
      { title: 'Write tan²x in terms of sec x', note: 'Then only sec³x and sec x are left.', blocks: [`${BS}int ${SEC}${BS},${BS}tan^{2}x${BS},dx = ${BS}int ${SEC}${BS}left(${BS}sec^{2}x - 1${BS}right)dx = ${BS}int ${BS}sec^{3}x${BS},dx - ${BS}int ${SEC}${BS},dx`], text: 'tan^2 = sec^2 - 1' },
      ...parts,
      { title: 'Hence', link: 'Take away ∫ sec x dx from the result just found.', blocks: [`${BS}int ${SEC}${BS},${BS}tan^{2}x${BS},dx = ${BS}frac{1}{2}${SEC}${BS},${TAN} - ${BS}frac{1}{2}${LOG} + C`], text: 'hence' },
    ],
    F: `${half}-${log}`, FT: `${BS}frac{1}{2}${SEC}${BS},${TAN} - ${BS}frac{1}{2}${LOG}`,
  };
}

/** -> { steps, F (Giac), FT (LaTeX) } or null */
export async function specialForm(raw) {
  try {
    const kind = /cos|sec|tan/.test(raw) ? secKind(raw) : null;
    if (kind) return secant(kind);
    if (/sqrt/.test(raw)) return await arcsine(raw);
  } catch { return null; }
  return null;
}

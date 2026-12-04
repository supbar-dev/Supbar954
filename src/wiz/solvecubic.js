// Cubic equations in the "Solve an equation" wizard: find the first root by trial and error (factor theorem),
// divide by that factor by long division, then factorise the quadratic that is left.
import { BS, GREEN, color, text, giac, norm, texOf, lines, joinTerms } from './common.js';
import { longDivisionSteps } from './longdiv.js';
import { quadraticSteps } from './solvequad.js';

const gcd = (p, q) => (q ? gcd(q, p % q) : Math.abs(p));
const divisors = (n) => Array.from({ length: Math.abs(n) }, (_, i) => i + 1).filter((d) => n % d === 0);
const term = (k, v) => (k === 0 ? null : v === '' ? String(k) : `${k === 1 ? '' : k === -1 ? '-' : k}${v}`);
const polyTex = (co) => joinTerms(co.map((k, i) => term(k, ['x^{3}', 'x^{2}', 'x', ''][i + 4 - co.length])).filter((t) => t !== null)) || '0';
const fracTex = (p, q) => (q === 1 ? String(p) : `${p < 0 ? '-' : ''}${BS}frac{${Math.abs(p)}}{${q}}`);

/** f(p/q) written out with the number put in, and its exact value */
function trial(co, p, q) {
  const x = fracTex(p, q);
  const bracket = `${BS}left(${x}${BS}right)`;
  const terms = co.map((k, i) => {
    const pow = 3 - i;
    if (k === 0) return null;
    const v = pow === 0 ? '' : pow === 1 ? bracket : `${bracket}^{${pow}}`;
    return v === '' ? String(k) : `${k === 1 ? '' : k === -1 ? '-' : k}${v}`;
  }).filter((t) => t !== null);
  // value = (sum of k p^(3-i) q^i) / q^3
  const num = co.reduce((s, k, i) => s + k * p ** (3 - i) * q ** i, 0), den = q ** 3, g = gcd(num, den) || 1;
  return { zero: num === 0, tex: `f${bracket} &= ${joinTerms(terms)} = ${fracTex(num / g, den / g)}${num === 0 ? '' : ` ${BS}neq 0`}` };
}

/** co: Giac coefficients [x³, x², x, constant]. Returns false when this method does not apply. */
export async function cubicSteps(co, typedEquation, steps) {
  // ---- standard form with whole numbers and a positive x³ term
  const dens = [];
  for (const k of co) { const n = Number(await giac(`denom(${k})`)); if (!Number.isInteger(n)) return false; dens.push(n); }
  const scale = dens.reduce((p, q) => (p * q) / gcd(p, q), 1);
  const whole = (await Promise.all(co.map((k) => norm(`${scale}*(${k})`)))).map(Number);
  if (!whole.every(Number.isSafeInteger) || whole.some((k) => Math.abs(k) > 100000)) return false;
  const g = whole.reduce((s, k) => gcd(s, k), 0) * (whole[0] < 0 ? -1 : 1);
  const c = whole.map((k) => k / g);
  const f = polyTex(c);
  const changes = [];
  if (scale > 1) changes.push(`multiply every term by ${scale}`);
  if (Math.abs(g) > 1) changes.push(`divide every term by ${Math.abs(g)}`);
  if (g < 0) changes.push('change every sign');
  // one line only: the "= 0" form is the equation itself, already on the page before this step
  steps.push({
    title: 'Let f(x) be the left side of f(x) = 0',
    note: changes.length ? `Move every term to one side, then ${changes.join(', ')}.` : 'With every term on one side, in descending powers of x, call that side f(x).',
    blocks: [`f(x) = ${f}`],
    text: `f(x)=${f}`,
  });

  // the quadratic that is left is finished with the quadratic methods (their "general form" step is not repeated)
  const finishQuadratic = async (q) => {
    const own = [];
    await quadraticSteps(q.map(String), '', 'auto', own);
    const [a, b, k] = q;
    steps.push({ title: 'Now the quadratic factor', blocks: [`${polyTex(q)} = 0`, `a = ${a},${BS}quad b = ${b},${BS}quad c = ${k}`], text: `quadratic ${a},${b},${k}` });
    steps.push(...own.slice(1));
  };
  const summary = async () => {
    const poly = c.map((k, i) => `(${k})*x^${3 - i}`).join('+');
    const fac = (await giac(`factor(${poly})`)).trim();
    if (!/error/i.test(fac)) steps.push({ title: 'All the factors', blocks: [`${(await texOf(fac)).replace(/\\cdot/g, '')} = 0`], text: `factorised ${fac}` });
  };

  if (c[3] === 0) {
    steps.push({ title: 'Take out the common factor x', blocks: [`x${BS}left(${polyTex(c.slice(0, 3))}${BS}right) = 0`, `x = ${color(GREEN, '0')} ${BS}quad ${text('or')} ${BS}quad ${polyTex(c.slice(0, 3))} = 0`], text: 'x(quadratic)=0' });
    await finishQuadratic(c.slice(0, 3));
    return true;
  }

  // ---- trial and error: ±1, ±2, ... (factors of the constant), then fractions (over factors of the x³ coefficient)
  const tries = [];
  for (const q of divisors(c[0])) for (const p of divisors(c[3])) if (gcd(p, q) === 1) tries.push([p, q]);
  tries.sort((s, t) => s[1] - t[1] || s[0] - t[0]);
  const rows = [];
  let root = null;
  for (const [p, q] of tries.flatMap(([p, q]) => [[p, q], [-p, q]])) {
    const t = trial(c, p, q);
    rows.push(t.tex);
    if (t.zero) { root = [p, q]; break; }
  }
  if (!root) {
    steps.push({ title: 'Trial and error', note: 'None of the possible whole numbers or fractions makes f(x) = 0.', blocks: [lines(rows.slice(0, 8)), text('There is no simple root: the roots below are found numerically.')], text: 'no rational root' });
    return 'numeric';
  }
  const [p, q] = root;
  const divisor = `${q === 1 ? '' : q}x ${p < 0 ? '+' : '-'} ${Math.abs(p)}`;
  steps.push({
    title: 'Find the first root by trial and error',
    note: `Try factors of the constant term ${c[3]}${c[0] === 1 ? '' : ` (also divided by factors of ${c[0]})`} until f(x) = 0.`,
    blocks: [lines(rows)],
    text: `f(${p}/${q})=0`,
  });
  steps.push({ title: 'Factor theorem', blocks: [`f${BS}left(${fracTex(p, q)}${BS}right) = 0 ${BS}Rightarrow (${divisor}) ${text(' is a factor of ')} f(x)`], text: `factor ${q}x-(${p})` });

  const poly = await norm(c.map((k, i) => `(${k})*x^${3 - i}`).join('+'));
  const d = await norm(`${q}*x-(${p})`);
  steps.push(...await longDivisionSteps(poly, d));
  const quo = await norm(`normal((${poly})/(${d}))`);
  const qc = (await Promise.all([2, 1, 0].map((n) => norm(`coeff(${quo},x,${n})`)))).map(Number);
  steps.push({ title: 'f(x) as a product', blocks: [`f(x) = (${divisor})(${polyTex(qc)}) = 0`], text: `quotient ${quo}` });
  await finishQuadratic(qc);
  await summary();
  return true;
}

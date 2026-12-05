// Limits with square roots, worked as in class: the typed expression is never simplified first.
//  - one root: write as one fraction, multiply by the conjugate, difference of two squares, cancel, substitute
//  - two roots A - B (or A + B): multiply by the conjugate; at infinity divide by x
import { BS, GREEN, color, giac, norm, texOf, wrap, numOf } from './common.js';
import { parseGiac, printGiac } from '../giactex.js';
import { toFunction } from '../tofn.js';

const strip = (n) => (n.t === 'paren' ? strip(n.x) : n);
const hasX = (g) => /(?<![A-Za-z_])x(?![A-Za-z_(])/.test(g);
const raw = async (g) => String(await giac(g)).trim();
const isZeroNum = async (g) => Math.abs(await numOf(g)) < 1e-9;
/** -(√...) as it is written by hand: no brackets round a single root */
export const bareRoots = (t) => t.replace(/\\left\((\\sqrt\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})\\right\)/g, '$1');
const ratio = (n, d) => (d === '1' ? `(${n})` : `(${n})/(${d})`);

/** the different sqrt(...) arguments that contain x */
function surds(n, out = new Set()) {
  if (!n) return out;
  if (n.t === 'call' && n.name === 'sqrt' && hasX(printGiac(n.args[0]))) out.add(printGiac(n.args[0]));
  for (const key of ['x', 'l', 'r']) if (n[key] && typeof n[key] === 'object') surds(n[key], out);
  for (const a of n.args || []) surds(a, out);
  return out;
}
const swapSurd = (n, arg) => {
  if (n.t === 'call' && n.name === 'sqrt' && printGiac(n.args[0]) === arg) return { t: 'id', v: 'uu' };
  const copy = { ...n };
  for (const key of ['x', 'l', 'r']) if (copy[key] && typeof copy[key] === 'object') copy[key] = swapSurd(copy[key], arg);
  if (copy.args) copy.args = copy.args.map((a) => swapSurd(a, arg));
  return copy;
};

async function oneSurd(ast, g, a, typedT) {
  const F = printGiac(swapSurd(ast, g));
  const whole = await norm(F);
  const N = await norm(`factor(numer(${whole}))`), D = await norm(`factor(denom(${whole}))`);
  const r0 = await norm(`sqrt(subst(${g},x=${a}))`);
  const at = (p) => `subst(subst(${p},uu=${r0}),x=${a})`;
  if (!(await isZeroNum(at(N))) || !(await isZeroNum(at(D)))) return null;       // only the 0/0 form
  const back = (s) => s.replace(/(?<![A-Za-z])uu(?![A-Za-z])/g, `sqrt(${g})`);
  const T = async (s) => texOf(back(s));

  // S is the side with "root + something"
  const pick = async (p) => (await raw(`degree(${p},uu)`)) === '1' && (await norm(`coeff(${p},uu,0)`)) !== '0';
  const onTop = await pick(N);
  if (!onTop && !(await pick(D))) return null;
  const S = onTop ? N : D, O = onTop ? D : N;
  let c1 = await norm(`coeff(${S},uu,1)`), c0 = await norm(`coeff(${S},uu,0)`);
  let k = await norm(`gcd(${c1},${c0})`);
  c1 = await norm(`(${c1})/(${k})`); c0 = await norm(`(${c0})/(${k})`);
  if (/^-/.test(c1)) { k = await norm(`-(${k})`); c1 = await norm(`-(${c1})`); c0 = await norm(`-(${c0})`); }
  const lead = c1 === '1' ? 'uu' : `(${c1})*uu`;
  const plus = /^-/.test(c0) ? `${lead}-(${c0.slice(1)})` : `${lead}+(${c0})`;
  const conj = /^-/.test(c0) ? `${lead}+(${c0.slice(1)})` : `${lead}-(${c0})`;
  const P = await norm(`factor((${k})*((${c1})^2*(${g})-(${c0})^2))`);

  // the other side may be  m(x) * root
  const rootFactor = (await raw(`degree(${O},uu)`)) === '1' && (await norm(`coeff(${O},uu,0)`)) === '0';
  if (!rootFactor && (await raw(`degree(${O},uu)`)) !== '0') return null;
  const Opoly = rootFactor ? await norm(`factor(coeff(${O},uu,1))`) : O;
  const common = await norm(`gcd(${P},${Opoly})`);
  const P2 = await norm(`factor((${P})/(${common}))`), O2 = await norm(`factor((${Opoly})/(${common}))`);

  const steps = [];
  const oneFraction = strip(ast).t === 'bin' && strip(ast).op === '/';
  if (!oneFraction) steps.push({ title: 'Write as one fraction', note: 'Use a common denominator, and keep the square root as it is.', blocks: [`${typedT} = ${BS}frac{${await T(N)}}{${await T(D)}}`], text: `one fraction ${N}/${D}` });
  const sT = await T(k === '1' ? plus : `(${k})*(${plus})`), cT = await T(conj), oT = await T(O);
  const f = oneFraction ? typedT : `${BS}frac{${await T(N)}}{${await T(D)}}`;
  const top = onTop ? sT : oT, bottom = onTop ? oT : sT;
  steps.push({
    title: 'Multiply by the conjugate', note: `The ${onTop ? 'numerator' : 'denominator'} has a square root. Multiply the top and the bottom by its conjugate.`,
    blocks: [`${f} = ${BS}frac{${wrap(top)}}{${wrap(bottom)}}${BS}cdot ${BS}frac{${cT}}{${cT}}`], text: `conjugate ${back(conj)}`,
  });
  const PT = await T(P);
  const squares = `${await T(k === '1' ? '1' : k)}`;
  const c0T = await T(c0.replace(/^-/, ''));
  const diff = `${c1 === '1' ? '' : await texOf(`(${c1})^2`)}${BS}left(${BS}sqrt{${await texOf(g)}}${BS}right)^{2} - ${/[+-]/.test(c0.replace(/^-/, '')) ? `${BS}left(${c0T}${BS}right)` : c0T}^{2}`;
  const expanded = onTop ? `${BS}frac{${PT}}{${wrap(oT)}${BS}left(${cT}${BS}right)}` : `${BS}frac{${wrap(oT)}${BS}left(${cT}${BS}right)}{${PT}}`;
  steps.push({
    title: 'Difference of two squares', note: '(A − B)(A + B) = A² − B², so the square root disappears from that side.',
    blocks: [`${BS}left(${await T(plus)}${BS}right)${BS}left(${cT}${BS}right) = ${diff}${k === '1' ? '' : `,${BS}quad ${BS}text{times } ${squares} = ${PT}`}`, `${f} = ${expanded}`], text: `squares give ${P}`,
  });

  // after cancelling
  const rest = [O2 === '1' ? null : O2, rootFactor ? 'uu' : null].filter(Boolean);
  const other = [...rest, plus === conj ? plus : conj];
  const otherText = other.map((q) => `(${q})`).join('*');
  const otherT = (await Promise.all(other.map(async (q, i) => (i === other.length - 1 || /[+-]/.test(q) ? `${BS}left(${await T(q)}${BS}right)` : T(q))))).join(`${BS},`);
  const finalExpr = onTop ? ratio(P2, otherText) : ratio(otherText, P2);
  const P2T = await T(P2);
  const bare = other.length === 1 ? await T(other[0]) : otherT;     // one factor needs no brackets
  const finalT = onTop ? `${BS}frac{${P2T}}{${bare}}` : P2 === '1' ? bare : `${BS}frac{${otherT}}{${P2T}}`;
  steps.push({ title: 'Cancel the common factor', note: `x ≠ a in a limit, so the factor ${common === '1' ? '' : 'that makes 0/0 '}can be cancelled.`, blocks: [`${f} = ${finalT}`], text: `cancelled ${back(finalExpr)}` });
  const value = await norm(`subst(subst(${finalExpr},uu=${r0}),x=${a})`);
  if (/undef|inf/i.test(value)) return null;
  steps.push({ title: 'Substitute', blocks: [`${BS}lim_{x ${BS}to ${await texOf(a)}} ${other.length === 1 && !onTop && P2 === '1' ? otherT : finalT} = ${color(GREEN, await texOf(value))}`], text: `value ${value}` });
  return { steps, value };
}

async function twoSurds(ast, a, typedT) {
  const q = strip(ast);
  const isFrac = q.t === 'bin' && q.op === '/';
  const top = strip(isFrac ? q.l : q);
  const B = isFrac ? printGiac(q.r) : '1';
  if (!(top.t === 'bin' && (top.op === '+' || top.op === '-'))) return null;
  const L = printGiac(top.l), R = printGiac(top.r);
  if (!/sqrt\(/.test(L) && !/sqrt\(/.test(R)) return null;
  const P = await norm(`factor(expand((${L})^2-(${R})^2))`);
  if (/sqrt/.test(P)) return null;
  const infinite = a === 'inf';
  if (a === '-inf') return null;
  if (!infinite) {
    const fn = toFunction(printGiac(ast), 'x'), an = await numOf(a);
    if (Number.isFinite(fn(an))) return null;
  }
  const conj = top.op === '+' ? '-' : '+';
  const lT = await texOf(L), rT = await texOf(R), conjT = `${lT} ${conj} ${rT}`;
  const PT = await texOf(P);
  const BT = B === '1' ? '' : `${BS}left(${await texOf(B)}${BS}right)`;
  const f = typedT;
  const steps = [{
    title: 'Multiply by the conjugate', note: 'Two square roots are subtracted: multiply and divide by the conjugate, so that A² − B² removes the roots on top.',
    blocks: [`${f} = ${wrap(f)}${BS}cdot ${BS}frac{${conjT}}{${conjT}}`], text: 'conjugate',
  }, {
    title: 'Difference of two squares', blocks: [`${f} = ${BS}frac{${wrap(await texOf(`(${L})^2-(${R})^2`))}}{${BT}${BS}left(${conjT}${BS}right)} = ${BS}frac{${PT}}{${BT}${BS}left(${conjT}${BS}right)}`], text: `top ${P}`,
  }];
  const value = await norm(await raw(`limit(${printGiac(ast)},x,${a})`));
  const valueT = await texOf(value);
  if (infinite) {
    // the usual case: sqrt(x^2 + px) - sqrt(x^2 + qx), divide the top and the bottom by x
    const inner = [top.l, top.r].map(strip);
    const quadratics = B === '1' && inner.every((n) => n.t === 'call' && n.name === 'sqrt');
    const deg = async (g) => raw(`degree(${g},x)`);
    if (quadratics && (await deg(P)) === '1' && (await Promise.all(inner.map((n) => deg(printGiac(n.args[0]))))).every((d) => d === '2')) {
      const small = [];
      const divided = await Promise.all(inner.map(async (n) => {
        const p = printGiac(n.args[0]);
        const first = await norm(`coeff(${p},x,2)`);
        const parts = [await texOf(first)], zeroed = [await texOf(first)];
        for (const [pow, over] of [[1, 'x'], [0, 'x^2']]) {
          const c = await norm(`coeff(${p},x,${pow})`);
          if (c === '0') continue;
          const term = await texOf(`(${c})/${over}`);
          parts.push(term); zeroed.push('0'); small.push(term);
        }
        const join = (q) => `${BS}sqrt{${q.join(' + ').replace(/\+ -/g, '- ')}}`;
        return { now: join(parts), then: join(zeroed) };
      }));
      const lead = await norm(`coeff(${P},x,1)`), c = await norm(`coeff(${P},x,0)`);
      const topT = c === '0' ? await texOf(lead) : `${await texOf(lead)} + ${BS}frac{${await texOf(c)}}{x}`;
      if (c !== '0') small.push(`${BS}frac{${await texOf(c)}}{x}`);
      const divT = `${BS}frac{${topT}}{${divided[0].now} ${conj} ${divided[1].now}}`;
      const zeroT = `${BS}frac{${await texOf(lead)}${c === '0' ? '' : ' + 0'}}{${divided[0].then} ${conj} ${divided[1].then}}`;
      steps.push({ title: 'Divide the top and the bottom by x', note: 'x is large and positive, so x = √(x²).', blocks: [`${f} = ${divT}`], text: 'divide by x' });
      const tends = [...new Set(small)].map((t) => `${t} ${BS}to 0`).join(`,${BS}quad `);
      steps.push({ title: 'Let x → ∞', link: 'Every term with x in its denominator becomes very small.', note: 'As x → ∞ these terms tend to 0.', blocks: [`${tends}`, `${BS}lim_{x ${BS}to ${BS}infty} ${divT} = ${zeroT} = ${color(GREEN, valueT)}`], text: `value ${value}` });
      return { steps, value };
    }
    steps.push({ title: 'Let x → ∞', blocks: [`${BS}lim_{x ${BS}to ${BS}infty} ${wrap(f)} = ${color(GREEN, /inf/.test(value) ? `${BS}infty` : valueT)}`], text: `value ${value}` });
    return { steps, value };
  }
  const common = B === '1' ? '1' : await norm(`gcd(${P},${B})`);
  const P2 = await norm(`factor((${P})/(${common}))`), B2 = await norm(`factor((${B})/(${common}))`);
  const finalT = `${BS}frac{${await texOf(P2)}}{${B2 === '1' ? '' : `${BS}left(${await texOf(B2)}${BS}right)`}${BS}left(${conjT}${BS}right)}`;
  if (common !== '1') steps.push({ title: 'Cancel the common factor', blocks: [`${f} = ${finalT}`], text: 'cancelled' });
  steps.push({ title: 'Substitute', blocks: [`${BS}lim_{x ${BS}to ${await texOf(a)}} ${finalT} = ${color(GREEN, valueT)}`], text: `value ${value}` });
  return { steps, value };
}

/** -> { steps, value } for a limit with square roots, or null when this method does not apply */
export async function surdLimit(typed, a) {
  const ast = parseGiac(typed);
  if (!ast || !/sqrt\(/.test(typed)) return null;
  try {
    const inside = [...surds(ast)];
    const typedT = bareRoots(await texOf(typed));
    if (inside.length === 2) return await twoSurds(ast, a, typedT);
    if (inside.length === 1 && a !== 'inf' && a !== '-inf') return await oneSurd(ast, inside[0], a, typedT);
  } catch { return null; }
  return null;
}

// Exponential equations. The two direct school methods come first:
//   same base  ->  equate the indices;     otherwise  ->  take logarithms of both sides.
// Anything else (such as a quadratic in 2^x) goes to the substitution working in topic1b.js.
import { BS, GREEN, color, text, wrap, E, giac, norm, texOf, numOf, inRadians } from './common.js';
import { parseGiac, printGiac, giacToLatex } from '../giactex.js';
import { quadraticSteps } from './solvequad.js';

const strip = (n) => (n && n.t === 'paren' ? strip(n.x) : n);
const hasX = (s) => /(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(String(s));
const round4 = (n) => String(Math.round(n * 1e4) / 1e4);
const tidy = (t) => t.replace(/^\\frac\{\s*-\s*([^{}+\-]*)\}/, '-\\frac{$1}');
const T = async (e) => tidy(await texOf(await norm(e)));

/** one side as a power { base, exp } or a number { value }; null when it is anything else */
function read(src) {
  const n = strip(parseGiac(src));
  if (!n) return null;
  if (!hasX(src)) return { value: src };
  if (n.t === 'call' && n.name === 'exp') return { base: 'e', exp: printGiac(n.args[0]) };
  if (n.t === 'bin' && n.op === '^') {
    const base = printGiac(strip(n.l));
    if (!hasX(base)) return { base, exp: printGiac(strip(n.r)) };
  }
  return null;
}
const baseG = (b) => (b === 'e' ? 'exp(1)' : b);
const baseTex = async (b) => (b === 'e' ? 'e' : T(b));
const lnTex = async (b) => (b === 'e' ? '1' : `${BS}ln ${wrap(await T(b))}`);
const typedTex = async (s) => (giacToLatex(s) || await texOf(await norm(s))).replace(/([0-9}]) *\\cdot *(?=x)/g, '$1');
/** k as a small fraction p/q when ln(c)/ln(b) is one (c is then an exact power of b) */
function rational(k) {
  for (let q = 1; q <= 12; q++) if (Math.abs(k * q - Math.round(k * q)) < 1e-9) return q === 1 ? String(Math.round(k)) : `${Math.round(k * q)}/${q}`;
  return null;
}

/** solve  g = 0  that came from equating indices: linear or quadratic */
async function solveIndex(g, lhsTex, rhsTex, steps) {
  const poly = await norm(`expand(${g})`);
  const deg = Number(await giac(`degree(${poly},x)`));
  if (deg === 1) {
    const [a, b] = await Promise.all([1, 0].map((k) => norm(`coeff(${poly},x,${k})`)));
    const x = await norm(`-(${b})/(${a})`);
    steps.push({ title: 'Solve for x', blocks: [`x = ${color(GREEN, await T(x))}`], text: `x=${x}` });
    return true;
  }
  if (deg === 2) {
    const co = await Promise.all([2, 1, 0].map((k) => norm(`coeff(${poly},x,${k})`)));
    steps.push({ title: 'A quadratic equation in x', blocks: [`${await T(poly)} = 0`], text: `${poly}=0` });
    const own = [];
    await quadraticSteps(co, '', 'auto', own);
    steps.push(...own.slice(1));
    return true;
  }
  return false;
}

/** the direct methods; null when the equation is not of a direct form */
async function direct(L, R) {
  const typedL = L, typedR = R;
  let l = read(L), r = read(R);
  if (!l || !r) return null;
  if (l.value !== undefined && r.value === undefined) { [l, r] = [r, l]; [L, R] = [R, L]; }
  if (l.value !== undefined) return null;
  for (const side of [l, r]) if (side.base && side.base !== 'e') { const n = await numOf(side.base); if (!(n > 0) || n === 1) return null; }
  const lnOf = async (b) => (b === 'e' ? 1 : Math.log(await numOf(b)));
  if (r.value === undefined && (await lnOf(r.base)) < (await lnOf(l.base))) { [l, r] = [r, l]; [L, R] = [R, L]; }   // work in the smaller base
  const b = await baseTex(l.base), u = await T(l.exp), kb = await lnOf(l.base);
  const steps = [{ title: 'The equation', blocks: [`${await typedTex(typedL)} = ${await typedTex(typedR)}`], text: `${typedL}=${typedR}` }];

  // ---- b^u = number
  if (r.value !== undefined) {
    const c = await numOf(r.value), cT = await T(r.value);
    if (!(c > 0)) {
      steps.push({ title: 'No solution', blocks: [`${b}^{${u}} > 0 ${BS}quad ${text('for every x, so it cannot equal ')}${cT}`], text: 'no solution' });
      return steps;
    }
    const k = rational(Math.log(c) / kb);
    if (k !== null) {
      const kT = await T(k);
      steps.push({ title: 'Write both sides with the same base', blocks: [`${b}^{${u}} = ${b}^{${kT}}`], text: `${cT} = ${l.base}^${k}` });
      steps.push({ title: 'Equal bases, so equal indices', blocks: [`${u} = ${kT}`], text: `${l.exp}=${k}` });
      if (u !== 'x' && !(await solveIndex(`(${l.exp})-(${k})`, u, kT, steps))) return null;
      return steps;
    }
    const q = l.base === 'e' ? `${BS}ln ${wrap(cT)}` : `${BS}frac{${BS}ln ${wrap(cT)}}{${BS}ln ${wrap(await T(l.base))}}`;
    steps.push({
      title: 'Take logarithms of both sides',
      note: 'The bases cannot be made the same. Use ln aⁿ = n ln a to bring the index down.',
      blocks: [l.base === 'e' ? `${u} = ${BS}ln ${wrap(cT)}` : `${wrap(u)}${BS},${await lnTex(l.base)} = ${BS}ln ${wrap(cT)}`, `${u} = ${q}`],
      text: 'take logs',
    });
    const [a1, a0] = await Promise.all([1, 0].map((n) => norm(`coeff(${l.exp},x,${n})`)));
    if ((await norm(`diff(${l.exp},x,2)`)) !== '0' || a1 === '0') return null;
    const x = (Math.log(c) / kb - await numOf(a0)) / await numOf(a1);
    const a0T = await T(a0);
    const moved = a0 === '0' ? q : `${q} ${a0.startsWith('-') ? '+' : '-'} ${a0T.replace(/^-/, '')}`;
    const exact = a1 === '1' ? moved : `${BS}frac{${moved}}{${await T(a1)}}`;
    steps.push({ title: 'Solve for x', blocks: [`x = ${color(GREEN, exact)} ${BS}approx ${round4(x)}`], text: `x=${round4(x)}` });
    return steps;
  }

  // ---- b^u = d^w
  const d = await baseTex(r.base), w = await T(r.exp), kd = await lnOf(r.base);
  const m = l.base === r.base ? '1' : rational(kd / kb);
  if (m !== null) {
    if (m !== '1') steps.push({ title: 'Write both sides with the same base', blocks: [`${d} = ${b}^{${await T(m)}}`, `${b}^{${u}} = ${b}^{${await T(m)}${BS}left(${w}${BS}right)}`], text: `${r.base} = ${l.base}^${m}` });
    const right = m === '1' ? w : await typedTex(await norm(`expand((${m})*(${r.exp}))`));
    steps.push({ title: 'Equal bases, so equal indices', blocks: [`${u} = ${right}`], text: 'equate indices' });
    return (await solveIndex(`(${l.exp})-(${m})*(${r.exp})`, u, right, steps)) ? steps : null;
  }
  for (const e of [l.exp, r.exp]) if ((await norm(`diff(${e},x,2)`)) !== '0') return null;
  const [[a1, a0], [c1, c0]] = await Promise.all([l.exp, r.exp].map((e) => Promise.all([1, 0].map((n) => norm(`coeff(${e},x,${n})`)))));
  const A = (await numOf(a1)) * kb - (await numOf(c1)) * kd, B = (await numOf(c0)) * kd - (await numOf(a0)) * kb;
  if (Math.abs(A) < 1e-12) return null;
  steps.push({ title: 'Take logarithms of both sides', note: 'The bases cannot be made the same. Use ln aⁿ = n ln a to bring each index down.', blocks: [`${wrap(u)}${BS},${await lnTex(l.base)} = ${wrap(w)}${BS},${await lnTex(r.base)}`], text: 'take logs' });
  const lb = await lnTex(l.base), ld = await lnTex(r.base);
  const times = async (k, ln) => { const t = await T(k); return k === '1' ? ln : k === '-1' ? `-${ln}` : ln === '1' ? t : `${wrap(t)}${ln}`; };
  const left = `x${BS}left(${await times(a1, lb)} - ${wrap(await times(c1, ld))}${BS}right)`;
  const right = `${c0 === '0' ? '' : await times(c0, ld)}${a0 === '0' ? '' : ` - ${wrap(await times(a0, lb))}`}` || '0';
  steps.push({ title: 'Expand, and collect the x terms', blocks: [`${left} = ${right}`], text: 'collect x' });
  steps.push({ title: 'Solve for x', blocks: [`x = ${BS}frac{${right}}{${await times(a1, lb)} - ${wrap(await times(c1, ld))}}`, `x ${BS}approx ${color(GREEN, round4(B / A))}`], text: `x=${round4(B / A)}` });
  return steps;
}

/** substitution: the two-column working of the old combined wizard */
export async function exponentialSteps(q, substitution) {
  const s = E(q).replace(/\s/g, '');
  const i = s.indexOf('=');
  if (i < 0) throw new Error('Type an equation, for example 2^(x+1) = 5.');
  const steps = await inRadians(() => direct(s.slice(0, i), s.slice(i + 1)));
  return steps || substitution({ q });
}

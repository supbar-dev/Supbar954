// Related rates of three quantities x, y, z tied by one relation (two ships: z^2 = x^2 + y^2; area A = xy; 1/z = 1/x + 1/y ...).
// Two rates are given, one is wanted: differentiate the relation with respect to t, put in the values at the instant, solve.
import { BS, GREEN, color, text, E, giac, norm, texOf, listItems, expr, sel, opt, numOf } from './common.js';

const cdotOff = (t) => t.replace(/([\da-zA-Z}])\s*\\cdot\s*(?=[a-zA-Z]|\\left\(|\\pi|\\sqrt)/g, '$1 ');
const T = async (g) => cdotOff(await texOf(g));
const VARS = ['x', 'y', 'z'];
const has = (s, v) => new RegExp(`(?<![A-Za-z_])${v}(?![A-Za-z_(])`).test(s);
const subst = (e, v, val) => e.replace(new RegExp(`(?<![A-Za-z_])${v}(?![A-Za-z_(])`, 'g'), `(${val})`);
const dt = (v) => `${BS}frac{d${v}}{dt}`;
const round = (n) => String(Math.round(n * 10000) / 10000);

async function rates3(v) {
  const rel = String(v.rel || '');
  const parts = rel.split('=');
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) throw new Error('Type one relation with a single = sign, for example  z^2 = x^2 + y^2.');
  const [lhs, rhs] = [E(parts[0]), E(parts[1])];
  const G = await norm(`(${lhs})-(${rhs})`);
  const used = VARS.filter((q) => has(G, q));
  if (used.length < 3) throw new Error('The relation must contain x, y and z. (For two quantities use "Related rates of two lengths".)');
  const w = VARS.includes(v.wanted) ? v.wanted : 'z';
  const given = VARS.filter((q) => q !== w);
  const rate = {};
  for (const q of given) { if (!String(v[`r${q}`] || '').trim()) throw new Error(`Give the rate of ${q}, d${q}/dt.`); rate[q] = await norm(E(v[`r${q}`])); }
  const val = {};
  for (const q of VARS) if (String(v[`v${q}`] || '').trim()) val[q] = await norm(E(v[`v${q}`]));
  const missing = VARS.filter((q) => val[q] === undefined);
  if (missing.length > 1) throw new Error('Give the value of two of x, y, z at the instant; the third comes from the relation.');

  const steps = [];
  steps.push({
    title: 'The relation and what is wanted', goal: false,
    link: 'Three quantities change with time t and are linked by one relation.',
    blocks: [`${await T(lhs)} = ${await T(rhs)}`, text(`Given: ${given.map((q) => `d${q}/dt`).join(' and ')}.  Wanted: d${w}/dt.`)], text: `${lhs} = ${rhs}; find d${w}/dt`,
  });
  const D = {};
  for (const q of VARS) D[q] = await norm(`diff(${G},${q})`);
  const term = async (c, q) => { const t = await T(c); return c === '1' ? dt(q) : c === '-1' ? `-${dt(q)}` : /[+-]/.test(t.slice(1)) ? `${BS}left(${t}${BS}right)${dt(q)}` : `${t}${dt(q)}`; };
  const side = async (e) => {
    const tr = [];
    for (const q of VARS) { if (!has(e, q)) continue; const c = await norm(`diff(${e},${q})`); tr.push(await term(c, q)); }
    return tr.length ? tr.join(' + ').replace(/\+ -/g, '- ') : '0';
  };
  steps.push({
    title: 'Differentiate both sides with respect to t', link: 'Each of x, y, z depends on t, so every term needs the chain rule: for example d/dt (x²) = 2x · dx/dt.',
    blocks: [`${BS}frac{d}{dt}${BS}left(${await T(lhs)}${BS}right) = ${BS}frac{d}{dt}${BS}left(${await T(rhs)}${BS}right)`, `${await side(lhs)} = ${await side(rhs)}`], text: VARS.map((q) => `(${D[q]}) d${q}/dt`).join(' + ') + ' = 0',
  });
  if (missing.length === 1) {
    const m = missing[0];
    let eq = G;
    for (const q of VARS) if (q !== m) eq = subst(eq, q, val[q]);
    const sols = listItems(String(await giac(`solve(${eq}=0,${m})`)).trim()).map((s) => s.replace(new RegExp(`^${m}\\s*=\\s*`), '').replace(/=.*$/, ''));
    const real = [];
    for (const s of sols) { const n = await numOf(s); if (Number.isFinite(n)) real.push({ s: await norm(s), n }); }
    if (!real.length) throw new Error(`No real value of ${m} at this instant.`);
    const pick = real.find((q) => q.n > 0) || real[0];
    val[m] = pick.s;
    const [k1, k2] = VARS.filter((q) => q !== m);
    const both = async (e) => T(subst(subst(e, k1, val[k1]), k2, val[k2]));
    steps.push({
      title: `Find ${m} at this instant`, link: 'Put the two known values into the relation.',
      blocks: [`${await both(lhs)} = ${await both(rhs)}`, color(GREEN, `${m} = ${await T(pick.s)}${/pi|sqrt|\//.test(pick.s) ? ` ${BS}approx ${round(pick.n)}` : ''}`)], text: `${m} = ${pick.s}`,
    });
  }
  const at = (e) => { let o = e; for (const q of VARS) o = subst(o, q, val[q]); return o; };
  const C = {};
  for (const q of VARS) C[q] = await norm(`normal(${at(D[q])})`);
  if (C[w] === '0') throw new Error(`The coefficient of d${w}/dt is 0 at this instant, so the rate cannot be found.`);
  let sum = '0';
  for (const q of given) sum = `(${sum})+(${C[q]})*(${rate[q]})`;
  const found = await norm(`normal(-(${sum})/(${C[w]}))`);
  const par = (t) => (/^-|[+]/.test(t) ? `${BS}left(${t}${BS}right)` : t);
  const lhsTerms = [];
  for (const q of given) lhsTerms.push(`${par(await T(C[q]))} ${BS}times ${par(await T(rate[q]))}`);
  steps.push({
    title: `Put in the values and solve for d${w}/dt`, link: 'Substitute only after differentiating.',
    blocks: [`${text('When ')}${(await Promise.all(VARS.map(async (q) => `${q} = ${await T(val[q])}`))).join(`,${BS}; `)}${text(':')}`,
      `${lhsTerms.join(' + ')} + ${par(await T(C[w]))}${dt(w)} = 0`, color(GREEN, `${dt(w)} = ${await T(found)}${/pi|sqrt|\//.test(found) ? ` ${BS}approx ${round(await numOf(found))}` : ''}`)],
    text: `d${w}/dt = ${found}`,
  });
  const n = await numOf(found);
  steps.push({ title: 'Conclusion', note: 'A negative rate means the quantity is decreasing. Write the units used in the question.', blocks: [color(GREEN, `${text(`${w} is ${n < 0 ? 'decreasing' : 'increasing'} at `)}${await T(n < 0 ? await norm(`-(${found})`) : found)}${text(' units per unit time')}`)], text: 'conclusion' });
  return steps;
}

export const SPECS = {
  relrates3: {
    title: 'Related rates of three quantities',
    intro: 'Three quantities x, y, z are linked by one relation: two ships leaving a port (z² = x² + y²), the area of a rectangle (z = xy), and so on. Two rates are given, one is wanted. Differentiate with respect to t, put in the values, solve.',
    fields: [
      expr('rel', 'The relation', 'z^2 = x^2 + y^2', 'must contain x, y and z'),
      sel('wanted', 'The rate wanted is', [['z', 'dz/dt'], ['x', 'dx/dt'], ['y', 'dy/dt']], 'z'),
      opt(expr('rx', 'dx/dt =  (negative if decreasing)', '20')), opt(expr('ry', 'dy/dt =', '30')), opt(expr('rz', 'dz/dt =', '1')),
      opt(expr('vx', 'At the instant, x =', '60')), opt(expr('vy', 'y =', '80')), opt(expr('vz', 'z =  (leave blank if not given)', '100')),
    ],
    examples: [{ rel: 'z^2 = x^2 + y^2', wanted: 'z', rx: '20', ry: '30', rz: '', vx: '60', vy: '80', vz: '' }],
    build: rates3,
  },
};

export const TESTS = [
  ['relrates3', { rel: 'z^2 = x^2 + y^2', wanted: 'z', rx: '20', ry: '30', rz: '', vx: '60', vy: '80', vz: '' }],
];

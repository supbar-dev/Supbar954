// Find an unknown limit of integration so that the integral has a given value:  integral from 1 to p of (2x + 1/x) dx = 8 + ln 3  ->  p = 3
// Integrate, substitute the limits (one contains the unknown letter), form an equation, solve it, and keep only the answers that work.
import { BS, GREEN, ORANGE, color, text, E, giac, norm, texOf, listItems, expr, inRadians, numOf, isZ } from './common.js';
import { toFunction } from '../tofn.js';

const tidy = (t) => String(t).replace(/([\da-z}')])\s*\cdot\s*(?=[a-z]|\left\()/g, '$1 ');
const T = async (g) => tidy(await texOf(g));
const letters = (s) => [...new Set(String(s).match(/(?<![A-Za-z_])[a-df-zA-Z](?![A-Za-z_(])/g) || [])].filter((c) => c !== 'x');
const bare = (t) => String(t).replace(/=[-+\d.eE]+$/, '').trim();

async function unk(v) {
  return inRadians(async () => {
    const f = await norm(E(v.f)), a = await norm(E(v.a)), b = await norm(E(v.b)), V = await norm(E(v.val));
    const ls = letters(`${a} ${b}`);
    if (ls.length !== 1) throw new Error('Exactly one limit must contain the unknown letter, for example  p  or  2p.');
    const u = ls[0];
    if (letters(f).length || letters(V).length) throw new Error(`Only a limit may contain the letter ${u}.`);
    const [fT, aT, bT, VT] = [await T(f), await T(a), await T(b), await T(V)];
    const steps = [];
    steps.push({
      title: 'The equation to solve', goal: `${u} = ${BS}ldots`,
      link: `The integral has a limit ${u} that we do not know. We find the integral first, with ${u} in it, and then solve for ${u}.`,
      blocks: [`${BS}int_{${aT}}^{${bT}} ${fT}${BS},dx = ${VT}`], text: `integral ${f} from ${a} to ${b} = ${V}`,
    });
    const F = await norm(`integrate(${f},x)`);
    if (/integrate|undef|error|\?/i.test(F)) throw new Error('Could not integrate f(x).');
    const FT = await T(F);
    steps.push({ title: 'Integrate', blocks: [`${BS}int ${fT}${BS},dx = ${color(GREEN, FT)}`], text: `F(x) = ${F}` });
    const Fb = await norm(`subst(${F},x=${b})`), Fa = await norm(`subst(${F},x=${a})`);
    const [FbT, FaT] = [await T(Fb), await T(Fa)];
    const eqE = await norm(`(${Fb})-(${Fa})-(${V})`);
    steps.push({
      title: `Put in the limits: form an equation in ${u}`, link: 'F(upper) − F(lower) must equal the given value.',
      blocks: [`${BS}left[${FT}${BS}right]_{${aT}}^{${bT}} = ${FbT} - ${FaT.startsWith('-') ? `(${FaT})` : FaT}`, `${FbT} - ${FaT.startsWith('-') ? `(${FaT})` : FaT} = ${VT}`], text: `${Fb} - (${Fa}) = ${V}`,
    });
    const sol = String(await giac(`solve(${eqE}=0,${u})`)).trim();
    const raw = (listItems(sol).length ? listItems(sol) : [sol.replace(/^list\[/, '').replace(/\]$/, '')]).map((s) => bare(String(s).replace(/^\s*[A-Za-z]\s*=\s*/, ''))).filter((s) => s && !/undef|error|\?/i.test(s));
    const cand = [];
    for (const s of raw) { const n = await numOf(s); if (Number.isFinite(n) && !/\bi\b|%i/.test(s)) cand.push({ s: await norm(s), n }); }
    if (!cand.length) throw new Error(`The equation has no real solution for ${u} (or it cannot be solved exactly).`);
    steps.push({
      title: `Solve for ${u}`, link: 'Rearrange, factorise or use the quadratic formula.',
      blocks: [`${await T(eqE)} = 0`, ...(await Promise.all(cand.map(async (c) => `${u} = ${await T(c.s)}${isZ(await norm(`(${c.s})-(${c.n})`)) ? '' : `${BS}approx ${Math.round(c.n * 1e6) / 1e6}`}`)))], text: cand.map((c) => `${u}=${c.s}`).join(', '),
    });
    // keep the answers for which f is defined on the whole range and the integral really has the value
    const ff = toFunction(f, 'x'), target = await numOf(V), good = [], bad = [];
    for (const c of cand) {
      const an = await numOf(a.replace(new RegExp(`(?<![A-Za-z_])${u}(?![A-Za-z_(])`, 'g'), `(${c.n})`)), bn = await numOf(b.replace(new RegExp(`(?<![A-Za-z_])${u}(?![A-Za-z_(])`, 'g'), `(${c.n})`));
      let defd = Number.isFinite(an) && Number.isFinite(bn);
      if (defd) for (let i = 0; i <= 200; i++) { const y = ff(an + ((bn - an) * i) / 200); if (!Number.isFinite(y) || Math.abs(y) > 1e6) { defd = false; break; } }
      let val = NaN;
      if (defd) val = await numOf(`evalf(integrate(${f},x,${an},${bn}))`);
      (defd && Math.abs(val - target) < 1e-6 ? good : bad).push({ ...c, why: defd ? 'the integral does not have the given value' : 'f(x) is not defined on the whole range' });
    }
    steps.push({
      title: 'Check each answer', link: 'The integral only makes sense when f(x) exists for every x between the limits.',
      blocks: [...(await Promise.all(good.map(async (c) => `${u} = ${await T(c.s)}: ${color(GREEN, text('works'))}`))), ...(await Promise.all(bad.map(async (c) => `${u} = ${await T(c.s)}: ${color(ORANGE, text(`rejected: ${c.why}`))}`)))],
      text: good.length ? `${u} = ${good.map((c) => c.s).join(' or ')}` : 'no valid value',
    });
    if (!good.length) throw new Error(`No value of ${u} works: f(x) is undefined for every solution found.`);
    steps.push({ title: 'Answer', blocks: [color(GREEN, (await Promise.all(good.map((c) => T(c.s)))).map((t) => `${u} = ${t}`).join(`${BS}quad ${BS}text{or}${BS}quad `))], text: `${u} = ${good.map((c) => c.s).join(' or ')}` });
    return steps;
  });
}

export const SPECS = {
  unklimit: {
    title: 'Find an unknown limit of integration',
    intro: 'One limit is a letter, for example p. The wizard integrates, puts in the limits, solves the equation for p and keeps only the values that work.',
    fields: [expr('f', 'f(x) =', '2x + 1/x'), expr('a', 'From x =', '1'), expr('b', 'To x =', 'p', 'one of the two limits contains the unknown letter'), expr('val', 'The integral equals', '8 + ln 3')],
    examples: [{ f: '2*x+1/x', a: '1', b: 'p', val: '8+ln(3)' }],
    build: unk,
  },
};

export const TESTS = [['unklimit', { f: '2*x+1/x', a: '1', b: 'p', val: '8+ln(3)' }]];

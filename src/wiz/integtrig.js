// Products and powers of sin x and cos x with an odd power, for example  sin^2 x cos x,  sin^3 x,  sin^2 x cos^3 x.
// The idea taught: a substitution u = sin x needs a spare cos x (that is du). An odd power of cos x has one: cos^3 x = cos^2 x . cos x,
// and the remaining even power turns into sin x with cos^2 x = 1 - sin^2 x. (Likewise u = cos x for an odd power of sin x.)
import { BS, color, text, wrap, E, giac, norm, texOf, inRadians } from './common.js';

const bad = (t) => /undef|infinity|error|\?/i.test(t);
const T = async (g) => String(await texOf(g)).replace(/([\da-z}])\s*\\cdot\s*(?=[a-z(]|\\left\()/g, '$1 ');

/** raw -> { route: 'sin' | 'cos', terms: [{ k, m, n }] } when the integrand is a polynomial in sin x and cos x and every term has an odd power on the same side; else null */
export async function trigOdd(raw) {
  if (!/sin|cos/.test(raw) || /tan|exp|ln|log|sqrt|abs|asin|acos|atan/.test(raw)) return null;
  try {
    const g = String(await giac(`texpand(${raw})`)).trim();
    if (bad(g)) return null;
    const P = String(await giac(`expand(subst(${g},[sin(x),cos(x)]=[s,c]))`)).trim();
    if (bad(P) || /(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(P)) return null;
    const ds = Number(await norm(`degree(${P},s)`)), dc = Number(await norm(`degree(${P},c)`));
    if (!(ds >= 0 && dc >= 0 && ds <= 12 && dc <= 12)) return null;
    const terms = [];
    for (let m = 0; m <= ds; m++) {
      const cm = await norm(`coeff(${P},s,${m})`);
      for (let n = 0; n <= dc; n++) {
        const k = await norm(`coeff(${cm},c,${n})`);
        if (k !== '0') terms.push({ k, m, n });
      }
    }
    if (!terms.length) return null;
    const multiAngle = /(sin|cos)\(\s*\d+\s*\*\s*x/.test(raw);
    const route = terms.every((t) => t.n % 2 === 1) ? 'sin' : terms.every((t) => t.m % 2 === 1) ? 'cos' : null;
    if (!route) return null;
    const deg = Math.max(...terms.map((t) => t.m + t.n));
    if (deg < 3 && !multiAngle) return null;                       // sin x cos x alone is better as (1/2) sin 2x
    return { route, terms, multiAngle };
  } catch { return null; }
}

const powTex = (fn, e) => (e === 0 ? '' : e === 1 ? `${BS}${fn} x` : `${BS}${fn}^{${e}} x`);
/** one term k sin^m x cos^n x  (extra = what is multiplied after it) as LaTeX */
async function termTex(t, first, { m = t.m, n = t.n, after = '', rest = '' } = {}) {
  const neg = /^-/.test(t.k) && !/[+-]/.test(t.k.slice(1));
  const kk = neg ? t.k.slice(1) : t.k;
  const kT = kk === '1' ? '' : wrap(await T(kk));
  const head = `${kT}${powTex('sin', m)}${rest}${powTex('cos', n)}`;
  const body = head ? `${head}${after}` : after.replace(/^\cdot\s*/, '');
  return `${first ? (neg ? '-' : '') : (neg ? '- ' : '+ ')}${body || '1'}`;
}

export async function integTrig(v, integSub) {
  return inRadians(async () => {
    const raw = E(v.f).trim();
    const an = await trigOdd(raw);
    if (!an) throw new Error('This wizard is for products and powers of sin x and cos x with an odd power, for example sin²x cos x, sin³x or sin²x cos³x. For even powers, use the standard integral wizard (half-angle formulas).');
    const { route, terms } = an;
    const definite = (v.a || '').trim() && (v.b || '').trim();
    const [aT, bT] = definite ? [await T(await norm(E(v.a))), await T(await norm(E(v.b)))] : ['', ''];
    const I = (b) => (definite ? `${BS}int_{${aT}}^{${bT}} ${b}${BS},dx` : `${BS}int ${b}${BS},dx`);
    const rawT = await T(raw);
    const u = route === 'sin' ? 'sin(x)' : 'cos(x)';
    const uT = route === 'sin' ? `${BS}sin x` : `${BS}cos x`;
    const spare = route === 'sin' ? 'cos' : 'sin';
    const steps = [];

    // the integrand written in sin x and cos x
    const sumT = async (opt = (t) => ({})) => { const out = []; for (let i = 0; i < terms.length; i++) out.push(await termTex(terms[i], i === 0, opt(terms[i]))); return out.join(' '); };
    const plain = await sumT();
    steps.push({
      title: definite ? 'The definite integral' : 'The integral', goal: I(wrap(rawT)),
      note: `A product of powers of sin x and cos x. The aim is a substitution u = ${uT === `${BS}sin x` ? 'sin x' : 'cos x'}.`,
      blocks: [I(wrap(rawT))], text: `integral of ${raw}`,
    });
    if (an.multiAngle || (await norm(`normal(${raw})`)) !== (await norm(`normal(${terms.map((t) => `(${t.k})*sin(x)^${t.m}*cos(x)^${t.n}`).join('+')})`))) {
      steps.push({
        title: 'Write everything in sin x and cos x', link: 'A substitution needs one kind of angle. Use the double-angle formula to get sin x and cos x on their own.',
        note: 'sin 2A = 2 sin A cos A.   cos 2A = 1 − 2 sin²A = 2 cos²A − 1.',
        blocks: [`${BS}sin 2x = 2${BS}sin x${BS}cos x`, `${I(wrap(rawT))} = ${I(plain)}`], text: 'in sin x and cos x',
      });
    }

    // an odd power: keep one for du
    const oddPow = route === 'sin' ? 'n' : 'm';
    const turns = terms.some((t) => (oddPow === 'n' ? t.n : t.m) > 1);
    const kept = await sumT((t) => (route === 'sin' ? { n: t.n - 1, after: `${BS}cdot ${BS}cos x` } : { m: t.m - 1, after: `${BS}cdot ${BS}sin x` }));
    if (turns) steps.push({
      title: `Look for an odd power of ${spare} x`, link: `A substitution u = ${route === 'sin' ? 'sin x' : 'cos x'} needs du = ${route === 'sin' ? 'cos x dx' : '−sin x dx'}: there must be a ${spare} x to spare. An odd power of ${spare} x always has one: split it off.`,
      note: `${spare === 'cos' ? 'cos³x = cos²x · cos x' : 'sin³x = sin²x · sin x'}: one ${spare} x for du, and an even power left.`,
      blocks: [`${I(plain)} = ${I(kept)}`], text: `split off one ${spare} x`,
    });
    else steps.push({
      title: `There is one ${spare} x for du`, link: `A substitution u = ${route === 'sin' ? 'sin x' : 'cos x'} needs du = ${route === 'sin' ? 'cos x dx' : '−sin x dx'}. The ${spare} x is already there on its own, so no identity is needed.`,
      blocks: [I(kept)], text: `${spare} x is ready for du`,
    });

    // the even power left becomes the other function
    const form = async (t, first) => {
      const p = ((oddPow === 'n' ? t.n : t.m) - 1) / 2;
      const factor = p === 0 ? '' : p === 1 ? `${BS}left(1 - ${BS}${route === 'sin' ? 'sin' : 'cos'}^{2} x${BS}right)` : `${BS}left(1 - ${BS}${route === 'sin' ? 'sin' : 'cos'}^{2} x${BS}right)^{${p}}`;
      const neg = /^-/.test(t.k) && !/[+-]/.test(t.k.slice(1));
      const kk = neg ? t.k.slice(1) : t.k;
      const kT = kk === '1' ? '' : wrap(await T(kk));
      const fixed = route === 'sin' ? powTex('sin', t.m) : powTex('cos', t.n);
      const head = `${kT}${fixed}${factor}`;
      return `${first ? (neg ? '-' : '') : (neg ? '- ' : '+ ')}${head}${head ? `${BS}cdot ` : ''}${BS}${spare} x`;
    };
    const turned = !turns ? '' : (await Promise.all(terms.map((t, i) => form(t, i === 0)))).join(' ');
    if (turns) steps.push({
      title: `Turn the rest into ${route === 'sin' ? 'sin x' : 'cos x'}`, link: `What is left is an even power of ${spare} x. sin²x + cos²x = 1 turns it into ${route === 'sin' ? 'sin x' : 'cos x'}.`,
      note: spare === 'cos' ? 'cos²x = 1 − sin²x' : 'sin²x = 1 − cos²x',
      blocks: [`${spare === 'cos' ? `${BS}cos^{2} x = 1 - ${BS}sin^{2} x` : `${BS}sin^{2} x = 1 - ${BS}cos^{2} x`}`, `${I(kept)} = ${I(turned)}`], text: `in ${route === 'sin' ? 'sin' : 'cos'} x with one ${spare} x`,
    });

    // the substitution (the substitution wizard's own working)
    const pow = (base, e) => (e === 0 ? '' : e === 1 ? base : `${base}^${e}`);
    const f2 = terms.map((t) => {
      const p = ((oddPow === 'n' ? t.n : t.m) - 1) / 2;
      const fixed = route === 'sin' ? pow('sin(x)', t.m) : pow('cos(x)', t.n);
      const other = route === 'sin' ? 'sin(x)' : 'cos(x)';
      const body = [fixed, pow(`(1-${other}^2)`, p), `${spare}(x)`].filter(Boolean).join('*');
      return t.k === '1' ? body : t.k === '-1' ? `-${body}` : `${/^-?\d+$/.test(t.k) ? t.k : `(${t.k})`}*${body}`;
    }).join('+').replace(/\+-/g, '-');
    const sub = await integSub({ f: f2, u, a: v.a || '', b: v.b || '' });
    steps.push(...sub);
    return steps;
  });
}

export const SPEC = {
  title: 'Powers of sin x and cos x  (identity, then substitution)',
  intro: 'For sin²x cos x, sin³x, sin²x cos³x and similar: write everything in sin x and cos x, split off one spare factor for du, turn the even power into the other function with sin²x + cos²x = 1, then substitute u = sin x (or cos x).',
  fields: [
    { key: 'f', label: 'Integrand f(x) =', type: 'expr', placeholder: 'sin(x)^2 cos(x)', hint: 'e.g. sin²x cos x,  sin³x,  sin²x cos³x,  sin 2x cos x' },
    { key: 'a', label: 'Lower limit (optional)', type: 'expr', placeholder: '0', optional: true },
    { key: 'b', label: 'Upper limit (optional)', type: 'expr', placeholder: 'pi/2', optional: true },
  ],
  examples: [
    { f: 'sin(x)^2*cos(x)', a: '', b: '' }, { f: 'sin(x)^3', a: '', b: '' }, { f: 'sin(x)^2*cos(x)^3', a: '', b: '' }, { f: 'cos(x)^3', a: '0', b: 'pi/2' },
    { f: 'sin(x)^3*cos(x)^2', a: '', b: '' }, { f: 'sin(2*x)*cos(x)', a: '', b: '' },
  ],
};

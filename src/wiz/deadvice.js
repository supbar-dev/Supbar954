// Topic 10 advisor: "which method solves this first-order differential equation?"
// The teacher types the equation as it is written, e.g.  x y' + 2 x^2 y = 4,  (1 + x^2) dy/dx = x y,  dy/dx = (x + y)/x.
// The wizard solves it for dy/dx = F(x, y), then tests the three methods of the syllabus in turn and opens the matching wizard:
//   separable   F = f(x) g(y)                      -> desep
//   linear      F = g(x) - f(x) y                  -> delin   (dy/dx + f(x) y = g(x))
//   substitution  homogeneous (v = y/x), a function of ax + by (v = ax + by), Bernoulli (v = y^(1-n))  -> desub
import { BS, text, E, giac, norm, texOf, isZ, inRadians, expr, opt } from './common.js';
import { splitSep } from './de.js';
import { hooks } from './hooks.js';
import katex from 'katex';

const bad = (t) => /undef|infinity|error|\?/i.test(t);
const hasV = (t, v) => new RegExp(`(^|[^A-Za-z_])${v}([^A-Za-z_]|$)`).test(t);
const T = async (g) => String(await texOf(g)).replace(/([\da-z}])\s*\\cdot\s*(?=[a-z(]|\\left\()/g, '$1 ');
const plain = (s) => String(s).replace(/\*/g, ' ').replace(/\^2(?!\d)/g, '²').replace(/\^3(?!\d)/g, '³');
/** write the derivative symbol the way the teacher typed it: dy/dx as a fraction, or y' */
const tidyY = (tex, asFrac) => tex.replace(/(?<![A-Za-z\\])p(?![A-Za-z])/g, asFrac ? String.fromCharCode(92) + 'frac{dy}{dx}' : "y'");

/** the typed equation -> { F: dy/dx as a CAS text in x and y, typedTex } */
async function readEquation(rawIn) {
  let s = String(rawIn).trim();
  const asFrac = /d\s*\*?\s*y\s*\)?\s*\/\s*\(?\s*d\s*\*?\s*x/i.test(s) && !/y\s*['′]/.test(s);      // typed as dy/dx, not as y'
  if (/y''|d\^?2\s*y|d2y/.test(s)) throw new Error('This is a second-order equation. The syllabus only has first-order equations: dy/dx appears, but not d²y/dx².');
  s = s.replace(/\(\s*d\s*\*?\s*y\s*\)\s*\/\s*\(\s*d\s*\*?\s*x\s*\)|d\s*\*?\s*y\s*\/\s*d\s*\*?\s*x/gi, 'p').replace(/y\s*'/g, 'p').replace(/y\s*′/g, 'p');
  if (!/(^|[^A-Za-z])p([^A-Za-z]|$)/.test(s)) throw new Error("Write the equation with dy/dx or y', for example  x y' + 2 x^2 y = 4.");
  const parts = s.split('=');
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) throw new Error("Type one equation with a single = sign, for example  x y' + 2 x^2 y = 4.");
  const L = E(parts[0]), R = E(parts[1]);
  const deg = Number((await norm(`degree(expand((${L})-(${R})),p)`)));
  if (deg !== 1) throw new Error("The equation must be first degree in dy/dx (no (dy/dx)² or dy/dx inside a function).");
  const sol = String(await giac(`solve((${L})=(${R}),p)`)).trim();
  const m = sol.replace(/^list\[/, '').replace(/\]$/, '');
  if (bad(sol) || !m || hasV(m, 'p')) throw new Error('Could not solve the equation for dy/dx.');
  const F = await norm(m);
  if (bad(F) || hasV(F, 'p')) throw new Error('Could not solve the equation for dy/dx.');
  const typedTex = `${tidyY(await T(L), asFrac)} = ${tidyY(await T(R), asFrac)}`;
  return { F, typedTex };
}

/** F = g(x) - f(x) y with f, g free of y?  { f, g } or null */
async function linearParts(F) {
  const a = await norm(`simplify(diff(${F},y))`);
  if (isZ(a) || bad(a) || hasV(a, 'y')) return null;
  const b = await norm(`simplify(subst(${F},y=0))`);
  if (bad(b) || hasV(b, 'y')) return null;
  if (!isZ(await norm(`simplify((${F})-((${a})*y+(${b})))`))) return null;
  const f = await norm(`simplify(-(${a}))`);
  return { f, g: b };
}

const NONEL = /(^|[^A-Za-z])(Ei|Si|Ci|erf|erfc|Gamma|Li|Psi|integrate)\(/;
/** can the linear equation be solved in closed form?  null when it can, else the sentence that says why not */
async function linearBlock(lin) {
  try {
    const Ip = await norm(`integrate(${lin.f},x)`);
    if (bad(Ip) || NONEL.test(Ip)) return 'the integrating factor needs ∫f(x) dx, which has no elementary answer';
    const mu = await norm(`simplify(exp(${Ip}))`);
    const J = await norm(`integrate(simplify((${mu})*(${lin.g})),x)`);
    if (bad(J) || NONEL.test(J)) return 'the next step needs ∫I(x)·g(x) dx, which has no elementary answer, so the solution cannot be written in closed form';
  } catch { return null; }
  return null;
}

/** which substitution would help?  { sub, kind, why } or null */
async function substitution(F) {
  // homogeneous: F(tx, ty) = F(x, y)  ->  v = y/x
  try {
    const h = await norm(`simplify(subst(${F},[x,y]=[t*x,t*y])-(${F}))`);
    if (isZ(h)) return { sub: 'y/x', kind: 'homogeneous', why: 'F(x, y) depends only on y/x (replacing x, y by tx, ty changes nothing)' };
  } catch { /* try the next */ }
  // a function of ax + by: Fx / Fy is a constant
  try {
    const fx = await norm(`simplify(diff(${F},x))`), fy = await norm(`simplify(diff(${F},y))`);
    if (!isZ(fy) && !isZ(fx)) {
      const r = await norm(`simplify((${fx})/(${fy}))`);
      if (!bad(r) && !hasV(r, 'x') && !hasV(r, 'y')) {
        const sub = await norm(`simplify((${r})*x+y)`);
        return { sub, kind: 'combination', why: 'F(x, y) depends only on the combination ' + plain(sub) };
      }
    }
  } catch { /* try the next */ }
  // Bernoulli: F = A(x) y + B(x) y^n, n = 2, 3, 4  ->  v = y^(1-n)
  try {
    const Fe = await norm(`expand(${F})`);
    for (const n of [2, 3, 4]) {
      const A = await norm(`simplify(coeff(${Fe},y,1))`), B = await norm(`simplify(coeff(${Fe},y,${n}))`);
      if (isZ(B) || bad(A) || bad(B) || hasV(A, 'y') || hasV(B, 'y')) continue;
      if (!isZ(await norm(`simplify((${Fe})-((${A})*y+(${B})*y^${n}))`))) continue;
      return { sub: n === 2 ? '1/y' : `y^(${1 - n})`, kind: 'bernoulli', why: `F(x, y) = A(x) y + B(x) y^${n}  (a Bernoulli equation)` };
    }
  } catch { /* none */ }
  return null;
}

async function deAdvice(v) {
  return inRadians(async () => {
    const { F, typedTex } = await readEquation(v.eq);
    const FT = await T(F);
    const hasPt = (v.x0 || '').trim() && (v.y0 || '').trim();
    const cond = hasPt ? { x0: v.x0.trim(), y0: v.y0.trim() } : { x0: '', y0: '' };
    const steps = [];
    steps.push({ title: 'The differential equation', blocks: [typedTex], text: String(v.eq).trim() });
    steps.push({
      title: 'Solve for dy/dx', link: 'Every method starts from dy/dx on its own: write the equation as dy/dx = F(x, y), and look at how x and y sit in F.',
      blocks: [`${BS}frac{dy}{dx} = ${FT}`], text: `dy/dx = ${F}`,
    });

    const sp = await splitSep(F).catch(() => null);
    const lin = await linearParts(F).catch(() => null);
    const sub = await substitution(F).catch(() => null);
    const block = lin ? await linearBlock(lin) : null;
    const fT = lin ? await T(lin.f) : '', gT = lin ? await T(lin.g) : '';
    const spf = sp ? [await T(sp.f), await T(sp.g)] : null;
    const checks = [
      { ok: !!sp, name: 'Separable variables', desc: sp ? 'dy/dx = f(x) × g(y): the x and y can be put on opposite sides' : 'dy/dx is not a product of a function of x and a function of y', tex: sp ? `${BS}frac{dy}{dx} = ${spf[0] === '1' ? '' : `${BS}left(${spf[0]}${BS}right)`}${spf[1] === '1' ? '' : `${BS}left(${spf[1]}${BS}right)`}` : '', texLead: 'it splits as' },
      { ok: !!lin, warn: block ? `It is linear, but ${block}. Check the equation for a typing mistake.` : '', name: 'Linear  (integrating factor)', desc: lin ? 'y appears only to the first power, so the equation can be written dy/dx + f(x) y = g(x)' : 'y is not only to the first power (or it is multiplied by another y)', tex: lin ? `${BS}frac{dy}{dx} + ${BS}left(${fT}${BS}right) y = ${gT}` : '', texLead: 'standard form' },
      { ok: !!sub, name: 'Substitution', desc: sub ? sub.why : 'not homogeneous, not a function of ax + by, not Bernoulli', tex: sub ? `v = ${await T(sub.sub)}` : '', texLead: 'try' },
    ];
    steps.push({
      title: 'Which method fits?', note: 'The three methods of the syllabus are tested in turn. A tick means the method works for this equation.', blocks: [],
      widget: (w) => {
        w.classList.add('advlist');
        for (const c of checks) {
          const row = document.createElement('div'); row.className = `advrow ${c.ok ? 'yes' : 'no'}`;
          const mark = document.createElement('span'); mark.className = 'advmark'; mark.textContent = c.ok ? '✓' : '✗';
          const body = document.createElement('div'); body.className = 'advbody';
          const nm = document.createElement('b'); nm.textContent = c.name;
          const ds = document.createElement('span'); ds.textContent = `  ${c.desc}`;
          body.append(nm, ds);
          if (c.tex) {
            const t = document.createElement('div'); t.className = 'advtex';
            const lead = document.createElement('span'); lead.textContent = `${c.texLead}  `;
            const k = document.createElement('span');
            try { katex.render(c.tex, k, { throwOnError: false }); } catch { k.textContent = c.tex; }
            t.append(lead, k); body.append(t);
          }
          if (c.warn) { const wn = document.createElement('div'); wn.className = 'advtex'; wn.style.color = '#e8590c'; wn.textContent = '⚠ ' + c.warn; body.append(wn); }
          row.append(mark, body); w.append(row);
        }
      },
      text: 'method check',
    });

    const targets = {
      sep: sp ? { id: 'desep', preset: { rhs: F, ...cond }, name: 'Separable variables' } : null,
      lin: lin ? { id: 'delin', preset: { p: lin.f, q: lin.g, ...cond }, name: 'Linear  (integrating factor)' } : null,
      sub: sub ? { id: 'desub', preset: { rhs: F, sub: sub.sub, ...cond }, name: `Substitution  v = ${plain(sub.sub)}` } : null,
    };
    const pick = sp ? 'sep' : targets.lin ? 'lin' : sub ? 'sub' : null;
    const why = {
      sep: 'Separable: move every y to the left with dy and every x to the right with dx, then integrate both sides.',
      lin: 'Linear: multiply by the integrating factor I(x) = e^(∫f dx), so that the left side becomes the derivative of I(x)·y, then integrate.',
      sub: sub && sub.kind === 'homogeneous' ? 'Homogeneous: let v = y/x (so y = vx). The equation in v is separable.' : sub && sub.kind === 'combination' ? 'F depends only on one combination of x and y: call it v. The equation in v is separable.' : 'Bernoulli: the substitution v = y^(1 − n) turns it into a linear equation in v.',
    };
    const others = ['sep', 'lin', 'sub'].filter((k) => k !== pick && targets[k]);
    steps.push({
      title: 'Recommendation',
      note: pick ? (pick === 'sep' && targets.lin ? `${why.sep} (It is also linear, but separating is shorter.)` : why[pick]) + (pick === 'lin' && block ? ` Warning: ${block}. Check the equation for a typing mistake, for example a wrong power of x in f(x).` : '') : 'None of the three methods of the syllabus applies directly. Check the equation, or look for a substitution given in the question.',
      blocks: [pick ? text(`Use:  ${targets[pick].name}`) : text('No suitable method found')],
      widget: (w) => {
        w.classList.add('advwrap');
        const mk = (k, primary) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'advbtn' + (primary ? ' primary' : '');
          b.textContent = `${primary ? 'Open  ' : 'Or try  '}${targets[k].name}  ▸`;
          b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (hooks.openWizard) hooks.openWizard(targets[k].id, targets[k].preset); });
          w.append(b);
        };
        if (pick) mk(pick, true);
        for (const k of others) mk(k, false);
      },
      text: pick ? `use ${targets[pick].name}` : 'no method found',
    });
    return steps;
  });
}

export const SPECS = {
  deadvice: {
    title: 'Differential equation  (which method?)',
    intro: "Type a first-order equation as it is written, with y' or dy/dx. The wizard solves it for dy/dx, tests separable variables, the integrating factor and a substitution, says which fits and why, and opens that wizard with the values filled in.",
    fields: [expr('eq', 'The equation', "x y' + 2 y = 4 x", "e.g.  y' = x y,   (1 + x^2) dy/dx = x y,   dy/dx = (x + y)/x"), opt(expr('x0', 'x of a condition (optional)', '1')), opt(expr('y0', 'y of the condition (optional)', '2'))],
    example: { eq: "x*y' + 2*y = 4*x", x0: '', y0: '' },
    board: false,
    build: deAdvice,
  },
};

export const TESTS = [
  ['deadvice', { eq: "x^2*y' + 2*y = 4*x", x0: '', y0: '' }],
  ['deadvice', { eq: "x^2*y' + 5*y = 4*x", x0: '', y0: '' }],
  ['deadvice', { eq: "x*y' + 5*y = 4*x", x0: '', y0: '' }],
  ['deadvice', { eq: "x*y' + 2*x^2*y = 4", x0: '', y0: '' }],
  ['deadvice', { eq: "dy/dx = x*y", x0: '0', y0: '2' }],
  ['deadvice', { eq: "(1+x^2)*dy/dx = x*y", x0: '', y0: '' }],
  ['deadvice', { eq: "dy/dx = (x+y)/x", x0: '1', y0: '2' }],
  ['deadvice', { eq: "y' = (x+y)^2", x0: '', y0: '' }],
  ['deadvice', { eq: "y' + y = x*y^2", x0: '', y0: '' }],
  ['deadvice', { eq: "x*y' = y + x^2", x0: '', y0: '' }],
  ['deadvice', { eq: "y' = x^2", x0: '', y0: '' }],
];

// Topic 2.1 Sequences: use an explicit formula and a recursive formula; find the limit of a convergent sequence.
// Each wizard answers the question asked: terms, u_(n+1), a limit, or showing that a formula fits a recursive rule.
import { BS, GREEN, color, text, E, giac, norm, texOf, numOf, expr, opt, sel, lines, joinTerms, wrap, isZ, inRadians, sf4, approx4, splitTop } from './common.js';
import { giacToLatex, parseGiac, printGiac } from '../giactex.js';

const ARROW = `${BS}to`, INF = `${BS}infty`;
const uses = (s, v) => new RegExp(`(?<![A-Za-z_])${v}(?![A-Za-z_(])`).test(s);
const put = (s, v, by) => s.replace(new RegExp(`(?<![A-Za-z_])${v}(?![A-Za-z_(])`, 'g'), `(${by})`);
const typedTex = async (s) => giacToLatex(s) || texOf(await norm(s));
const real = (x) => Number.isFinite(x);
const same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** a rule written with subscripts:  2u + 3  ->  2u_n + 3 */
const withSub = (s, parts) => {
  let t = s;
  for (const [v, mark] of parts) t = t.replace(new RegExp(`(?<![A-Za-z_])${v}(?![A-Za-z_(])`, 'g'), mark);
  let tex = giacToLatex(t) || t;
  parts.forEach(([, mark, sub]) => { tex = tex.split(`${BS}mathrm{${mark}}`).join(sub); });
  return tex;
};

/** a term: exact when it is short enough to read, otherwise a decimal */
async function term(g, decimal = false) {
  const n = await numOf(g);
  if (!real(n)) throw new Error('A term is not a real number (division by zero, or the root of a negative number).');
  const long = decimal || g.length > 24 || /\d{5}/.test(g) || g.split('sqrt(').length > 2;
  const tex = long ? sf4(n) : (await texOf(g)).replace(/^\\frac\{-(\d+)\}/, '-\\frac{$1}');
  return { g: long ? String(n) : g, n, tex, approx: long ? '' : await approx4(g), long };
}
const wholeNumber = (v, name, lo, hi, def) => {
  const s = String(v ?? '').trim();
  if (!s) return def;
  const n = Number(s);
  if (!Number.isInteger(n) || n < lo || n > hi) throw new Error(`${name} should be a whole number from ${lo} to ${hi}.`);
  return n;
};

const baseTex = async (b) => (await texOf(await norm(b))).replace(/^\\frac\{-(\d+)\}/, '-\\frac{$1}');

// ---- explicit formula ---------------------------------------------------------------------------------
/** every base b of a power b^(...n...) in the formula */
function geometricBases(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (node.t === 'bin' && node.op === '^' && uses(printGiac(node.r), 'n') && !uses(printGiac(node.l), 'n')) out.push(printGiac(node.l));
  if (node.t === 'call' && node.name === 'exp' && node.args[0] && uses(printGiac(node.args[0]), 'n')) out.push('exp(1)');
  for (const k of ['l', 'r', 'x']) if (node[k]) geometricBases(node[k], out);
  for (const a of node.args || []) geometricBases(a, out);
  return out;
}

/** coefficients of a polynomial in n, highest power first; null when it is not one */
async function polynomial(p) {
  const deg = Number(await giac(`degree(${p},n)`));
  if (!Number.isInteger(deg) || deg > 8) return null;
  const co = [];
  for (let k = deg; k >= 0; k--) co.push(await norm(`coeff(${p},n,${k})`));
  if (co.some((c) => uses(c, 'n'))) return null;
  const check = await norm(`normal((${p})-(${co.map((c, i) => `(${c})*n^${deg - i}`).join('+')}))`);
  return check === '0' ? co : null;
}

/** one side after dividing by n^m:  3 + 1/n^2 */
async function divided(co, m) {
  const parts = [];
  for (let i = 0; i < co.length; i++) {
    const c = co[i], p = co.length - 1 - i - m;
    if (isZ(c)) continue;
    const ct = await texOf(c);
    const n = (k) => (k === 1 ? 'n' : `n^{${k}}`);
    if (p === 0) parts.push(ct);
    else if (p > 0) parts.push(`${c === '1' ? '' : c === '-1' ? '-' : ct}${n(p)}`);
    else parts.push(`${c.startsWith('-') ? '-' : ''}${BS}frac{${ct.replace(/^-/, '')}}{${n(-p)}}`);
  }
  return joinTerms(parts) || '0';
}

async function limitSteps(f, fT, steps) {
  const bases = geometricBases(parseGiac(f));
  const oscillates = (await Promise.all(bases.map(numOf))).some((b) => b < 0);
  const lim = async () => norm(`limit(${f},n,+infinity)`);
  const conclude = async (L) => {
    if (/infinity/.test(L)) {
      const down = L.startsWith('-');
      steps.push({ title: 'The sequence diverges', blocks: [`u_n ${ARROW} ${color(GREEN, `${down ? '-' : ''}${INF}`)} ${BS}quad ${text('as')} ${BS}quad n ${ARROW} ${INF}`], text: 'divergent' });
    } else {
      steps.push({ title: 'The sequence converges', blocks: [`${BS}lim_{n ${ARROW} ${INF}} u_n = ${color(GREEN, await texOf(L))}${await approx4(L)}`], text: `limit=${L}` });
    }
  };

  if (oscillates) {
    const bs = await Promise.all(bases.map(numOf));
    if (bs.every((b) => Math.abs(b) < 1)) {
      steps.push({ title: 'What happens to the powers', note: 'The sign alternates but the size gets smaller.', blocks: await Promise.all(bases.map(async (b) => `${BS}left(${await baseTex(b)}${BS}right)^{n} ${ARROW} 0`)), text: 'r^n tends to 0' });
      const L = await lim();
      if (!/infinity|undef|limit|\.\./.test(L)) { await conclude(L); return; }
    }
    const even = await norm(`limit(${put(f, 'n', '2*n')},n,+infinity)`), odd = await norm(`limit(${put(f, 'n', '2*n+1')},n,+infinity)`);
    const [e, o] = await Promise.all([even, odd].map(async (x) => (/infinity|undef/.test(x) ? INF : texOf(x))));
    if (even === odd && !/infinity|undef|\[|\.\./.test(even)) { await conclude(even); return; }
    steps.push({ title: 'The sequence diverges', note: 'The even terms and the odd terms do not approach the same number.', blocks: [`${text('even n: ')} u_n ${ARROW} ${e}`, `${text('odd n: ')} u_n ${ARROW} ${o}`, text('No single limit: the sequence is divergent.')], text: 'divergent' });
    return;
  }

  if (bases.length) {
    const bs = await Promise.all(bases.map(numOf));
    if (bs.every((b) => b > 0 && b < 1)) {
      steps.push({ title: 'What happens to the powers', note: 'If |r| < 1 then rⁿ → 0 as n → ∞.', blocks: await Promise.all([...new Set(bases)].map(async (b) => `${BS}left(${await baseTex(b)}${BS}right)^{n} ${ARROW} 0`)), text: 'r^n tends to 0' });
    } else if (bs.some((b) => b > 1)) {
      steps.push({ title: 'What happens to the powers', note: 'If r > 1 then rⁿ grows without bound. In a fraction, divide top and bottom by the largest power first.', blocks: await Promise.all([...new Set(bases)].map(async (b, i) => `${BS}left(${await baseTex(b)}${BS}right)^{n} ${ARROW} ${bs[i] > 1 ? INF : '0'}`)), text: 'powers' });
    }
    await conclude(await lim());
    return;
  }

  const g = await norm(`normal(${f})`);
  const [num, den] = [await norm(`numer(${g})`), await norm(`denom(${g})`)];
  const [p, q] = [await polynomial(num), await polynomial(den)];
  if (p && q) {
    const dp = p.length - 1, dq = q.length - 1;
    if (dq === 0) {
      if (dp === 0) { await conclude(g); return; }
      steps.push({ title: 'The terms grow without bound', note: 'The formula is a polynomial in n.', blocks: [`u_n = ${await texOf(g)}`], text: 'polynomial' });
      await conclude((await numOf(`(${p[0]})/(${q[0]})`)) > 0 ? '+infinity' : '-infinity');
      return;
    }
    const m = dq;
    steps.push({
      title: `Divide the top and the bottom by ${m === 1 ? 'n' : m === 2 ? 'n²' : m === 3 ? 'n³' : `n to the power ${m}`}`, note: 'Use the highest power of n in the denominator.',
      blocks: [`u_n = ${BS}frac{${await divided(p, m)}}{${await divided(q, m)}}`], text: 'divided by the highest power',
    });
    steps.push({ title: 'Let n → ∞', blocks: [`${BS}frac{1}{n} ${ARROW} 0 ${BS}quad ${text('as')} ${BS}quad n ${ARROW} ${INF}`], text: '1/n tends to 0' });
    await conclude(dp > dq ? ((await numOf(`(${p[0]})/(${q[0]})`)) > 0 ? '+infinity' : '-infinity') : dp === dq ? await norm(`(${p[0]})/(${q[0]})`) : '0');
    return;
  }
  const L = await lim();
  if (/limit|undef|\.\./.test(L)) {
    steps.push({ title: 'No single limit', blocks: [text('The terms do not approach one number, so the sequence is divergent.')], text: 'divergent' });
    return;
  }
  steps.push({ title: 'Let n → ∞', blocks: [`${BS}lim_{n ${ARROW} ${INF}} ${BS}left(${fT}${BS}right)`], text: 'limit' });
  await conclude(L);
}

async function explicit(v) {
  const f = E(v.f).replace(/\s/g, '').replace(/^u(_?\{?\(?n\)?\}?)?=/, '');
  if (!f) throw new Error('Type the formula for u_n, for example (2n+1)/(n+3).');
  if (!uses(f, 'n')) throw new Error('The formula should contain n.');
  const fT = await typedTex(f);
  const steps = [{ title: 'The explicit formula', blocks: [`u_n = ${fT}`], text: `u_n=${f}` }];
  const task = v.task || 'terms';

  if (task === 'terms') {
    const wanted = String(v.r || '').trim() ? String(v.r).split(',').map((x) => wholeNumber(x, 'A term number', 1, 100000, 1)) : [1, 2, 3, 4, 5];
    if (wanted.length > 10) throw new Error('Ask for at most 10 terms at a time.');
    for (const n of wanted) {
      const t = await term(await norm(`subst(${f},n=${n})`));
      steps.push({ title: `Put n = ${n}`, blocks: [`u_{${n}} = ${giacToLatex(put(f, 'n', String(n))) || fT}`, `u_{${n}} = ${color(GREEN, t.tex)}${t.approx}`], text: `u_${n}=${t.g}` });
    }
    return steps;
  }
  if (task === 'next') {
    const next = put(f, 'n', 'n+1');
    const simple = await norm(next);
    steps.push({ title: 'Replace every n by n + 1', note: 'Put brackets round n + 1.', blocks: [`u_{n+1} = ${giacToLatex(next)}`, `u_{n+1} = ${color(GREEN, await texOf(simple))}`], text: `u_(n+1)=${simple}` });
    const diff = await norm(`simplify((${next})-(${f}))`);
    steps.push({ title: 'The difference between consecutive terms', blocks: [`u_{n+1} - u_n = ${BS}left(${await texOf(simple)}${BS}right) - ${BS}left(${fT}${BS}right)`, `u_{n+1} - u_n = ${color(GREEN, await texOf(diff))}`], text: `difference=${diff}` });
    return steps;
  }
  await limitSteps(f, fT, steps);
  return steps;
}

// ---- recursive rule ------------------------------------------------------------------------------------
function readRule(v) {
  const f = E(v.f).replace(/\s/g, '').replace(/^u(_?\{?\(?n\+[12]\)?\}?)?=/, '');
  if (!f) throw new Error('Type the rule, for example 2u + 3 for u_(n+1) = 2u_n + 3.');
  return f;
}
async function given(s, name) {
  if (!String(s ?? '').trim()) throw new Error(`Type the value of ${name}.`);
  const g = await norm(E(s));
  if (!real(await numOf(g))) throw new Error(`${name} should be a number.`);
  return term(g);
}

async function recursive(v) {
  const f = readRule(v);
  const second = uses(f, 'v');
  if (!second && !uses(f, 'u') && !uses(f, 'n')) throw new Error('The rule should use u (the term before).');
  const task = v.task || 'terms';
  const count = task === 'limit' ? 10 : wholeNumber(v.k, 'The number of terms', 3, 12, 5);
  const terms = [await given(v.u1, 'u1')];
  if (second) terms.push(await given(v.u2, 'u2 (the rule uses v, so two starting terms are needed)'));
  const parts = second ? [['u', 'UONE', 'u_{n+1}'], ['v', 'UZERO', 'u_{n}']] : [['u', 'UONE', 'u_{n}']];
  const next = second ? 'u_{n+2}' : 'u_{n+1}';
  const steps = [{
    title: 'The recursive formula',
    blocks: [`${next} = ${withSub(f, parts)}`, [`u_{1} = ${terms[0].tex}`, second ? `u_{2} = ${terms[1].tex}` : ''].filter(Boolean).join(`,${BS}quad `)], text: `rule ${f}`,
  }];

  while (terms.length < count) {
    const k = terms.length;                       // finding term number k+1
    const n = second ? k - 1 : k;
    const values = second ? [['u', terms[k - 1]], ['v', terms[k - 2]]] : [['u', terms[k - 1]]];
    let exact = put(f, 'n', String(n)), shown = exact;
    for (const [x, t] of values) { exact = put(exact, x, t.g); shown = put(shown, x, t.long ? sf4(t.n) : t.g); }
    const rounded = values.some(([, t]) => t.long);
    const t = await term(rounded ? String(await numOf(exact)) : await norm(exact), rounded);
    const symbols = withSub(uses(f, 'n') ? put(f, 'n', String(n)) : f, second
      ? [['u', 'UONE', `u_{${k}}`], ['v', 'UZERO', `u_{${k - 1}}`]] : [['u', 'UONE', `u_{${k}}`]]);
    if (task !== 'limit') {
      steps.push({
        title: `Put n = ${n}`,
        blocks: [`u_{${second ? `${n}+2` : `${n}+1`}} = ${symbols}`, `u_{${k + 1}} ${rounded ? `${BS}approx` : '='} ${giacToLatex(shown) || t.tex} = ${color(GREEN, t.tex)}${t.approx}`], text: `u_${k + 1}=${t.g}`,
      });
    }
    terms.push(t);
    if (Math.abs(t.n) > 1e12) break;
  }
  if (task !== 'limit') {
    steps.push({ title: 'The sequence', blocks: [`${terms.map((t) => t.tex).join(`,${BS}; `)},${BS}; ${BS}ldots`], text: terms.map((t) => t.g).join(', ') });
    return steps;
  }
  if (second || uses(f, 'n')) throw new Error('The limit method L = f(L) needs a rule that uses only the term before.');
  await recursiveLimit(f, terms, steps);
  return steps;
}

// ---- a recursive rule and an explicit formula: find the constants, then prove by induction ---------------
const NOT_CONSTANT = ['n', 'u', 'e', 'i', 'pi'];
const constantsOf = (g) => [...new Set((g.match(/[A-Za-z_][A-Za-z_0-9]*(?![A-Za-z_0-9(])/g) || []).filter((x) => !NOT_CONSTANT.includes(x)))].sort();

async function proof(v) {
  const f = readRule(v);
  if (uses(f, 'v')) throw new Error('Use a rule with one term before it (u), and n if needed.');
  let g = E(v.g).replace(/\s/g, '').replace(/^u(_?\{?\(?n\)?\}?)?=/, '');
  if (!uses(g, 'n')) throw new Error('Type the explicit formula in n, for example 3^n - 1 or a + b*2^n.');
  const u1 = await given(v.u1, 'u1');
  const ruleT = withSub(f, [['u', 'UONE', 'u_{n}']]);
  const steps = [{
    title: 'What is given',
    blocks: [`u_{n+1} = ${ruleT},${BS}quad u_{1} = ${u1.tex}`, `${text('explicit formula: ')}u_n = ${await typedTex(g)}`], text: `rule ${f}; formula ${g}`,
  }];

  const names = constantsOf(g);
  if (names.length > 3) throw new Error('At most three unknown constants.');
  if (names.length) {
    const terms = [u1];
    for (let k = 1; k < names.length; k++) {
      const t = await term(await norm(put(put(f, 'n', String(k)), 'u', terms[k - 1].g)));
      steps.push({ title: `Find term ${k + 1} from the recursive formula`, blocks: [`u_{${k + 1}} = ${withSub(uses(f, 'n') ? put(f, 'n', String(k)) : f, [['u', 'UONE', `u_{${k}}`]])} = ${t.tex}`], text: `u_${k + 1}=${t.g}` });
      terms.push(t);
    }
    const equations = [], shown = [];
    for (let i = 0; i < names.length; i++) {
      const left = await norm(`subst(${g},n=${i + 1})`);
      equations.push(`(${left})=(${terms[i].g})`);
      shown.push(`n = ${i + 1}:${BS}quad ${await texOf(left)} = ${terms[i].tex}`);
    }
    steps.push({ title: 'Make the formula agree with the first terms', blocks: shown, text: equations.join('; ') });
    const solved = String(await giac(`linsolve([${equations.join(',')}],[${names.join(',')}])`)).replace(/^list/, '').trim();
    const values = solved.startsWith('[') ? splitTop(solved.slice(1, -1)) : [];
    if (values.length !== names.length || values.some((x) => names.some((n) => uses(x, n)))) throw new Error('The constants could not be found from the first terms. Check the formula.');
    names.forEach((name, i) => { g = g.replace(new RegExp(`(?<![A-Za-z_])${name}(?![A-Za-z_(])`, 'g'), /^\d+$/.test(values[i]) ? values[i] : `(${values[i]})`); });
    g = g.replace(/\+\((-\d+)\)/g, '$1').replace(/-\((-)(\d+)\)/g, '+$2').replace(/^\((-\d+)\)/, '$1').replace(/(^|[+-])1\*/g, '$1');
    steps.push({
      title: 'Solve for the constants', blocks: [(await Promise.all(names.map(async (n, i) => `${n} = ${color(GREEN, await texOf(values[i]))}`))).join(`,${BS}quad `), `u_n = ${giacToLatex(g)}`], text: names.map((n, i) => `${n}=${values[i]}`).join(', '),
    });
  }

  const gT = await typedTex(g);
  const at = (x) => withSub(g, [['n', 'KAY', x]]);
  const first = await norm(`subst(${g},n=1)`);
  steps.push({ title: 'The statement to prove', note: 'Use mathematical induction.', blocks: [`P(n):${BS}quad u_n = ${gT} ${BS}quad ${text('for all integers')}${BS}; n ${BS}ge 1`], text: 'P(n)' });
  if ((await norm(`simplify((${first})-(${u1.g}))`)) !== '0') {
    steps.push({ title: 'The formula does not fit', blocks: [`n = 1:${BS}quad ${await texOf(first)} ${BS}neq u_1 = ${u1.tex}`], text: 'formula is false' });
    return steps;
  }
  steps.push({ title: 'Base case n = 1', blocks: [`${text('RHS')} = ${giacToLatex(put(g, 'n', '1'))} = ${await texOf(first)}`, `${text('LHS')} = u_1 = ${u1.tex}`, text('LHS = RHS, so P(1) is true.')], text: 'P(1) true' });
  steps.push({ title: 'Assume P(k) is true', blocks: [`u_{k} = ${at('k')}`], text: 'assume P(k)' });

  const ofK = put(f, 'n', 'k');
  const inserted = put(ofK, 'u', g.replace(/(?<![A-Za-z_])n(?![A-Za-z_(])/g, 'k'));
  const target = put(g, 'n', 'k+1');
  if ((await norm(`simplify((${inserted})-(${target}))`)) !== '0') {
    steps.push({ title: 'The formula does not fit', blocks: [`u_{k+1} = ${giacToLatex(inserted)} ${BS}neq ${at('(k+1)')}`], text: 'formula is false' });
    return steps;
  }
  const middle = await norm(`expand(${inserted})`);
  steps.push({
    title: 'Prove P(k + 1)', note: 'Start from the recursive formula, then use the assumption for uₖ.',
    blocks: [`u_{k+1} = ${withSub(ofK, [['u', 'UONE', 'u_{k}']])}`, `u_{k+1} = ${giacToLatex(inserted)}`, `u_{k+1} = ${await texOf(middle)}`, `u_{k+1} = ${color(GREEN, giacToLatex(target))}`], text: 'P(k+1)',
  });
  steps.push({ title: 'Conclusion', blocks: [text('P(1) is true, and if P(k) is true then P(k + 1) is true.'), text('By mathematical induction, for all integers n ≥ 1:'), `u_n = ${color(GREEN, gT)}`], text: 'proved by induction' });
  return steps;
}

async function recursiveLimit(f, terms, steps) {
  const step = async (x) => numOf(put(f, 'u', String(x)));
  let x = terms[terms.length - 1].n, settled = null;
  const seen = [x];
  for (let i = 0; i < 80 && real(x) && Math.abs(x) < 1e12; i++) {
    const y = await step(x);
    seen.push(y);
    if (Math.abs(y - x) < 1e-10 * Math.max(1, Math.abs(y))) { settled = y; break; }
    x = y;
  }
  // a repeating cycle:  u, v, u, v, ...
  const ns = terms.map((t) => t.n);
  for (let p = 2; p <= 4 && p * 2 <= ns.length; p++) {
    if (ns.every((t, i) => i < p || same(t, ns[i - p]))) {
      steps.push({ title: `A periodic sequence`, note: `The terms repeat every ${p} terms, so they approach no single number.`, blocks: [`u_{n+${p}} = u_n`, text('The sequence is divergent.')], text: `periodic ${p}` });
      return;
    }
  }
  const fL = giacToLatex(put(f, 'u', 'L')).replace(/\\left\(L\\right\)/g, 'L');
  const g = await norm(`normal((${f})-u)`);
  const top = put(await norm(`numer(${g})`), 'u', 'L');
  const roots = [];
  for (const r of String(await giac(`solve((${top})=0,L)`)).replace(/^list/, '').replace(/^\[|\]$/g, '').split(',').filter(Boolean)) {
    const value = await norm(r.replace(/^L=/, ''));
    const n = await numOf(value);
    if (real(n) && !/i/.test(value.replace(/pi/g, ''))) roots.push({ g: value, n });
  }
  const root = f.match(/^sqrt\((.*)\)$/);
  if (settled !== null && root) {
    const inner = root[1];
    const sq = await norm(`expand(L^2-(${put(inner, 'u', 'L')}))`);
    const found = [];
    for (const r of String(await giac(`solve((${sq})=0,L)`)).replace(/^list/, '').replace(/^\[|\]$/g, '').split(',').filter(Boolean)) {
      const g = await norm(r.replace(/^L=/, ''));
      const n = await numOf(g);
      if (real(n)) found.push({ g, n });
    }
    const good = found.filter((r) => r.n >= 0).find((r) => Math.abs(r.n - settled) < 1e-4 * Math.max(1, settled));
    if (!good) return;
    const rootTex = giacToLatex(put(inner, 'u', 'L')).replace(/\\left\(L\\right\)/g, 'L');
    const all = (await Promise.all(found.map(async (r) => `L = ${await texOf(r.g)}${await approx4(r.g)}`))).join(`${BS}quad ${text('or')}${BS}quad `);
    steps.push({ title: 'If the sequence converges to L', note: 'As n → ∞ both uₙ and uₙ₊₁ approach the same limit L, so replace both by L.', blocks: [`L = ${BS}sqrt{${rootTex}}`], text: 'L=f(L)' });
    steps.push({ title: 'Square both sides and solve', blocks: [`L^{2} = ${rootTex}`, `${(await texOf(sq))} = 0`, all], text: found.map((r) => `L=${r.g}`).join(' or ') });
    steps.push({ title: 'The limit', note: 'A square root is never negative, and the terms found are getting closer to this value.', blocks: [`u_n ${ARROW} ${color(GREEN, await texOf(good.g))}${await approx4(good.g)}`], text: `limit=${good.g}` });
    return;
  }
  if (settled === null) {
    steps.push({ title: 'Does it converge?', note: 'The terms do not settle down to one number.', blocks: [text('The sequence is divergent: it has no limit.')], text: 'divergent' });
    return;
  }
  if (!roots.length) return;
  const L = roots.reduce((a, b) => (Math.abs(b.n - settled) < Math.abs(a.n - settled) ? b : a));
  if (Math.abs(L.n - settled) > 1e-4 * Math.max(1, Math.abs(settled))) return;
  steps.push({ title: 'Let the limit be L', note: 'As n → ∞, uₙ → L and uₙ₊₁ → L.', blocks: [`L = ${fL}`], text: 'L=f(L)' });
  const expanded = await norm(`expand(${top})`);
  const factored = String(await giac(`factor(${expanded})`)).trim();
  const list = (await Promise.all(roots.map(async (r) => `L = ${await texOf(r.g)}${await approx4(r.g)}`))).join(`${BS}quad ${text('or')}${BS}quad `);
  steps.push({ title: 'Solve for L', blocks: [`${await texOf(expanded)} = 0`, ...(factored.includes('(') && Number(await giac(`degree(${expanded},L)`)) > 1 ? [`${giacToLatex(factored)} = 0`] : []), list], text: roots.map((r) => `L=${r.g}`).join(' or ') });
  steps.push({
    title: 'The limit', note: roots.length > 1 ? 'Only one value agrees with the terms found: compare them.' : 'The terms found are getting closer to this value.',
    blocks: [`u_n ${ARROW} ${color(GREEN, await texOf(L.g))}${await approx4(L.g)}`], text: `limit=${L.g}`,
  });
}

// ---- the sum S_n is given: find u_n, then show what was asked ------------------------------------------
async function fromSum(v) {
  const s = E(v.s).replace(/\s/g, '').replace(/^S(_?\{?\(?n\)?\}?)?=/, '');
  if (!uses(s, 'n')) throw new Error('Type the formula for S_n in n, for example 3n^2 + 2n.');
  const task = v.task || 'un';
  const sT = await typedTex(s);
  const prev = put(s, 'n', 'n-1');
  const steps = [{ title: 'The sum of the first n terms', blocks: [`S_n = ${sT}`], text: `S_n=${s}` }];
  const at = async (g, n) => norm(`subst(${g},n=${n})`);

  const terms = [];
  for (let n = 1; n <= 6; n++) terms.push(await norm(`(${await at(s, n)})-(${n === 1 ? '0' : await at(s, n - 1)})`));
  const nums = await Promise.all(terms.map(numOf));
  if (nums.some((x) => !real(x))) throw new Error('S_n has no real value for some n.');
  // a geometric pattern from the second term on (S_n = A + B r^n)
  const geometric = nums.slice(1).every((x) => x !== 0) && nums.slice(2).every((x, i) => same(x / nums[i + 1], nums[2] / nums[1]));
  const arithmetic = nums.slice(2).every((x, i) => same(x - nums[i + 1], nums[2] - nums[1]));

  let un, shownUn, nextTex;
  const lead = [`u_n = S_n - S_{n-1}`, `u_n = ${BS}left(${sT}${BS}right) - ${BS}left(${giacToLatex(prev)}${BS}right)`];
  const bases = geometricBases(parseGiac(s));
  if (bases.length && geometric) {
    const r = await norm(`(${terms[2]})/(${terms[1]})`);
    const k = await norm(`(${terms[1]})/(${r})^2`);
    const rT = await texOf(r);
    const power = /^\d+$/.test(r) ? `${rT}^{n}` : `${BS}left(${rT}${BS}right)^{n}`;
    shownUn = k === '1' ? power : `${await texOf(k)}${BS}left(${rT}${BS}right)^{n}`;
    un = `(${k})*(${r})^n`;
    nextTex = shownUn.replace(/\^\{n\}$/, '^{n+1}');
    // S_n = A + B r^n, so u_n = B r^n - B r^(n-1) = r^n (B - B/r)
    const B = await norm(`(${terms[1]})/((${r})^2-(${r}))`);
    const back = await norm(`-(${B})/(${r})`);
    const common = `u_n = ${power}${BS}left(${joinTerms([await texOf(B), await texOf(back)])}${BS}right)`;
    steps.push({ title: 'Subtract: uₙ = Sₙ − Sₙ₋₁', note: `Take out the common power.`, blocks: [...lead, common, `u_n = ${color(GREEN, shownUn)}`], text: `u_n=${un}` });
  } else {
    un = await norm(`expand(simplify((${s})-(${prev})))`);
    shownUn = await texOf(un);
    const expanded = await norm(`expand(${prev})`);
    const middle = bases.length ? [] : [`u_n = ${BS}left(${sT}${BS}right) - ${BS}left(${await texOf(expanded)}${BS}right)`];
    steps.push({ title: 'Subtract: uₙ = Sₙ − Sₙ₋₁', blocks: [...lead, ...middle, `u_n = ${color(GREEN, shownUn)}`], text: `u_n=${un}` });
  }

  const u1 = terms[0];
  const fits = same(await numOf(await at(un, 1)), nums[0]);
  steps.push({
    title: 'The first term', note: 'u₁ = S₁, because there is no S₀.',
    blocks: [`u_1 = S_1 = ${await texOf(u1)}`, fits ? text('The formula also gives u₁, so it holds for n ≥ 1.') : `${text('The formula gives ')}${await texOf(await at(un, 1))}${text(', so it holds only for n ≥ 2.')}`], text: `u_1=${u1}`,
  });
  if (task === 'un') return steps;

  const unT = nextTex ? shownUn : giacToLatex(un);
  const nextT = nextTex || giacToLatex(put(un, 'n', 'n+1'));
  if (task === 'ap' || task === 'inc') {
    const d = await norm(`simplify((${put(un, 'n', 'n+1')})-(${un}))`);
    const dT = await texOf(d);
    const work = [`u_{n+1} - u_n = ${BS}left(${nextT}${BS}right) - ${BS}left(${unT}${BS}right)`, `u_{n+1} - u_n = ${color(GREEN, dT)}`];
    if (task === 'ap') {
      const yes = fits && arithmetic && !uses(d, 'n');
      steps.push({ title: yes ? 'The difference is constant' : 'Not an arithmetic progression', blocks: [...work, text(yes ? 'This does not depend on n, so the sequence is an arithmetic progression.' : 'The difference between consecutive terms is not the same for all n ≥ 1.')], text: yes ? `AP d=${d}` : 'not AP' });
    } else {
      const diffs = [];
      for (let n = 1; n <= 20; n++) diffs.push((await numOf(await at(un, n + 1))) - (await numOf(await at(un, n))));
      const up = diffs.every((x) => x > 0), down = diffs.every((x) => x < 0);
      const verdict = up ? 'u₍ₙ₊₁₎ − uₙ > 0, so the sequence is increasing.' : down ? 'u₍ₙ₊₁₎ − uₙ < 0, so the sequence is decreasing.' : 'The difference changes sign or is zero: the sequence is neither increasing nor decreasing.';
      steps.push({ title: 'The sign of the difference', blocks: [...work, text(verdict)], text: up ? 'increasing' : down ? 'decreasing' : 'neither' });
    }
    return steps;
  }

  const yes = fits && geometric;
  if (!yes) {
    steps.push({ title: 'Not a geometric progression', blocks: [text('The ratio of consecutive terms is not the same for all n ≥ 1.')], text: 'not GP' });
    return steps;
  }
  const r = await norm(`(${terms[2]})/(${terms[1]})`);
  const rT = await texOf(r);
  steps.push({ title: 'The ratio is constant', blocks: [`${BS}frac{u_{n+1}}{u_n} = ${BS}frac{${nextT}}{${unT}}`, `${BS}frac{u_{n+1}}{u_n} = ${color(GREEN, rT)}`, text('This does not depend on n, so the sequence is a geometric progression.')], text: `GP r=${r}` });
  if (task !== 'inf') return steps;
  const absr = Math.abs(await numOf(r));
  if (absr >= 1) {
    steps.push({ title: 'The sum to infinity', blocks: [`|r| = ${await texOf(await norm(`abs(${r})`))} ${BS}ge 1`, text('The series does not converge, so there is no sum to infinity.')], text: 'diverges' });
    return steps;
  }
  const sum = await norm(`(${u1})/(1-(${r}))`);
  steps.push({ title: 'The sum to infinity', note: 'The series converges because |r| < 1.', blocks: [`|r| = ${await texOf(await norm(`abs(${r})`))} < 1`, `S_{${INF}} = ${BS}frac{u_1}{1-r} = ${BS}frac{${await texOf(u1)}}{1 - ${wrap(rT)}} = ${color(GREEN, await texOf(sum))}`], text: `S∞=${sum}` });
  return steps;
}

// ---- show that an explicit formula satisfies a recurrence relation ---------------------------------------
async function satisfies(v) {
  const g = E(v.g).replace(/\s/g, '').replace(/^u(_?\{?\(?n\)?\}?)?=/, '');
  if (!uses(g, 'n')) throw new Error('Type the explicit formula in n, for example 3^n - 1.');
  const f = readRule(v);
  if (!uses(f, 'u')) throw new Error('The recurrence relation should use u (the term u_n).');
  if (uses(f, 'v')) throw new Error('Use a relation with one term before it (u), and n if needed.');
  const gT = await typedTex(g);
  const steps = [{ title: 'What is to be shown', blocks: [`u_n = ${gT}`, `u_{n+1} = ${withSub(f, [['u', 'UONE', 'u_{n}']])}`], text: `u_n=${g}; u_(n+1)=${f}` }];
  const left = put(g, 'n', 'n+1');
  steps.push({ title: 'Left side: replace n by n + 1', blocks: [`u_{n+1} = ${giacToLatex(left)}`], text: 'u_(n+1)' });
  const inserted = put(f, 'u', g);
  const middle = await norm(`expand(${inserted})`);
  steps.push({ title: 'Right side: put in uₙ', blocks: [`${text('RHS')} = ${withSub(f, [['u', 'UONE', 'u_{n}']])}`, `${text('RHS')} = ${giacToLatex(inserted)}`, `${text('RHS')} = ${await texOf(middle)}`], text: 'RHS' });
  let equal = (await norm(`simplify((${inserted})-(${left}))`)) === '0';
  if (!equal) {
    const pairs = await Promise.all([1, 2, 3, 4, 5].map(async (n) => [await numOf(await norm(`subst(${inserted},n=${n})`)), await numOf(await norm(`subst(${left},n=${n})`))]));
    equal = pairs.every(([a, b]) => real(a) && same(a, b));
  }
  steps.push(equal
    ? { title: 'The two sides are equal', blocks: [`${text('RHS')} = ${color(GREEN, giacToLatex(left))} = u_{n+1}`, text('So the sequence satisfies the recurrence relation.')], text: 'shown' }
    : { title: 'The relation is not satisfied', blocks: [`${text('RHS')} ${BS}neq u_{n+1}`], text: 'not satisfied' });
  return steps;
}

// ---- (1 + ax)^p from the first terms of its expansion -------------------------------------------------------
async function findAP(v) {
  const read = async (s, name) => {
    if (!String(s ?? '').trim()) throw new Error(`Type the coefficient of ${name}.`);
    const g = await norm(E(s));
    if (!real(await numOf(g))) throw new Error(`The coefficient of ${name} should be a number.`);
    return g;
  };
  const b = await read(v.b, 'x'), c = await read(v.c, 'x²');
  if (isZ(b)) throw new Error('The coefficient of x must not be 0.');
  const [bT, cT] = [await texOf(b), await texOf(c)];
  const a = await norm(`(${b})-2*(${c})/(${b})`);
  if (isZ(a)) throw new Error('These coefficients give a = 0, so there is no expansion of the form (1 + ax)^p.');
  const p = await norm(`(${b})/(${a})`);
  const [aT, pT] = [await texOf(a), await texOf(p)];
  const two = await norm(`2*(${c})`), twoT = await texOf(two);
  const bx = joinTerms(['1', `${b === '1' ? '' : b === '-1' ? '-' : wrap(bT)}x`, ...(isZ(c) ? [] : [`${c === '1' ? '' : c === '-1' ? '-' : cT}x^{2}`])]);
  return [
    { title: 'The binomial series of (1 + ax)ᵖ', blocks: [`(1+ax)^{p} = 1 + p(ax) + ${BS}frac{p(p-1)}{2!}(ax)^{2} + ${BS}cdots`, `${text('given: ')}${bx} + ${BS}cdots`], text: 'series' },
    { title: 'Compare the coefficients', blocks: [`x: ${BS}quad pa = ${bT} ${BS}quad (1)`, `x^{2}: ${BS}quad ${BS}frac{p(p-1)}{2}a^{2} = ${cT} ${BS}quad (2)`], text: `pa=${b}; p(p-1)a^2/2=${c}` },
    { title: 'Rewrite (2) with pa', blocks: [`pa(pa - a) = ${twoT}`], text: `pa(pa-a)=${two}` },
    { title: 'Substitute (1) to find a', blocks: [`${wrap(bT)}(${bT} - a) = ${twoT}`, `a = ${bT} - ${BS}frac{${twoT}}{${bT}} = ${color(GREEN, aT)}`], text: `a=${a}` },
    { title: 'Find p', blocks: [`p = ${BS}frac{${bT}}{a} = ${color(GREEN, pT)}`], text: `p=${p}` },
  ];
}

const run = (fn) => (v) => inRadians(() => fn(v));
export const SPECS = {
  seqexp: {
    title: 'Explicit formula  uₙ = f(n)',
    intro: 'Use an explicit formula: find terms, write uₙ₊₁, or find the limit.',
    fields: [expr('f', 'uₙ =', '(2n+1)/(n+3)', 'a formula in n'), sel('task', 'Find', [['terms', 'terms of the sequence'], ['next', 'uₙ₊₁ and uₙ₊₁ − uₙ'], ['limit', 'the limit as n → ∞']], 'terms'), opt(expr('r', 'Which terms (for "terms")', '1,2,3,4,5', 'one number, or several with commas'))],
    example: { task: 'terms', f: '4^n+3*n-2', r: '5' },
    build: run(explicit),
  },
  seqrec: {
    title: 'Recursive formula  uₙ₊₁ = f(uₙ)',
    intro: 'Use a recursive formula: find successive terms, or find the limit of a convergent sequence.',
    fields: [expr('f', 'uₙ₊₁ =', '2u+3', 'u = uₙ; n may be used (v = the term before u)'), expr('u1', 'u₁ =', '1'), sel('task', 'Find', [['terms', 'successive terms'], ['limit', 'the limit (convergent sequence)']], 'terms'), opt(expr('u2', 'u₂ (only if v is used)', '1')), opt(expr('k', 'How many terms', '5'))],
    example: { task: 'terms', f: '3*u+1', u1: '2', u2: '', k: '5' },
    build: run(recursive),
  },
  seqproof: {
    title: 'Explicit formula from a recursive one  (induction)',
    intro: 'Given a recursive formula and a suggested explicit formula: find any unknown constants, then prove it by mathematical induction.',
    fields: [expr('f', 'uₙ₊₁ =', '3u+4', 'u = uₙ; n may be used'), expr('u1', 'u₁ =', '1'), expr('g', 'Explicit formula  uₙ =', 'a+b*3^(n-1)', 'unknown constants a, b, c; type a*n, not an')],
    example: { f: '3*u+4', u1: '1', g: 'a+b*3^(n-1)' },
    build: run(proof),
  },
  seqsum: {
    title: 'Sₙ is given: find uₙ  (AP or GP)',
    intro: 'From the sum of the first n terms, find uₙ; then show it is arithmetic, geometric or increasing, or find the sum to infinity.',
    fields: [expr('s', 'Sₙ =', '3n^2+2n', 'a formula in n'), sel('task', 'Then', [['un', 'nothing more'], ['ap', 'show it is an AP'], ['gp', 'show it is a GP'], ['inf', 'show it is a GP, sum to infinity'], ['inc', 'show whether it is increasing']], 'un')],
    example: { s: '3*n^2+2*n', task: 'ap' },
    build: run(fromSum),
  },
  seqshow: {
    title: 'Show that uₙ satisfies a recurrence relation',
    intro: 'Given an explicit formula, show that the sequence satisfies the recurrence relation.',
    fields: [expr('g', 'Explicit formula  uₙ =', '3^n-1'), expr('f', 'Show that uₙ₊₁ =', '3u+2', 'u = uₙ; n may be used')],
    example: { g: '3^n-1', f: '3*u+2' },
    build: run(satisfies),
  },
  binomfind: {
    title: 'Find a and p in (1 + ax)ᵖ',
    intro: 'The expansion of (1 + ax)ᵖ begins 1 + bx + cx² + …; find a and p.',
    fields: [expr('b', 'Coefficient of x', '2'), expr('c', 'Coefficient of x²', '-2')],
    example: { b: '2', c: '-2' },
    build: run(findAP),
  },
};

export const TESTS = [
  ['seqexp', { task: 'terms', f: '4^n+3*n-2', r: '5' }], ['seqexp', { task: 'next', f: 'n^2+4*n', r: '' }], ['seqexp', { task: 'limit', f: '(2*n+1)/(n+3)', r: '' }], ['seqexp', { task: 'limit', f: '5-(1/3)^n', r: '' }],
  ['seqrec', { task: 'terms', f: '3*u+1', u1: '2', u2: '', k: '5' }], ['seqrec', { task: 'terms', f: 'u+v', u1: '1', u2: '1', k: '8' }], ['seqrec', { task: 'limit', f: '(u+3)/2', u1: '1', u2: '', k: '' }], ['seqrec', { task: 'limit', f: 'sqrt(u+6)', u1: '1', u2: '', k: '' }],
  ['seqproof', { f: '3*u+4', u1: '1', g: 'a+b*3^(n-1)' }], ['seqproof', { f: '3*u+2', u1: '2', g: '3^n-1' }], ['seqproof', { f: 'u+4*n', u1: '3', g: 'a*n^2+b*n+c' }],
  ['seqsum', { s: '3*n^2+2*n', task: 'ap' }], ['seqsum', { s: '1-5^(-n)', task: 'inf' }], ['seqsum', { s: 'n^2+4*n', task: 'inc' }], ['seqsum', { s: '2*(3^n-1)', task: 'gp' }], ['seqsum', { s: 'n^2+1', task: 'ap' }],
  ['seqshow', { g: '3^n-1', f: '3*u+2' }], ['seqshow', { g: 'n^2+n', f: 'u+2*n+2' }], ['binomfind', { b: '2', c: '-2' }], ['binomfind', { b: '-3', c: '27/2' }],
];

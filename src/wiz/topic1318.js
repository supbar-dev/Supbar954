// Term 3: probability, discrete and continuous distributions, sampling and estimation, hypothesis tests, correlation and regression.
import { venn, tree, treeN } from './probvis.js';
import { BS, GREEN, ORANGE, BLUE, PURPLE, color, text, E, norm, texOf, splitTop, expr, sel, opt, lines, numOf } from './common.js';
import { createPlot2D } from '../plot2d.js';
import { toFunction } from '../tofn.js';
import * as S from './statlib.js';

const r = (x, d = 4) => (Number.isFinite(x) ? String(Math.round(x * 10 ** d) / 10 ** d) : 'undefined');
const num = async (s) => { const n = await numOf(await norm(E(s))); if (!Number.isFinite(n)) throw new Error(`"${s}" is not a number.`); return n; };
/** take off brackets only when they surround the whole list: "(1,2,3)" yes, "((1)/(6)),((1)/(2))" no */
const unwrapList = (s) => {
  if (!/^[[({]/.test(s)) return s;
  let d = 0;
  for (let i = 0; i < s.length; i++) {
    if ('([{'.includes(s[i])) d++;
    else if (')]}'.includes(s[i]) && --d === 0) return i === s.length - 1 ? s.slice(1, -1) : s;
  }
  return s;
};
const list = async (s) => {
  const t = unwrapList(E(s).trim());
  const out = []; for (const q of splitTop(t)) { if (q.trim()) out.push(await num(q)); }
  return out;
};
const plot = (scene) => (box) => { createPlot2D(box).setScene(scene); };
const table = (head, rows) => `${BS}begin{array}{${'c'.repeat(head.length)}}${head.join(' & ')} ${BS}${BS} ${BS}hline ${rows.map((q) => q.join(' & ')).join(` ${BS}${BS} `)}${BS}end{array}`;
const ans = (t) => color(GREEN, t);
const bell = (mu, sd, a, b, fillLo, fillHi, label) => plot({
  curves: [{ f: (x) => S.dnorm((x - mu) / sd) / sd, color: '#1769c9', label }],
  fills: [{ f1: (x) => S.dnorm((x - mu) / sd) / sd, f2: () => 0, x0: Math.max(fillLo, mu - 4 * sd), x1: Math.min(fillHi, mu + 4 * sd), color: '#e8590c' }],
  view: { xmin: mu - 4 * sd, xmax: mu + 4 * sd, ymin: -0.05 / sd, ymax: 0.5 / sd },
});

// ---- 13 permutations, combinations ------------------------------------------------------------------------------------
async function permcomb(v) {
  const n = await num(v.n), k = await num(v.k);
  if (n < 0 || k < 0 || n !== Math.floor(n) || k !== Math.floor(k) || k > n) throw new Error('Need whole numbers with 0 ≤ r ≤ n.');
  const steps = [];
  steps.push({ title: 'Which formula?', note: 'Use a permutation when the ORDER matters (arranging, positions, codes); a combination when it does not (choosing a group).', blocks: [`n = ${n},${BS}quad r = ${k}`], text: `n=${n}, r=${k}` });
  const p = S.nPr(n, k), c = S.nCr(n, k);
  steps.push({ title: 'Permutations  ⁿPᵣ', blocks: [`{}^{${n}}P_{${k}} = ${BS}frac{${n}!}{(${n}-${k})!} = ${BS}frac{${n}!}{${n - k}!} = ${ans(String(p))}`], text: `nPr=${p}` });
  steps.push({ title: 'Combinations  ⁿCᵣ', note: 'ⁿCᵣ = ⁿPᵣ ÷ r! because each group of r items can be arranged in r! ways.', blocks: [`{}^{${n}}C_{${k}} = ${BS}frac{${n}!}{${k}!(${n}-${k})!} = ${BS}frac{${p}}{${k}!} = ${ans(String(c))}`], text: `nCr=${c}` });
  steps.push({ title: 'Useful facts', blocks: [`n! = ${S.fact(n)},${BS}quad {}^{${n}}C_{${k}} = {}^{${n}}C_{${n - k}} = ${c}`, `${text('arrangements of n different objects in a row: n!')},${BS}quad ${text('in a circle: (n−1)!')} = ${S.fact(Math.max(n - 1, 0))}`], text: 'facts' });
  return steps;
}

// ---- 13 probability of two events ------------------------------------------------------------------------------------
async function prob2(v) {
  const pa = await num(v.pa), pb = await num(v.pb), rel = v.rel || 'and';
  if (pa < 0 || pa > 1 || pb < 0 || pb > 1) throw new Error('A probability must be between 0 and 1.');
  const given = (v.val || '').trim() ? await num(v.val) : NaN;
  const steps = [];
  steps.push({ title: 'The information', note: 'Think of the probabilities as shares of one whole (total 1). A and B are two events that may overlap.', blocks: [`P(A) = ${color(BLUE, r(pa))},${BS}quad P(B) = ${color(ORANGE, r(pb))}`], text: `P(A)=${pa}, P(B)=${pb}` });
  let pab;
  const need = (what) => { if (!Number.isFinite(given)) throw new Error(`Give ${what} in the last box.`); return given; };
  if (rel === 'ind') { pab = pa * pb; steps.push({ title: 'A and B are independent', link: 'Independent: knowing A happened does not change the chance of B', note: 'Independent events: P(A ∩ B) = P(A) P(B). (Chance of both = chance of A, times chance of B.)', blocks: [`P(A${BS}cap B) = ${r(pa)}${BS}times ${r(pb)} = ${color(PURPLE, r(pab))}`], text: `P(AnB)=${pab}` }); }
  else if (rel === 'mut') { pab = 0; steps.push({ title: 'A and B are mutually exclusive', link: 'Mutually exclusive: they can never happen together', note: 'They cannot both happen, so the circles do not overlap and P(A ∩ B) = 0.', blocks: [`P(A${BS}cap B) = ${color(PURPLE, '0')}`], text: 'P(AnB)=0' }); }
  else if (rel === 'union') { const u = need('P(A ∪ B)'); pab = pa + pb - u; steps.push({ title: 'Use P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', link: 'P(A) + P(B) counts the overlap twice, so the overlap is what is left over', blocks: [`P(A${BS}cap B) = ${r(pa)} + ${r(pb)} - ${r(u)} = ${color(PURPLE, r(pab))}`], text: `P(AnB)=${pab}` }); }
  else if (rel === 'cA') { const c = need('P(A | B)'); pab = c * pb; steps.push({ title: 'P(A ∩ B) from P(A | B)', link: 'P(A | B) is the share of B that is also in A: multiply back by P(B)', note: 'P(A | B) = P(A ∩ B) ÷ P(B), so P(A ∩ B) = P(A | B) × P(B). (Along a tree: multiply the branches.)', blocks: [`P(A${BS}cap B) = P(A${BS}mid B)P(B) = ${r(c)}${BS}times ${r(pb)} = ${color(PURPLE, r(pab))}`], text: `P(AnB)=${pab}` }); }
  else if (rel === 'cB') { const c = need('P(B | A)'); pab = c * pa; steps.push({ title: 'P(A ∩ B) from P(B | A)', link: 'P(B | A) is the share of A that is also in B: multiply back by P(A)', note: 'P(B | A) = P(A ∩ B) ÷ P(A), so P(A ∩ B) = P(B | A) × P(A). (Along a tree: multiply the branches.)', blocks: [`P(A${BS}cap B) = P(B${BS}mid A)P(A) = ${r(c)}${BS}times ${r(pa)} = ${color(PURPLE, r(pab))}`], text: `P(AnB)=${pab}` }); }
  else { pab = need('P(A ∩ B)'); steps.push({ title: 'Given', blocks: [`P(A${BS}cap B) = ${color(PURPLE, r(pab))}`], text: `P(AnB)=${pab}` }); }
  if (pab < -1e-12 || pab > Math.min(pa, pb) + 1e-12) throw new Error('These probabilities are not consistent (P(A ∩ B) must be between 0 and the smaller of P(A), P(B)).');
  pab = Math.max(0, pab);
  const un = pa + pb - pab, aOnly = pa - pab, bOnly = pb - pab, none = 1 - un;
  // 1. Venn diagram
  steps.push({
    title: 'The Venn diagram', link: 'A picture: four regions that together make up the whole (total 1)',
    note: 'The circles are not drawn to scale. P(A) + P(B) adds the overlap twice, so subtract it once: P(A ∪ B) = P(A) + P(B) − P(A ∩ B).',
    blocks: [`${color(BLUE, `A${BS}; ${text('only')}`)} = P(A) - P(A${BS}cap B) = ${r(pa)} - ${r(pab)} = ${r(aOnly)}`, `${color(ORANGE, `B${BS}; ${text('only')}`)} = ${r(pb)} - ${r(pab)} = ${r(bOnly)}`, `P(A${BS}cup B) = ${r(pa)} + ${r(pb)} - ${r(pab)} = ${color(GREEN, r(un))},${BS}quad ${text('neither')} = 1 - ${r(un)} = ${r(none)}`],
    widget: venn({ pa, pb, pab }), text: `P(AuB)=${un}, neither=${none}`,
  });
  // 2. two-way table
  const cnt = (x) => r(x * 1000, 1);
  const grid = (f, tot) => `${BS}begin{array}{c|cc|c} & ${color(ORANGE, 'B')} & ${color(ORANGE, "B'")} & ${text('total')} ${BS}${BS} ${BS}hline ${color(BLUE, 'A')} & ${color(PURPLE, f(pab))} & ${f(aOnly)} & ${f(pa)} ${BS}${BS} ${color(BLUE, "A'")} & ${f(bOnly)} & ${f(none)} & ${f(1 - pa)} ${BS}${BS} ${BS}hline ${text('total')} & ${f(pb)} & ${f(1 - pb)} & ${tot} ${BS}end{array}`;
  steps.push({
    title: 'The same numbers in a table', link: 'Rows = A or not A, columns = B or not B: every outcome sits in exactly one box',
    note: 'The boxes add across and down to the totals. Second table: imagine 1000 trials, so each probability becomes a count (a share of 1000).',
    blocks: [grid(r, '1'), `${text('Out of 1000 trials:')}`, grid(cnt, '1000')], text: 'two-way table',
  });
  // 3. tree
  const pBgA = pa > 0 ? pab / pa : NaN, pBgNA = pa < 1 ? bOnly / (1 - pa) : NaN;
  steps.push({
    title: 'The tree diagram', link: 'The same information, in the order the events happen: first A, then B',
    note: 'Each branch carries a probability. Along a path MULTIPLY (and); the paths at the ends are separate outcomes, so they ADD up to 1. The second-stage branches are conditional probabilities P(B | A) and P(B | A′). Purple = the path A ∩ B.',
    blocks: [`P(A${BS}cap B) = P(A)${BS}times P(B${BS}mid A) = ${r(pa)}${BS}times ${Number.isFinite(pBgA) ? r(pBgA) : text('(not defined)')} = ${color(PURPLE, r(pab))}`, `${text('The four ends add up to')}${BS}; ${r(pab + aOnly + bOnly + none)} = 1 ${color(GREEN, BS + 'checkmark')}`],
    widget: tree({ pa, pBgA, pBgNA }), text: 'tree diagram',
  });
  // 4. conditional probability
  const nB = pb * 1000, nAB = pab * 1000;
  steps.push({
    title: 'Conditional probability: shrink the sample space', link: '"Given B" means: forget everything outside B and look inside it',
    note: 'P(A | B): B is now the whole world. Of the trials in B, what share also has A? That is P(A ∩ B) ÷ P(B). (Ringed circle = the new sample space.)',
    blocks: [pb > 0 ? `P(A${BS}mid B) = ${BS}frac{P(A${BS}cap B)}{P(B)} = ${BS}frac{${color(PURPLE, r(pab))}}{${color(ORANGE, r(pb))}} = ${color(GREEN, r(pab / pb))}` : text('P(B) = 0, so P(A | B) is not defined.'),
      pa > 0 ? `P(B${BS}mid A) = ${BS}frac{${color(PURPLE, r(pab))}}{${color(BLUE, r(pa))}} = ${color(GREEN, r(pab / pa))}` : text('P(A) = 0, so P(B | A) is not defined.'),
      pb > 0 ? `${text(`In 1000 trials: B happens ${r(nB, 1)} times; in ${r(nAB, 1)} of those A also happens:`)} ${BS}frac{${r(nAB, 1)}}{${r(nB, 1)}} = ${r(pab / pb)}` : ' '].filter((x) => x.trim()),
    widget: venn({ pa, pb, pab, focus: 'B' }), text: `P(A|B)=${pb > 0 ? r(pab / pb) : 'undefined'}, P(B|A)=${pa > 0 ? r(pab / pa) : 'undefined'}`,
  });
  // 5. independence
  const ind = Math.abs(pab - pa * pb) < 1e-9;
  steps.push({
    title: 'Are A and B independent?', link: 'Independent means: A makes no difference to the chance of B',
    note: 'A and B are independent exactly when P(A ∩ B) = P(A)P(B). On the tree: the second-stage probabilities are the SAME on both branches, and equal to P(B).',
    blocks: [`P(A)P(B) = ${r(pa * pb)},${BS}quad P(A${BS}cap B) = ${r(pab)} ${BS}Rightarrow ${text(ind ? 'independent' : 'not independent')}`,
      Number.isFinite(pBgA) && Number.isFinite(pBgNA) ? `P(B${BS}mid A) = ${r(pBgA)},${BS}quad P(B${BS}mid A') = ${r(pBgNA)},${BS}quad P(B) = ${r(pb)}` : ' ',
      pab === 0 ? text('mutually exclusive: A happening rules B out, so they are not independent (unless one has probability 0)') : ' '].filter((x) => x.trim()),
    text: ind ? 'independent' : 'not independent',
  });
  return steps;
}

// ---- 13 Bayes -------------------------------------------------------------------------------------------------------------
// the situations offered with the wizard: they only supply words for the causes B1..Bn and the observed event A
const CONTEXTS = {
  generic: { causes: [], evt: 'A', story: '' },
  factory: { causes: ['Machine 1', 'Machine 2', 'Machine 3', 'Machine 4'], evt: 'defective', story: 'Several machines make the same item. Each machine makes a share of all the items and has its own rate of defects. An item is picked at random.' },
  test: { causes: ['Has the condition', 'Does not have it'], evt: 'positive', story: 'A person is tested for a condition. The cause is whether they really have it; the observation is a positive test result.' },
  draw: { causes: ['Black first', 'White first'], evt: 'white 2nd', story: 'Two items are drawn one after the other without replacement. The cause is what came out first; the observation is the second draw.' },
};

async function bayes(v) {
  const ctx = CONTEXTS[v.ctx] || CONTEXTS.generic, mode = v.mode || 'cond';
  const priors = await list(v.prior), second = await list(v.like);
  const n = priors.length;
  if (n < 2 || n > 4) throw new Error('Give 2 to 4 causes (the probabilities P(B₁), P(B₂), … separated by commas).');
  if (second.length !== n) throw new Error('Give one second number for each cause: the same count as the P(Bᵢ) list.');
  if (priors.some((p) => p < 0 || p > 1) || second.some((p) => p < 0 || p > 1)) throw new Error('Every probability must be between 0 and 1.');
  if (Math.abs(priors.reduce((a, b) => a + b, 0) - 1) > 1e-6) throw new Error('The probabilities P(B₁), P(B₂), … must add up to 1: exactly one cause happens.');
  let likes;
  if (mode === 'joint') {
    likes = second.map((j, i) => (priors[i] > 0 ? j / priors[i] : NaN));
    if (likes.some((q, i) => !Number.isFinite(q) || q > 1 + 1e-9)) throw new Error('P(Bᵢ ∩ A) cannot be bigger than P(Bᵢ).');
    likes = likes.map((q) => Math.min(1, q));
  } else likes = second;
  const which = Math.max(1, Math.min(n, Math.round(await num(v.which || '1')))), k = which - 1;
  const names = Array.from({ length: n }, (_, i) => ctx.causes[i] || `B${i + 1}`);
  const joint = priors.map((p, i) => p * likes[i]), pa = joint.reduce((a, b) => a + b, 0);
  if (pa <= 0) throw new Error('A never happens (P(A) = 0), so there is nothing to condition on.');
  const post = joint.map((j) => j / pa);
  const B = (i) => `B_{${i + 1}}`;
  const named = v.ctx && v.ctx !== 'generic';
  const legend = named ? `${names.map((nm, i) => `${B(i)} = ${text(nm)}`).join(',' + BS + 'quad ')},${BS}quad A = ${text(ctx.evt)}` : null;
  const steps = [];
  steps.push({
    title: 'What we know', note: `${ctx.story ? ctx.story + ' ' : ''}Exactly one of the causes B₁, B₂, … happens, so their probabilities add to 1. A is what we observe afterwards. We know how likely each cause is, and how likely A is for each cause. Bayes' theorem answers the reverse question: given that A happened, how likely was each cause?`,
    blocks: [
      ...(legend ? [legend] : []),
      table(['i', `P(B_{i})`, mode === 'joint' ? `P(B_{i}${BS}cap A)` : `P(A${BS}mid B_{i})`], priors.map((p, i) => [i + 1, r(p, 5), r(second[i], 5)])),
      `${BS}sum P(B_{i}) = ${priors.map((p) => r(p, 5)).join(' + ')} = 1 ${color(GREEN, BS + 'checkmark')}`,
      ...(mode === 'joint' ? [`P(A${BS}mid B_{i}) = ${BS}frac{P(B_{i}${BS}cap A)}{P(B_{i})}:${BS}quad ${likes.map((q, i) => `${BS}frac{${r(second[i], 5)}}{${r(priors[i], 5)}} = ${r(q, 5)}`).join(',' + BS + 'quad ')}`] : []),
    ],
    text: `priors ${priors.join(',')}; P(A|Bi) ${likes.map((q) => r(q, 5)).join(',')}`,
  });
  const base = { names, priors, likes, evt: ctx.evt };
  steps.push({
    title: 'Draw the tree', link: 'A picture of the information: first the cause, then A or not A',
    note: 'First stage: which cause happened (probabilities P(Bᵢ)). Second stage: A or not A, with the conditional probabilities P(A | Bᵢ) and 1 − P(A | Bᵢ). Every complete path ends in one outcome, written B ∩ A or B ∩ A′.',
    blocks: [`${text('Along the first branches the probabilities add to')} ${r(priors.reduce((a, b) => a + b, 0), 4)} = 1,${BS}quad ${text('and at each second-stage fork')}:${BS}; P(A${BS}mid B_{i}) + P(A'${BS}mid B_{i}) = 1`],
    widget: treeN(base), text: 'tree diagram',
  });
  steps.push({
    title: 'Multiply along each path', link: 'A path means "and": multiply the probabilities along it',
    note: 'The chance of cause Bᵢ AND then A is P(Bᵢ) × P(A | Bᵢ). That is the multiplication rule P(B ∩ A) = P(B) P(A | B).',
    blocks: [lines(joint.map((j, i) => `P(${B(i)}${BS}cap A) &= P(${B(i)})P(A${BS}mid ${B(i)}) = ${r(priors[i], 5)}${BS}times ${r(likes[i], 5)} = ${color(PURPLE, r(j, 6))}`))],
    text: `P(Bi and A) = ${joint.map((j) => r(j, 6)).join(', ')}`,
  });
  steps.push({
    title: 'Total probability  P(A)', link: 'A can happen through any of the causes: add the paths that end in A',
    note: 'The paths that end in A are separate (only one cause happens), so ADD them. This is the law of total probability: P(A) = Σ P(Bᵢ)P(A | Bᵢ). Bold purple paths = the paths that end in A.',
    blocks: [`P(A) = ${joint.map((j) => r(j, 6)).join(' + ')} = ${ans(r(pa, 6))}`, `P(A) = ${BS}sum P(B_{i})P(A${BS}mid B_{i})`],
    widget: treeN({ ...base, hi: 'A' }), text: `P(A)=${r(pa, 6)}`,
  });
  const N = 10000;
  steps.push({
    title: `Reverse the question: given A, was it ${named ? names[k] : `B${which}`}?`, link: '"Given A" means: forget the paths that do not end in A, and look only among the ones that do',
    note: `Once we know A happened, only the paths ending in A are possible: they are the new whole (total P(A)). The share that comes from ${named ? names[k] : `B${which}`} is P(B${which} ∩ A) ÷ P(A). This is Bayes' theorem: nothing more than conditional probability, with total probability in the denominator.`,
    blocks: [
      `P(${B(k)}${BS}mid A) = ${BS}frac{P(${B(k)}${BS}cap A)}{P(A)} = ${BS}frac{P(${B(k)})P(A${BS}mid ${B(k)})}{${BS}sum P(B_{i})P(A${BS}mid B_{i})}`,
      `= ${BS}frac{${r(priors[k], 5)}${BS}times ${r(likes[k], 5)}}{${joint.map((j) => r(j, 6)).join(' + ')}} = ${BS}frac{${color(PURPLE, r(joint[k], 6))}}{${r(pa, 6)}} = ${ans(r(post[k], 5))}`,
      `${text(`In ${N} trials, A happens about ${r(N * pa, 1)} times; about ${r(N * joint[k], 1)} of those come from ${named ? names[k] : 'B' + which}:`)} ${BS}frac{${r(N * joint[k], 1)}}{${r(N * pa, 1)}} = ${r(post[k], 5)}`,
    ],
    widget: treeN({ ...base, hi: 'k', k }), text: `P(B${which}|A)=${r(post[k], 5)}`,
  });
  steps.push({
    title: 'All the causes: before and after', link: 'Seeing A changes how likely each cause is',
    note: 'The probabilities before seeing A are the prior probabilities P(Bᵢ). After seeing A they are the posterior probabilities P(Bᵢ | A). The posteriors add to 1. A cause that makes A more likely than average gets more likely; one that makes A less likely gets less likely.',
    blocks: [table(['i', `P(B_{i})`, `P(A${BS}mid B_{i})`, `P(B_{i}${BS}cap A)`, `P(B_{i}${BS}mid A)`, text('change')], joint.map((j, i) => [i + 1, r(priors[i], 4), r(likes[i], 4), r(j, 5), color(GREEN, r(post[i], 5)), text(post[i] > priors[i] + 1e-12 ? 'up' : post[i] < priors[i] - 1e-12 ? 'down' : 'same')])),
      `${BS}sum P(B_{i}${BS}mid A) = ${post.map((q) => r(q, 4)).join(' + ')} = ${r(post.reduce((a, b) => a + b, 0), 4)} ${color(GREEN, BS + 'checkmark')}`,
      priors[k] > 0 ? text(`P(B${which}) = ${r(priors[k], 4)} before, ${r(post[k], 4)} after seeing A (${r(post[k] / priors[k], 2)} times as likely).`) : ' '].filter((x) => x.trim()),
    text: `posterior ${post.map((q) => r(q, 5)).join(', ')}`,
  });
  return steps;
}

// ---- 14 binomial ---------------------------------------------------------------------------------------------------------------
async function countRange(v, k) {
  const upper = await num(v.k2);
  if (!Number.isInteger(upper) || upper < k) throw new Error('Enter a whole-number upper bound at least as large as k.');
  return upper;
}

async function binomial(v) {
  const n = Math.round(await num(v.n)), p = await num(v.p), k = Math.round(await num(v.k)), mode = v.mode || 'eq';
  if (n < 1 || p < 0 || p > 1) throw new Error('Need n ≥ 1 and 0 ≤ p ≤ 1.');
  const upper = mode === 'between' ? await countRange(v, k) : k;
  const steps = [];
  steps.push({ title: 'Is it binomial?', note: 'Fixed number n of independent trials, each with two outcomes, constant probability p of success.', blocks: [`X ${BS}sim B(${n}, ${r(p)})`, `q = 1 - p = ${r(1 - p)}`], text: `X~B(${n},${p})` });
  steps.push({ title: 'The formula', blocks: [`P(X = x) = {}^{${n}}C_{x}\\,(${r(p)})^{x}(${r(1 - p)})^{${n}-x}`], text: 'P(X=x) = nCx p^x q^(n-x)' });
  const pmf = (x) => S.dbinom(n, p, x);
  const sum = (a, b) => { let s = 0; for (let x = Math.max(a, 0); x <= Math.min(b, n); x++) s += pmf(x); return s; };
  let val, lab;
  if (mode === 'eq') { val = pmf(k); lab = `P(X = ${k})`; steps.push({ title: lab, blocks: [`${lab} = {}^{${n}}C_{${k}}(${r(p)})^{${k}}(${r(1 - p)})^{${n - k}} = ${S.nCr(n, k)}${BS}times ${r(p ** k, 6)}${BS}times ${r((1 - p) ** (n - k), 6)} = ${ans(r(val, 5))}`], text: `${lab}=${val}` }); }
  else {
    const ranges = { le: [0, k, `P(X ${BS}le ${k})`], lt: [0, k - 1, `P(X < ${k})`], ge: [k, n, `P(X ${BS}ge ${k})`], gt: [k + 1, n, `P(X > ${k})`], between: [k, upper, `P(${k} ${BS}le X ${BS}le ${upper})`] }[mode];
    val = sum(ranges[0], ranges[1]); lab = ranges[2];
    const useComp = mode === 'ge' || mode === 'gt';
    const rows = []; for (let x = Math.max(0, ranges[0]); x <= Math.min(n, ranges[1]); x++) rows.push([x, r(pmf(x), 6)]);
    const identity = useComp ? `${lab} = 1 - P(X ${BS}le ${ranges[0] - 1}) = 1 - ${r(sum(0, ranges[0] - 1), 6)}`
      : mode === 'between' ? `${lab}=P(X${BS}le ${upper})-P(X${BS}le ${k - 1})` : '';
    steps.push({ title: 'Add the probabilities', note: useComp ? 'For "at least" it is quicker to use the complement: 1 − P(fewer).' : 'Add P(X = x) for each x in the range.', blocks: [
      rows.length && rows.length <= 12 ? table(['x', 'P(X=x)'], rows) : text(`${rows.length} terms in the support`), ...(identity ? [identity] : []),
    ], text: 'sum' });
    steps.push({ title: 'The probability', blocks: [`${lab} = ${ans(r(val, 5))}`], text: `${lab}=${val}` });
  }
  steps.push({ title: 'Mean and variance', blocks: [`E(X) = np = ${n}${BS}times ${r(p)} = ${ans(r(n * p))}`, `Var(X) = npq = ${n}${BS}times ${r(p)}${BS}times ${r(1 - p)} = ${ans(r(n * p * (1 - p)))},${BS}quad ${BS}sigma = ${r(Math.sqrt(n * p * (1 - p)))}`], text: `mean ${n * p}, var ${n * p * (1 - p)}` });
  const xs = Array.from({ length: n + 1 }, (_, i) => i);
  const wanted = (x) => mode === 'between' ? x >= k && x <= upper
    : mode === 'le' ? x <= k : mode === 'lt' ? x < k : mode === 'ge' ? x >= k : mode === 'gt' ? x > k : x === k;
  const ink = (x) => wanted(x) ? ORANGE : BLUE;
  steps.push({ title: 'Distribution graph', note: 'Orange marks the counts included in the probability.', blocks: [`X ${BS}sim B(${n}, ${r(p)})`], widget: plot({ segments: xs.map((x) => ({ a: [x, 0], b: [x, pmf(x)], color: ink(x) })), points: xs.map((x) => ({ p: [x, pmf(x)], color: ink(x) })), view: { xmin: -1, xmax: n + 1, ymin: -0.05, ymax: Math.max(...xs.map(pmf)) * 1.25 } }), text: 'graph' });
  return steps;
}

async function poisson(v) {
  const rate = await num(v.m), periods = v.periods?.trim() ? await num(v.periods) : 1;
  const m = rate * periods, k = Math.round(await num(v.k)), mode = v.mode || 'eq';
  if (rate <= 0 || periods <= 0 || !Number.isFinite(m)) throw new Error('Enter a positive rate and duration.');
  const upper = mode === 'between' ? await countRange(v, k) : k;
  const steps = [];
  if (periods !== 1) steps.push({ title: 'Scale the rate to the observation period', note: 'For a constant rate, multiply the mean per base period by the number of base periods.', blocks: [`${BS}lambda = ${r(rate)}${BS}times${r(periods)}=${ans(r(m))}`], text: `scaled mean ${m}` });
  steps.push({ title: 'Is it Poisson?', note: 'Events occur singly, independently, at a constant average rate.', blocks: [`X ${BS}sim Po(${r(m)})`, `P(X = x) = ${BS}frac{e^{-${r(m)}}${r(m)}^{x}}{x!}`], text: `X~Po(${m})` });
  const pmf = (x) => S.dpois(m, x);
  const cum = (a, b) => { let s = 0; for (let x = Math.max(a, 0); x <= b; x++) s += pmf(x); return s; };
  let val, lab;
  if (mode === 'eq') { val = pmf(k); lab = `P(X = ${k})`; steps.push({ title: lab, blocks: [`${lab} = ${BS}frac{e^{-${r(m)}}${r(m)}^{${k}}}{${k}!} = ${ans(r(val, 5))}`], text: `${lab}=${val}` }); }
  else if (mode === 'between') {
    val = cum(k, upper); lab = `P(${k} ${BS}le X ${BS}le ${upper})`;
    steps.push({ title: 'Subtract the cumulative probabilities', blocks: [`${lab} = P(X${BS}le${upper}) - P(X${BS}le${k - 1})`, `= ${r(cum(0, upper), 7)} - ${r(cum(0, k - 1), 7)} = ${ans(r(val, 6))}`], text: `${lab}=${val}` });
  }
  else if (mode === 'le') { val = cum(0, k); lab = `P(X ${BS}le ${k})`; steps.push({ title: lab, blocks: [table(['x', 'P(X=x)'], Array.from({ length: k + 1 }, (_, x) => [x, r(pmf(x), 6)])), `${lab} = ${ans(r(val, 5))}`], text: `${lab}=${val}` }); }
  else { val = 1 - cum(0, k - 1); lab = `P(X ${BS}ge ${k})`; steps.push({ title: lab, note: 'Use the complement: P(X ≥ k) = 1 − P(X ≤ k − 1).', blocks: [`${lab} = 1 - P(X ${BS}le ${k - 1}) = 1 - ${r(cum(0, k - 1), 6)} = ${ans(r(val, 5))}`], text: `${lab}=${val}` }); }
  steps.push({ title: 'Mean and variance', note: 'For a Poisson distribution mean = variance = λ.', blocks: [`E(X) = Var(X) = ${ans(r(m))}`], text: 'mean=var' });
  const top = Math.max(10, Math.ceil(m * 2.5));
  const xs = Array.from({ length: top + 1 }, (_, i) => i);
  const ink = (x) => (mode === 'between' ? x >= k && x <= upper : mode === 'le' ? x <= k : mode === 'ge' ? x >= k : x === k) ? ORANGE : BLUE;
  steps.push({ title: 'Distribution graph', note: 'Orange marks the displayed counts included in the probability.', blocks: [`X ${BS}sim Po(${r(m)})`], widget: plot({ segments: xs.map((x) => ({ a: [x, 0], b: [x, pmf(x)], color: ink(x) })), points: xs.map((x) => ({ p: [x, pmf(x)], color: ink(x) })), view: { xmin: -1, xmax: top + 1, ymin: -0.02, ymax: Math.max(...xs.map(pmf)) * 1.25 } }), text: 'graph' });
  return steps;
}

// ---- 14 general discrete distribution table ------------------------------------------------------------------------------------------------------
async function discrete(v) {
  const xs = await list(v.xs); let ps = [];
  const pe = unwrapList(E(v.ps || '').trim());
  const parts = splitTop(pe).map((q) => q.trim());
  if (xs.length !== parts.length || !xs.length || new Set(xs).size !== xs.length) {
    throw new Error('Enter distinct x values and one probability for each value.');
  }
  const names = ['k', 'm'].filter((name) => new RegExp(`(^|[^A-Za-z])${name}([^A-Za-z]|$)`).test(pe));
  const steps = [];
  if (names.length) {
    const constant = (q) => norm(`subst(subst((${q}),k=0),m=0)`);
    const sum = await norm(parts.map((q) => `(${q})`).join('+'));
    const moment = await norm(parts.map((q, i) => `(${xs[i]})*(${q})`).join('+'));
    const a = names[0];
    const b = names[1];
    const coefficient = async (q, name) => norm(`(${await constant(`subst((${q}),${name}=1)`)})-(${await constant(q)})`);
    const checked = await Promise.all(parts.map(async (q) => {
      const terms = await Promise.all(names.map(async (name) => `(${await coefficient(q, name)})*${name}`));
      return norm(`normal((${q})-(${await constant(q)}+${terms.join('+')}))`);
    }));
    if (checked.some((q) => q !== '0')) throw new Error('The unknown probabilities must be linear in k and m.');
    const u = await coefficient(sum, a);
    const rhs = await norm(`1-(${await constant(sum)})`);
    let values, equations = [`${await texOf(sum)}=1`];
    if (b) {
      if (!v.mean?.trim()) throw new Error('Enter the given mean to find two unknown probabilities.');
      const given = await norm(E(v.mean));
      await num(given);
      const [w, y, z] = await Promise.all([coefficient(sum, b), coefficient(moment, a), coefficient(moment, b)]);
      const second = await norm(`(${given})-(${await constant(moment)})`);
      const determinant = await norm(`(${u})*(${z})-(${w})*(${y})`);
      if (determinant === '0') throw new Error('The total and the given mean do not determine a unique pair.');
      values = await Promise.all([
        norm(`((${rhs})*(${z})-(${w})*(${second}))/(${determinant})`),
        norm(`((${u})*(${second})-(${rhs})*(${y}))/(${determinant})`),
      ]);
      equations.push(`E(X)=${await texOf(moment)}=${await texOf(given)}`);
    } else {
      if (u === '0') throw new Error('The sum of the probabilities does not determine the unknown.');
      values = [await norm(`(${rhs})/(${u})`)];
    }
    steps.push({ title: b ? 'Find the two unknowns from total probability and the mean' : 'The probabilities must add up to 1',
      blocks: [...equations, ...await Promise.all(names.map(async (name, i) => `${name}=${ans(await texOf(values[i]))}`))], text: names.map((name, i) => `${name}=${values[i]}`).join(', ') });
    ps = await Promise.all(parts.map(async (q) => {
      for (const [i, name] of names.entries()) q = `subst((${q}),${name}=(${values[i]}))`;
      return num(q);
    }));
  } else ps = await list(v.ps);
  const tot = ps.reduce((a, b) => a + b, 0);
  if (ps.some((p) => p < -1e-12) || Math.abs(tot - 1) > 1e-8) throw new Error('Every probability must be nonnegative and the probabilities must sum to 1.');
  const ordered = xs.map((x, i) => [x, ps[i]]).sort((a, b) => a[0] - b[0]);
  steps.push({ title: 'The distribution', blocks: [table(['x', 'P(X=x)'], ordered.map(([x, p]) => [r(x), r(p, 6)])), `${BS}sum p=1`], text: 'table' });
  const mu = xs.reduce((s, x, i) => s + x * ps[i], 0), ex2 = xs.reduce((s, x, i) => s + x * x * ps[i], 0), vr = ex2 - mu * mu;
  steps.push({ title: 'The mean  E(X)', blocks: [`E(X) = ${BS}sum xp = ${xs.map((x, i) => `${r(x)}(${r(ps[i], 5)})`).join(' + ')} = ${ans(r(mu, 6))}`], text: `E(X)=${mu}` });
  steps.push({ title: 'The variance', note: 'Var(X) = E(X²) − [E(X)]²', blocks: [`E(X^{2}) = ${BS}sum x^{2}p = ${r(ex2, 6)}`, `Var(X) = ${r(ex2, 6)} - (${r(mu, 6)})^{2} = ${ans(r(vr, 6))},${BS}quad ${BS}sigma = ${r(Math.sqrt(vr), 5)}`], text: `Var=${vr}` });
  const cdfRows = []; let c = 0; ordered.forEach(([x, p]) => { c += p; cdfRows.push([r(x), r(c, 6)]); });
  steps.push({ title: 'The cumulative distribution', blocks: [table(['x', 'P(X \\le x)'], cdfRows)], text: 'cdf table' });
  if (v.scale?.trim() || v.shift?.trim()) {
    const a = v.scale?.trim() ? await num(v.scale) : 1, b = v.shift?.trim() ? await num(v.shift) : 0;
    steps.push({ title: 'Mean and variance after a linear transformation',
      note: 'Adding a constant shifts every value equally. Scaling multiplies the variance by the square of the scale factor.',
      blocks: [`E(aX+b)=aE(X)+b=${r(a)}(${r(mu, 6)})+(${r(b)})=${ans(r(a * mu + b, 6))}`,
        `Var(aX+b)=a^2Var(X)=(${r(a)})^2(${r(vr, 6)})=${ans(r(a * a * vr, 6))}`], text: `transformed mean ${a * mu + b}, variance ${a * a * vr}` });
  }
  return steps;
}

// ---- 15 normal ---------------------------------------------------------------------------------------------------------------------
async function normalDist(v) {
  const mu = await num(v.mu), sd = await num(v.sd), mode = v.mode || 'between';
  if (sd <= 0) throw new Error('The standard deviation must be positive.');
  const steps = [];
  steps.push({ title: 'The distribution', note: 'Standardise with Z = (X − μ)/σ so that Z ~ N(0, 1) and the tables / calculator can be used.', blocks: [`X ${BS}sim N(${r(mu)}, ${r(sd)}^{2}),${BS}quad Z = ${BS}frac{X - ${r(mu)}}{${r(sd)}}`], text: `X~N(${mu},${sd}^2)` });
  if (mode === 'inv') {
    const p = await num(v.p), side = v.side || 'below';
    if (p <= 0 || p >= 1) throw new Error('The probability must be between 0 and 1.');
    const z = side === 'below' ? S.qnorm(p) : -S.qnorm(p);
    steps.push({ title: 'Find z from the probability', note: 'Inverse normal: look up the z with the given area to the left.', blocks: [side === 'below' ? `P(Z < z) = ${r(p, 5)} ${BS}Rightarrow z = ${r(z, 4)}` : `P(Z > z) = ${r(p, 5)} ${BS}Rightarrow P(Z < z) = ${r(1 - p, 5)} ${BS}Rightarrow z = ${r(z, 4)}`], text: `z=${z}` });
    steps.push({ title: 'Convert back to x', blocks: [`x = ${BS}mu + z${BS}sigma = ${r(mu)} + ${r(z, 4)}${BS}times ${r(sd)} = ${ans(r(mu + z * sd, 4))}`], text: `x=${mu + z * sd}` });
    const x = mu + z * sd;
    steps.push({ title: 'Graph', blocks: [`X ${BS}sim N(${r(mu)}, ${r(sd)}^{2})`], widget: side === 'below' ? bell(mu, sd, x, x, -1e9, x, 'N') : bell(mu, sd, x, x, x, 1e9, 'N'), text: 'graph' });
    return steps;
  }
  let a = -Infinity, b = Infinity, lab;
  if (mode === 'between') { a = await num(v.a); b = await num(v.b); lab = `P(${r(a)} < X < ${r(b)})`; }
  else if (mode === 'below') { b = await num(v.b); lab = `P(X < ${r(b)})`; }
  else { a = await num(v.a); lab = `P(X > ${r(a)})`; }
  if (a > b) throw new Error('The lower bound must not exceed the upper bound.');
  const za = Number.isFinite(a) ? (a - mu) / sd : -Infinity, zb = Number.isFinite(b) ? (b - mu) / sd : Infinity;
  const zl = Number.isFinite(za) ? `${r(za, 4)} < ` : '', zr = Number.isFinite(zb) ? ` < ${r(zb, 4)}` : '';
  steps.push({ title: 'Standardise', blocks: [`${lab} = P(${zl}Z${zr})`], text: `z from ${Number.isFinite(za) ? r(za) : '-∞'} to ${Number.isFinite(zb) ? r(zb) : '∞'}` });
  const pa = Number.isFinite(za) ? S.pnorm(za) : 0, pb = Number.isFinite(zb) ? S.pnorm(zb) : 1, area = pb - pa;
  const upperArea = Number.isFinite(zb) ? `${BS}Phi(${r(zb, 4)})` : '1';
  const lowerArea = Number.isFinite(za) ? ` - ${BS}Phi(${r(za, 4)})` : '';
  const working = lowerArea ? ` = ${r(pb, 5)} - ${r(pa, 5)}` : '';
  steps.push({ title: 'Use the standard normal  Φ', note: 'Φ(z) = P(Z < z). Area between = Φ(upper) − Φ(lower); P(Z > z) = 1 − Φ(z).', blocks: [
    `${lab} = ${upperArea}${lowerArea}${working} = ${ans(r(area, 5))}`,
  ], text: `${lab}=${area}` });
  steps.push({ title: 'Graph', note: 'The shaded area is the probability.', blocks: [`${lab} = ${r(area, 4)}`], widget: bell(mu, sd, a, b, Number.isFinite(a) ? a : -1e9, Number.isFinite(b) ? b : 1e9, 'N'), text: 'graph' });
  return steps;
}

// ---- 15 continuous pdf ---------------------------------------------------------------------------------------------------------------
async function pdf(v) {
  const pieces = [];
  const ends = [v.a, ...(v.f2?.trim() ? [v.cut] : []), v.b];
  const bounds = await Promise.all(ends.map(async (raw) => {
    const g = await norm(E(raw));
    return { g, n: await num(g), t: await texOf(g) };
  }));
  if (bounds.some((bound, i) => i > 0 && bound.n <= bounds[i - 1].n)) throw new Error('Enter increasing endpoints.');
  const givenCDF = v.source === 'cdf';
  const steps = [];
  for (const [i, raw] of [v.f, ...(v.f2?.trim() ? [v.f2] : [])].entries()) {
    const given = await norm(E(raw));
    const f = givenCDF ? await norm(`diff((${given}),x)`) : given;
    pieces.push({ f, given, lo: bounds[i], hi: bounds[i + 1] });
  }
  const integrate = (f, a, b) => norm(`integrate((${f}),x,${a},${b})`);
  const cases = (rows) => `${BS}begin{cases}${rows.join(` ${BS}${BS} `)}${BS}end{cases}`;
  const interval = ({ lo, hi }) => `${lo.t}${BS}le x<${hi.t}`;
  if (givenCDF) {
    let previous = '0';
    for (const { given, lo, hi } of pieces) {
      const atLo = await norm(`subst((${given}),x=(${lo.g}))`);
      if (Math.abs(await num(`(${atLo})-(${previous})`)) > 1e-8) throw new Error('The CDF must be continuous, including at the lower endpoint.');
      previous = await norm(`subst((${given}),x=(${hi.g}))`);
    }
    if (Math.abs(await num(previous) - 1) > 1e-8) throw new Error('The CDF must reach 1 at the upper endpoint.');
    steps.push({ title: 'Differentiate the CDF on each interval', blocks: await Promise.all(pieces.map(async (p) => `F(x)=${await texOf(p.given)} ${BS}Rightarrow f(x)=${await texOf(p.f)}${BS}quad(${interval(p)})`)), text: 'density from CDF' });
  }
  const mass = async (p) => integrate(p.f, p.lo.g, p.hi.g);
  const areas = await Promise.all(pieces.map(mass));
  if (!givenCDF && pieces.some((p) => /\bk\b/.test(p.f))) {
    const combined = await norm(areas.map((a) => `(${a})`).join('+'));
    const solution = (await norm(`solve((${combined})=1,k)`)).replace(/^list\[|^\[|\]$/g, '').replace(/^k=/, '');
    await num(solution);
    steps.push({ title: 'The total area must be 1', blocks: [
      `${(await Promise.all(pieces.map(async (p) => `${BS}int_{${p.lo.t}}^{${p.hi.t}}${await texOf(p.f)}${BS},dx`))).join(' + ')}=${await texOf(combined)}=1`,
      `k=${ans(await texOf(solution))}`,
    ], text: `k=${solution}` });
    for (const p of pieces) p.f = await norm(`subst((${p.f}),k=(${solution}))`);
  }
  const masses = await Promise.all(pieces.map(mass));
  const total = await num(masses.map((m) => `(${m})`).join('+'));
  if (Math.abs(total - 1) > 1e-8) throw new Error('The total area of the density must be 1.');
  const density = cases([...await Promise.all(pieces.map(async (p) => `${await texOf(p.f)} & ${interval(p)}`)), `0 & ${text('otherwise')}`]);
  steps.push({ title: 'The probability density', blocks: [`f(x)=${density}`], text: 'density' });
  let before = '0';
  for (const [i, p] of pieces.entries()) {
    const integral = await norm(`integrate(subst((${p.f}),x=t),t,${p.lo.g},x)`);
    p.cdf = givenCDF ? p.given : await norm(`(${before})+(${integral})`);
    p.before = before;
    p.endMass = await norm(`(${before})+(${masses[i]})`);
    before = p.endMass;
    p.fn = toFunction(p.f, 'x');
  }
  const lo = bounds[0], hi = bounds.at(-1);
  steps.push({ title: 'The cumulative distribution F(x)', note: 'For each interval, keep the accumulated probability from earlier intervals and add the area up to x.', blocks: [
    ...await Promise.all(pieces.map(async (p) => `F(x)=${await texOf(p.before)}+${BS}int_{${p.lo.t}}^x f(t)${BS},dt=${await texOf(p.cdf)}${BS}quad(${interval(p)})`)),
    `F(x)=${cases([`0 & x<${lo.t}`, ...await Promise.all(pieces.map(async (p) => `${await texOf(p.cdf)} & ${interval(p)}`)), `1 & x${BS}ge${hi.t}`])}`,
  ], text: 'CDF' });
  if (v.from?.trim() || v.to?.trim()) {
    const a = await num(v.from), b = await num(v.to);
    if (a > b) throw new Error('The probability interval must be in increasing order.');
    const cdfAt = async (x) => {
      if (x <= lo.n) return 0;
      if (x >= hi.n) return 1;
      const { cdf } = pieces.find((p) => x < p.hi.n);
      return num(`subst((${cdf}),x=(${x}))`);
    };
    const [fa, fb] = await Promise.all([cdfAt(a), cdfAt(b)]);
    steps.push({ title: 'Find the probability between the two values', blocks: [`P(${r(a)}<X<${r(b)})=F(${r(b)})-F(${r(a)})=${r(fb, 7)}-${r(fa, 7)}=${ans(r(fb - fa, 7))}`], text: `probability ${fb - fa}` });
  }
  const moment = async (power) => {
    const terms = await Promise.all(pieces.map((p) => integrate(`x^${power}*(${p.f})`, p.lo.g, p.hi.g)));
    return norm(terms.map((t) => `(${t})`).join('+'));
  };
  const [mean, second] = await Promise.all([moment(1), moment(2)]);
  const variance = await norm(`(${second})-(${mean})^2`);
  steps.push({ title: 'Mean and variance', blocks: [
    `E(X)=${BS}int xf(x)${BS},dx=${ans(await texOf(mean))}`,
    `E(X^2)=${await texOf(second)},${BS}quad Var(X)=E(X^2)-[E(X)]^2=${ans(await texOf(variance))}`,
  ], text: `mean ${mean}, variance ${variance}` });
  let medianPiece;
  for (const p of pieces) if (await num(p.endMass) >= 0.5 - 1e-10) { medianPiece = p; break; }
  if (medianPiece) {
    const p = medianPiece;
    let a = p.lo.n, b = p.hi.n;
    const cdf = toFunction(p.cdf, 'x');
    for (let i = 0; i < 55; i++) {
      const mid = (a + b) / 2;
      if (cdf(mid) < 0.5) a = mid; else b = mid;
    }
    const median = (a + b) / 2;
    const solutions = splitTop(unwrapList((await norm(`solve((${p.cdf})=1/2,x)`)).replace(/^list/, '')));
    let exact = '';
    for (const candidate of solutions) {
      if (!candidate) continue;
      const solution = candidate.trim().replace(/^x=/, '');
      const value = await numOf(solution);
      if (Number.isFinite(value) && Math.abs(value - median) < 1e-7) { exact = await texOf(solution); break; }
    }
    steps.push({ title: 'The median', blocks: [
      `F(m)=${BS}frac12,${BS}quad m${exact ? `=${exact}` : ''}${BS}approx${ans(r(median, 6))}`,
    ], text: `median ${median}` });
  }
  const samples = pieces.flatMap((p) => Array.from({ length: 41 }, (_, i) => p.fn(p.lo.n + (p.hi.n - p.lo.n) * i / 40)));
  if (samples.some((y) => Number.isFinite(y) && y < -1e-8)) throw new Error('The density must be nonnegative throughout its support.');
  const ymax = Math.max(0.1, ...samples.filter(Number.isFinite)), span = hi.n - lo.n;
  steps.push({ title: 'Graph of the pdf', blocks: [`f(x)=${density}`], widget: plot({
    curves: pieces.map((p) => ({ f: (x) => x >= p.lo.n && x <= p.hi.n ? p.fn(x) : NaN, color: BLUE })),
    fills: pieces.map((p) => ({ f1: p.fn, f2: () => 0, x0: p.lo.n, x1: p.hi.n, color: BLUE })),
    view: { xmin: lo.n - span * 0.2, xmax: hi.n + span * 0.2, ymin: -ymax * 0.15, ymax: ymax * 1.25 },
  }), text: 'graph' });
  return steps;
}

// ---- 16 sampling distribution and confidence intervals -------------------------------------------------------------------------------------------
async function sampling(v) {
  const n = await num(v.n), centre = await num(v.centre);
  if (!Number.isInteger(n) || n < 1) throw new Error('Sample size must be a positive whole number.');
  const proportion = v.kind === 'prop';
  if (proportion && (centre <= 0 || centre >= 1)) throw new Error('Enter a population proportion strictly between 0 and 1.');
  const sigma = proportion ? Math.sqrt(centre * (1 - centre)) : await num(v.sd);
  if (sigma <= 0) throw new Error('Enter a positive population standard deviation.');
  const se = sigma / Math.sqrt(n);
  const name = proportion ? `${BS}hat p` : `${BS}bar X`;
  const normal = v.kind === 'normal';
  const suitable = proportion ? n * centre > 5 && n * (1 - centre) > 5 : normal || n >= 30;
  const variance = proportion ? `${BS}frac{p(1-p)}{n}` : `${BS}frac{${BS}sigma^2}{n}`;
  const reason = proportion ? 'For a large sample, the sample proportion is approximately normal. Check both expected counts.'
    : normal ? 'A sample mean from a normal population is normal for any sample size.'
      : 'The central limit theorem gives an approximate normal distribution for sufficiently large independent samples. The needed size depends on the population shape.';
  const steps = [{
    title: 'Find the sampling mean and standard error', note: reason,
    blocks: [`E(${name})=${r(centre, 7)}`, `Var(${name})=${variance}=${r(se * se, 8)}`,
      `SE(${name})=${r(se, 7)}`, ...(proportion ? [`np=${r(n*centre)},${BS}qquad n(1-p)=${r(n*(1-centre))}`] : []),
      suitable ? `${name}${normal ? BS+'sim' : BS+'overset{'+BS+'text{approx.}}{'+BS+'sim}'}N(${r(centre,7)},${r(se*se,8)})` : text('The sample is too small for this normal approximation in this wizard.')],
    text: `sampling mean ${centre}, standard error ${se}`,
  }];
  if (!suitable || !v.mode || v.mode === 'none') return steps;
  const normalSteps = await normalDist({ ...v, mu: String(centre), sd: String(se) });
  return [...steps, ...normalSteps.slice(1).map((step) => ({
    ...step, blocks: step.blocks?.map((block) => block.replace(/P(([^)]*))/g, (_, inner) => `P(${inner.replace(/\bX\b/g, name)})`)),
  }))];
}

async function ci(v) {
  const kind = v.kind || 'zmean', conf = await num(v.conf);
  if (conf <= 0 || conf >= 1) throw new Error('The confidence level is a proportion such as 0.95.');
  const alpha = 1 - conf;
  const steps = [];
  if (kind === 'prop') {
    const x = await num(v.a), n = await num(v.b), ph = x / n, z = S.qnorm(1 - alpha / 2), se = Math.sqrt((ph * (1 - ph)) / n);
    steps.push({ title: 'The sample proportion', blocks: [`${BS}hat{p} = ${BS}frac{${r(x)}}{${r(n)}} = ${r(ph, 5)}`], text: `p-hat=${ph}` });
    steps.push({ title: 'The critical value', note: `For a ${conf * 100}% interval the two tails together hold ${r(alpha, 4)}, so each tail holds ${r(alpha / 2, 4)}.`, blocks: [`z_{${r(1 - alpha / 2, 4)}} = ${ans(r(z, 4))}`], text: `z=${z}` });
    steps.push({ title: 'The standard error', blocks: [`SE = ${BS}sqrt{${BS}frac{${BS}hat{p}(1-${BS}hat{p})}{n}} = ${BS}sqrt{${BS}frac{${r(ph, 5)}(${r(1 - ph, 5)})}{${r(n)}}} = ${r(se, 6)}`], text: `SE=${se}` });
    steps.push({ title: 'The confidence interval', blocks: [`${BS}hat{p} ${BS}pm z${BS}cdot SE = ${r(ph, 5)} ${BS}pm ${r(z * se, 5)}`, ans(`(${r(ph - z * se, 4)},${BS};${r(ph + z * se, 4)})`)], text: `CI (${ph - z * se}, ${ph + z * se})` });
    return steps;
  }
  const xbar = await num(v.a), s = await num(v.b), n = await num(v.c);
  if (n < 2) throw new Error('The sample size n must be at least 2.');
  const useT = kind === 'tmean';
  steps.push({ title: 'The information', blocks: [`${BS}bar{x} = ${r(xbar)},${BS}quad ${useT ? 's' : BS + 'sigma'} = ${r(s)},${BS}quad n = ${r(n)},${BS}quad ${text('confidence')} = ${r(conf * 100, 2)}${BS}%`], text: 'info' });
  const crit = useT ? S.qt(1 - alpha / 2, n - 1) : S.qnorm(1 - alpha / 2);
  steps.push({ title: useT ? 'The critical value from the t-distribution' : 'The critical value from the normal distribution', note: useT ? 'σ is unknown and estimated by s, so use t with n − 1 degrees of freedom (small samples need the population to be normal).' : 'σ is known (or n is large), so use the normal distribution.', blocks: [useT ? `${text('degrees of freedom')} = ${n - 1},${BS}quad t_{${r(1 - alpha / 2, 4)}} = ${ans(r(crit, 4))}` : `z_{${r(1 - alpha / 2, 4)}} = ${ans(r(crit, 4))}`], text: `crit=${crit}` });
  const se = s / Math.sqrt(n);
  steps.push({ title: 'The standard error', blocks: [`SE = ${BS}frac{${useT ? 's' : BS + 'sigma'}}{${BS}sqrt{n}} = ${BS}frac{${r(s)}}{${BS}sqrt{${r(n)}}} = ${r(se, 6)}`], text: `SE=${se}` });
  steps.push({ title: 'The confidence interval', blocks: [`${BS}bar{x} ${BS}pm ${useT ? 't' : 'z'}${BS}cdot SE = ${r(xbar)} ${BS}pm ${r(crit, 4)}${BS}times ${r(se, 5)} = ${r(xbar)} ${BS}pm ${r(crit * se, 5)}`, ans(`(${r(xbar - crit * se, 4)},${BS};${r(xbar + crit * se, 4)})`)], text: `CI (${xbar - crit * se}, ${xbar + crit * se})` });
  return steps;
}

// ---- 17 hypothesis tests -------------------------------------------------------------------------------------------------------------------------------
async function htest(v) {
  const kind = v.kind || 'z', alt = v.alt || 'two', alpha = await num(v.alpha || '0.05');
  const steps = [];
  const mu0 = await num(v.mu0);
  const claim = { two: `${BS}ne`, gt: '>', lt: '<' }[alt];
  steps.push({ title: 'State the hypotheses', note: 'H₀ is the claim to be tested (always "="). H₁ says how the true value differs: ≠ (two-tailed), > or < (one-tailed).', blocks: [`H_{0}: ${kind === 'prop' ? 'p' : BS + 'mu'} = ${r(mu0)}`, `H_{1}: ${kind === 'prop' ? 'p' : BS + 'mu'} ${claim} ${r(mu0)}`, `${BS}alpha = ${r(alpha)}`], text: 'hypotheses' });
  let stat, sd, dfT = null, sample = null;
  if (kind === 'prop') {
    const x = await num(v.a), n = await num(v.b), ph = x / n;
    sd = Math.sqrt((mu0 * (1 - mu0)) / n); stat = (ph - mu0) / sd;
    steps.push({ title: 'The test statistic', note: 'Normal approximation: under H₀, p̂ ~ N(p₀, p₀q₀/n).', blocks: [`${BS}hat{p} = ${BS}frac{${r(x)}}{${r(n)}} = ${r(ph, 5)}`, `z = ${BS}frac{${BS}hat{p} - p_{0}}{${BS}sqrt{p_{0}(1-p_{0})/n}} = ${BS}frac{${r(ph, 5)} - ${r(mu0)}}{${r(sd, 5)}} = ${ans(r(stat, 4))}`], text: `z=${stat}` });
  } else {
    const xbar = await num(v.a), s = await num(v.b), n = await num(v.c);
    sd = s / Math.sqrt(n); stat = (xbar - mu0) / sd; dfT = kind === 't' ? n - 1 : null; sample = { xbar, s, n };
    steps.push({ title: 'The test statistic', note: kind === 't' ? 'σ unknown: use t = (x̄ − μ₀)/(s/√n) with n − 1 degrees of freedom.' : 'σ known: z = (x̄ − μ₀)/(σ/√n).', blocks: [`${kind === 't' ? 't' : 'z'} = ${BS}frac{${BS}bar{x} - ${BS}mu_{0}}{${kind === 't' ? 's' : BS + 'sigma'}/${BS}sqrt{n}} = ${BS}frac{${r(xbar)} - ${r(mu0)}}{${r(s)}/${BS}sqrt{${r(n)}}} = ${ans(r(stat, 4))}`, dfT ? `${text('degrees of freedom')} = ${dfT}` : ' '].filter((x) => x.trim()), text: `stat=${stat}` });
  }
  const cdf = (x) => (dfT ? S.pt(x, dfT) : S.pnorm(x)), q = (p) => (dfT ? S.qt(p, dfT) : S.qnorm(p));
  const pval = alt === 'two' ? 2 * (1 - cdf(Math.abs(stat))) : alt === 'gt' ? 1 - cdf(stat) : cdf(stat);
  const crit = alt === 'two' ? q(1 - alpha / 2) : alt === 'gt' ? q(1 - alpha) : q(alpha);
  const reject = alt === 'two' ? Math.abs(stat) > crit : alt === 'gt' ? stat > crit : stat < crit;
  steps.push({ title: 'The critical region and the p-value', note: 'Reject H₀ if the statistic is in the critical region, equivalently if the p-value is smaller than α.', blocks: [alt === 'two' ? `${text('critical values')}: ${BS}pm ${r(crit, 4)}` : `${text('critical value')}: ${r(crit, 4)}`, `${text('p-value')} = ${r(pval, 5)}`], text: `crit=${crit}, p=${pval}` });
  steps.push({ title: 'The significance threshold for this result',
    note: 'The p-value is the threshold. With the strict rejection convention used here, reject H₀ for any significance level greater than this value.',
    blocks: [`${BS}alpha > ${ans(r(pval, 7))}`, text(`Threshold: ${r(100*pval, 5)} percent`)], text: `significance threshold ${pval}` });
  steps.push({ title: 'Decision and conclusion', blocks: [`${text(reject ? 'The statistic is in the critical region (p < α): reject H0.' : 'The statistic is not in the critical region (p > α): do not reject H0.')}`, text(reject ? `There is sufficient evidence at the ${r(alpha * 100, 2)} percent level to support the alternative hypothesis.` : `There is insufficient evidence at the ${r(alpha * 100, 2)} percent level to support the alternative hypothesis.`)].map((x) => x), text: reject ? 'reject H0' : 'do not reject H0' });
  if ((v.n2 || '').trim() && sample) {
    // the same x-bar and s with another sample size: the standard error changes, so the conclusion can too
    const n2 = Math.round(await num(v.n2));
    if (n2 < 2) throw new Error('The second sample size must be at least 2.');
    const one = (nn) => {
      const se = sample.s / Math.sqrt(nn), st = (sample.xbar - mu0) / se, df = kind === 't' ? nn - 1 : null;
      const cd = (x) => (df ? S.pt(x, df) : S.pnorm(x)), qq = (pp) => (df ? S.qt(pp, df) : S.qnorm(pp));
      const cr = alt === 'two' ? qq(1 - alpha / 2) : alt === 'gt' ? qq(1 - alpha) : qq(alpha);
      const pv = alt === 'two' ? 2 * (1 - cd(Math.abs(st))) : alt === 'gt' ? 1 - cd(st) : cd(st);
      const rj = alt === 'two' ? Math.abs(st) > cr : alt === 'gt' ? st > cr : st < cr;
      return { nn, se, st, cr, pv, rj };
    };
    const A = one(sample.n), B = one(n2);
    const row = (o) => [String(o.nn), r(o.se, 4), r(o.st, 3), alt === 'two' ? `${BS}pm ${r(o.cr, 3)}` : r(o.cr, 3), r(o.pv, 4), text(o.rj ? 'reject H0' : 'do not reject H0')];
    steps.push({
      title: 'What if the sample size were different?', link: 'Same x̄ and s, another n: does the conclusion change?',
      note: 'The standard error s/√n shrinks as n grows. The SAME difference x̄ − μ₀ then counts for more, so a larger sample can reject H₀ where a small one cannot. A small sample is a weak test: failing to reject does not prove H₀ true.',
      blocks: [table(['n', 'SE', kind === 't' ? 't' : 'z', text('critical'), text('p-value'), text('decision')], [row(A), row(B)])],
      text: `n=${A.nn}: ${A.rj ? 'reject' : 'keep'} H0; n=${B.nn}: ${B.rj ? 'reject' : 'keep'} H0`,
    });
  }
  const lo = Math.min(-4, stat - 1), hi = Math.max(4, stat + 1);
  const pdfn = dfT ? (x) => Math.exp(S.lgamma((dfT + 1) / 2) - S.lgamma(dfT / 2)) / Math.sqrt(dfT * Math.PI) * (1 + (x * x) / dfT) ** (-(dfT + 1) / 2) : S.dnorm;
  const fills = [];
  if (alt === 'two') fills.push({ f1: pdfn, f2: () => 0, x0: lo, x1: -crit, color: '#d6342b' }, { f1: pdfn, f2: () => 0, x0: crit, x1: hi, color: '#d6342b' });
  else if (alt === 'gt') fills.push({ f1: pdfn, f2: () => 0, x0: crit, x1: hi, color: '#d6342b' });
  else fills.push({ f1: pdfn, f2: () => 0, x0: lo, x1: crit, color: '#d6342b' });
  steps.push({ title: 'Graph', note: 'Red: the critical region. Orange dot: the test statistic.', blocks: [`${text('statistic')} = ${r(stat, 4)}`], widget: plot({ curves: [{ f: pdfn, color: '#1769c9', label: dfT ? `t(${dfT})` : 'N(0,1)' }], fills, points: [{ p: [stat, 0], label: 'test', color: '#e8590c' }], view: { xmin: lo, xmax: hi, ymin: -0.05, ymax: 0.5 } }), text: 'graph' });
  return steps;
}

// ---- 18 correlation and regression -----------------------------------------------------------------------------------------------------------------------
async function regression(v) {
  const rawX = await list(v.xs), rawY = await list(v.ys);
  if (rawX.length !== rawY.length || rawX.length < 3) throw new Error('Give the same number (at least 3) of x and y values.');
  const exclude = v.exclude?.trim() ? await num(v.exclude) : 0;
  if (!Number.isInteger(exclude) || exclude < 0 || exclude > rawX.length || (exclude && rawX.length < 4)) throw new Error('Enter a valid row number and keep at least three pairs.');
  const baseX = rawX.filter((_, i) => i + 1 !== exclude), baseY = rawY.filter((_, i) => i + 1 !== exclude);
  const transforms = {
    square: [x => x * x, Math.sqrt, (x) => `${x}^2`],
    reciprocal: [x => 1 / x, x => 1 / x, (x) => `${BS}frac{1}{${x}}`],
    log: [Math.log, Math.exp, (x) => `${BS}ln ${x}`],
  };
  const transform = transforms[v.transform];
  const identity = (x) => x;
  const onY = !!transform && v.axis === 'y';
  const convert = transform && !onY ? transform[0] : identity;
  const changeY = onY ? transform[0] : identity;
  const xs = baseX.map(convert), ys = baseY.map(changeY);
  if ([...xs, ...ys].some((x) => !Number.isFinite(x))) throw new Error('Every retained value must be in the domain of the transformation.');
  const X = transform && !onY ? 'u' : 'x', Y = onY ? 'v' : 'y';
  const definition = transform ? transform[2](onY ? 'y' : 'x') : '';
  const n = xs.length;
  const sx = xs.reduce((a, b) => a + b, 0), sy = ys.reduce((a, b) => a + b, 0), sxx = xs.reduce((a, b) => a + b * b, 0), syy = ys.reduce((a, b) => a + b * b, 0), sxy = xs.reduce((a, b, i) => a + b * ys[i], 0);
  const steps = [];
  if (exclude) steps.push({
    title: 'Identify the point excluded from the fit',
    blocks: [`(x_{${exclude}},y_{${exclude}})=(${r(rawX[exclude - 1])},${r(rawY[exclude - 1])})`],
    note: 'Only the retained pairs are used to fit the line. The scatter diagram marks the excluded observation in purple.', text: `exclude row ${exclude}`,
  });
  if (transform) steps.push({ title: onY ? 'Transform the response variable' : 'Transform the explanatory variable', blocks: [
    `${onY ? Y : X}=${definition}`,
    onY ? table(['x', 'y', Y], baseX.map((x,i) => [r(x),r(baseY[i]),r(ys[i],6)]))
      : table(['x', X, 'y'], baseX.map((x,i) => [r(x),r(xs[i],6),r(ys[i])])),
  ], text: 'transform the data' });
  steps.push({ title: 'The working table', blocks: [table([X, Y, `${X}^{2}`, `${Y}^{2}`, `${X}${Y}`], xs.map((x, i) => [r(x), r(ys[i]), r(x * x, 5), r(ys[i] * ys[i], 5), r(x * ys[i], 5)]).concat([[`${BS}sum=${r(sx, 5)}`, r(sy, 5), r(sxx, 5), r(syy, 5), r(sxy, 5)]]))], text: 'sums' });
  const Sxx = sxx - (sx * sx) / n, Syy = syy - (sy * sy) / n, Sxy = sxy - (sx * sy) / n;
  steps.push({ title: 'The sums of squares', blocks: [`S_{${X}${X}} = ${BS}sum ${X}^{2} - ${BS}frac{(${BS}sum ${X})^{2}}{n} = ${r(sxx, 5)} - ${r((sx * sx) / n, 5)} = ${r(Sxx, 5)}`, `S_{${Y}${Y}} = ${r(syy, 5)} - ${r((sy * sy) / n, 5)} = ${r(Syy, 5)}`, `S_{${X}${Y}} = ${BS}sum ${X}${Y} - ${BS}frac{${BS}sum ${X}${BS}sum ${Y}}{n} = ${r(sxy, 5)} - ${r((sx * sy) / n, 5)} = ${r(Sxy, 5)}`], text: 'Sxx Syy Sxy' });
  if (Sxx <= 0 || Syy <= 0) throw new Error('Both variables need some variation to calculate correlation.');
  const rr = Sxy / Math.sqrt(Sxx * Syy);
  steps.push({ title: 'The product moment correlation coefficient', note: 'r lies between −1 and 1. Close to ±1: strong linear relationship; near 0: no linear relationship.', blocks: [`r = ${BS}frac{S_{${X}${Y}}}{${BS}sqrt{S_{${X}${X}}S_{${Y}${Y}}}} = ${BS}frac{${r(Sxy, 5)}}{${BS}sqrt{${r(Sxx, 5)}${BS}times ${r(Syy, 5)}}} = ${ans(r(rr, 4))}`, text(Math.abs(rr) > 0.8 ? 'strong linear correlation' : Math.abs(rr) > 0.5 ? 'moderate linear correlation' : 'weak linear correlation') + (rr < 0 ? ', negative' : ', positive')], text: `r=${rr}` });
  const b = Sxy / Sxx, a = sy / n - (b * sx) / n;
  steps.push({ title: `The regression line of ${Y} on ${X}`, note: `The slope is the predicted change in ${Y} for a one-unit increase in ${X}. The intercept is the predicted value at ${X} = 0, if that is meaningful in context.`, blocks: [
    `b=${BS}frac{S_{${X}${Y}}}{S_{${X}${X}}}=${r(b, 5)},${BS}quad a=${BS}bar{${Y}}-b${BS}bar{${X}}=${r(a, 5)}`,
    `${Y} = ${ans(`${r(a, 4)} ${b >= 0 ? '+' : '-'} ${r(Math.abs(b), 4)}${X}`)}`,
    ...(transform ? [`${onY ? Y : X}=${definition}`] : []),
  ], text: `${Y}=${a}+${b}${X}` });
  if (v.x0?.trim()) {
    const x0 = await num(v.x0), u0 = convert(x0);
    if (!Number.isFinite(u0)) throw new Error('The prediction is outside the domain of the transformation.');
    const inside = x0 >= Math.min(...baseX) && x0 <= Math.max(...baseX);
    const predicted = a + b * u0;
    const restored = onY ? transform[1](predicted) : predicted;
    const ambiguous = onY && v.transform === 'square' && baseY.some((y) => y < 0) && baseY.some((y) => y > 0);
    const response = onY && v.transform === 'square' && baseY.every((y) => y <= 0) ? -restored : restored;
    const back = !onY ? [] : !Number.isFinite(response)
      ? [text('The fitted transformed value has no finite inverse.')]
      : ambiguous ? [`y=${BS}pm${r(restored, 5)}`, text('A sign is needed to choose the response.')]
        : [`y${BS}approx${ans(r(response, 5))}`];
    steps.push({ title: 'Prediction', blocks: [`x=${r(x0)}${X === 'x' ? '' : `${BS}quad u=${r(u0, 6)}`}${BS}Rightarrow ${Y}=${r(a, 4)}+(${r(b, 4)})(${r(u0, 6)})=${ans(r(predicted,4))}`,
      ...back, text(inside ? 'Interpolation within the retained data range.' : 'Extrapolation: the fitted trend may not continue beyond the data range.')], text: `predicted ${Y}=${predicted}` });
  }
  const rx = S.rank(baseX), ry = S.rank(baseY);
  const ties = new Set(baseX).size < n || new Set(baseY).size < n;
  const d2 = rx.reduce((s, q, i) => s + (q - ry[i]) ** 2, 0);
  const centre = (n + 1) / 2;
  const xx = rx.reduce((s, q) => s + (q - centre) ** 2, 0), yy = ry.reduce((s, q) => s + (q - centre) ** 2, 0);
  const xy = rx.reduce((s, q, i) => s + (q - centre) * (ry[i] - centre), 0);
  const rs = ties ? xy / Math.sqrt(xx * yy) : 1 - (6 * d2) / (n * (n * n - 1));
  steps.push({ title: "Spearman's rank correlation for the retained data",
    note: ties ? 'Ties receive average ranks. Calculate the Pearson correlation of those ranks.' : 'The rank coefficient measures monotonic association. Pearson measures linear association.',
    blocks: [table(['x', 'y', 'rank x', 'rank y', 'd^{2}'], baseX.map((x, i) => [r(x), r(baseY[i]), r(rx[i], 2), r(ry[i], 2), r((rx[i] - ry[i]) ** 2, 3)])),
      ties ? `r_s=${BS}frac{${r(xy, 5)}}{${BS}sqrt{${r(xx,5)}${BS}times${r(yy,5)}}}=${ans(r(rs,4))}` : `r_s=1-${BS}frac{6(${r(d2,4)})}{${n}(${n}^2-1)}=${ans(r(rs,4))}`], text: `rs=${rs}` });
  const dropped = exclude ? [convert(rawX[exclude - 1]), changeY(rawY[exclude - 1])] : [];
  const points = xs.map((x, i) => ({ p: [x, ys[i]], color: BLUE }));
  if (dropped.length && dropped.every(Number.isFinite)) points.push({ p: dropped, color: PURPLE, label: 'excluded' });
  const xm = Math.min(...points.map(({ p }) => p[0])), xM = Math.max(...points.map(({ p }) => p[0]));
  const ym = Math.min(...points.map(({ p }) => p[1])), yM = Math.max(...points.map(({ p }) => p[1]));
  const px = (xM - xm) * 0.2 || 1, py = (yM - ym) * 0.2 || 1;
  steps.push({ title: 'Scatter diagram and regression line', blocks: [`r = ${r(rr, 4)}`], widget: plot({ curves: [{ f: (x) => a + b * x, color: ORANGE, label: `${Y} on ${X}` }], points, view: { xmin: xm - px, xmax: xM + px, ymin: ym - py, ymax: yM + py } }), text: 'graph' });
  return steps;
}

const num1 = (key, label, ph, hint) => expr(key, label, ph, hint);
export const SPECS = {
  permcomb: { title: 'Permutations and combinations', intro: 'ⁿPᵣ and ⁿCᵣ with the formula written out.', fields: [num1('n', 'n =', '8'), num1('k', 'r =', '3')], example: { n: '8', k: '3' }, build: permcomb },
  prob2: { title: 'Probability of two events', intro: 'Addition rule, conditional probability and the independence test.', fields: [num1('pa', 'P(A) =', '0.5'), num1('pb', 'P(B) =', '0.4'), sel('rel', 'You know', [['ind', 'A and B are independent'], ['mut', 'A and B are mutually exclusive'], ['and', 'P(A ∩ B)  (give it below)'], ['union', 'P(A ∪ B)  (give it below)'], ['cA', 'P(A | B)  (give it below)'], ['cB', 'P(B | A)  (give it below)']], 'ind'), opt(num1('val', 'The probability you know (below)', '0.2'))], examples: [{ pa: '0.5', pb: '0.4', rel: 'ind', val: '' }, { pa: '0.6', pb: '0.5', rel: 'union', val: '0.8' }, { pa: '0.3', pb: '0.4', rel: 'mut', val: '' }, { pa: '0.5', pb: '0.4', rel: 'cA', val: '0.6' }, { pa: '0.7', pb: '0.5', rel: 'and', val: '0.2' }], build: prob2 },
  bayes: {
    title: "Total probability and Bayes' theorem", intro: 'A two-stage tree: first the cause, then what we observe. The wizard multiplies along the paths, adds the paths that end in the observation (total probability), then reverses the question with Bayes\' theorem and compares the probabilities before and after.',
    fields: [sel('ctx', 'Situation (just supplies the words)', [['factory', 'Machines and defective items'], ['test', 'A test for a condition'], ['draw', 'Two draws without replacement'], ['generic', 'Generic: B₁, B₂, … and A']], 'factory'),
      sel('mode', 'The second number of each cause is', [['cond', 'P(A | Bᵢ): the chance of A for that cause'], ['joint', 'P(Bᵢ ∩ A): the chance of both']], 'cond'),
      num1('prior', 'P(B₁), P(B₂), … =', '0.6, 0.4', '2 to 4 numbers that add up to 1'), num1('like', 'P(A | B₁), P(A | B₂), …  (or P(Bᵢ ∩ A))', '0.02, 0.05'), num1('which', 'Find P(Bₖ | A) for k =', '1')],
    examples: [{ ctx: 'factory', mode: 'cond', prior: '0.6,0.4', like: '0.02,0.05', which: '1' }, { ctx: 'test', mode: 'cond', prior: '0.01,0.99', like: '0.9,0.05', which: '1' }, { ctx: 'draw', mode: 'joint', prior: '0.47,0.53', like: '0.34,0.28', which: '1' }, { ctx: 'generic', mode: 'cond', prior: '0.5,0.3,0.2', like: '0.1,0.2,0.4', which: '3' }],
    board: true, build: bayes,
  },
  binomial: { title: 'Binomial distribution B(n, p)', intro: 'A probability, the mean and variance, and a graph of the distribution.', fields: [num1('n', 'n =', '10'), num1('p', 'p =', '0.3'), sel('mode', 'Find', [['eq', 'P(X = k)'], ['le', 'P(X ≤ k)'], ['lt', 'P(X < k)'], ['ge', 'P(X ≥ k)'], ['gt', 'P(X > k)'], ['between', 'P(k ≤ X ≤ upper)']], 'eq'), num1('k', 'k =', '3'), opt(num1('k2', 'Upper count for between', '6'))], example: { n: '10', p: '0.3', mode: 'le', k: '3' }, build: binomial },
  poisson: { title: 'Poisson distribution Po(λ)', intro: 'A probability and the graph of the distribution.', fields: [num1('m', 'Mean per base period =', '2.5'), opt(num1('periods', 'Number of base periods', '1')), sel('mode', 'Find', [['eq', 'P(X = k)'], ['le', 'P(X ≤ k)'], ['ge', 'P(X ≥ k)'], ['between', 'P(k ≤ X ≤ upper)']], 'eq'), num1('k', 'k =', '3'), opt(num1('k2', 'Upper count for between', '6'))], example: { m: '2.5', mode: 'le', k: '3' }, build: poisson },
  discrete: { title: 'Discrete random variable (table)', intro: 'Mean, variance and cumulative table. Use k in a probability to find it from Σp = 1.', fields: [num1('xs', 'Values of x', '1, 2, 3, 4'), num1('ps', 'Probabilities (may contain k and m)', '0.1, 0.3, k, 0.2'), opt(num1('mean', 'Given E(X) for two unknowns', '2')), opt(num1('scale', 'Scale a in aX + b', '2')), opt(num1('shift', 'Shift b in aX + b', '1'))], example: { xs: '1,2,3,4', ps: '0.1,0.3,k,0.2' }, build: discrete },
  normal: { title: 'Normal distribution', intro: 'Standardise and find a probability, or find x from a probability (inverse normal), with a shaded graph.', fields: [num1('mu', 'Mean μ =', '50'), num1('sd', 'Standard deviation σ =', '8'), sel('mode', 'Find', [['between', 'P(a < X < b)'], ['below', 'P(X < b)'], ['above', 'P(X > a)'], ['inv', 'x for a given probability']], 'between'), opt(num1('a', 'a =', '45')), opt(num1('b', 'b =', '60')), opt(num1('p', 'Probability  (inverse only)', '0.9')), opt(sel('side', 'Inverse: the probability is', [['below', 'below x:  P(X < x)'], ['above', 'above x:  P(X > x)']], 'below'))], example: { mu: '50', sd: '8', mode: 'between', a: '45', b: '60' }, build: normalDist },
  pdf: { title: 'Continuous random variable (pdf)', intro: 'Find k, the mean, variance, cumulative distribution and median of a pdf on an interval.', fields: [num1('f', 'Density f(x) or cumulative F(x)', 'k*x*(2-x)'), num1('a', 'Support starts at', '0'), num1('b', 'Support ends at', '2'), sel('source', 'Given function', [['pdf', 'Density f(x)'], ['cdf', 'Cumulative F(x)']], 'pdf'), opt(num1('cut', 'Join for two pieces', '1')), opt(num1('f2', 'Second piece (optional)', 'k*(2-x)')), opt(num1('from', 'Probability interval from', '1/2')), opt(num1('to', 'Probability interval to', '3/2'))], example: { f: 'k*x*(2-x)', a: '0', b: '2' }, build: pdf },
  ci: { title: 'Confidence interval', intro: 'For a mean (σ known, or σ estimated with the t-distribution) or a proportion.', fields: [sel('kind', 'Interval for', [['zmean', 'a mean, σ known (z)'], ['tmean', 'a mean, σ unknown (t)'], ['prop', 'a proportion']], 'zmean'), num1('conf', 'Confidence level', '0.95'), num1('a', 'x̄  (or number of successes)', '52.4'), num1('b', 'σ or s  (or sample size n for a proportion)', '6'), opt(num1('c', 'Sample size n  (means only)', '36'))], example: { kind: 'zmean', conf: '0.95', a: '52.4', b: '6', c: '36' }, build: ci },
  htest: { title: 'Hypothesis test', intro: 'Hypotheses, test statistic, critical region, p-value and conclusion, with a graph.', fields: [sel('kind', 'Test for', [['z', 'a mean, σ known (z)'], ['t', 'a mean, σ unknown (t)'], ['prop', 'a proportion']], 'z'), num1('mu0', 'H₀ value  (μ₀ or p₀)', '50'), sel('alt', 'H₁', [['two', '≠  (two-tailed)'], ['gt', '>  (upper tail)'], ['lt', '<  (lower tail)']], 'two'), num1('alpha', 'Significance level α', '0.05'), num1('a', 'x̄  (or number of successes)', '52.4'), num1('b', 'σ or s  (or sample size for a proportion)', '6'), opt(num1('c', 'Sample size n  (means only)', '36')), opt(num1('n2', 'Compare with another sample size n', '64', 'Same x̄ and s: see how the conclusion depends on n'))], example: { kind: 'z', mu0: '50', alt: 'two', alpha: '0.05', a: '52.4', b: '6', c: '36', n2: '' }, build: htest },
  regression: { title: 'Correlation and regression', intro: "Working table, r, the line y on x, a prediction, Spearman's rank correlation and a scatter graph.", fields: [num1('xs', 'x values', '1, 2, 3, 4, 5, 6'), num1('ys', 'y values', '2.1, 3.9, 6.2, 7.8, 10.1, 12.2'), opt(num1('x0', 'Predict y at x = (optional)', '3.5')), opt(num1('exclude', 'Exclude a known erroneous row (optional)', '3')), opt(sel('transform', 'Transformation before fitting', [['none','No transformation'],['square','Square'],['reciprocal','Reciprocal'],['log','Natural logarithm']], 'none')), opt(sel('axis', 'Variable to transform', [['x','Explanatory x'],['y','Response y']], 'x'))], example: { xs: '1,2,3,4,5,6', ys: '2.1,3.9,6.2,7.8,10.1,12.2', x0: '3.5' }, build: regression },
  sampling: {
    title: 'Sampling distributions of a mean or proportion',
    intro: 'Find the sampling distribution and standard error, then use it for a probability.',
    fields: [
      sel('kind', 'Statistic and population', [['normal', 'Mean from a normal population'], ['clt', 'Mean from a non-normal population'], ['prop', 'Sample proportion']], 'normal'),
      num1('n', 'Sample size n', '25'), num1('centre', 'Population mean μ or proportion p', '50'),
      opt(num1('sd', 'Population standard deviation σ for a mean', '10')),
      sel('mode', 'Probability', [['none', 'Distribution only'], ['below', 'Below upper bound'], ['above', 'Above lower bound'], ['between', 'Between bounds']], 'none'),
      opt(num1('a', 'Lower bound', '48')), opt(num1('b', 'Upper bound', '52')),
    ],
    build: sampling,
  },
};

export const TESTS = [
  ['binomial', { n: '15', p: '0.35', mode: 'between', k: '4', k2: '7' }],
  ['poisson', { m: '2', periods: '3', mode: 'between', k: '5', k2: '8' }],
  ['discrete', { xs: '0,1,3,4', ps: '1/5,k,m,1/5', mean: '11/5', scale: '-2', shift: '3' }],
  ['pdf', { f: 'x^2/2', source: 'cdf', a: '0', cut: '1', b: '2', f2: '1-(2-x)^2/2', from: '1/2', to: '3/2' }],
  ['sampling', { kind: 'prop', n: '160', centre: '0.4', mode: 'between', a: '0.35', b: '0.45' }],
  ['regression', { xs: '1,2,3,4,5', ys: '3,9,19,33,51', transform: 'square', x0: '3.5' }],
  ['permcomb', { n: '8', k: '3' }], ['prob2', { pa: '0.5', pb: '0.4', rel: 'ind', val: '' }], ['prob2', { pa: '0.5', pb: '0.4', rel: 'union', val: '0.7' }], ['prob2', { pa: '0.5', pb: '0.4', rel: 'cA', val: '0.6' }], ['prob2', { pa: '0.3', pb: '0.4', rel: 'mut', val: '' }], ['prob2', { pa: '0.6', pb: '0.5', rel: 'union', val: '0.8' }], ['bayes', { ctx: 'factory', mode: 'cond', prior: '0.6,0.4', like: '0.02,0.05', which: '1' }], ['bayes', { ctx: 'test', mode: 'cond', prior: '0.01,0.99', like: '0.9,0.05', which: '1' }], ['bayes', { ctx: 'draw', mode: 'joint', prior: '0.47,0.53', like: '0.34,0.28', which: '1' }], ['bayes', { ctx: 'generic', mode: 'cond', prior: '0.5,0.3,0.2', like: '0.1,0.2,0.4', which: '3' }],
  ['binomial', { n: '10', p: '0.3', mode: 'le', k: '3' }], ['binomial', { n: '10', p: '0.3', mode: 'eq', k: '3' }], ['binomial', { n: '12', p: '0.5', mode: 'ge', k: '9' }], ['poisson', { m: '2.5', mode: 'le', k: '3' }], ['poisson', { m: '2.5', mode: 'ge', k: '2' }],
  ['discrete', { xs: '1,2,3,4', ps: '0.1,0.3,k,0.2' }], ['discrete', { xs: '0,1,2', ps: '0.2,0.5,0.3' }],
  ['normal', { mu: '50', sd: '8', mode: 'between', a: '45', b: '60' }], ['normal', { mu: '50', sd: '8', mode: 'below', b: '60' }], ['normal', { mu: '50', sd: '8', mode: 'above', a: '55' }], ['normal', { mu: '50', sd: '8', mode: 'inv', p: '0.9', side: 'below' }],
  ['pdf', { f: 'k*x*(2-x)', a: '0', b: '2' }], ['pdf', { f: '3/8*x^2', a: '0', b: '2' }],
  ['ci', { kind: 'zmean', conf: '0.95', a: '52.4', b: '6', c: '36' }], ['ci', { kind: 'tmean', conf: '0.95', a: '52.4', b: '6', c: '16' }], ['ci', { kind: 'prop', conf: '0.95', a: '45', b: '120', c: '' }],
  ['htest', { kind: 'z', mu0: '50', alt: 'two', alpha: '0.05', a: '52.4', b: '6', c: '36' }], ['htest', { kind: 't', mu0: '500', alt: 'two', alpha: '0.05', a: '498', b: '4', c: '16', n2: '64' }], ['htest', { kind: 't', mu0: '50', alt: 'gt', alpha: '0.05', a: '52.4', b: '6', c: '16' }], ['htest', { kind: 'prop', mu0: '0.4', alt: 'lt', alpha: '0.05', a: '45', b: '120', c: '' }],
  ['regression', { xs: '1,2,3,4,5,6', ys: '2.1,3.9,6.2,7.8,10.1,12.2', x0: '3.5' }], ['regression', { xs: '1,2,3,4,5', ys: '5,3,4,1,2', x0: '' }],
];

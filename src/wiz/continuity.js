// Continuity of a function defined in pieces, the way the papers ask it: left limit, right limit and f(a) (which may be
// given separately), one or two constants, the type of discontinuity, the intervals of continuity and a sketch.
import { BS, GREEN, ORANGE, color, text, wrap, isZ, E, giac, norm, texOf, listItems, splitTop, expr, sel, opt, lines, inRadians, numOf } from './common.js';
import { parseGiac, printGiac } from '../giactex.js';
import { createPlot2D } from '../plot2d.js';
import { toFunction } from '../tofn.js';
import { realRoots } from './topic1b.js';

const plain = (g) => String(g).replace(/\*/g, '');
const letters = (s) => [...new Set(String(s).match(/(?<![A-Za-z_])[a-df-hj-wy-z](?![A-Za-z_(])/g) || [])];
const cdotOff = (t) => t.replace(/([\da-z}])\s*\\cdot\s*(?=[a-z]|\\left\()/g, '$1 ');
const T = async (g) => cdotOff(await texOf(g));
const strip = (n) => (n.t === 'paren' ? strip(n.x) : n);
const infinite = (v) => /inf|undef/i.test(v);
const limTex = async (v) => (/^-inf/.test(v) ? `-${BS}infty` : /inf/.test(v) ? `${BS}infty` : /undef/.test(v) ? text('does not exist') : T(v));
const put = async (g, values) => {
  let out = g;
  for (const [k, v] of Object.entries(values)) out = out.replace(new RegExp(`(?<![A-Za-z_])${k}(?![A-Za-z_(])`, 'g'), `(${v})`);
  return out;
};

/** the constant added to a piece, e.g. |4 - x|/(...) + m  ->  [the fraction, 'm'] */
function peel(typed) {
  const ast = parseGiac(typed);
  const q = ast && strip(ast);
  if (!q || q.t !== 'bin' || (q.op !== '+' && q.op !== '-')) return [typed, '0'];
  const r = printGiac(q.r), l = printGiac(q.l);
  const hasX = (s) => /(?<![A-Za-z_])x(?![A-Za-z_(])/.test(s);
  return !hasX(r) && hasX(l) && letters(r).length ? [l, q.op === '-' ? `-(${r})` : r] : [typed, '0'];
}

async function continuity(v, limit) {
  return inRadians(async () => {
    const typed = [E(v.f1), E(v.f2)];
    const joins = [await norm(E(v.a))];
    const modes = [v.ina || 'f2'], given = [v.va];
    if (String(v.f3 || '').trim() && String(v.b || '').trim()) { typed.push(E(v.f3)); joins.push(await norm(E(v.b))); modes.push(v.inb || 'f3'); given.push(v.vb); }
    // owner[j]: the piece that includes x = joins[j], or -1 when f(a) is given on its own
    const owner = modes.map((m, j) => (m === 'val' ? -1 : m === `f${j + 1}` ? j : j + 1));
    const values = [];
    for (let j = 0; j < joins.length; j++) {
      if (owner[j] !== -1) { values.push(null); continue; }
      if (!String(given[j] || '').trim()) throw new Error(`Give the value of f at x = ${plain(joins[j])}.`);
      values.push(E(given[j]));
    }
    const n = typed.length;
    const pT = await Promise.all(typed.map(T)), jT = await Promise.all(joins.map(T));
    const vT = await Promise.all(values.map((q) => (q === null ? null : T(q))));
    const lo = String(v.lo || '').trim() ? await norm(E(v.lo)) : null;
    const loT = lo === null ? null : await T(lo);
    const steps = [];

    // 1. the function
    const range = (i) => {
      const left = i === 0 ? (lo === null ? null : { x: loT, inc: true }) : { x: jT[i - 1], inc: owner[i - 1] === i };
      const right = i === n - 1 ? null : { x: jT[i], inc: owner[i] === i };
      const l = left ? `${left.x} ${left.inc ? BS + 'le' : '<'} x` : '';
      if (left && right) return `${l} ${right.inc ? BS + 'le' : '<'} ${right.x}`;
      return left ? l : `x ${right.inc ? BS + 'le' : '<'} ${right.x}`;
    };
    const rows = [];
    for (let i = 0; i < n; i++) {
      rows.push(`${pT[i]} & ${range(i)}`);
      if (i < joins.length && owner[i] === -1) rows.push(`${vT[i]} & x = ${jT[i]}`);
    }
    steps.push({ title: 'The function', goal: false, blocks: [`f(x) = ${BS}begin{cases}${rows.join(` ${BS}${BS} `)}${BS}end{cases}`], text: `f in ${n} pieces` });
    steps.push({ title: 'What "continuous" means', link: 'To test a join, compare what the function does just before it, just after it, and at it.', note: 'f is continuous at x = a when the left-hand limit, the right-hand limit and f(a) are all equal.', blocks: [`${BS}lim_{x ${BS}to a^{-}} f(x) = ${BS}lim_{x ${BS}to a^{+}} f(x) = f(a)`], text: 'three things agree' });

    const found = {};
    const now = async (g) => norm(await put(g, found));
    const broken = [];                    // joins where f is not continuous: { j, kind }
    const ends = [];                      // for the sketch
    for (let j = 0; j < joins.length; j++) {
      const a = joins[j], aT = jT[j], A = plain(a);
      const side = async (i, dir) => {
        const name = `${dir < 0 ? 'Left' : 'Right'}-hand limit at x = ${A}`;
        const [core, added] = peel(await put(typed[i], found));
        const lim = await norm(String(await giac(`limit(${core},x,${a},${dir})`)).trim());
        const total = added === '0' ? lim : await norm(`(${lim})+(${added})`);
        let hard = false;
        if (!letters(core).length) hard = !Number.isFinite(toFunction(core, 'x')(await numOf(a)));
        const coreT = await T(core), addT = added === '0' ? '' : await T(added);
        const sym = added === '0' ? '' : /^-/.test(addT) ? ` ${addT}` : ` + ${addT}`;
        const lhs = `${BS}lim_{x ${BS}to ${aT}^{${dir < 0 ? '-' : '+'}}} ${BS}left(${added === '0' ? coreT : `${coreT}${sym}`}${BS}right)`;
        const direct = hard ? '' : `${coreT.replace(/(^|[^A-Za-z\\])x(?![A-Za-z])/g, (m, pre) => `${pre}(${aT})`)}${sym} = `;
        steps.push({ title: `${name}`, link: `Just ${dir < 0 ? 'before' : 'after'} the join the function is given by the ${dir < 0 ? 'left' : 'right'} piece.`, blocks: [hard ? lhs : `${lhs} = ${direct}${color(GREEN, await limTex(total))}`], text: `${name}: ${total}` });
        if (hard) {
          const at = steps.length - 1;
          steps[at].blocks.unshift(text('Direct substitution gives 0/0 or is undefined: work on the fraction first.'));
          const sub = await limit({ f: core, a, side: dir < 0 ? 'left' : 'right' });
          const skip = /^(The limit|Direct substitution|Try direct substitution|A table of values|Check )/;
          for (const st of sub) if (!skip.test(st.title) && !/^The modulus depends/.test(st.title)) steps.push({ ...st, title: `${name}: ${st.title}`, widget: undefined });
          steps.push({ title: `${name}: result`, blocks: [`${lhs} = ${color(GREEN, await limTex(total))}`], text: `${name}: ${total}` });
        }
        return total;
      };
      let L = await side(j, -1), R = await side(j + 1, 1);
      const atTyped = owner[j] === -1 ? values[j] : typed[owner[j]];
      const atNow = await put(atTyped, found);
      let val;
      if (!letters(atNow).length && !Number.isFinite(toFunction(atNow, 'x')(await numOf(a)))) val = 'undef';
      else val = await norm(`subst(${atNow},x=${a})`);
      steps.push({ title: `The value f(${A})`, link: owner[j] === -1 ? `The value at x = ${A} is given on its own line.` : `Use the piece that includes x = ${A}.`, blocks: [`f(${aT}) = ${color(GREEN, await limTex(val))}`], text: `f(${A})=${val}` });

      // optional: f' continuous at the join (the two pieces must have the same slope there)
      let dl = '', dr = '';
      if (v.smooth === 'yes') {
        const slope = async (i) => norm(`subst(diff(${await put(typed[i], found)},x),x=${a})`);
        dl = await slope(j); dr = await slope(j + 1);
        if (infinite(`${dl} ${dr}`)) throw new Error(`f′ does not exist at x = ${A} (a piece has no slope there).`);
        steps.push({
          title: `The slopes at x = ${A}`, link: "f′ is continuous at the join when the slope from the left equals the slope from the right.",
          blocks: [`f'(x) = ${BS}begin{cases}${await T(await norm(`diff(${await put(typed[j], found)},x)`))} & x < ${aT} ${BS}${BS} ${await T(await norm(`diff(${await put(typed[j + 1], found)},x)`))} & x > ${aT}${BS}end{cases}`, `f'(${aT}^{-}) = ${await T(dl)},${BS}quad f'(${aT}^{+}) = ${await T(dr)}`],
          text: `slopes ${dl} and ${dr}`,
        });
      }
      const unknown = letters([L, R, val, dl, dr].join(' '));
      if (unknown.length && !infinite([L, R, val].join(' '))) {
        const eqs = [];
        for (const [p, q] of [[L, R], [R, val]]) { const d = await norm(`(${p})-(${q})`); if (letters(d).length) eqs.push(d); }
        if (v.smooth === 'yes') { const d = await norm(`(${dl})-(${dr})`); if (letters(d).length) eqs.push(d); }
        const sol = String(await giac(`solve([${eqs.map((e) => `(${e})=0`).join(',')}],[${unknown.join(',')}])`)).trim();
        const first = listItems(sol)[0];
        const parts = first ? splitTop(first.replace(/^list/, '').replace(/^\[/, '').replace(/\]$/, '')).map((s) => s.trim()) : [];
        if (parts.length !== unknown.length || parts.some((p) => letters(p).length)) throw new Error(`The join at x = ${A} does not give enough equations to find ${unknown.join(' and ')}.`);
        unknown.forEach((u, i) => { found[u] = parts[i]; });
        const shown = [];
        for (const [p, q, name] of [[L, R, 'left limit = right limit'], [R, val, `right limit = f(${A})`], ...(v.smooth === 'yes' ? [[dl, dr, "left slope = right slope"]] : [])]) if (letters(`${p} ${q}`).length) shown.push(`${await T(p)} &= ${await T(q)} && ${text(`(${name})`)}`);
        L = await now(L); R = await now(R); val = await now(val);
        if (v.smooth === 'yes') { dl = await now(dl); dr = await now(dr); }
        const sols = (await Promise.all(unknown.map(async (u) => `${u} = ${await T(found[u])}`))).join(`,${BS}quad `);
        steps.push({
          title: `Continuity at x = ${A}: find ${unknown.join(' and ')}`, link: 'For a continuous function all three values are equal.',
          blocks: [`${BS}begin{alignedat}{2}${shown.join(` ${BS}${BS} `)}${BS}end{alignedat}`, color(GREEN, sols)], text: unknown.map((u) => `${u}=${found[u]}`).join(', '),
        });
        if (v.smooth === 'disc') {
          steps.push({
            title: `When is f discontinuous at x = ${A}?`, link: 'f is continuous only for the value found above, so for every other value it is not.',
            blocks: [color(ORANGE, `${(await Promise.all(unknown.map(async (u) => `${u} ${BS}ne ${await T(found[u])}`))).join(`,${BS}quad `)}`), text(`f is discontinuous at x = ${A} for every value of ${unknown.join(' and ')} except the one that makes it continuous.`)],
            text: unknown.map((u) => `${u} != ${found[u]}`).join(', '),
          });
        }
        const left = !isZ(await norm(`(${L})-(${R})`));
        if (left || !isZ(await norm(`(${R})-(${val})`))) broken.push({ j, kind: left ? 'jump' : 'removable' });
      } else {
        const same = async (p, q) => !infinite(`${p} ${q}`) && isZ(await norm(`simplify((${p})-(${q}))`));
        const lr = await same(L, R), rv = await same(R, val);
        const kind = infinite(`${L} ${R}`) ? 'infinite' : !lr ? 'jump' : !rv ? 'removable' : '';
        const why = { infinite: 'A one-sided limit is infinite.', jump: 'The left and right limits are different, so the limit does not exist.', removable: val === 'undef' ? 'The limit exists, but f is not defined there.' : 'The limit exists, but it is not equal to f(a).' }[kind];
        const cmp = `${BS}lim_{x ${BS}to ${aT}^{-}} f(x) = ${await limTex(L)},${BS}quad ${BS}lim_{x ${BS}to ${aT}^{+}} f(x) = ${await limTex(R)},${BS}quad f(${aT}) = ${await limTex(val)}`;
        steps.push({
          title: `Is f continuous at x = ${A}?`, link: 'Are the three values equal?',
          blocks: kind ? [cmp, text(why), color(ORANGE, text(`f is not continuous at x = ${A}: ${kind} discontinuity.`))] : [cmp, color(GREEN, text(`All three are equal, so f is continuous at x = ${A}.`))],
          text: kind ? `not continuous (${kind})` : 'continuous',
        });
        if (kind) broken.push({ j, kind });
      }
      if (v.smooth === 'yes' && !letters(`${dl} ${dr}`).length) {
        const sameD = isZ(await norm(`simplify((${dl})-(${dr}))`));
        steps.push({ title: `Is f′ continuous at x = ${A}?`, blocks: [`f'(${aT}^{-}) = ${await T(dl)},${BS}quad f'(${aT}^{+}) = ${await T(dr)}`, sameD ? color(GREEN, text(`The slopes are equal, so f′ is continuous at x = ${A}.`)) : color(ORANGE, text(`The slopes are different, so f′ is not continuous at x = ${A}.`))], text: sameD ? "f' continuous" : "f' not continuous" });
      }
      ends.push({ a, L, R, val });
    }

    // points inside a piece where it is not defined (a zero of its denominator)
    const bounds = async (i) => [i === 0 ? (lo === null ? -Infinity : await numOf(lo)) : await numOf(joins[i - 1]), i === n - 1 ? Infinity : await numOf(joins[i])];
    const cuts = [];
    for (const b of broken) cuts.push({ x: await numOf(joins[b.j]), tex: jT[b.j] });
    for (let i = 0; i < n; i++) {
      const q = parseGiac(await put(typed[i], found));
      const top = q && strip(q);
      if (!top || top.t !== 'bin' || top.op !== '/' || !/(?<![A-Za-z_])x(?![A-Za-z_(])/.test(printGiac(top.r))) continue;
      let roots = [];
      try { roots = await realRoots(printGiac(top.r)); } catch { roots = []; }
      const [from, to] = await bounds(i);
      for (const r of roots) if (r.n > from && r.n < to) cuts.push({ x: r.n, tex: await T(r.s) });
    }
    cuts.sort((p, q) => p.x - q.x);
    const edges = [lo === null ? `(-${BS}infty` : `[${loT}`, ...cuts.map((c) => c.tex)];
    const parts = edges.map((e, i) => `${i === 0 ? e : `(${e}`}, ${i === cuts.length ? `${BS}infty` : cuts[i].tex})`);
    steps.push({ title: 'Intervals on which f is continuous', link: 'Each piece is continuous inside its own range; only the points found above can break the function.', blocks: [color(GREEN, parts.join(` ${BS}cup `))], text: `continuous on ${parts.length} interval(s)` });

    // sketch
    const curves = [], points = [], ys = [];
    const xj = await Promise.all(joins.map(numOf));
    const xmin = Math.max(Math.min(...xj) - 4, lo === null ? -Infinity : (await numOf(lo)) - 0.5), xmax = Math.max(...xj) + 4;
    for (let i = 0; i < n; i++) {
      const g = await put(typed[i], found);
      if (letters(g).length) continue;
      const fn = toFunction(g, 'x');
      const [from, to] = await bounds(i);
      curves.push({ f: (x) => (x > from && x < to ? fn(x) : (x === from && i === 0 ? fn(x) : NaN)), color: '#1769c9' });
      for (let k = 0; k <= 60; k++) { const x = Math.max(from, xmin) + ((Math.min(to, xmax) - Math.max(from, xmin)) * k) / 60; const y = fn(x); if (Number.isFinite(y)) ys.push(y); }
    }
    for (let j = 0; j < ends.length; j++) {
      const x = xj[j];
      const num = async (g) => (infinite(g) || letters(g).length ? NaN : numOf(g));
      const [L, R, val] = [await num(ends[j].L), await num(ends[j].R), await num(ends[j].val)];
      for (const y of [L, R]) if (Number.isFinite(y) && !(Math.abs(y - val) < 1e-9)) points.push({ p: [x, y], open: true, color: '#1769c9' });
      if (Number.isFinite(val)) { points.push({ p: [x, val], color: '#e8590c', label: `(${plain(joins[j])}, ${plain(ends[j].val)})` }); ys.push(val); }
    }
    if (curves.length) {
      ys.sort((p, q) => p - q);
      const pick = (f) => ys[Math.min(ys.length - 1, Math.max(0, Math.floor(f * ys.length)))];
      let ymin = Math.min(pick(0.04), ...points.map((p) => p.p[1]), 0), ymax = Math.max(pick(0.96), ...points.map((p) => p.p[1]), 0);
      ymin = Math.max(ymin, -20); ymax = Math.min(ymax, 20);
      const pad = Math.max((ymax - ymin) * 0.15, 1);
      const scene = { curves, points, view: { xmin, xmax, ymin: ymin - pad, ymax: ymax + pad } };
      steps.push({ title: 'Sketch of f', note: 'A solid dot is a point on the graph; an open circle is a point that is not on it.', blocks: [`y = f(x)`], widget: (box) => { createPlot2D(box).setScene(scene); }, text: 'sketch' });
    }
    return steps;
  });
}

export const continuitySpec = (limit) => ({
  title: 'Continuity of a function in pieces',
  intro: 'Left-hand limit, right-hand limit and f(a) at each join; finds one or two constants; type of discontinuity, intervals of continuity and a sketch.',
  fields: [
    expr('f1', 'First piece  f(x) =', 'x^2 + k'), expr('a', 'Join at x = a', '0'), expr('f2', 'Second piece  f(x) =', '3x - 1'),
    sel('ina', 'At x = a, f is', [['f2', 'given by the second piece (x ≥ a)'], ['f1', 'given by the first piece (x ≤ a)'], ['val', 'a separate value (below)']], 'f2'),
    opt(expr('va', 'Value f(a)  (only if separate)', 'k')),
    opt(expr('b', 'Second join at x = b  (optional)', '3')), opt(expr('f3', 'Third piece  f(x) =  (optional)', 'x + 4')),
    sel('inb', 'At x = b, f is', [['f3', 'given by the third piece (x ≥ b)'], ['f2', 'given by the second piece (x ≤ b)'], ['val', 'a separate value (below)']], 'f3'),
    opt(expr('vb', 'Value f(b)  (only if separate)', '2')), opt(expr('lo', 'The first piece starts at x =  (optional)', '0')),
    opt(sel('smooth', 'Also require', [['no', 'continuity only'], ['yes', "f′ continuous at each join (slopes equal)"], ['disc', 'f discontinuous: which values of the constant?']], 'no')),
  ],
  examples: [
    { f1: 'x+5', a: '-2', f2: 'x^2-1', ina: 'val', va: '1', b: '', f3: '', inb: 'f3' },
    { f1: '(x-9)/(sqrt(x)-3)', a: '9', f2: 'abs(9-x)/(x^2-10*x+9)+m', ina: 'val', va: 'k', b: '', f3: '', inb: 'f3', lo: '0' },
    { f1: '(x^2+x-12)/abs(x-3)', a: '3', f2: '2*x-q', ina: 'val', va: 'p', b: '5', f3: '4', inb: 'f2' },
    { f1: 'x^2+3*x+4', a: '0', f2: '2*exp(x)+k', ina: 'f2', b: '', f3: '', inb: 'f3' },
  ],
  build: (v) => continuity(v, limit),
});

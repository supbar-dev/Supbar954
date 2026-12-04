// Working for trigonometric equations in the "Solve an equation" wizard.
// The equation f = 0 is reduced to basic equations  sin X = v,  cos X = v,  tan X = v  (X linear in x), each solved with the
// basic angle and quadrants. The caller finds the answers numerically too: the working is only used when both agree.
import { BS, GREEN, color, text, giac, norm, texOf, listItems, numOf } from './common.js';
import { parseGiac, printGiac } from '../giactex.js';

const PI = Math.PI, TAU = 2 * Math.PI, EPS = 1e-7;
const FN = { sin: 'ss', cos: 'cc', tan: 'tt' };          // placeholders for sin A, cos A, tan A
const NAME = { ss: 'sin', cc: 'cos', tt: 'tan' };

const walk = (n, f) => { if (!n) return; f(n); [n.x, n.l, n.r, ...(n.args || []), ...(n.items || [])].forEach((m) => m && typeof m === 'object' && walk(m, f)); };
const mapAst = (n, f) => {
  const hit = f(n);
  if (hit) return hit;
  const out = { ...n };
  for (const k of ['x', 'l', 'r']) if (n[k] && typeof n[k] === 'object') out[k] = mapAst(n[k], f);
  for (const k of ['args', 'items']) if (n[k]) out[k] = n[k].map((m) => mapAst(m, f));
  return out;
};
const uses = (s, v) => new RegExp(`(^|[^A-Za-z_])${v}([^A-Za-z_]|$)`).test(s);

export async function trigWorking(f, { unit, lo, hi, angleTex }) {
  const steps = [], answers = [];
  const ang = (r) => angleTex(r, unit);
  const T = async (e) => texOf(await norm(e));

  // the different angles that occur, e.g. x and 2x
  const argsOf = (expr) => {
    const out = new Set(); let other = false;
    walk(parseGiac(expr), (n) => {
      if (n.t !== 'call') return;
      if (FN[n.name]) out.add(printGiac(n.args[0]));
      else if (['sec', 'csc', 'cot'].includes(n.name)) other = true;
    });
    return other ? [] : [...out];
  };
  let expr = f, args = argsOf(f);
  if (args.length > 1) {
    expr = await norm(`texpand(${f})`);
    args = argsOf(expr);
    if (args.length !== 1) return null;
    steps.push({ title: 'Write everything in the same angle', note: 'Use the compound and double angle identities, for example sin 2x = 2 sin x cos x.', blocks: [`${await texOf(expr)} = 0`], text: `${expr} = 0` });
  }
  if (args.length !== 1) return null;
  const A = args[0];
  const k = Number(await numOf(await norm(`diff(${A},x)`)));
  const c = Number(await numOf(await norm(`subst(${A},x=0)`)));
  if ((await norm(`diff(${A},x,2)`)) !== '0' || !(k > 0) || !Number.isFinite(c)) return null;
  const aT = await T(A);
  const trig = (name, arg = aT) => (/^[0-9]*x$/.test(arg.replace(/\\cdot|\s|\{|\}/g, '')) ? `${BS}${name} ${arg}` : `${BS}${name}${BS}left(${arg}${BS}right)`);
  // placeholders back to sin A, with the power on the function name (sin² x) and no dot before it
  const nice = (tex) => tex
    .replace(/(?:\\mathrm\{(ss|cc|tt)\}|(?<![A-Za-z\\])(ss|cc|tt)(?![A-Za-z]))(\^\{[^{}]*\}|\^\d)?/g, (m, u, w, p) => `{${BS}${NAME[u || w]}${p || ''} ${aT}}`)
    .replace(/([0-9}]) *\\cdot *(?=\{\\(?:sin|cos|tan))/g, '$1');
  const shown = async (e) => nice(await texOf(e));
  const positiveLead = async (q, u) => ((await numOf(await norm(`lcoeff(${q},${u})`))) < 0 ? norm(`expand(-(${q}))`) : q);
  const pretty = (s) => String(s).replace(/sqrt\((\d+)\)/g, '√$1');

  const p = printGiac(mapAst(parseGiac(expr), (n) => (n.t === 'call' && FN[n.name] ? { t: 'id', v: FN[n.name] } : null)));
  if (uses(p, 'x')) return null;

  // ---- fn(X) = v  where  X = k x + c + shift
  async function basic(name, value, shift = 0, xArg = aT) {
    const v = Number(await numOf(value));
    if (!Number.isFinite(v)) return false;
    const vT = await T(value);
    const eq = `${trig(name, xArg)} = ${vT}`;
    if (name !== 'tan' && Math.abs(v) > 1 + 1e-12) {
      steps.push({ title: `${name} cannot be ${pretty(value)}`, note: `−1 ≤ ${name} ≤ 1.`, blocks: [`${eq} ${BS}quad ${text('has no solution')}`], text: `${name} = ${value}: no solution` });
      return true;
    }
    const w = Math.abs(v) < 1e-12 ? 0 : v;
    const special = w === 0 || (name !== 'tan' && Math.abs(Math.abs(w) - 1) < 1e-12);
    let base;                                             // the angles in one turn, 0 <= X < 360
    if (special) {
      const key = `${name}${w === 0 ? 0 : Math.sign(w)}`;
      base = { sin0: [0, PI], sin1: [PI / 2], 'sin-1': [1.5 * PI], cos0: [PI / 2, 1.5 * PI], cos1: [0], 'cos-1': [PI], tan0: [0, PI] }[key];
      steps.push({ title: `Solve  ${name} = ${pretty(value)}`, note: `Read these angles from the graph of ${name}.`, blocks: [eq, `${text('In one turn: ')}${base.map(ang).join(`,${BS}; `)}`], text: `${name} = ${value}` });
    } else {
      const alpha = Math[`a${name}`](Math.abs(w));
      const pos = w > 0;
      const quads = { sin: pos ? [1, 2] : [3, 4], cos: pos ? [1, 4] : [2, 3], tan: pos ? [1, 3] : [2, 4] }[name];
      const half = unit === 'deg' ? `180^{${BS}circ}` : `${BS}pi`, full = unit === 'deg' ? `360^{${BS}circ}` : `2${BS}pi`;
      const rule = (q) => [`${BS}alpha`, `${half} - ${BS}alpha`, `${half} + ${BS}alpha`, `${full} - ${BS}alpha`][q - 1];
      base = quads.map((q) => [alpha, PI - alpha, PI + alpha, TAU - alpha][q - 1]);
      const abs = await T(`abs(${value})`);
      steps.push({
        title: `Basic angle for  ${name} = ${pretty(value)}`,
        note: 'The basic (reference) angle is acute: ignore the sign of the value when finding it.',
        blocks: [eq, `${BS}alpha = ${BS}${name}^{-1}${BS}left(${abs}${BS}right) = ${ang(alpha)}`],
        text: `basic angle ${ang(alpha)}`,
      });
      steps.push({
        title: 'Which quadrants?',
        note: `${name} is ${pos ? 'positive' : 'negative'} in quadrants ${quads[0]} and ${quads[1]}.`,
        blocks: quads.map((q, i) => `${text(`Quadrant ${q}: `)}${rule(q)} = ${ang(base[i])}`),
        text: `quadrants ${quads.join(', ')}`,
      });
    }
    const off = c + shift;
    const from = k * lo + off, to = k * hi + off;
    const Xs = [];
    for (const b of base) for (let n = Math.floor((from - b) / TAU) - 1; b + n * TAU <= to + EPS; n++) if (b + n * TAU >= from - EPS) Xs.push(b + n * TAU);
    Xs.sort((q, r) => q - r);
    const xs = Xs.map((X) => (X - off) / k);
    answers.push(...xs);
    const plain = Math.abs(k - 1) < 1e-12 && Math.abs(off) < 1e-12;
    const list = (arr) => (arr.length ? arr.map(ang).join(`,${BS}; `) : text('none'));
    const blocks = plain ? [`x = ${color(GREEN, list(xs))}`]
      : [`${ang(from)} ${BS}le ${xArg} ${BS}le ${ang(to)}`, `${xArg} = ${list(Xs)}`, `x = ${color(GREEN, list(xs))}`];
    steps.push({
      title: plain ? 'Angles in the interval' : 'Angles in the interval, then x',
      note: plain ? `Add or subtract full turns and keep the angles inside the interval.` : 'First change the interval to the whole angle, list its values, then solve each one for x.',
      blocks, text: `x = ${xs.map(ang).join(', ')}`,
    });
    return true;
  }

  // ---- reduce q(ss, cc, tt) = 0
  async function reduce(q, depth) {
    if (depth > 4) return false;
    const vars = ['ss', 'cc', 'tt'].filter((v) => uses(q, v));
    if (!vars.length) return true;
    if (vars.length === 1) {
      const u = vars[0];
      q = await positiveLead(q, u);
      const deg = Number(await giac(`degree(${q},${u})`));
      if (!Number.isFinite(deg)) return false;
      const res = (await giac(`solve(${q}=0,${u})`)).trim();
      if (/error/i.test(res)) return false;
      const vals = [];
      for (const r of listItems(res).filter(Boolean)) vals.push(await norm(r.replace(new RegExp(`^${u}=`), '')));
      if (deg > 1) {
        const fac = (await giac(`factor(${q})`)).trim();
        const blocks = [`${await shown(q)} = 0`];
        if (!/error/i.test(fac) && /\*|\^/.test(fac) && fac !== q) blocks.push(`${await shown(fac)} = 0`);
        steps.push({ title: `Solve the equation in ${NAME[u]}`, note: `Treat ${NAME[u]} as the unknown: factorise, or use the formula.`, blocks, text: `${q} = 0` });
      }
      if (!vals.length) { steps.push({ title: 'No real value', blocks: [text(`${NAME[u]} has no real value here: no solution.`)], text: 'no solution' }); return true; }
      steps.push({ title: deg > 1 ? `Values of ${NAME[u]}` : `Make ${NAME[u]} the subject`, blocks: [(await Promise.all(vals.map(async (v) => `${trig(NAME[u])} = ${await texOf(v)}`))).join(`${BS}quad ${text('or')}${BS}quad `)], text: `${NAME[u]} = ${vals.join(' or ')}` });
      for (const v of vals) if (!(await basic(NAME[u], v))) return false;
      return true;
    }
    if (vars.length === 2 && vars.join() === 'ss,cc') {
      const [a, b, d] = await Promise.all([`coeff(coeff(${q},ss,1),cc,0)`, `coeff(coeff(${q},cc,1),ss,0)`, `subst(${q},[ss=0,cc=0])`].map(norm));
      const linear = (await norm(`normal((${q})-((${a})*ss+(${b})*cc+(${d})))`)) === '0';
      if (linear && d === '0') {
        const v = await norm(`-(${b})/(${a})`);
        steps.push({
          title: `Divide both sides by the cosine`,
          note: 'cos cannot be 0 here: if it were, sin would have to be 0 too, and sin² + cos² = 1 forbids that.',
          blocks: [`${await shown(q)} = 0`, `${BS}frac{${trig('sin')}}{${trig('cos')}} = ${await texOf(v)}`, `${trig('tan')} = ${await texOf(v)}`],
          text: `tan = ${v}`,
        });
        return basic('tan', v);
      }
      if (linear) {                                        // a sin A + b cos A = -d  as  R sin(A + phi)
        const flip = Number(await numOf(a)) < 0;
        const [a1, b1, c1] = await Promise.all((flip ? [`-(${a})`, `-(${b})`, d] : [a, b, `-(${d})`]).map(norm));
        const R = await norm(`sqrt((${a1})^2+(${b1})^2)`);
        const phi = Math.atan2(Number(await numOf(b1)), Number(await numOf(a1)));
        const v = await norm(`(${c1})/(${R})`);
        const inner = `${aT} ${phi < 0 ? '-' : '+'} ${ang(Math.abs(phi))}`;
        const [aTx, bTx, cTx, RT] = await Promise.all([a1, b1, c1, R].map((e) => texOf(e)));
        steps.push({
          title: 'Write the left side as  R sin(angle + α)',
          note: 'a sin A + b cos A = R sin(A + α), where R = √(a² + b²) and tan α = b / a.',
          blocks: [`a = ${aTx},${BS}quad b = ${bTx}`, `R = ${RT},${BS}quad ${BS}tan${BS}alpha = ${BS}frac{b}{a} ${BS}Rightarrow ${BS}alpha = ${ang(phi)}`, `${RT} ${BS}sin${BS}left(${inner}${BS}right) = ${cTx}`, `${BS}sin${BS}left(${inner}${BS}right) = ${await texOf(v)}`],
          text: `R=${R}, alpha=${ang(phi)}`,
        });
        return basic('sin', v, phi, inner);
      }
    }
    // a product: each factor can be zero
    const fac = (await giac(`factor(${q})`)).trim();
    if (!/error/i.test(fac)) {
      const factors = [];
      const split = (n) => {
        if (n.t === 'paren' || n.t === 'neg') split(n.x);
        else if (n.t === 'bin' && n.op === '*') { split(n.l); split(n.r); }
        else if (n.t === 'bin' && n.op === '^') split(n.l);
        else { const s = printGiac(n); if (['ss', 'cc', 'tt'].some((v) => uses(s, v))) factors.push(s); }
      };
      split(parseGiac(fac));
      if (factors.length > 1) {
        const each = await Promise.all(factors.map(shown));
        steps.push({ title: 'Factorise', note: 'A product is 0 when one of its factors is 0.', blocks: [`${await shown(fac)} = 0`, each.map((t) => `${t} = 0`).join(`${BS}quad ${text('or')}${BS}quad `)], text: `factors ${factors.join(', ')}` });
        for (const g of factors) if (!(await reduce(g, depth + 1))) return false;
        return true;
      }
    }
    // sin² + cos² = 1 turns it into one ratio
    for (const [gone, kept] of [['cc', 'ss'], ['ss', 'cc']]) {
      if (uses(q, 'tt')) break;
      const r = await norm(`expand(rem(${q},cc^2+ss^2-1,${gone}))`);
      if (!uses(r, gone) && uses(r, kept)) {
        steps.push({ title: `Use  sin² + cos² = 1`, note: `Replace ${NAME[gone]}² so that only ${NAME[kept]} is left.`, blocks: [`${trig(NAME[gone]).replace(`${BS}${NAME[gone]}`, `${BS}${NAME[gone]}^{2}`)} = 1 - ${trig(NAME[kept]).replace(`${BS}${NAME[kept]}`, `${BS}${NAME[kept]}^{2}`)}`, `${await shown(r)} = 0`], text: `${r} = 0` });
        return reduce(r, depth + 1);
      }
    }
    return false;
  }

  const ok = await reduce(await norm(p), 0);
  return ok ? { steps, answers } : null;
}

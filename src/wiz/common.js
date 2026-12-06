// Helpers shared by the step-by-step wizard modules in src/wiz/ and by stepwizards.js.
import { giac, preprocess, angleIsRad } from '../engine.js';
import { norm, texOf } from '../rowopsym.js';
export { norm, texOf, giac };

export const BS = String.fromCharCode(92);
export const GREEN = '#1e8e3e', ORANGE = '#e8590c', BLUE = '#1769c9', GRAY = '#6b7280', PURPLE = '#7b3fc4';
export const color = (c, t) => `${BS}textcolor{${c}}{${t}}`;
export const text = (t) => String(t).split(/([≠≥≤⇒→×·])/).filter((p) => p !== '').map((p) => ({ '≠': BS + 'neq ', '≥': BS + 'ge ', '≤': BS + 'le ', '⇒': BS + 'Rightarrow ', '→': BS + 'to ', '×': BS + 'times ', '·': BS + 'cdot ' }[p] || `${BS}text{${p}}`)).join('');
export const wrap = (t) => (/[+\-]/.test(t) ? `${BS}left(${t}${BS}right)` : t);
export const isRat = (e) => /^-?\d+(\/\d+)?$/.test(e);
export const isZ = (e) => e === '0';
/** the e^x key gives e^(u) / e^u: write it as exp(u) so every wizard meets one form */
export function expForm(s) {
  let out = '', i = 0;
  while (i < s.length) {
    const m = /(^|[^A-Za-z_0-9.])e\^/.exec(s.slice(i));
    if (!m) { out += s.slice(i); break; }
    const at = i + m.index + m[1].length;          // position of the 'e'
    out += s.slice(i, at);
    let j = at + 2, arg;
    if (s[j] === '(') {
      let depth = 0, k = j;
      for (; k < s.length; k++) { if (s[k] === '(') depth++; else if (s[k] === ')' && --depth === 0) break; }
      if (k >= s.length) { out += s.slice(at); break; }          // unbalanced: leave it to the parser
      arg = s.slice(j + 1, k); j = k + 1;
    } else {
      const w = /^-?[A-Za-z0-9.]+/.exec(s.slice(j));
      if (!w) { out += 'e^'; i = at + 2; continue; }
      arg = w[0]; j += w[0].length;
    }
    out += `exp(${expForm(arg)})`; i = j;
  }
  return out;
}
export const E = (s) => expForm(preprocess(String(s)));
export const splitTop = (str) => { const out = []; let d = 0, cur = ''; for (const ch of str) { if ('([{'.includes(ch)) d++; if (')]}'.includes(ch)) d--; if (ch === ',' && d === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
export const listItems = (s) => { const m = String(s).trim().replace(/^list/, ''); return m.startsWith('[') ? splitTop(m.slice(1, -1)).map((x) => x.trim()).filter(Boolean) : [m]; };
export const subTex = (tex, v, by) => tex.replace(new RegExp(`(?<![A-Za-z\\\\])${v}(?![A-Za-z])`, 'g'), `${BS}left(${by}${BS}right)`);
export const FACT = (k) => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
export const badVal = (e) => /undef|inf|error/i.test(e);

/** set when a wizard worked in radians, so that its first step can say so */
export const radiansUsed = { now: false };
/** run fn with Giac in radian mode, then put the user's angle unit back */
let radDepth = 0;                       // nested calls (one wizard using another) must not switch back to degrees early
export async function inRadians(fn) {
  radiansUsed.now = true;
  const was = angleIsRad();
  if (radDepth === 0) await giac('angle_radian(1)');
  radDepth++;
  try { return await fn(); } finally { radDepth--; if (radDepth === 0) await giac(`angle_radian(${was ? 1 : 0})`); }
}
export const degreeOf = async (poly, v = 'x') => (await giac(`degree(${poly},${v})`)).trim();

/** spec helpers */
export const expr = (key, label, placeholder, hint) => ({ key, label, type: 'expr', placeholder, hint });
/** a matrix typed into a grid of natural-input cells; col: true = a single column (vector) */
export const mat = (key, label, o = {}) => ({ key, label, type: 'matrix', rows: o.rows || 2, cols: o.col ? 1 : (o.cols || 2), col: !!o.col, fixed: !!o.fixed, max: o.max || 3, maxCols: o.maxCols, augBy: o.augBy, square: !!o.square, rowsFrom: o.rowsFrom, beside: !!o.beside, hint: o.hint });
/** a 3D vector: a column of three boxes */
export const vec3 = (key, label, hint) => mat(key, label, { rows: 3, col: true, fixed: true, hint });
export const opt = (f) => ({ ...f, optional: true });
export const sel = (key, label, options, value) => ({ key, label, type: 'select', options, value });

/** numbers as LaTeX: column vector, matrix, table */
export const col3 = (c) => `${BS}begin{pmatrix}${c.join(` ${BS}${BS} `)}${BS}end{pmatrix}`;
export const matTexOf = (rows, env = 'pmatrix') => `${BS}begin{${env}}${rows.map((r) => r.join(' & ')).join(` ${BS}${BS} `)}${BS}end{${env}}`;
export const texRows = async (m) => Promise.all(m.map((r) => Promise.all(r.map(texOf))));
export const lines = (arr) => `${BS}begin{aligned}${arr.join(` ${BS}${BS} `)}${BS}end{aligned}`;
export const cases = (title, body) => `${BS}text{${title}}${BS}quad ${body}`;
/** signed sum of LaTeX terms:  a, -b, c  ->  a - b + c */
export const joinTerms = (terms) => terms.map((t, i) => (i === 0 ? t : /^-/.test(t) ? `- ${t.slice(1)}` : `+ ${t}`)).join(' ');
/** a tex number or expression for a Giac string */
export const T = (g) => texOf(g);

/** a decimal to 4 significant figures */
export const sf4 = (n) => { const s = n.toPrecision(4); return s.includes('e') ? String(Number(s)) : s; };
/** " ≈ 0.6667" to put after the exact value of a Giac expression; nothing for whole numbers, decimals, letters, complex */
export const approx4 = async (g) => {
  if (/^\s*-?\d+(\.\d+)?\s*$/.test(String(g))) return '';
  const n = Number(String(await giac(`evalf(${g})`)).split('=').pop());
  return Number.isFinite(n) ? ` ${BS}approx ${sf4(n)}` : '';
};
export const numOf = async (g) => parseFloat(String(await giac(`evalf(${g})`)).split('=').pop());

/** a vector typed as (1,2,3), [1,2,3], a column, or i + 2j − k  ->  its three components (Giac text) */
export async function parseVec(src) {
  let s = String(src).trim();
  if (/^[[(]/.test(s)) {
    let inner = s.slice(1, -1).trim();
    if (/^[[(]/.test(inner)) {            // column vector [[1],[2],[3]]
      const rows = splitTop(inner.replace(/\]\s*,\s*\[/g, '],[')).map((r) => r.trim().replace(/^[[(]|[\])]$/g, ''));
      const parts = rows;
      if (parts.length === 3) return Promise.all(parts.map(norm));
    }
    const parts = splitTop(inner).map((x) => x.trim()).filter(Boolean);
    if (parts.length === 3) return Promise.all(parts.map(norm));
    throw new Error('A 3D vector needs three components, for example (1, 2, 3).');
  }
  // i, j, k notation
  const comp = { i: '0', j: '0', k: '0' };
  const terms = s.replace(/\s+/g, '').split(/(?=[+-])/).filter(Boolean);
  if (!terms.length) throw new Error('Enter a vector, for example (1, 2, 3) or i + 2j − k.');
  for (const t of terms) {
    const m = t.match(/^([+-]?)(.*?)\*?([ijk])$/);
    if (!m) throw new Error('Write the vector as (x, y, z) or as ai + bj + ck.');
    const c = m[2] === '' ? '1' : m[2];
    comp[m[3]] = `(${comp[m[3]]})+${m[1] === '-' ? '-' : ''}(${c})`;
  }
  return Promise.all([comp.i, comp.j, comp.k].map(norm));
}


/** "2x - y + z = 5"  ->  { n: [2, -1, 1], d: 5 }  (Giac text) */
export async function parsePlane(text) {
  const i = String(text).indexOf('=');
  const l = i < 0 ? text : text.slice(0, i), r = i < 0 ? '0' : text.slice(i + 1);
  const e = await norm(`expand((${l})-(${r || '0'}))`);
  const n = await Promise.all(['x', 'y', 'z'].map((v) => norm(`coeff(${e},${v},1)`)));
  const c0 = await norm(`subst(${e},[x,y,z]=[0,0,0])`);
  const rebuilt = `(${n[0]})*x+(${n[1]})*y+(${n[2]})*z+(${c0})`;
  if ((await norm(`normal((${e})-(${rebuilt}))`)) !== '0') throw new Error('The equation must be linear in x, y and z, like 2x − y + z = 5.');
  return { n, d: await norm(`-(${c0})`) };
}


/** a matrix typed as [[1,2],[3,4]] (or a column [1,2,3]) -> rows of normalised Giac text */
export async function parseMat(src) {
  const s = String(src).trim().replace(/^(matrix|list)(?=[[(])/, '');
  const inner = s.replace(/^[[(]/, '').replace(/[\])]$/, '');
  if (!/^\s*[[(]/.test(inner)) {                       // a flat list: a column vector
    const parts = splitTop(inner).map((x) => x.trim()).filter(Boolean);
    if (!parts.length) throw new Error('Enter a matrix such as [[1,2],[3,4]].');
    return Promise.all(parts.map(async (x) => [await norm(x)]));
  }
  const rows = splitTop(inner).map((r) => r.trim().replace(/^[[(]/, '').replace(/[\])]$/, ''));
  const mat = [];
  for (const r of rows) mat.push(await Promise.all(splitTop(r).map((x) => norm(x.trim()))));
  if (!mat.length || mat.some((r) => r.length !== mat[0].length)) throw new Error('Every row of the matrix needs the same number of entries.');
  return mat;
}
export const giacMat = (m) => `[${m.map((r) => `[${r.join(',')}]`).join(',')}]`;
/** matrix with an optional vertical bar before column `bar`, highlighting rows in `hi` */
export const augTex = (texes, bar = -1, hi = []) => {
  const n = texes[0].length;
  const spec = Array.from({ length: n }, (_, j) => (j === bar ? '|c' : 'c')).join('');
  return `${BS}left[${BS}begin{array}{${spec}}${texes.map((r, i) => r.map((t) => (hi.includes(i) ? color(ORANGE, t) : t)).join(' & ')).join(` ${BS}${BS} `)}${BS}end{array}${BS}right]`;
};

/** two-column wizards: a line of the main equation, and a step of side working beside it (see flowInto in stepwiz.js) */
export const mainLine = (title, blocks, link = '', text = title) => ({ lane: 'main', title, blocks, link, text });
export const sideStep = (step) => ({ ...step, lane: 'side', link: step.title });

/** arrange plain steps in two columns: each is side working beside the latest main line. A step may carry
 *  then: { title, blocks, link }  (the main line it produces)  or  isMain: true  (it is itself a main line). */
export const twoColumns = (first, steps) => undot([first, ...steps.flatMap((st) => {
  if (st.isMain) return [mainLine(st.title, st.blocks, st.mainLink || '', st.text)];
  const side = sideStep(st);
  return st.then ? [side, mainLine(st.then.title, st.then.blocks, st.then.link || '', st.text)] : [side];
})]);

/** 2·x is written 2x */
const DOT_X = new RegExp('([0-9]) *' + String.fromCharCode(92, 92) + 'cdot *x(?![A-Za-z])', 'g');
const undot = (steps) => steps.map((st) => ({ ...st, blocks: st.blocks.map((b) => b.replace(DOT_X, '$1x')) }));

/** An exact answer with several logarithms of numbers is written with ONE logarithm, as the mark schemes do:
 *  ln 2 + ln 3 - ln 4 + 2  ->  2 + ln(3/2).  Only logarithms of whole numbers or fractions are combined, and only when
 *  the answer has no letters; anything else is returned unchanged. s is Giac text. */
export async function combineLogs(s) {
  try {
    const src = String(s);
    if ((src.match(/ln\(/g) || []).length < 2 || /[a-zA-Z]/.test(src.replace(/ln|sqrt|pi|exp|e\^/g, ''))) return src;
    const bare = (r) => { const t = String(r).trim(), m = t.match(/^([^=]+)=(.*[0-9][.][0-9].*)$/); return m ? m[1].trim() : t; };       // Giac prints exact=decimal
    const primeExp = (n) => { const m = new Map(); for (let p = 2; n > 1 && p * p <= n; p++) while (n % p === 0) { m.set(p, (m.get(p) || 0) + 1); n /= p; } if (n > 1) m.set(n, (m.get(n) || 0) + 1); return m; };
    const used = new Set();
    // ln(a) or ln(a/b)  ->  sum of (exponent) * Lprime
    const swapped = src.replace(/ln\((\d+)(?:\/(\d+))?\)/g, (_, a, b) => {
      const parts = [];
      for (const [p, e] of primeExp(Number(a))) { used.add(p); parts.push(`${e}*L${p}`); }
      if (b) for (const [p, e] of primeExp(Number(b))) { used.add(p); parts.push(`-${e}*L${p}`); }
      return `(${parts.join('+') || '0'})`;
    });
    if (!used.size || /ln\(/.test(swapped)) return src;
    const ps = [...used].sort((x, y) => x - y);
    const coef = [];
    for (const p of ps) {
      const c = bare(await giac(`normal(diff(${swapped},L${p}))`));
      if (!/^-?\d+(\/\d+)?$/.test(c)) return src;
      const [n, d = 1] = c.split('/').map(Number);
      coef.push([p, n, d]);
    }
    const rest = bare(await giac(`normal(subst(${swapped},[${ps.map((p) => `L${p}`).join(',')}],[${ps.map(() => '0').join(',')}]))`));
    if (/L\d|undef|error/i.test(rest)) return src;
    const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
    let den = 1; for (const [, , d] of coef) den = (den * d) / gcd(den, d);
    const ints = coef.map(([p, n, d]) => [p, (n * den) / d]).filter(([, k]) => k !== 0);        // coefficients times a common denominator
    if (!ints.length) return rest;
    let g = ints.reduce((acc, [, k]) => gcd(acc, k), 0);
    if (ints.every(([, k]) => k < 0)) g = -g;
    let num = 1, dn = 1;
    for (const [p, k] of ints) { const e = k / g; if (e > 0) num *= p ** e; else dn *= p ** -e; }
    if (!Number.isSafeInteger(num) || !Number.isSafeInteger(dn) || num > 1000 || dn > 1000) {
      // too big for one logarithm: at least collect the logarithms of the primes (3 ln 3 - 1/3 ln 2)
      const per = coef.filter(([, n]) => n !== 0);
      if (per.length >= (src.match(/ln\(/g) || []).length) return src;
      const body = per.map(([p, n, d], i) => { const c = d === 1 ? `${Math.abs(n)}` : `(${Math.abs(n)}/${d})`; const t = Math.abs(n) === d ? `ln(${p})` : `${c}*ln(${p})`; return `${n < 0 ? '-' : i ? '+' : ''}${t}`; }).join('');
      return rest === '0' ? body : `${rest}${body.startsWith('-') ? '' : '+'}${body}`;
    }
        const arg = dn === 1 ? `${num}` : `${num}/${dn}`;
    const lnTerm = `ln(${arg})`;
    const ratio = bare(await giac(`normal(${g}/${den})`));                                   // the number in front of the single ln
    const termS = ratio === '1' ? lnTerm : ratio === '-1' ? `-${lnTerm}` : /\//.test(ratio) ? `(${ratio})*${lnTerm}` : `${ratio}*${lnTerm}`;
    return rest === '0' ? termS : termS.startsWith('-') ? `${rest}${termS}` : `${rest}+${termS}`;
  } catch { return String(s); }
}

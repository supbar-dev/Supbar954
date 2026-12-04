// Colour coding for the step-by-step pages: the same symbol has the same colour on every step.
// A wizard is listed here by its id; each entry is  symbol (as it appears in the LaTeX): [colour, meaning].
// paintSteps() colours the symbol wherever it occurs in a step's formulas (not inside \text{...} or already-coloured parts) and,
// on the first step, the value in a given such as  a = 3 .  The legend (only the symbols that really occur) is kept on `steps.legend`.
import { color, ORANGE } from './common.js';
import { DE_PAINT } from './de.js';

const BLUE = '#1769c9', TEAL = '#0e8f8f', PURPLE = '#7b3fc4', AMBER = '#d9731a';

/** the colours of the quadratic wizard (its substituted numbers are coloured in the wizard itself) */
export const Q = { a: BLUE, b: TEAL, c: PURPLE, D: ORANGE };

export const PAINT = {
  quadratic: { a: [Q.a, 'coefficient of x²'], b: [Q.b, 'coefficient of x'], c: [Q.c, 'constant term'], D: [Q.D, 'discriminant'] },
  partial: { A: [BLUE, 'constant A'], B: [TEAL, 'constant B'], C: [PURPLE, 'constant C'] },
  ap: { a: [BLUE, 'first term'], d: [AMBER, 'common difference'], n: [PURPLE, 'number of terms'] },
  gp: { a: [BLUE, 'first term'], r: [AMBER, 'common ratio'], n: [PURPLE, 'number of terms'] },
  twoterms: { a: [BLUE, 'first term'], d: [AMBER, 'common difference'], r: [AMBER, 'common ratio'] },
  binomialint: { a: [BLUE, 'first part'], b: [AMBER, 'second part'], n: [PURPLE, 'power'] },
  composite: { f: [BLUE, 'the function f'], g: [AMBER, 'the function g'] },
  normal: { '\\mu': [BLUE, 'mean'], '\\sigma': [AMBER, 'standard deviation'], z: [PURPLE, 'standard score'] },
  binomial: { n: [BLUE, 'number of trials'], p: [AMBER, 'probability of success'], q: [PURPLE, 'probability of failure'] },
  poisson: { '\\lambda': [BLUE, 'mean rate'] },
  cxpower: { r: [BLUE, 'modulus'], '\\theta': [AMBER, 'argument'], n: [PURPLE, 'power'] },
  cxroots: { r: [BLUE, 'modulus'], '\\theta': [AMBER, 'argument'], n: [PURPLE, 'number of roots'] },
  polarconv: { r: [BLUE, 'distance from the origin'], '\\theta': [AMBER, 'angle'] },
  ...DE_PAINT,
};

const skipGroup = (t, j) => {                     // t[j] is "{": the index just after its closing "}", or -1
  if (t[j] !== '{') return -1;
  let d = 0;
  for (let k = j; k < t.length; k++) { if (t[k] === '{') d++; else if (t[k] === '}' && --d === 0) return k + 1; }
  return -1;
};
/** split LaTeX into [{ s, free }]: the commands that hold words or colours are protected */
const split = (tex) => {
  const out = [], re = /\\(textcolor|text|mathrm|operatorname|phantom|begin\{array\}|begin|end)(?![A-Za-z])/g;   // begin{array}{cc|c}: the c's are columns, not symbols
  let last = 0, m;
  while ((m = re.exec(tex))) {
    let j = m.index + m[0].length;
    if (m[1] === 'textcolor') { j = skipGroup(tex, j); if (j < 0) break; }
    const end = skipGroup(tex, j);
    if (end < 0) break;
    if (m.index > last) out.push({ s: tex.slice(last, m.index), free: true });
    out.push({ s: tex.slice(m.index, end), free: false });
    last = end; re.lastIndex = end;
  }
  if (last < tex.length) out.push({ s: tex.slice(last), free: true });
  return out;
};
const esc = (t) => t.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');

/** a given such as  a = 3  in a free piece: colour the value (up to the next top-level comma / \quad / line end) */
const paintGivens = (s, map) => {
  for (const tok of Object.keys(map)) {
    const re = new RegExp(`(?<![A-Za-z\\\\])${esc(tok)}(?:\\([a-z]\\))?\\s*=\\s*`, 'g');
    let out = '', last = 0, m;
    while ((m = re.exec(s))) {
      const start = m.index + m[0].length;
      let k = start, d = 0;
      for (; k < s.length; k++) {
        const ch = s[k];
        if (ch === '{') d++; else if (ch === '}') d--;
        if (d === 0 && (ch === ',' || ch === '&' || s.startsWith('\\quad', k) || s.startsWith('\\\\', k))) break;
        if (d < 0) break;
      }
      const value = s.slice(start, k).trim();
      if (!value) continue;
      out += s.slice(last, start) + color(map[tok][0], value);
      last = k; re.lastIndex = k;
    }
    s = out + s.slice(last);
  }
  return s;
};

export function paintSteps(steps, map) {
  if (!map) return steps;
  const toks = Object.keys(map).sort((a, b) => b.length - a.length);
  const used = new Set();
  const letters = toks.filter((t) => /^[A-Za-z]$/.test(t)), cmds = toks.filter((t) => t.startsWith('\\'));
  // a run of letters that are all symbols of this wizard (4ac, ar^{n-1}): every letter gets its own colour; words (sin, dx) are left alone
  const runRx = /(?<![A-Za-z\\])[A-Za-z]+(?![A-Za-z])/g;
  const cmdRx = cmds.length ? new RegExp(`(${cmds.map(esc).join('|')})(?![A-Za-z])`, 'g') : null;
  const paintFree = (s) => {
    let t = s.replace(runRx, (run) => (run.split('').every((c) => letters.includes(c)) ? run.split('').map((c) => { used.add(c); return color(map[c][0], c); }).join('') : run));
    if (cmdRx) t = t.replace(cmdRx, (m, c) => { used.add(c); return color(map[c][0], c); });
    return t;
  };
  const paint = (tex, givens) => {
    let t = tex;
    if (givens) t = split(t).map((p) => (p.free ? paintGivens(p.s, map) : p.s)).join('');
    return split(t).map((p) => (p.free ? paintFree(p.s) : p.s)).join('');
  };
  const out = steps.map((st, i) => ({ ...st, blocks: st.blocks.map((b) => paint(b, i === 0)) }));
  out.legend = toks.filter((t) => used.has(t)).map((t) => ({ tok: t, colour: map[t][0], meaning: map[t][1] }));
  return out;
}
export const pc = (map, tok, tex) => color(map[tok], tex);

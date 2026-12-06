// Every wizard's working passes through here: no coefficient 1, no power 1 on a letter, no "x^0" labels,
// and no side of a chain of equals written twice. Real 1s (limits, matrix entries, 2^1, f(1)) are left alone.

const FUNCS = '(?:sin|cos|tan|sec|cot|ln|log|sqrt|theta|pi|lambda|mu)(?![a-zA-Z])';
// a 1 standing at the start of a term, written in front of a letter, a function or a bracket
const START = String.raw`(^|[=+\-({\[&|]|\\left\s*[(\[]|\\approx|\\Rightarrow)(\s*)`;
const ONE = new RegExp(`${START}1\\s*(?:\\\\[,;]\\s*)?(?:\\\\cdot\\s*(?=[(a-zA-Z\\\\])|(?=\\\\${FUNCS}|\\\\left\\s*\\(|\\(|[a-ce-zA-Z](?![a-zA-Z])))`, 'g');

/** the sides of a chain of equals, split only outside brackets and braces */
function sides(s) {
  const out = ['']; let d = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if ('{(['.includes(c)) d++; else if ('})]'.includes(c)) d--;
    if (c === '=' && d === 0) out.push(''); else out[out.length - 1] += c;
  }
  return out;
}
const bare = (s) => s.replace(/\\textcolor\{#\w+\}/g, '').replace(/[\s{}]/g, '');

export function noOnes(tex) {
  if (typeof tex !== 'string') return tex;
  let s = tex
    .replace(/\\text\{coefficient of \}\s*x\^\{0\}/g, '\\text{constant term}')
    .replace(/\\text\{the \}\s*x\^\{0\}\s*\\text\{ terms:\}/g, '\\text{the constant terms:}');
  const kept = [];                                     // words are not mathematics: set them aside
  s = s.replace(/\\text\{[^{}]*\}/g, (m) => `\u0001${kept.push(m) - 1}\u0002`);
  s = s.replace(/\\frac\{1\}\{1\}(?=\s*[a-z(])/g, '1');
  // - ( -a/b )  is  + a/b
  s = s.replace(/-\s*\\left\(\s*\\frac\{-((?:[^{}]|\{[^{}]*\})+)\}\{(\d+)\}\s*\\right\)\s*(?:\\cdot)?/g, '+ \\frac{$1}{$2}');
  s = s.replace(ONE, '$1$2');
  s = s.replace(/((?<![a-zA-Z])d[uvx]\}?\s*&?=\s*(?:\\textcolor\{#\w+\}\{)?)1\s*(?:\\,)?\s*(?=d[xtuv])/g, '$1');      // du = 1 dx
  s = s.replace(/(?<![\\a-zA-Z])([xytuz])\s*\\cdot\s*1(?![\d.^!/])/g, '$1');
  s = s.replace(/((?<![\\a-zA-Z])[xytuz]|\\right\)|\))\^(?:\{1\}|1(?![\d./]))/g, '$1');
  if (!/\\begin/.test(s)) {
    const p = sides(s);
    if (p.length > 2) s = p.filter((x, i) => i === p.length - 1 || bare(x) !== bare(p[i + 1])).join('=');
  }
  return s.replace(/\u0001(\d+)\u0002/g, (m, i) => kept[Number(i)]);
}

/** tidy the working in place (the list of steps also carries answers, which must stay) */
export function tidySteps(steps) {
  const walk = (st) => {
    if (!st) return;
    if (st.blocks) st.blocks = st.blocks.map(noOnes);
    if (st.stages) st.stages = st.stages.map((blocks) => blocks.map(noOnes));
    if (st.goal) st.goal = noOnes(st.goal);
    if (st.then) walk(st.then);
  };
  (steps || []).forEach(walk);
  return steps;
}

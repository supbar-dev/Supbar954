// Break a long line of maths into several lines, as it is written by hand: every "=" (or "⇒") starts a new line, lined up
// under one another, and every term added or subtracted at the outer level gets its own line below that.
// Nothing inside brackets, braces, fractions or colour groups is broken. Returns null when there is nowhere to break.

const RELATIONS = ['=', '\\approx', '\\Rightarrow'];

export function breakTex(tex) {
  if (/\\begin\{|\\\\|&|\\text\{/.test(tex)) return null;            // already laid out, or a sentence
  const cuts = [];                                                  // { at, relation }
  let depth = 0, prev = '';                                         // prev: the last thing that was not a space
  for (let i = 0; i < tex.length; i++) {
    const ch = tex[i];
    if (ch === '\\') {
      const word = /^\\([A-Za-z]+|.)/.exec(tex.slice(i))[0];
      if (word === '\\left' || word === '\\right') {
        depth += word === '\\left' ? 1 : -1;
        const delim = /^\s*(\\[A-Za-z]+|\\.|.)/.exec(tex.slice(i + word.length));
        i += word.length + (delim ? delim[0].length : 0) - 1;
        prev = word === '\\left' ? '(' : ')';
        continue;
      }
      if (depth === 0 && RELATIONS.includes(word)) { cuts.push({ at: i, relation: true }); prev = '='; }
      else if (!['\\,', '\\;', '\\quad', '\\qquad', '\\ '].includes(word)) prev = ['\\cdot', '\\times', '\\int', '\\pm'].includes(word) ? '(' : word;
      i += word.length - 1;
      continue;
    }
    if (ch === '{' || ch === '(' || ch === '[') { depth++; prev = '('; continue; }
    if (ch === '}' || ch === ')' || ch === ']') { depth--; prev = ')'; continue; }
    if (/\s/.test(ch)) continue;
    if (depth === 0) {
      if (ch === '=') cuts.push({ at: i, relation: true });
      else if ((ch === '+' || ch === '-') && !['', '=', '(', '+', '-', '^', '_'].includes(prev)) cuts.push({ at: i, relation: false });
    }
    prev = ch;
  }
  if (!cuts.length) return null;
  const parts = cuts.map((c, k) => ({ relation: c.relation, tex: tex.slice(c.at, k + 1 < cuts.length ? cuts[k + 1].at : tex.length).trim() }));
  const head = tex.slice(0, cuts[0].at).trim();
  const rows = [];
  let first = head;
  // the left-hand side keeps the first relation beside it
  if (parts[0].relation) { rows.push(`${head} &${parts[0].tex}`); parts.shift(); first = null; }
  if (first !== null) rows.push(`&${first}`);
  for (const p of parts) rows.push(p.relation ? `&${p.tex}` : `&\\qquad ${p.tex}`);
  return rows.length > 1 ? `\\begin{aligned}${rows.join(' \\\\[6pt] ')}\\end{aligned}` : null;
}

// Signs written as by hand. Programs that join pieces of working produce "+ -2" and "- -2"; on the board that is
// "- 2", and "- (-2)" where the substitution should still be seen. Only on screen: the stored maths is untouched.

// the end of the {...} group that starts at s[i], or -1
function groupEnd(s, i) {
  if (s[i] !== '{') return -1;
  for (let d = 0, k = i; k < s.length; k++) {
    if (s[k] === '\\') k++;
    else if (s[k] === '{') d++;
    else if (s[k] === '}' && --d === 0) return k + 1;
  }
  return -1;
}
// no + or - outside brackets: the whole numerator takes one sign
function oneTerm(s) {
  let d = 0;
  for (let k = 0; k < s.length; k++) {
    if ('{(['.includes(s[k])) d++;
    else if ('})]'.includes(s[k])) d--;
    else if (!d && (s[k] === '+' || s[k] === '-' || s.startsWith('\\pm', k))) return false;
  }
  return true;
}
/** a fraction at s[i] whose numerator is one negative term: { end, positive } */
function negFrac(s, i) {
  const head = /^\\[dt]?frac\s*/.exec(s.slice(i));
  if (!head) return null;
  const n0 = i + head[0].length, n1 = groupEnd(s, n0), d1 = n1 < 0 ? -1 : groupEnd(s, n1);
  if (d1 < 0) return null;
  const num = s.slice(n0 + 1, n1 - 1).trim();
  if (!num.startsWith('-') || !oneTerm(num.slice(1))) return null;
  return { end: d1, positive: `${head[0]}{${num.slice(1).trim()}}${s.slice(n1, d1)}` };
}
const NUMBER = /^\d+(?:\.\d+)?(?:\^(?:\d|\{[^{}]*\}))?/;

function tidy(s) {
  let out = '';
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if ((c !== '+' && c !== '-') || /[\^_]\s*$/.test(out)) { out += c; i++; continue; }
    let j = i + 1;
    while (s[j] === ' ') j++;
    if (c === '+') {
      if (s[j] === '-' && s[j + 1] !== '-') {                      // + -a  ->  - a   (and -1X -> -X)
        out += '- ';
        i = j + 1;
        while (s[i] === ' ') i++;
        if (s[i] === '1' && /[A-Za-z]/.test(s[i + 1] || '')) i++;
        continue;
      }
      const f = negFrac(s, j);                                     // + (-1)/2  ->  - 1/2
      if (f) { out += `- ${tidy(f.positive)}`; i = f.end; continue; }
    } else if (s[j] === '-') {                                     // - -2  ->  - (-2)
      const num = NUMBER.exec(s.slice(j + 1).replace(/^ +/, ''));
      if (num) {
        i = s.indexOf(num[0], j + 1) + num[0].length;
        out += `- \\left(-${num[0]}\\right)`;
        if (/^\s*\d/.test(s.slice(i))) out += '\\cdot ';
        continue;
      }
    } else {
      const f = negFrac(s, j);                                     // - (-1)/10  ->  - ((-1)/10)
      if (f) { out += `- \\left(${s.slice(j, f.end)}\\right)`; i = f.end; continue; }
    }
    out += c; i++;
  }
  return out;
}

/** words inside \text{...} are left alone */
export const tidySigns = (tex) => String(tex).split(/(\\text(?:rm|bf|it)?\{[^{}]*\})/).map((part, k) => (k % 2 ? part : tidy(part))).join('');

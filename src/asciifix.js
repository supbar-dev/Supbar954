// Text values (examples, presets, the e.g. lines) as MathLive's ascii-math reader should be given them.

/** the position just after the bracket that closes the one opened before `from`, or 0 if it is never closed */
const closing = (s, from) => {
  let j = from, d = 1;
  while (j < s.length && d > 0) { if (s[j] === '(') d++; else if (s[j] === ')') d--; j++; }
  return d === 0 ? j : 0;
};

// The ascii-math reader turns  ln(x)/x  into  ln of the fraction x/x,  and  1/sqrt(x)  into  1/s followed by qrt(x).
// Wrap a function call that comes before or after a "/" in brackets:  (ln(x))/x,  1/(sqrt(x))
/** 2*x is written 2x, (a)*(b) is written (a)(b); not after a / or ^, where joining would change the meaning */
const byHand = (s) => s.replace(/(?<![A-Za-z0-9_.^\/])(\d+(?:\.\d+)?)\s*\*\s*(?=[A-Za-z(])/g, '$1').replace(/\)\s*\*\s*(?=\()/g, ')');

const brackets = (str) => {
  let s = String(str).replace(/(?<![A-Za-z0-9_])log10\(/g, 'log_10(');            // log10(x) is read as log 10 times x otherwise
  // a power in a denominator: 2/x^2 is read as (2/x)^2 otherwise, so bracket it: 2/(x^2)
  s = s.replace(/\/\s*([A-Za-z0-9_.]+\^(?:[-+]?[A-Za-z0-9_.]+|\([^()]*\)))/g, '/($1)').replace(/\/\s*(\([^()]*\)\^(?:[-+]?[A-Za-z0-9_.]+|\([^()]*\)))/g, '/($1)');
  let out = '', i = 0;
  while (i < s.length) {
    // exp(u) is shown the way it is written by hand: e to the power u
    if (s.startsWith('exp(', i) && (i === 0 || !/[A-Za-z_]/.test(s[i - 1]))) {
      const j = closing(s, i + 4);
      if (j) {
        let power = `e^(${brackets(s.slice(i + 4, j - 1))})`;
        if (/^\s*[\^\/]/.test(s.slice(j)) || /\/\s*$/.test(out)) power = `(${power})`;
        out += (/[0-9]$/.test(out) ? '*' : '') + power;
        i = j; continue;
      }
    }
    const m = /^[A-Za-z]+\(/.exec(s.slice(i));
    if (m && (i === 0 || !/[A-Za-z0-9_]/.test(s[i - 1]))) {
      const j = closing(s, i + m[0].length);
      if (j) {
        const call = m[0] + brackets(s.slice(i + m[0].length, j - 1)) + ')';
        out += /^\s*\//.test(s.slice(j)) || /\/\s*$/.test(out) ? `(${call})` : call;       // a call before "/" (numerator) or after it (denominator)
        i = j; continue;
      }
    }
    out += s[i]; i++;
  }
  return out;
};

export const asciiFix = (str) => byHand(brackets(str));

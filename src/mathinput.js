// Bridges the on-screen keypad (which speaks Giac-style text templates such as
// "diff(|,x)", where | marks the caret) to the MathLive 2D editor.
// No backslash is written literally here: BS is used.

import { convertAsciiMathToLatex } from 'mathlive';

const BS = String.fromCharCode(92);
const b = (s) => s.split('@').join(BS); // '@' stands for a backslash in the templates below

// templates that map to real 2D structures
const STRUCT = {
  'sqrt(|)': b('@sqrt{#?}'),
  'abs(|)': b('@left|#?@right|'),
  'exp(|)': 'e^{#?}',                                   // the e^x key: a real exponent, not "exp( )"
  'sin^2(|)': b('@sin^{2}@left(#?@right)'),              // written the way a paper writes it
  'cos^2(|)': b('@cos^{2}@left(#?@right)'),
  'tan^2(|)': b('@tan^{2}@left(#?@right)'),
  'asin(|)': b('@sin^{-1}@left(#?@right)'),
  'acos(|)': b('@cos^{-1}@left(#?@right)'),
  'atan(|)': b('@tan^{-1}@left(#?@right)'),
  'logb(|,)': b('@log_{#?}@left(#?@right)'),             // log base b of x
  'diff(|,x)': b('@frac{@mathrm{d}}{@mathrm{d}x}@left(#?@right)'),
  'diff(|,x,2)': b('@frac{@mathrm{d}^{2}}{@mathrm{d}x^{2}}@left(#?@right)'),
  'integrate(|,x)': b('@int #?@,@mathrm{d}x'),
  'integrate(|,x,a,b)': b('@int_{#?}^{#?}#?@,@mathrm{d}x'),
  'sum(|,k,1,n)': b('@sum_{k=1}^{n}@left(#?@right)'),
  'product(|,k,1,n)': b('@prod_{k=1}^{n}@left(#?@right)'),
  'limit(|,x,0)': b('@lim_{x@to 0}@left(#?@right)'),
  'limit(|,x,inf)': b('@lim_{x@to @infty}@left(#?@right)'),
  '[|]': b('@left[#?@right]'),
  '[[|,],[,]]': b('@begin{pmatrix}#?&#?@@#?&#?@end{pmatrix}'),
  '[[|,,],[,,],[,,]]': b('@begin{pmatrix}#?&#?&#?@@#?&#?&#?@@#?&#?&#?@end{pmatrix}'),
  'π': b('@pi '), '∞': b('@infty '), 'ans': b('@mathrm{ans}'),
};

const LATEX_FUNCS = new Set(['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'sinh', 'cosh', 'tanh', 'ln', 'log', 'exp', 'min', 'max', 'det', 'gcd', 'lcm', 'arg']);
const ALIAS = { asin: 'arcsin', acos: 'arccos', atan: 'arctan', log10: 'log' };

function splitTop(str) {
  const out = []; let depth = 0, cur = '';
  for (const ch of str) {
    if ('([{'.includes(ch)) depth++;
    if (')]}'.includes(ch)) depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out;
}

function argTex(s) {
  if (s === '') return '#?';
  let o = '';
  for (const ch of s) {
    if (ch === '|') o += '#?';
    else if (ch === '[') o += BS + 'left[';
    else if (ch === ']') o += BS + 'right]';
    else if (ch === '*') o += BS + 'cdot ';
    else o += ch;
  }
  return o;
}

// "factor(|)" / "solve(|,x)" / "nCr(|,)"  ->  LaTeX with placeholders
export function templateToTex(ins) {
  if (STRUCT[ins]) return STRUCT[ins];
  const m = ins.match(/^([A-Za-z][A-Za-z0-9]*)[(](.*)[)]$/);
  if (!m || !ins.includes('|')) return null;
  const name = ALIAS[m[1]] || m[1];
  const head = LATEX_FUNCS.has(name) ? BS + name : BS + 'operatorname{' + m[1] + '}';
  const args = splitTop(m[2]).map(argTex);
  return head + BS + 'left(' + args.join(',') + BS + 'right)';
}

/** Press a key on a math-field. `ins` is a keypad token or template. */
export function mathPress(mf, ins) {
  mf.focus();
  switch (ins) {
    case 'BACK': return mf.executeCommand('deleteBackward');
    case 'LEFT': return mf.executeCommand('moveToPreviousChar');
    case 'RIGHT': return mf.executeCommand('moveToNextChar');
    case 'HOME': return mf.executeCommand('moveToMathfieldStart');
    case 'END': return mf.executeCommand('moveToMathfieldEnd');
    case 'CLEAR': return mf.setValue('');
    case '/': return mf.insert(BS + 'frac{#@}{#?}', { focus: true, feedback: false }); // previous term becomes the numerator
    case '^': return mf.executeCommand(['typedText', '^']);
    case 'POW2': case 'POW3': {                          // squares what is before the caret; with nothing there, x
      const before = mf.position ? mf.getValue(mf.position - 1, mf.position, 'latex').trim() : '';
      const bare = !before || /^([-+=<>,(]|\\(cdot|times|le|ge|leq|geq))$/.test(before);
      return mf.insert((bare ? 'x' : '') + `^{${ins.slice(-1)}}`, { selectionMode: 'after', focus: true, feedback: false });
    }
    case 'DYDX': return mf.insert(BS + 'frac{dy}{dx}', { focus: true, feedback: false });      // the derivative symbol of the DE wizards
    case '^2': return mf.insert('^{2}', { selectionMode: 'after', focus: true, feedback: false });
    case '*': return mf.insert(BS + 'cdot ');
    case '!': return mf.executeCommand(['typedText', '!']);
    case '|!': return mf.executeCommand(['typedText', '!']);
  }
  const tex = templateToTex(ins);
  if (tex) return mf.insert(tex, { focus: true, feedback: false });
  // formula templates such as "a*r^(n-1)" or "|:=": let MathLive parse them as ASCII math
  // so exponents and fractions come out as proper 2D structures
  if (ins.length > 1 && /[*^/]/.test(ins)) {
    // "|" (caret slot) becomes the letter Q during conversion, then a MathLive placeholder
    const tex = convertAsciiMathToLatex(ins.replace('|', ins.includes('|') ? 'Q' : '')).split('Q').join('#?');
    mf.insert(tex, { focus: true, feedback: false });
    return;
  }
  // plain characters (digits, letters, operators, brackets...)
  for (const ch of ins.replace('|', '')) mf.executeCommand(['typedText', ch]);
}

/** Paste a result given in Giac text (e.g. "2*x^2+3*x", "5/6") into the editor. */
export function pasteResult(mf, text) {
  mf.focus();
  let tex = null;
  try { tex = convertAsciiMathToLatex(text); } catch {}
  if (tex) mf.insert(tex, { focus: true, feedback: false });
  else for (const ch of text) mf.executeCommand(['typedText', ch]);
}

// The rows of buttons above the keypad (STPM954): the operations used most, the usual variables and
// constants, and the copy / text-size buttons.
//
//   buildPanels(box, api)
//   api: press(token) getItem() getAll() zoom(delta)
const BS = String.fromCharCode(92);

// short labels for the 18 syllabus topics (tree order: Term 1, 2, 3)
export const SHORT = ['Func', 'Seq', 'Mtrx', 'Cplx', 'Geom', 'Vect', 'Lmt', 'Diff', 'Intg', 'DE', 'Mac', 'Num', 'Prob', 'Disc', 'Cont', 'Samp', 'Hyp', 'Reg'];

// power, root, modulus and inequality signs; then the variables and constants
const OPS = [['xⁿ', '^'], ['x²', '^2'], ['√', 'sqrt(|)'], ['|x|', 'abs(|)'], ['<', '<'], ['>', '>'], ['≤', '≤'], ['≥', '≥']];
const VARS = ['x', 'y', 'z', 'π', 'e', 'i'];

const texOf = (it) => it.latex || it.input || '';

export function buildPanels(box, api) {
  function btn(label, fn, title) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'xb'; b.textContent = label;
    if (title) b.title = title;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });
    return b;
  }
  const grid = (cls) => { const r = document.createElement('div'); r.className = 'xrow bigsym ' + cls; return r; };

  const ops = grid('ops8');
  for (const [l, i] of OPS) ops.append(btn(l, () => api.press(i)));
  const vars = grid('vars6');
  for (const v of VARS) vars.append(btn(v, () => api.press(v)));

  const copyRow = document.createElement('div'); copyRow.className = 'xrow wrap copyrow';
  const note = document.createElement('span'); note.className = 'xnote';
  let timer = 0;
  const say = (m) => { note.textContent = m; clearTimeout(timer); timer = setTimeout(() => { note.textContent = ''; }, 1800); };
  const copy = async (s, what) => {
    if (!s) return say('Nothing to copy yet');
    try { await navigator.clipboard.writeText(s); say(what + ' copied'); } catch { say('Copy blocked by the browser'); }
  };
  copyRow.append(
    btn('A−', () => api.zoom(-0.1), 'Smaller text'),
    btn('A+', () => api.zoom(0.1), 'Larger text'),
    btn('Answer', () => { const it = api.getItem(); copy(it && !it.err ? it.text : '', 'Answer'); }, 'Copy the answer as plain text'),
    btn('Answer LaTeX', () => { const it = api.getItem(); copy(it && !it.err ? it.tex : '', 'LaTeX'); }, 'Copy the answer as LaTeX'),
    btn('Line LaTeX', () => { const it = api.getItem(); copy(it && !it.err ? `${texOf(it)} = ${it.tex}` : '', 'Line'); }, 'Copy "question = answer" as LaTeX'),
    btn('All LaTeX', () => {
      const all = api.getAll().filter((it) => !it.err);
      copy(all.length ? BS + 'begin{aligned}\n' + all.map((it) => `${texOf(it)} &= ${it.tex}`).join(' ' + BS + BS + '\n') + '\n' + BS + 'end{aligned}' : '', 'History');
    }, 'Copy the whole history as one aligned LaTeX block'),
    note,
  );

  const body = document.createElement('div'); body.className = 'xbody';
  body.append(ops, vars, copyRow);
  box.innerHTML = '';
  box.append(body);
}

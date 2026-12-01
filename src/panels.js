// Extra button panels shown above the keypad on wide screens. Each panel can be
// switched on/off from the tab strip; the choice is remembered.
//
//   buildPanels(box, api)
//   api: press(token) syllabus() openTopic(term, topic) getItem() getAll() zoom(delta) proxy(id)
const BS = String.fromCharCode(92);

// short labels for the 18 syllabus topics (tree order: Term 1, 2, 3)
export const SHORT = ['Func', 'Seq', 'Mtrx', 'Cplx', 'Geom', 'Vect', 'Lmt', 'Diff', 'Intg', 'DE', 'Mac', 'Num', 'Prob', 'Disc', 'Cont', 'Samp', 'Hyp', 'Reg'];
const TERMS = ['Term 1', 'Term 2', 'Term 3'];

// STPM954 shows these two rows permanently in the free space above the keys:
// the operations used most (power, root, modulus, inequality signs) and the usual variables and constants
const STPM_OPS = [['xⁿ', '^'], ['x²', '^2'], ['√', 'sqrt(|)'], ['|x|', 'abs(|)'], ['<', '<'], ['>', '>'], ['≤', '≤'], ['≥', '≥']];
const STPM_VARS = ['x', 'y', 'z', 'π', 'e', 'i'];

const VARS = ['a', 'b', 'c', 'n', 't', 'x', 'y', '→', ':='];

const texOf = (it) => it.latex || it.input || '';

export function buildPanels(box, api) {
  function btn(label, fn, title) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'xb'; b.textContent = label;
    if (title) b.title = title;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); });
    return b;
  }
  const rowOf = (cls) => { const r = document.createElement('div'); r.className = 'xrow ' + cls; return r; };

  const PANELS = [
    { id: 'symbols', name: 'Symbols', build(el) {
      const big = rowOf('wrap bigsym');
      for (const [l, i] of STPM_OPS) big.append(btn(l, () => api.press(i)));
      const vr = rowOf('wrap bigsym vars6');
      for (const v of STPM_VARS) vr.append(btn(v, () => api.press(v)));
      el.append(big, vr);
    } },
    { id: 'copy', name: 'Copy', build(el) {
      const row = rowOf('wrap');
      const note = document.createElement('span'); note.className = 'xnote';
      let timer = 0;
      const say = (m) => { note.textContent = m; clearTimeout(timer); timer = setTimeout(() => { note.textContent = ''; }, 1800); };
      const copy = async (s, what) => {
        if (!s) return say('Nothing to copy yet');
        try { await navigator.clipboard.writeText(s); say(what + ' copied'); } catch { say('Copy blocked by the browser'); }
      };
      const zm = [btn('A−', () => api.zoom(-0.1), 'Smaller text'), btn('A+', () => api.zoom(0.1), 'Larger text')];
      zm.forEach((b) => b.classList.add('stpmonly'));
      row.append(
        ...zm,
        btn('Answer', () => { const it = api.getItem(); copy(it && !it.err ? it.text : '', 'Answer'); }, 'Copy the answer as plain text'),
        btn('Answer LaTeX', () => { const it = api.getItem(); copy(it && !it.err ? it.tex : '', 'LaTeX'); }, 'Copy the answer as LaTeX'),
        btn('Line LaTeX', () => { const it = api.getItem(); copy(it && !it.err ? `${texOf(it)} = ${it.tex}` : '', 'Line'); }, 'Copy "question = answer" as LaTeX'),
        btn('All LaTeX', () => {
          const all = api.getAll().filter((it) => !it.err);
          copy(all.length ? BS + 'begin{aligned}\n' + all.map((it) => `${texOf(it)} &= ${it.tex}`).join(' ' + BS + BS + '\n') + '\n' + BS + 'end{aligned}' : '', 'History');
        }, 'Copy the whole history as one aligned LaTeX block'),
        note,
      );
      el.append(row);
    } },
    { id: 'mtools', name: 'Matrix tools', always: true, build(el) {
      const row = rowOf('wrap');
      row.append(btn('Row ops', () => api.rowops(), 'Matrix row operations, step by step'), btn('Row ops (letters)', () => api.rowopsSym(), 'Row operations where entries can contain variables'), btn('Adjoint', () => api.adjoint(), 'Adjoint of a matrix, step by step'), btn('Det', () => api.determinant(), 'Determinant of a matrix, step by step'), btn('Explore 3D', () => api.explore(), 'Lines and planes on one 3D graph'));
      el.append(row);
    } },
    { id: 'class', name: 'Class', build(el) {
      const row = rowOf('wrap');
      row.append(btn('A−', () => api.zoom(-0.1), 'Smaller text'), btn('A+', () => api.zoom(0.1), 'Larger text'));
      const wz = btn('', () => { api.toggleWizard(); wsync(); }, 'Input wizard: ask for vectors, matrices and limits in a form');
      const wsync = () => { wz.textContent = 'Wizard ' + (api.wizard() ? 'on' : 'off'); wz.classList.toggle('off', !api.wizard()); };
      wsync(); row.append(wz);
      for (const [id, tip] of [['angle', 'Deg / Rad'], ['mode', 'Exact / Approx'], ['theme', 'Dark / Light'], ['profile', 'Menu style'], ['keylayout', 'Key layout']]) {
        const sync = () => { b.textContent = document.getElementById(id)?.textContent || id; };
        const b = btn('', () => { api.proxy(id); setTimeout(sync, 60); }, tip);
        sync(); row.append(b);
      }
      el.append(row);
    } },
    { id: 'vars', name: 'Vars', build(el) {
      const row = rowOf('wrap');
      for (const v of VARS) row.append(btn(v, () => api.press(v)));
      el.append(row);
    } },
  ];

  let on = { copy: true };   // the second key block now carries topics and symbols; switch panels on if wanted
  try { const s = JSON.parse(localStorage.getItem('cas-panels') || 'null'); if (s && typeof s === 'object') on = s; } catch {}

  const bar = document.createElement('div'); bar.className = 'xbar';
  const body = document.createElement('div'); body.className = 'xbody';
  box.append(bar, body);

  function draw() {
    bar.innerHTML = ''; body.innerHTML = '';
    for (const p of PANELS) {
      const t = document.createElement('button');
      t.type = 'button'; t.className = 'xtab' + (on[p.id] ? ' on' : ''); t.textContent = p.name; t.dataset.p = p.id;
      t.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        on[p.id] = !on[p.id];
        try { localStorage.setItem('cas-panels', JSON.stringify(on)); } catch {}
        draw();
        box.dispatchEvent(new Event('panelschange'));
      });
      if (!p.always) bar.append(t);
      if (on[p.id] || p.always || p.id === 'symbols' || p.id === 'copy') { const sec = document.createElement('div'); sec.className = 'xsec'; sec.dataset.p = p.id; if (!on[p.id] && !p.always) sec.dataset.auto = '1'; p.build(sec); body.append(sec); }
    }
  }
  draw();
}

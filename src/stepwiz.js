// Generic step-by-step wizard used for the STPM 954 menu: every answer comes with its working.
//
// A wizard is a spec (see stepwizards.js):
//   { title, fields: [{ key, label, type: 'expr' | 'select', placeholder?, hint?, options?, value? }],
//     example: { key: value, ... },
//     build: async (values, h) => [ { title, note?, blocks: [latex...], text, tex } ... ] }
// An interactive wizard gives `work` instead of `build` (see wiz/rowopswiz.js): the entry form is the same, and
//     work: async (values, redraw) => { log: [{ label }], render(body, docked), next(), auto(), undo(), random(), enter() }
//
// The dialog asks for the fields, runs build(), then shows one step at a time (Back / Next / Show all /
// Restart / Edit). It shares the #rowops frame with the matrix wizards.
//
//   createStepWiz(box, { onClose() }) -> { open(spec), close(), isOpen(), key(token) }
import { withLinks } from './wiz/links.js';
import { PAINT, paintSteps } from './wiz/paint.js';
import katex from 'katex';
import { breakTex } from './breaktex.js';
import { latexToGiac } from './latex.js';
import { asciiFix, watchExp } from './asciifix.js';
import { noDot } from './nodot.js';
import { tidySigns } from './signs.js';
import { radiansUsed } from './wiz/common.js';
import { isUserFunction } from './engine.js';
import { guardMathfield } from './touch.js';
import { splitTop } from './wiz/common.js';

const BS = String.fromCharCode(92);
// how a line of working is written on screen (what the teacher typed, on the question sheet, is left as typed)
const shownTex = (t) => noDot(tidySigns(t));

/** steps that only check the answer are not shown. A failed check still is, as a warning. Not answer checks, so kept:
 *  matrix sizes and the left and right limits ("Check the sizes", "Check from the left and from the right"). */
export const isAnswerCheck = (s) => {
  if (!/^Check(?! the sizes| from the left)/.test(s.title)) return false;
  return !/did not agree|check failed|a check failed/.test([s.text || '', s.note || '', ...(s.blocks || [])].join(' '));
};

export function createStepWiz(box, { onClose = () => {}, dock = null, docked = () => false, onStage = () => {}, zoom = () => {} }) {
  let stage = null;               // 'entry' | 'steps' | 'ops' (the work screen of an interactive wizard)
  let live = null;                // that screen's controller
  let spec = null, values = {}, steps = [], at = 0, working = false;
  let given = [];                  // the question as entered, kept for the question sheet
  let host = box;                 // where the current stage is drawn: the dialog, or (wide layout) the dock above the keys
  let matCells = {}, matDims = {};  // matrix fields: cell contents and sizes, kept while editing
  let latexVals = {};              // what the natural-input boxes hold (LaTeX), kept while editing
  let presenting = false, tryFirst = false, revealed = true, lastAt = -1;   // Present mode: full screen, one step per tap
  let boardOn = true;               // the stacked 'board' view of the steps (wizards whose spec says board: true)
  try { boardOn = localStorage.getItem('cas-board') !== '0'; } catch { /* no storage */ }
  let allShown = false;             // 'Show all' pressed: every step on one page until Restart / Back / Next
  const useBoard = () => !!(spec && (allShown || (spec.board !== false && boardOn)));
  const showAll = () => { at = steps.length - 1; allShown = true; drawSteps(); };
  // a step with `stages` is uncovered one press at a time, then is complete (`blocks`)
  let phase = 0, phaseAt = -1;
  const stagesLeft = () => {
    const st = steps[at];
    if (!st?.stages?.length || allShown) return 0;
    if (phaseAt !== at) { phase = at < phaseAt ? st.stages.length : 0; phaseAt = at; }     // coming back: already complete
    return st.stages.length - phase;
  };
  const back = () => {
    stagesLeft();                                    // brings `phase` up to date for this step
    if (!allShown && steps[at]?.stages?.length && phase > 0) { phase--; drawSteps(); return; }
    if (at > 0) { at--; allShown = false; drawSteps(); }
  };
  let preset = {};                 // values a calling wizard asks to start with (the advisor), ascii-math / Giac text

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = /^(adjnote|pconn|farrow)/.test(cls || '') ? String(text).replace(/\u2212/g, '\u2013') : text; return e; };
  const btn = (label, fn, cls = 'xb') => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!working) fn(); }); return b; };
  const note = (m) => { const x = host.querySelector('.rmsg'); if (x) { x.textContent = m; x.classList.toggle('err', !!m && !/^Working/.test(m)); } };

  // ---- entry
  function drawEntry() {
    if (presenting) endPresent();
    stage = 'entry';
    const dm = !!(dock && docked());
    host = box;   // the form always gets the big area (plenty of room); the free space above the keys only explains the wizard
    if (dock) {
      dock.hidden = !dm; dock.innerHTML = '';
      if (dm) {
        dock.append(el('div', 'wtitle', spec.title));
        if (spec.intro) dock.append(el('div', 'wintro', spec.intro));
      }
    }
    host.hidden = false; host.innerHTML = '';
    if (spec.crumb) host.append(el('div', 'wcrumb', spec.crumb));
    host.append(el('div', 'wtitle', `${spec.title}  ·  enter the values`));
    const form = el('div', 'wform eform');
    const inits = [];
    if (spec.intro && !dm) form.append(el('div', 'adjnote', spec.intro));
    // numbered examples: any one can be picked again later; each is listed with what it shows
    if (exShown && exShown.spec !== spec) { exShown = null; exIdx = 0; }
    ranExample = null;
    const exList = spec.examples || [];
    const textBoxes = spec.fields.filter((f) => f.type !== 'select').length;
    if (exList.length > 1) {
      const blk = el('div', 'wexblock');
      blk.append(el('label', 'wexlab', 'Start from an example'));
      const pick = el('select', 'rsel wexsel');
      const first = el('option', '', `Choose one of ${exList.length} samples, or type your own question below`); first.value = ''; pick.append(first);
      exList.forEach((ex, i) => { const o = el('option', '', `${i + 1}.  ${ex.about || `Example ${i + 1}`}`); o.value = String(i); pick.append(o); });
      pick.addEventListener('change', () => { if (pick.value !== '') example(Number(pick.value)); });
      blk.append(pick);
      form.append(blk);
    } else if (textBoxes && (spec.examples || spec.example)) {
      form.append(el('div', 'wown', 'The example only fills in a sample. You can type your own question below.'));
    }
    const pv = spec.preview ? el('div', 'wpreview') : null;
    if (pv) { pv.hidden = true; form.append(pv); }
    const wraps = {}, rowEls = {}, moreEls = {}, egEls = {};
    // the example above a box, in natural notation (fractions, powers) when it is simple enough
    const showEg = (egText, ph) => {
      egText.textContent = ph;
      if (ph && !/[A-Za-z]{4,}(?!\()/.test(ph.replace(/[A-Za-z]+\(/g, '('))) {
        try {
          const tmp = document.createElement('math-field');
          tmp.style.display = 'none'; document.body.append(tmp);
          tmp.setValue(asciiFix(ph), { format: 'ascii-math' });
          const tex = tmp.getValue('latex'); tmp.remove();
          if (tex) katex.render(`${BS}displaystyle ${tex}`, egText, { throwOnError: true });
        } catch (e) { egText.textContent = ph; }
      }
    };
    for (const f of spec.fields) {
      let into = form;
      if (f.group) form.append(el('div', 'wgroup', f.group));
      if (f.more) {
        let d = moreEls[f.more];
        if (!d) { d = el('details', 'wmore'); d.append(el('summary', '', f.more)); moreEls[f.more] = d; form.append(d); }
        into = d;
      }
      if (f.row) {
        const rk = `${f.more || ''}|${f.row}`;
        let r = rowEls[rk];
        if (!r) { r = el('div', 'wfrow'); rowEls[rk] = r; into.append(r); }
        into = r;
      }
      const wrap = el('div', 'wfield' + (f.wide ? ' wide' : ''));
      wrap.dataset.fkey = f.key; wraps[f.key] = wrap;
      wrap.append(el('div', 'wlabel', f.label));
      let inp;
      if (f.type === 'matrix') {
        inp = matrixField(f, inits);
      } else if (f.type === 'select') {
        inp = el('select', 'rsel');
        for (const [v, l] of f.options) { const o = el('option', '', l); o.value = v; inp.append(o); }
        const pre = preset[f.key];   // a calling wizard may preset the choice too
        inp.value = values[f.key] ?? (f.options.some(([ov]) => ov === pre) ? pre : null) ?? f.value ?? f.options[0][0];
        inp.dataset.def = f.value ?? f.options[0][0];
        if (asChoices(f)) { inp.hidden = true; wrap.append(choiceButtons(f, inp)); }     // a few short choices are buttons, not a drop-down
      } else {
        // natural (2D) input, like the entry line: fractions, powers and roots are typed as they look
        inp = document.createElement('math-field');
        inp.className = 'wfm';
        inp.setAttribute('inputmode', 'none'); inp.setAttribute('math-virtual-keyboard-policy', 'manual'); inp.setAttribute('smart-fence', 'true');
        // the example sits above the box, not inside it, so it can still be read while typing
        let egText = null;
        if (f.placeholder) {
          const eg = el('div', 'weg');
          egText = el('span', 'wegtext', f.placeholder);
          eg.append(el('span', 'weglab', 'e.g.'), egText);
          wrap.append(eg);
        }
        // a mathfield can only be configured once it is in the page: do it after the form is attached
        const keep = latexVals[f.key];
        inits.push(() => {
          if (f.placeholder) { showEg(egText, f.egFn ? f.egFn({ ...values }) : f.placeholder); egEls[f.key] = egText; egText.dataset.src = f.egFn ? f.egFn({ ...values }) : f.placeholder; }
          guardMathfield(inp);
          watchExp(inp);
          inp.inlineShortcuts = { ...inp.inlineShortcuts, log: BS + 'log' };
          if (keep != null) inp.setValue(keep);
          else if (preset[f.key] != null && preset[f.key] !== '') inp.setValue(asciiFix(preset[f.key]), { format: 'ascii-math' });
          else if (f.value) inp.setValue(asciiFix(f.value), { format: 'ascii-math' });
        });
      }
      inp.dataset.key = f.key;
      wrap.append(inp);
      if (f.hint || f.hintFn) { const n = el('div', 'wnote', f.hint || ''); n.dataset.hint = '1'; if (!f.hint) n.hidden = true; wrap.append(n); }
      if (f.beside && form.lastElementChild) {          // two matrices side by side, as in A × B
        let pair = form.lastElementChild;
        if (!pair.classList.contains('wpair')) { const prev = pair; pair = el('div', 'wpair'); prev.replaceWith(pair); pair.append(prev); }
        pair.append(wrap);
      } else into.append(wrap);
    }
    form.append(el('div', 'rmsg', ''));
    // typing, by keyboard or keypad, clears the last message
    form.addEventListener('input', (e) => { if (working) return; note(''); e.target.closest?.('.bad')?.classList.remove('bad'); });
    host.append(form);
    inits.forEach((fn) => fn());
    // what is shown follows the choices made; the preview shows the question as it will be written
    const textOf = (i) => (i.tagName === 'MATH-FIELD' ? i.getValue('latex').trim() : i._value ? '1' : String(i.value || '').trim());
    const drawPreview = () => {
      if (!pv) return;
      const L = {};
      for (const f of spec.fields) { const i = form.querySelector(`[data-key="${f.key}"]`); if (i && !wraps[f.key].hidden) L[f.key] = textOf(i); }
      const lab = (k) => form.querySelector(`select[data-key="${k}"]`)?.selectedOptions[0]?.textContent || '';
      let tex = null;
      try { tex = spec.preview(L, lab); } catch { tex = null; }
      const typed = spec.fields.some((f) => f.type !== 'select' && L[f.key]);
      pv.hidden = !tex || !typed;
      if (pv.hidden) return;
      pv.innerHTML = '';
      pv.append(el('div', 'wprevlab', 'Your question'));
      const m = el('div', 'wprevtex');
      try { katex.render(tex, m, { displayMode: true, fleqn: true, throwOnError: false }); } catch { /* keep the old picture */ }
      pv.append(m);
    };
    const refresh = () => {
      const v = {};
      for (const f of spec.fields) { const i = form.querySelector(`[data-key="${f.key}"]`); if (i) v[f.key] = textOf(i); }
      for (const f of spec.fields) {
        const w = wraps[f.key];
        w.hidden = !!f.showIf && !f.showIf(v);
        if (f.labelFn) { const l = w.querySelector('.wlabel'), t = f.labelFn(v); if (l && l.textContent !== t) l.textContent = t; }
        if (f.hintFn) { const n = w.querySelector('.wnote[data-hint]'), t = f.hintFn(v); if (n) { n.textContent = t; n.hidden = !t; } }
        if (f.egFn && egEls[f.key]) { const t = f.egFn(v); if (egEls[f.key].dataset.src !== t) { egEls[f.key].dataset.src = t; showEg(egEls[f.key], t); } }
      }
      for (const r of Object.values(rowEls)) r.hidden = ![...r.children].some((c) => !c.hidden);
      for (const d of Object.values(moreEls)) {
        const shown = [...d.querySelectorAll('.wfield')].filter((c) => !c.hidden);
        d.hidden = !shown.length;
        // opened as soon as something in it is filled in or changed from its usual choice
        if (!d.open && shown.some((c) => { const i = c.querySelector('[data-key]'); return i && (i.tagName === 'SELECT' ? i.value !== i.dataset.def : i.tagName === 'MATH-FIELD' && i.getValue('latex').trim()); })) d.open = true;
      }
      const sl = form.querySelector('.wexsel');
      if (sl && sl.value !== '' && !(exShown && exShown.spec === spec && exShown.boxes === boxText())) sl.value = '';
      drawPreview();
    };
    refreshForm = refresh;
    form.addEventListener('input', (e) => { if (!e.target.classList?.contains('wexsel')) refresh(); });   // choosing a sample fires input first: it must not clear the choice before the sample loads
    form.addEventListener('change', refresh);
    for (const f of spec.fields) {                     // an augmented matrix: square sides and a bar before the last column
      if (!f.augBy) continue;
      const box2 = form.querySelector(`[data-key="${f.key}"]`), by = form.querySelector(`[data-key="${f.augBy}"]`);
      const mark = () => { box2.classList.toggle('aug', !by || by.value === 'yes'); box2._trim(); };
      by?.addEventListener('change', mark); box2.addEventListener('aug', mark); mark();
    }
    if (exShown && exShown.spec === spec && exShown.boxes === boxText()) {
      const sl = host.querySelector('.wexsel'); if (sl) sl.value = String(exShown.no - 1);
    }
    refresh();
    // big buttons directly under the last field, where the eyes already are
    const foot = el('div', 'wfoot efoot');
    foot.append(btn('Start  ↵', start, 'wok'));
    if ((spec.examples || []).length <= 1) foot.append(btn('Example', example, 'xb wexample'));     // with a list, the drop-down above is the way to pick one
    foot.append(btn('Cancel', close, 'wno'));
    host.append(foot);
    host.querySelector('math-field, input.wcell')?.focus();
    onStage('entry', spec);
  }
  // a few short choices are shown as buttons, so every option can be seen at once (the select stays, hidden, as the value)
  const asChoices = (f) => f.type === 'select' && !f.dropdown && (f.options.length <= 4 || (f.options.length <= 12 && f.options.every(([, l]) => l.length <= 10)));
  function choiceButtons(f, select) {
    const long = f.options.some(([, l]) => l.length > 24);
    const g = el('div', 'wseg' + (long ? ' col' : '')); g.setAttribute('role', 'radiogroup');
    const mark = () => g.querySelectorAll('.wsegb').forEach((b) => { const on = b.dataset.v === select.value; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
    for (const [v, l] of f.options) {
      const b = btn(l, () => { select.value = v; mark(); select.dispatchEvent(new Event('change', { bubbles: true })); }, 'wsegb');
      b.dataset.v = v; b.setAttribute('role', 'radio'); g.append(b);
    }
    select.addEventListener('sync', mark);
    mark();
    return g;
  }
  // a matrix typed into a grid of natural-input cells (rows and columns can be changed)
  function matrixField(f, inits) {
    const w = el('div', 'wmatrix' + (f.fixed ? ' wvec' : ''));
    const dims = matDims[f.key] || (matDims[f.key] = { r: f.rows || 2, c: f.cols || 2 });
    if (f.rowsFrom && matDims[f.rowsFrom]) dims.r = matDims[f.rowsFrom].r;
    const saved = matCells[f.key] || (matCells[f.key] = {});
    const ctl = el('div', 'wmctl'), grid = el('div', 'wmgrid');
    const sync = () => { for (const m of grid.querySelectorAll('math-field')) saved[m.dataset.cell] = m.getValue('latex-expanded'); };
    const initAll = () => grid.querySelectorAll('math-field').forEach((m) => {
      guardMathfield(m);
      const v = saved[m.dataset.cell];
      if (v != null && v !== '') { if (v.startsWith('@')) m.setValue(v.slice(1), { format: 'ascii-math' }); else m.setValue(v); }
    });
    const build = () => {
      grid.innerHTML = '';
      grid.style.gridTemplateColumns = f.fixed ? `repeat(${dims.r}, minmax(0, 1fr))` : `repeat(${dims.c}, minmax(92px, max-content))`;   // a 3D vector is laid out as one row of three boxes
      for (let i = 0; i < dims.r; i++) for (let j = 0; j < dims.c; j++) {
        const m = document.createElement('math-field');
        m.className = 'wfm wmcell' + (j === dims.c - 1 ? ' lastcol' : ''); m.dataset.cell = `${i},${j}`;
        m.setAttribute('inputmode', 'none'); m.setAttribute('math-virtual-keyboard-policy', 'manual');
        grid.append(m);
      }
    };
    // the extra column of constants is allowed only while the matrix is augmented
    const maxCols = () => (f.augBy && !w.classList.contains('aug') ? f.max : f.maxCols || f.max || 4);
    w._trim = () => { if (dims.c > maxCols()) { sync(); dims.c = maxCols(); build(); initAll(); label(); } };
    const resize = (dr, dc) => {
      sync();
      dims.r = Math.max(1, Math.min(f.max || 4, dims.r + dr));
      if (!f.col) dims.c = Math.max(1, Math.min(maxCols(), dims.c + dc));
      build(); initAll(); label();
      grid.querySelector('math-field')?.focus();
    };
    const lab = el('span', 'wmsize');
    const label = () => { lab.textContent = f.col ? `${dims.r} rows` : `${dims.r} × ${dims.c}`; };
    const setRows = (r) => { sync(); dims.r = r; build(); initAll(); label(); };
    // a square matrix is chosen by its size, 3 × 3 first; it cannot be made rectangular
    const sizes = () => ctl.querySelectorAll('.wsize').forEach((b) => b.classList.toggle('on', Number(b.dataset.n) === dims.r));
    const choose = (n) => {
      sync(); dims.r = dims.c = n; build(); initAll(); label(); sizes();
      for (const o of host.querySelectorAll(`[data-rows-from="${f.key}"]`)) o._rows(n);
      grid.querySelector('math-field')?.focus();
    };
    if (f.square) {
      for (const n of [3, 2]) { const b = btn(`${n} × ${n}`, () => choose(n), 'xb wsize'); b.dataset.n = n; ctl.append(b); }
    } else if (f.rowsFrom) {
      ctl.append(lab);
      w.dataset.rowsFrom = f.rowsFrom;
      w._rows = setRows;
    } else {
      if (!f.fixed) ctl.append(btn('− row', () => resize(-1, 0)), btn('+ row', () => resize(1, 0)));
      if (!f.col) ctl.append(btn('− col', () => resize(0, -1)), btn('+ col', () => resize(0, 1)));
      if (!f.fixed) ctl.append(lab);
      else ctl.hidden = true;
    }
    label(); build(); sizes();
    w.append(ctl, grid);
    inits.push(initAll);
    w.dataset.matrix = '1';
    w._sync = sync;
    w._value = () => {
      sync();
      const rows = []; let any = false;
      for (let i = 0; i < dims.r; i++) {
        const row = [];
        for (let j = 0; j < dims.c; j++) {
          const latex = (saved[`${i},${j}`] || '').trim();
          if (latex && !latex.startsWith('@')) any = true;
          row.push(latex ? (latex.startsWith('@') ? latex.slice(1) : latexToGiac(latex, { isFunc: isUserFunction })) : '0');
        }
        rows.push(`[${row.join(',')}]`);
      }
      return any || !f.optional ? `[${rows.join(',')}]` : '';
    };
    // fill from text such as [[1,2],[3,4]] or a flat column [1,2,3]
    w._set = (text) => {
      const strip = (s) => s.trim().replace(/^[[(]|[\])]$/g, '');
      const inner = strip(text);
      const parts = splitTop(inner).map((x) => x.trim()).filter(Boolean);
      const rows = /^[[(]/.test(inner) ? parts.map((r) => splitTop(strip(r)).map((x) => x.trim())) : parts.map((x) => [x]);
      dims.r = f.fixed ? f.rows : Math.min(f.max || 4, rows.length); dims.c = f.col ? 1 : Math.min(f.maxCols || f.max || 4, Math.max(...rows.map((r) => r.length)));
      for (const k of Object.keys(saved)) delete saved[k];
      rows.forEach((r, i) => r.forEach((x, j) => { saved[`${i},${j}`] = '@' + x; }));
      if (f.square) dims.r = dims.c = Math.max(dims.r, dims.c);
      build(); initAll(); label(); sizes();
    };
    return w;
  }
  // the Example button: a wizard can give `examples: [ {...}, {...} ]`; each tap fills the next one (then starts again)
  let refreshForm = () => {};          // shows and hides the boxes of the entry form as the choices change
  let exIdx = 0, exShown = null, ranExample = null;   // exShown: the example now in the boxes; ranExample: its number, once started unchanged
  const heading = () => `${spec.title}${ranExample ? `  ·  Example ${ranExample}` : ''}  ·  step by step`;
  const boxText = () => [...host.querySelectorAll('[data-key]:not([data-key="range"])')].map((i) => (i.tagName === 'MATH-FIELD' ? i.getValue('latex') : i.value ?? '')).join('|');
  function example(pick) {
    const list = spec.examples || (spec.example ? [spec.example] : []);
    if (!list.length) return;
    const no = typeof pick === 'number' ? pick : exIdx % list.length;
    exIdx = no + 1;
    const ex = list[no];
    note('');
    host.querySelectorAll('.bad').forEach((x) => x.classList.remove('bad'));
    for (const inp of host.querySelectorAll('[data-key]')) {
      const k = inp.dataset.key;
      const has = Object.prototype.hasOwnProperty.call(ex, k);
      if (!has && (inp.tagName === 'SELECT' || !spec.examples)) continue;       // only a list of examples clears the other boxes
      const v = has ? ex[k] : '';
      if (inp._set) { inp._set(v); continue; }
      if (inp.tagName === 'MATH-FIELD') inp.setValue(asciiFix(v), { format: 'ascii-math' }); else inp.value = v;
    }
    host.querySelectorAll('select[data-key]').forEach((x) => x.dispatchEvent(new Event('sync')));
    host.querySelector('.wmatrix')?.dispatchEvent(new Event('aug'));
    const b = host.querySelector('.wexample');
    if (b && list.length > 1) b.textContent = `Example  ${no + 1}/${list.length}`;
    if (spec.examples) exShown = { spec, no: no + 1, boxes: boxText() };
    const pickEl = host.querySelector('.wexsel'); if (pickEl && spec.examples) pickEl.value = String(no);
    refreshForm();
  }
  // natural-input boxes are read as LaTeX and converted to Giac text; selects as they are
  const read = () => {
    const v = {};
    for (const inp of host.querySelectorAll('[data-key]')) {
      if (inp.closest('.wfield')?.hidden) { v[inp.dataset.key] = ''; continue; }
      if (inp._value) v[inp.dataset.key] = inp._value();
      else if (inp.tagName === 'MATH-FIELD') {
        const latex = inp.getValue('latex-expanded').trim();
        latexVals[inp.dataset.key] = latex;
        v[inp.dataset.key] = latex ? latexToGiac(latex, { isFunc: isUserFunction }) : '';
      } else v[inp.dataset.key] = inp.value.trim();
    }
    return v;
  };

  /** the data as entered, for the question sheet: [{ label, tex } | { label, text }] */
  const givenNow = () => spec.fields.flatMap((f) => {
    const inp = host.querySelector(`[data-key="${f.key}"]`);
    if (!inp || !values[f.key]) return [];
    const label = f.label.replace(/\s{2,}\(.*\)\s*$/, '');
    if (f.type === 'select') return [{ label, text: inp.selectedOptions[0]?.textContent || values[f.key] }];
    if (f.type === 'matrix') {
      const { r, c } = matDims[f.key], cells = matCells[f.key];
      const cell = (v = '') => (v.startsWith('@') ? v.slice(1) : v) || '0';
      const rows = Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => cell(cells[`${i},${j}`])).join(' & '));
      return [{ label, tex: `${BS}begin{pmatrix}${rows.join(` ${BS}${BS} `)}${BS}end{pmatrix}` }];
    }
    return [{ label, tex: latexVals[f.key] }];
  });

  async function start() {
    ranExample = exShown && exShown.spec === spec && exShown.boxes === boxText() ? exShown.no : null;
    try { values = read(); } catch (e) { note('Could not read that: ' + String(e.message || e).slice(0, 100)); return; }
    const needed = (f) => !f.optional && !host.querySelector(`.wfield[data-fkey="${f.key}"]`)?.hidden;
    for (const f of spec.fields) {
      const inp = host.querySelector(`[data-key="${f.key}"]`);
      inp?.classList.toggle('bad', !values[f.key] && needed(f));
    }
    if (spec.fields.some((f) => !values[f.key] && needed(f))) { note('Please fill in every box.'); host.querySelector('.bad')?.focus(); return; }
    working = true; note('Working out the steps…');
    try {
      if (spec.work) {
        given = [];
        const ctl = await spec.work(values, () => { if (stage === 'ops' && live === ctl) drawOps(); });
        live = ctl; drawOps();
        return;
      }
      radiansUsed.now = false;
      const built = await spec.build(values);
      if (radiansUsed.now && built[0] && Object.values(values).some((v) => typeof v === 'string' && /(sin|cos|tan|sec|csc|cot)/.test(v))) {
        built[0].note = [built[0].note, 'Angles here are in radians, whatever the Deg / Rad button says.'].filter(Boolean).join(' ');
      }
      steps = paintSteps(withLinks(built.filter((s) => !isAnswerCheck(s))), PAINT[spec.id]);
      given = givenNow();
      allShown = false;
      at = 0;
      phaseAt = -1;
      drawSteps();
    } catch (e) { note(String(e.message || e).slice(0, 140)); }
    finally { working = false; }
  }

  // ---- the work screen of an interactive wizard
  const opsFoot = () => {
    const foot = el('div', 'wfoot rfoot');
    foot.append(btn('Next step ▸', () => live.next()), btn('Auto → echelon', () => live.auto()), btn('Undo', () => live.undo()),
      btn('New random', () => live.random()), btn('Edit', drawEntry), btn('Restart', restart), btn('Close', close, 'wno'));
    return foot;
  };
  function drawOps() {
    stage = 'ops'; host = box;
    const dm = !!(dock && docked());
    if (dock) {
      dock.hidden = !dm; dock.innerHTML = '';
      if (dm) {
        const list = el('div', 'wsteps');
        live.log.forEach((s, i) => list.append(el('div', 'wsb' + (i === live.log.length - 1 ? ' on' : ''), i === 0 ? s.label : `${i}.  ${s.label}`)));
        dock.append(el('div', 'wtitle', spec.title), list);
        list.scrollTop = list.scrollHeight;
      }
    }
    box.hidden = false; box.innerHTML = '';
    if (spec.crumb) box.append(el('div', 'wcrumb', spec.crumb));
    box.append(el('div', 'wtitle', heading()));
    const body = el('div', 'wform opsbody');
    live.render(body, dm);
    box.append(body, opsFoot());
    onStage('ops', spec);
  }

  // ---- steps
  const slimRail = () => { try { return localStorage.getItem('cas-slim') === '1'; } catch { return false; } };
  // the list of steps in the free space above the keys (wide screens): tap one to jump to it
  function drawDock() {
    if (!dock) return;
    dock.innerHTML = '';
    dock.hidden = !docked();
    if (docked()) {
      const slim = slimRail();
      const wider = el('button', 'wslim', slim ? '\u25a4 List' : 'Wider \u2922');
      wider.type = 'button'; wider.title = slim ? 'Show the list of steps again' : 'Hide the step list to give the working more room';
      wider.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        try { localStorage.setItem('cas-slim', slim ? '0' : '1'); } catch { /* no storage */ }
        drawSteps();
      });
      if (slim) { dock.append(wider); return; }
      const title = el('div', 'wtitle', spec.title);
      title.append(wider);
      dock.append(title);
      const list = el('div', 'wsteps');
      steps.forEach((st, i) => { const b = el('button', 'wsb' + (i === at ? ' on' : ''), `${i + 1}.  ${st.title}`); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); at = i; phaseAt = -1; drawSteps(); }); list.append(b); });
      dock.append(list);
    }
  }
  const stepFoot = () => {
    const foot = el('div', 'wfoot rfoot');
    foot.append(
      btn('◂ Back', back),
      btn('Next ▸', next, at === steps.length - 1 && !stagesLeft() ? 'xb off' : 'xb'),
      btn('Show all', showAll),
      btn('Try first', () => { tryFirst = true; at = 0; allShown = false; present(true); }),
      btn('Restart', restart),
      btn('Edit', drawEntry),
      ...(at === steps.length - 1 ? [btn('Save PDF', exportSheet)] : []),
      btn('Close', close, 'wno'),
    );
    return foot;
  };
  /** why this step follows the previous one: the explicit `link`, else the first sentence of the note; `rest` = what is left of the note */
  const connectorOf = (st) => {
    if (st.link) return { conn: st.link, rest: st.note || '' };
    const n = (st.note || '').trim();
    if (!n) return { conn: '', rest: '' };
    const m = n.match(/^(.+?[.!?:])\s+(?=[A-Z0-9(])(.*)$/s);
    if (m && m[1].length <= 170) return { conn: m[1].replace(/[.:]$/, ''), rest: m[2] };
    return n.length <= 170 ? { conn: n.replace(/[.:]$/, ''), rest: '' } : { conn: '', rest: n };
  };
  /** "colour key": the symbols of this wizard that occur in the steps, each in its colour, with what it means */
  const legendEl = () => {
    if (!steps.legend || !steps.legend.length) return null;
    const box2 = el('div', 'plegend');
    box2.append(el('span', 'pleglab', 'Colour key'));
    for (const { tok, colour, meaning } of steps.legend) {
      const item = el('span', 'plegitem');
      const k = el('span', 'plegtok');
      try { katex.render(`${BS}textcolor{${colour}}{${tok}}`, k, { throwOnError: false }); } catch { k.textContent = tok; }
      item.append(k, el('span', 'plegmean', meaning));
      box2.append(item);
    }
    return box2;
  };
  /** the working is set large; a formula too wide for its box is shrunk until it fits (also after the iPad is turned) */
  // a formula too wide for its box is first broken over several lines; only what is still too wide is made smaller
  const fitWidth = (d, tex) => {
    let seen = 0, broken = false;
    const put = (t) => katex.render(shownTex(t), d, { throwOnError: true, displayMode: true });
    new ResizeObserver(() => {
      if (!d.clientWidth || d.clientWidth === seen) return;
      seen = d.clientWidth;
      d.style.fontSize = '';
      if (broken) { put(tex); broken = false; }
      if (tex && d.scrollWidth > d.clientWidth * 1.08) {          // only slightly too wide: shrinking is easier to read
        const lines = breakTex(tex);
        if (lines) try { put(lines); broken = true; } catch { put(tex); }
      }
      // a few rounds, because padding and spacing do not shrink in proportion
      for (let i = 0; i < 4 && d.scrollWidth > d.clientWidth + 1; i++) {
        const size = parseFloat(getComputedStyle(d).fontSize);
        if (size <= 13) break;
        d.style.fontSize = `${Math.max(13, size * (d.clientWidth / d.scrollWidth) * 0.97)}px`;
      }
      if (d.scrollWidth <= d.clientWidth + 1) { d.style.overflowX = 'hidden'; void d.offsetWidth; d.style.overflowX = ''; }   // drop a scrollbar left from before the fit
    }).observe(d);
  };
  const renderBlocks = (st, into) => {
    const partly = !exporting && st === steps[at] && stagesLeft() > 0;
    for (const b of partly ? st.stages[phase] : st.blocks) {
      const d = el('div', 'rmat adjblock');
      try { katex.render(shownTex(b), d, { throwOnError: true, displayMode: true }); } catch { d.textContent = b; }
      into.append(d);
      fitWidth(d, b);
    }
  };

  function drawSteps() {
    if (presenting) return drawPresent();
    markPdfKey();
    if (useBoard() || isFlow()) return drawBoard();
    stage = 'steps';
    host = box;
    drawDock();
    box.hidden = false; box.innerHTML = '';
    if (spec.crumb) box.append(el('div', 'wcrumb', spec.crumb));
    box.append(el('div', 'wtitle', heading()));
    const form = el('div', 'wform');
    const s = steps[at];
    form.append(el('div', 'adjprog', `Step ${at + 1} of ${steps.length}  ·  ${s.title}`));
    { const lg = legendEl(); if (lg) form.append(lg); }
    // where this step comes from: the result of the previous step, faded, with the reason for the move
    const pv0 = at > 0 ? steps[at - 1] : null;
    // the previous result: its last block, not a colour-key line
    const pvBlocks = pv0 ? pv0.blocks.filter((b) => !/Colour key/.test(b)) : [];
    const pv = pv0 && pvBlocks.length ? { ...pv0, blocks: pvBlocks } : null;
    const cs = pv && pv.blocks.length ? connectorOf(s) : { conn: '', rest: s.note || '' };
    if (pv && pv.blocks.length) {
      const from = el('div', 'adjfrom');
      from.append(el('div', 'adjfromlab', 'From the previous step'));
      const d = el('div', 'rmat adjblock');
      try { katex.render(shownTex(pv.blocks[pv.blocks.length - 1]), d, { throwOnError: true, displayMode: true }); } catch { d.textContent = pv.blocks[pv.blocks.length - 1]; }
      from.append(d);
      fitWidth(d, pv.blocks[pv.blocks.length - 1]);
      if (cs.conn) from.append(el('div', 'pconn', `↓  ${cs.conn}`));
      form.append(from);
    }
    if (cs.rest) form.append(el('div', 'adjnote', cs.rest));
    renderBlocks(s, form);
    if (s.widget) { const w = el('div', 'wwidget'); form.append(w); queueMicrotask(() => s.widget(w)); }   // custom content, e.g. a 3D graph
    if (at === steps.length - 1 && !stagesLeft()) form.append(finishedEl());
    box.append(form);
    box.append(stepFoot());
    onStage('steps', spec);
  }

  // ---- the board: every step so far on one page, the current one outlined, a connector saying why one leads to the next
  /** wizards whose steps carry lane 'main' / 'side' are drawn as two columns: the equation's lines, and the working beside each */
  const isFlow = () => steps.some((s) => s.lane);
  let flowView = { at: -1, row: null, open: new Set() };      // what the student has tapped open, until the step changes
  function flowInto(body) {
    const lg = legendEl();
    if (lg) body.append(lg);
    const rows = [];
    steps.slice(0, at + 1).forEach((st, i) => {
      if (st.lane === 'main' || !rows.length) rows.push({ main: st, sides: [], at: i });
      else rows[rows.length - 1].sides.push(st);
    });
    const whole = exporting || allShown;                       // the full solution: nothing folded
    if (flowView.at !== at) flowView = { at, row: null, open: new Set() };
    const lastRow = rows.length - 1;
    // in-between pictures drop out once passed
    const shownOf = (row) => row.sides.filter((st) => !st.fold || st === steps[at]);
    // the working on show: of the latest line, or, just after a new line appears, the working that led to it
    const focus = flowView.row ?? (shownOf(rows[lastRow]).length || !lastRow ? lastRow : lastRow - 1);
    const mainEl = (row, n) => {
      const line = el('div', 'fmain' + (!whole && n === lastRow && steps[at] === row.main ? ' cur' : '') + (!whole && n === focus && rows.length > 1 ? ' seen' : ''));
      line.append(el('span', 'fnum', String(n + 1)));
      const lines = el('div', 'flines'); renderBlocks(row.main, lines); line.append(lines);
      return line;
    };
    const card = (st) => {
      const c = el('div', 'fside' + (!whole && st === steps[at] ? ' cur' : ''));
      c.append(el('h3', '', st.title));
      if (st.note) c.append(el('div', 'adjnote', st.note));
      renderBlocks(st, c);
      if (st.widget) { const w = el('div', 'wwidget'); c.append(w); queueMicrotask(() => st.widget(w)); }
      return c;
    };
    const arrow = (row) => el('div', 'farrow', `\u2193  ${row.main.link || ''}`);

    if (whole) {                                               // line, then its working underneath at full width
      rows.forEach((row, n) => {
        const r = el('div', 'frow');
        if (n > 0) r.append(arrow(row));
        r.append(mainEl(row, n));
        const shown = shownOf(row);
        if (shown.length) { const grid = el('div', 'fgrid'); shown.forEach((st) => grid.append(card(st))); r.append(grid); }
        body.append(r);
      });
      return false;
    }

    // one step at a time: the equation stays at the top, the side working is underneath, finished working folds away
    body.classList.add('fsplit');
    const top = el('div', 'fmains');
    top.append(el('div', 'fhead', 'Main equation'));
    const mine = shownOf(rows[focus]);
    const recent = mine.slice(-2);                             // the working still open underneath
    const done = rows.slice(0, focus + 1).flatMap(shownOf).filter((st) => !recent.includes(st));
    const chipOf = (st) => {
      const chip = el('button', 'fchip' + (flowView.open.has(st) ? ' on' : ''), `${flowView.open.has(st) ? '\u25be' : '\u25b8'} ${st.title}`);
      chip.type = 'button';
      chip.addEventListener('click', (e) => { e.stopPropagation(); if (!flowView.open.delete(st)) flowView.open.add(st); drawSteps(); });
      return chip;
    };
    rows.forEach((row, n) => {
      const line = mainEl(row, n);
      if (shownOf(row).length) {                               // tap a line to see its working again
        line.classList.add('tap');
        line.addEventListener('click', (e) => { e.stopPropagation(); flowView.row = n; drawSteps(); });
      }
      top.append(line);
      // under each line: why the next one follows, and beside it the folded working that led there
      const folded = shownOf(row).filter((st) => done.includes(st) || (n > focus && !recent.includes(st)));
      if (n < lastRow || folded.length) {
        const link = el('div', 'flink');
        if (n < lastRow) link.append(arrow(rows[n + 1]));
        folded.forEach((st) => link.append(chipOf(st)));
        top.append(link);
      }
    });
    const low = el('div', 'fwork');
    low.append(el('div', 'fhead', 'Side working'));
    const grid = el('div', 'fgrid');
    [...done.filter((st) => flowView.open.has(st)), ...recent].forEach((st) => grid.append(card(st)));
    const next = steps[at + 1];
    if (next && next.lane === 'side' && steps[at].lane !== 'side') { const q = el('div', 'fside ask'); q.append(el('div', 'fask', 'What could we do next?')); grid.append(q); }
    low.append(grid);
    body.append(top, low);
    requestAnimationFrame(() => {                              // the newest line and the current working in sight
      top.scrollTop = top.scrollHeight;
      const cur = low.querySelector('.fside.cur');
      if (cur) low.scrollTop = Math.max(0, cur.offsetTop - low.offsetTop - 8);
    });
    return false;
  }
  const finishedEl = () => { const b = el('button', 'pdone', '✓  Finished'); b.type = 'button'; b.addEventListener('click', close); return b; };   // back to the start
  function cardsInto(body, gate) {
    const hidden = isFlow() ? flowInto(body) : stackInto(body, gate);
    if (!hidden && !exporting && at === steps.length - 1 && !stagesLeft()) body.append(finishedEl());
    return hidden;
  }
  function stackInto(body, gate) {
    const hidden = gate && tryFirst && !revealed;
    // the goal stays pinned at the top while the working scrolls under it
    const goal = steps[0] && steps[0].goal !== false && (steps[0].goal || (/^The /.test(steps[0].title) ? steps[0].blocks[0] : ''));      // 'The equation', 'The integral' ...: the problem statement
    if (goal && at > 0) {
      const g = el('div', 'pgoal');
      g.append(el('span', 'pgoallab', 'Goal'));
      const d = el('span', 'pgoaltex');
      try { katex.render(shownTex(goal), d, { throwOnError: true, displayMode: false }); } catch { d.textContent = goal; }
      g.append(d); body.append(g);
    }
    const lg = legendEl();
    if (lg) body.append(lg);
    steps.slice(0, at + 1).forEach((st, i) => {
      const cur = i === at;
      if (st.fold && !cur) return;                       // an in-between picture that a later step completes
      const cs = i > 0 ? connectorOf(st) : { conn: '', rest: st.note || '' };
      if (cs.conn) body.append(el('div', 'pconn', `↓  ${cs.conn}`));
      else if (i > 0) body.append(el('div', 'pconn arrow', '↓'));
      const card = el('div', 'pstep' + (cur ? ' cur' : ''));
      card.append(el('h3', '', `${i + 1}.  ${st.title}`));
      if (cs.rest && (cur || exporting || allShown)) card.append(el('div', 'adjnote', cs.rest));
      const work = el('div', 'pwork' + (cur && hidden ? ' hide' : ''));
      renderBlocks(st, work);
      if (st.widget && (cur || st.keep || exporting || allShown)) { const w = el('div', 'wwidget'); work.append(w); queueMicrotask(() => st.widget(w)); }
      card.append(work);
      if (cur && hidden) card.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); revealed = true; drawPresent(); });
      body.append(card);
    });
    return hidden;
  }
  function drawBoard() {
    stage = 'steps'; host = box;
    drawDock();
    box.hidden = false; box.innerHTML = '';
    const head = el('div', 'wtitle ptitle');
    head.append(el('span', 'ptext', heading()));
    const tb = el('button', 'pbtn', 'One step at a time'); tb.type = 'button';
    tb.addEventListener('pointerdown', (e) => { e.preventDefault(); allShown = false; if (spec.board !== false && boardOn) setBoard(false); else drawSteps(); });
    if (!isFlow()) head.append(tb);
    box.append(head);
    const body = el('div', 'wform pbody board');
    cardsInto(body, false);
    box.append(body, stepFoot());
    body.scrollTop = allShown ? 0 : body.scrollHeight;          // the whole solution is read from the top
    if (!allShown) requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; });   // again, once any graph has taken its height
    onStage('steps', spec);
  }
  function setBoard(on) {
    allShown = false;
    boardOn = on;
    try { localStorage.setItem('cas-board', on ? '1' : '0'); } catch { /* no storage */ }
    if (stage === 'steps' && !presenting) drawSteps();
  }
  const next = () => {
    if (presenting && tryFirst && !revealed) { revealed = true; return drawPresent(); }   // first show the hidden working
    if (stagesLeft() > 0) {
      phase++; drawSteps();
      requestAnimationFrame(() => { const all = box.querySelectorAll('.wform .adjblock'); all[all.length - 1]?.scrollIntoView({ block: 'nearest' }); });   // the newest line in sight
      return;
    }
    if (at < steps.length - 1) { at++; drawSteps(); }
  };

  // ---- export: the finished solution as a white sheet, saved as PDF through the browser's own print dialog
  let exporting = null;                                 // what to put back when the preview is closed
  const finished = () => stage === 'steps' && steps.length > 0 && at === steps.length - 1 && !stagesLeft();
  // the big keys are rebuilt after each drawing, so they are marked just afterwards
  const markPdfKey = () => queueMicrotask(() => {
    document.querySelector('.sk-pdf')?.classList.toggle('off', !finished());
    const n = document.querySelector('.sk-next');
    if (n) { n.classList.toggle('off', finished()); n.setAttribute('aria-disabled', String(finished())); }
  });
  function exportSheet() {
    if (!finished() || exporting) return;
    if (presenting) endPresent();
    const mark = document.createComment('wizard');
    box.before(mark);
    exporting = { mark, theme: document.documentElement.dataset.theme, title: document.title };
    document.documentElement.dataset.theme = 'light';
    document.title = [spec.title, ranExample ? `Example ${ranExample}` : ''].filter(Boolean).join(' - ');
    document.body.classList.add('exporting');
    document.body.append(box);
    box.hidden = false; box.innerHTML = '';
    const bar = el('div', 'xbar');
    let questionOnly = false;
    const tool = (label, fn, cls) => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); return b; };
    bar.append(tool('\u2399  Save as PDF', () => (window.desktop ? window.desktop.savePdf(document.title) : window.print()), 'xsave'), tool('\u2190  Back to the wizard', endExport, 'xback'),
      tool('Question sheet', (e) => {
        questionOnly = !questionOnly;
        e.target.textContent = questionOnly ? 'Worked solution' : 'Question sheet';
        body.hidden = questionOnly; sheet.hidden = !questionOnly;
        document.title = name + (questionOnly ? ' - question' : '');
        window.scrollTo(0, 0);
      }, 'xkind'),
      el('span', 'xhint', window.desktop ? 'Choose where to keep the file; it opens when saved.' : 'In the print window choose \u201cSave as PDF\u201d. On iPad, pinch out on the preview and share it.'));
    const head = el('div', 'xhead');
    head.append(el('strong', '', heading().replace('  \u00b7  step by step', '')), el('span', '', new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })));
    const body = el('div', 'wform pbody board');
    const name = document.title, sheet = questionSheet();
    box.append(bar, head, body, sheet);
    cardsInto(body, false);
    window.scrollTo(0, 0);
  }
  /** the question and room to work it: nothing from the solution. The wording can be changed and lines removed before saving. */
  function questionSheet() {
    const sheet = el('div', 'qsheet');
    sheet.hidden = true;
    sheet.append(el('div', 'qname', 'Name: ______________________________     Class: ______________'));
    const ask = el('div', 'qask', `${spec.title}. Show your working.`);
    ask.contentEditable = 'plaintext-only';
    sheet.append(ask);
    for (const g of given) {
      const row = el('div', 'qgiven');
      const val = el('span', 'qval');
      if (g.tex) try { katex.render(noDot(`${BS}displaystyle ${g.tex}`), val, { throwOnError: true }); } catch { val.textContent = g.tex; }
      else val.textContent = g.text;
      const drop = el('button', 'qdrop', '✕');
      drop.type = 'button'; drop.title = 'Leave this off the sheet';
      drop.addEventListener('click', () => row.remove());
      row.append(el('span', 'qlab', g.label), val, drop);
      sheet.append(row);
    }
    const lines = el('div', 'qlines');
    for (let i = 0; i < 18; i++) lines.append(el('div'));
    sheet.append(lines);
    return sheet;
  }
  function endExport() {
    if (!exporting) return;
    const { mark, theme, title } = exporting;
    exporting = null;
    document.body.classList.remove('exporting');
    document.documentElement.dataset.theme = theme;
    document.title = title;
    mark.replaceWith(box);
    if (stage === 'steps') drawSteps();
  }

  // ---- Present mode: the keys and chrome go away, the working fills the screen and is revealed one step at a time
  function endPresent() {
    presenting = false; lastAt = -1;
    document.body.classList.remove('present');
    document.removeEventListener('keydown', presentKey, true);
  }
  function present(on) {
    if (on && stage !== 'steps') return false;
    if (!on) { endPresent(); if (stage === 'steps') drawSteps(); return true; }
    presenting = true; lastAt = -1; revealed = !tryFirst || at === 0;
    document.body.classList.add('present');
    document.addEventListener('keydown', presentKey, true);
    drawPresent();
    return true;
  }
  function presentKey(e) {
    if (!presenting) return;
    const go = (fn) => { e.preventDefault(); e.stopPropagation(); fn(); };
    if (e.key === 'Escape') go(() => present(false));
    else if ([' ', 'ArrowRight', 'ArrowDown', 'PageDown', 'Enter'].includes(e.key)) go(next);
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) go(back);
  }
  function drawPresent() {
    stage = 'steps'; host = box;
    if (dock) { dock.hidden = true; dock.innerHTML = ''; }
    if (at < lastAt) revealed = true;                       // going back: nothing to hide
    else if (at !== lastAt) revealed = !tryFirst || at === 0;
    lastAt = at;
    box.hidden = false; box.innerHTML = '';
    const head = el('div', 'wtitle ptitle');
    head.append(el('span', 'ptext', `${spec.title}`));
    const bar = el('span', 'pctl');
    const pb = (label, fn, cls = '') => { const b = el('button', `pbtn ${cls}`.trim(), label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); }); bar.append(b); };
    pb(`Try first: ${tryFirst ? 'on' : 'off'}`, () => { tryFirst = !tryFirst; revealed = !tryFirst; drawPresent(); }, tryFirst ? 'on' : '');
    pb('A−', () => zoom(-0.1)); pb('A+', () => zoom(0.1)); pb('✕ Exit', () => present(false));
    head.append(bar); box.append(head);
    const body = el('div', 'wform pbody');
    const hidden = cardsInto(body, true);
    if (!hidden) revealed = true;        // nothing is blurred (two-column steps): the next press moves on
    body.addEventListener('click', (e) => { if (!e.target.closest('.wwidget, button')) next(); });   // tap anywhere for the next step
    box.append(body);
    const foot = el('div', 'wfoot rfoot pfoot');
    foot.append(
      btn('◂ Back', back),
      el('span', 'pcount', `Step ${at + 1} of ${steps.length}${hidden ? '  ·  tap the blurred working to reveal it' : ''}`),
      btn('Show all', () => { at = steps.length - 1; revealed = true; allShown = true; drawSteps(); }),
      btn(hidden ? 'Reveal' : at >= steps.length - 1 && !stagesLeft() ? 'Done ✓' : 'Next step ▸', () => (!hidden && at >= steps.length - 1 && !stagesLeft() ? present(false) : next()), 'wok'),   // Done leaves Present mode
    );
    box.append(foot);
    body.scrollTop = body.scrollHeight;
    onStage('steps', spec);
  }

  function open(s, pre = {}) { box.classList.remove('leaving'); if (dock) dock.classList.remove('leaving'); spec = s; exIdx = 0; preset = pre; values = {}; latexVals = {}; matCells = {}; matDims = {}; steps = []; drawEntry(); }
  /** Restart: a fresh form for a new question ('Edit values' is the one that keeps the numbers) */
  const restart = () => { allShown = false; open(spec); };
  function close() {
    endExport();
    if (presenting) endPresent();
    const was = stage !== null;
    const finish = () => {                           // only hide when nothing else was opened in the meantime
      box.classList.remove('leaving'); if (dock) dock.classList.remove('leaving');
      if (stage === null) { box.hidden = true; box.innerHTML = ''; if (dock) { dock.hidden = true; dock.innerHTML = ''; } }
    };
    stage = null; spec = null; host = box;
    if (was && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      box.classList.add('leaving'); if (dock && !dock.hidden) dock.classList.add('leaving');
      setTimeout(finish, 190);
    } else finish();
    if (was) { onStage(null, null); onClose(); }
  }

  const onKeydown = (e) => {
    if (!stage) return;
    if (e.key === 'Enter' && e.target.tagName !== 'SELECT') { e.preventDefault(); e.stopPropagation(); key('ENTER'); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  };
  box.addEventListener('keydown', onKeydown, true);
  if (dock) dock.addEventListener('keydown', onKeydown, true);

  function key(tok) {
    if (!stage) return false;
    if (typeof tok === 'string' && tok.startsWith('SW:')) {
      const a = tok.slice(3);
      if (stage === 'ops') {
        if (a === 'edit') drawEntry(); else if (a === 'restart') restart(); else if (a === 'close') close();
        else if (a === 'next' || a === 'auto' || a === 'undo' || a === 'random') live[a]();
        else if (a === 'apply') live.enter();
        return true;
      }
      if (a === 'start') { if (stage === 'entry' && !working) start(); return true; }
      if (a === 'board') { if (spec && spec.board !== false) setBoard(!boardOn); return true; }
      if (a === 'try') { if (stage === 'steps') { tryFirst = true; at = 0; allShown = false; present(true); } else if (stage === 'entry') note('Press Start first, then Try first.'); return true; }
      if (a === 'present') { if (!presenting) tryFirst = false; }
      if (a === 'present') { if (stage === 'steps') present(!presenting); else if (stage === 'entry') note('Press Start first, then Present.'); return true; }
      if (stage === 'steps') { if (a === 'next') next(); else if (a === 'back') back(); else if (a === 'all') showAll(); else if (a === 'restart') restart(); else if (a === 'edit') drawEntry(); else if (a === 'pdf') exportSheet(); else if (a === 'close') close(); }
      return true;
    }
    if (tok === 'ESC' || tok === 'MENU' || tok === 'VCALC' || tok === 'VGRAPH') { close(); return true; }
    if (tok === 'ENTER' || tok === 'ENTERAPPROX') {
      if (stage === 'entry') {
        const inputs = [...host.querySelectorAll('math-field, input.wcell')];
        const k = inputs.indexOf(document.activeElement);
        if (k >= 0 && k < inputs.length - 1) inputs[k + 1].focus(); else if (!working) start();
      } else if (stage === 'ops') live.enter();
      else next();
      return true;
    }
    if (tok === 'UP' || tok === 'DOWN') {
      if (stage === 'ops') {
        const f = [...box.querySelectorAll('math-field')];
        f[Math.min(f.length - 1, Math.max(0, f.indexOf(document.activeElement) + (tok === 'DOWN' ? 1 : -1)))]?.focus();
        return true;
      }
      if (stage === 'steps') { if (tok === 'DOWN') next(); else back(); return true; }
      const cur = document.activeElement;
      if (cur?.dataset?.cell) {
        // inside a matrix: up / down move along the column; past the edge (and in a vector row) jump to the previous / next input group
        const di = tok === 'DOWN' ? 1 : -1;
        if (!cur.closest('.wvec')) {
          const [i, j] = cur.dataset.cell.split(',').map(Number);
          const nb = cur.parentElement.querySelector(`[data-cell="${i + di},${j}"]`);
          if (nb) { nb.focus(); return true; }
        }
        const groups = [...host.querySelectorAll('[data-key]')];
        const gi = groups.indexOf(cur.closest('[data-key]')), tg = groups[gi + di];
        if (tg) {
          const fs = tg.matches('math-field, input, select') ? [tg] : [...tg.querySelectorAll('math-field')];
          (di > 0 ? fs[0] : fs[fs.length - 1])?.focus();
        }
        return true;
      }
      const inputs = [...host.querySelectorAll('math-field, input.wcell')];
      const k = inputs.indexOf(document.activeElement);
      inputs[Math.min(inputs.length - 1, Math.max(0, k + (tok === 'DOWN' ? 1 : -1)))]?.focus();
      return true;
    }
    return false;
  }

  return { open, close, isOpen: () => stage !== null, key, present: () => (stage === 'steps' ? (present(!presenting), true) : false) };
}

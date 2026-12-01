import katex from 'katex';
import 'katex/dist/katex.min.css';
import './style.css';
import 'mathlive';
import { MathfieldElement } from 'mathlive';
import { evaluate, initEngine, cancel, clearVars, isUserFunction, setAngle } from './engine.js';
import { giacToLatex } from './giactex.js';
import { latexToGiac } from './latex.js';
import { mathPress, pasteResult } from './mathinput.js';
import { buildKeys, buildWizKeys, LAYOUTS } from './keys.js';
import { buildBlock2 } from './keys2.js';
import { PROFILES } from './menutree.js';
import { createMenu } from './menu.js';
import { buildPanels } from './panels.js';
import { createWizard, specFor, setWizardLimits } from './wizard.js';
import { createRowOps } from './rowops.js';
import { createRowOpsSym } from './rowopsym.js';
import { createAdjoint } from './adjoint.js';
import { createDeterminant } from './determinant.js';
import { createStepWiz } from './stepwiz.js';
import { createExplorer } from './explore3d.js';
import { noKeyboard, guardMathfield, installKeyboardGuard } from './touch.js';
import { STEP_WIZARDS } from './stepwizards.js';

const $ = (id) => document.getElementById(id);
const BS = String.fromCharCode(92);
const hint = (t) => entry.setAttribute('placeholder', t ? BS + 'text{' + t + '}' : '');
MathfieldElement.fontsDirectory = import.meta.env.BASE_URL + 'fonts';
MathfieldElement.soundsDirectory = null;
const entry = $('entry'), hist = $('history'), rowsBox = $('rows'), pad = $('pad'), pad2 = $('pad2');
// MathLive turns a typed "log" into log with a base box; STPM "log(x)" is base 10, so keep plain log (type log_ for a base)
entry.inlineShortcuts = { ...entry.inlineShortcuts, log: BS + 'log' };
installKeyboardGuard();
guardMathfield(entry);

// ---- Menu key (Nspire style) ---------------------------------------------
// Two menu styles, switchable at any time: MyInspire (TI-Nspire layout) and
// STPM954 (follows the syllabus: Term 1/2/3 x six topics). Trees: menutree.js.
let profile = 'inspire';
try { const p = localStorage.getItem('cas-profile'); if (PROFILES[p]) profile = p; } catch {}

const menu = createMenu($('menu'), {
  onLeaf(it) {
    if (it.run) return runAction(it.run);
    insertTemplate(it.i);
  },
});

// Input wizard: multi-argument functions (dot product, determinant, integral limits ...) ask for their values in a form
let wizardOn = true;
try { if (localStorage.getItem('cas-wizard') === 'off') wizardOn = false; } catch {}
setWizardLimits({ maxVec: profile === 'stpm' ? 3 : 5, maxMat: profile === 'stpm' ? 3 : 5 });
const wiz = createWizard($('wiz'), { onSubmit: (text) => runInput(text), onClose: () => { target = entry; } });
const rowops = createRowOps($('rowops'), {
  onDone: (rows) => { items.push(...rows.map((r) => ({ ...r, kind: 'step' }))); lastAns = rows[rows.length - 1].text; render(); },
  onClose: () => { target = entry; },
});
// same dialog frame, algebraic entries (letters allowed) - the numbers-only wizard above stays as it is
const rowopsSym = createRowOpsSym($('rowops'), {
  onDone: (rows) => { items.push(...rows.map((r) => ({ ...r, kind: 'step' }))); lastAns = rows[rows.length - 1].text; render(); },
  onClose: () => { target = entry; },
});
const adjoint = createAdjoint($('rowops'), {
  onDone: (rows) => { items.push(...rows.map((r) => ({ ...r, kind: 'step' }))); lastAns = rows[rows.length - 1].text; render(); },
  onClose: () => { target = entry; },
});
const determinant = createDeterminant($('rowops'), {
  onDone: (rows) => { items.push(...rows.map((r) => ({ ...r, kind: 'step' }))); lastAns = rows[rows.length - 1].text; render(); },
  onClose: () => { target = entry; },
});
// Wizard keypad: on a wide screen the entry form is docked above the keys (#wizdock) and the keys shrink to what
// the wizard needs; the steps then fill the big screen area with Back / Next on the keypad.
const WIDE = window.matchMedia('(min-width:760px)');
const LANDSCAPE = window.matchMedia('(min-width:760px) and (min-aspect-ratio:1/1)');
const KEYSETS = {
  vec: ['vecline', 'vecplane', 'vecops', 'vecdist', 'linerel', 'lineplane', 'planeplane'],
  mat: ['matinv', 'matops', 'matsolve', 'cramer'],
  cx: ['cxarith', 'cxpolar', 'cxdemoivre', 'cxsqrt'],
  num: ['permcomb', 'prob2', 'bayes', 'binomial', 'poisson', 'discrete', 'normal', 'ci', 'htest', 'regression', 'newton', 'bisection', 'fixedpoint', 'trapsimp', 'ap', 'gp'],
};
const keySetOf = (id) => Object.keys(KEYSETS).find((k) => KEYSETS[k].includes(id)) || 'calc';
let wizSet = 'calc', wizFull = false;
function onWizStage(stage) {
  const body = document.body;
  const keysOn = !!stage && WIDE.matches;          // short wizard keypad (tablets and desktops)
  const dockOn = keysOn && LANDSCAPE.matches;      // entry form docked above the keys (landscape only)
  body.classList.toggle('wiz-keys', keysOn);
  body.classList.toggle('wiz-dock', dockOn);
  body.classList.toggle('wiz-full', keysOn && stage === 'entry' && wizFull);
  if (keysOn) {
    buildWizKeys($('wizpad'), press, wizSet, stage);
    if (stage === 'entry') {
      const t = $('rowops').querySelector('.wtitle');
      if (t) { const b = document.createElement('button'); b.type = 'button'; b.className = 'wzfull'; b.textContent = wizFull ? 'Wizard keys' : 'Full keypad'; b.onclick = () => { wizFull = !wizFull; onWizStage('entry'); const f = $('rowops').querySelector('math-field'); if (f) f.focus(); }; t.append(b); }
    }
  }
  updWizOpen();
}
const stepwiz = createStepWiz($('rowops'), {
  onDone: (rows) => { items.push(...rows.map((r) => ({ ...r, kind: 'step' }))); lastAns = rows[rows.length - 1].text; render(); },
  onClose: () => { target = entry; },
  dock: $('wizdock'), docked: () => LANDSCAPE.matches, onStage: onWizStage,
});
function openStepWiz(id) { deselect(); wiz.close(); closeDialogs(stepwiz); wizSet = keySetOf(id); wizFull = false; stepwiz.open(STEP_WIZARDS[id]); }
const explorer = createExplorer($('rowops'), { onClose: () => { target = entry; } });
function openExplorer() { deselect(); wiz.close(); closeDialogs(explorer); explorer.open(); }
// only one of the matrix dialogs (they share one frame) is open at a time
function closeDialogs(except) { for (const d of [rowops, rowopsSym, adjoint, determinant, stepwiz, explorer]) if (d !== except && d.isOpen()) d.close(); }
function openRowOps() { deselect(); wiz.close(); closeDialogs(rowops); rowops.open(); }
function openRowOpsSym() { deselect(); wiz.close(); closeDialogs(rowopsSym); rowopsSym.open(); }
function openDeterminant() { deselect(); wiz.close(); closeDialogs(determinant); determinant.open(); }
function openAdjoint() { deselect(); wiz.close(); closeDialogs(adjoint); adjoint.open(); }
function insertTemplate(t) {
  // STPM954: keys/shortcuts that have a step-by-step wizard open it (see stpmKeyWizard)
  if (profile === 'stpm' && !anyDialog()) { const act = stpmKeyWizard(t); if (act) { deselect(); return runAction(act); } }
  const sp = wizardOn && specFor(t);
  if (sp) { deselect(); wiz.open(sp); } else press(t);
}

function runAction(name) {
  if (name.startsWith('sw:')) return openStepWiz(name.slice(3));
  if (name === 'explore3d') return openExplorer();
  if (name === 'rowops') return openRowOps();
  if (name === 'rowopsym') return openRowOpsSym();
  if (name === 'adjoint') return openAdjoint();
  if (name === 'determinant') return openDeterminant();
  if (name === 'clearVars') return clearAll();
  if (name === 'clearHistory') { items = []; return render(); }
  if (name.startsWith('g:')) return $(name.slice(2)).click();
}

function openMenu() {
  const p = PROFILES[profile];
  menu.open(document.body.dataset.view === 'graph' ? p.graph : p.calc);
}

function setProfile(p) {
  profile = p;
  setWizardLimits({ maxVec: p === 'stpm' ? 3 : 5, maxMat: p === 'stpm' ? 3 : 5 });
  try { localStorage.setItem('cas-profile', p); } catch {}
  $('profile').textContent = PROFILES[p].name;
  document.body.classList.toggle('prof-stpm', p === 'stpm');
  menu.close();
  if (typeof fitSoon === 'function') fitSoon();
  if (typeof renderPad2 === 'function') renderPad2();
}

async function clearAll() {
  await clearVars();
  items.push({ input: 'Clear variables', text: 'Done', tex: 'Done', kind: 'step' });
  render();
}

let keyLayout = 'inspire';
try { if (localStorage.getItem('cas-keys') === 'hp') keyLayout = 'hp'; } catch {}
function renderPad() {
  pad.classList.add('keys');
  buildKeys(pad, press, keyLayout);
  $('keylayout').textContent = 'Layout: ' + LAYOUTS[keyLayout].name;
  document.body.classList.toggle('kb-hp', keyLayout === 'hp');
  if (typeof renderPad2 === 'function') renderPad2();
}
$('keylayout').onclick = () => {
  keyLayout = keyLayout === 'hp' ? 'inspire' : 'hp';
  try { localStorage.setItem('cas-keys', keyLayout); } catch {}
  renderPad();
};

let target = entry;
document.addEventListener("focusin", (e) => { if (e.target.matches("input, math-field")) target = e.target; });

// Operators typed on an empty entry line continue from the last answer (like the Nspire: "+5" -> "ans+5").
const ANS_OPS = new Set(['+', '-', '*', '/', '^', '^2']);

// keypad / shortcut templates that have a wizard in STPM954 mode  ->  the menu action to run
function stpmKeyWizard(ins) {
  if (typeof ins !== 'string') return null;
  if (/^taylor\(/.test(ins)) return 'sw:maclaurin';
  if (/^det\(/.test(ins)) return 'determinant';
  if (/^sum\(/.test(ins)) return 'sw:sigma';
  if (/^inv\(/.test(ins)) return 'adjoint';
  if (/^solve\(/.test(ins)) return 'sw:solveeq';
  if (/^diff\(/.test(ins)) return 'sw:deriv';
  if (/^integrate\(/.test(ins)) return /^integrate\([^,]*,\s*x\)$/.test(ins.replace(/\|/g, '')) || /^integrate\(\|?,\|?x\|?\)$/.test(ins) ? 'sw:integbasic' : 'sw:defint';
  if (/^limit\(/.test(ins)) return 'sw:limit';
  if (/^(nCr|nPr)\(/.test(ins)) return 'sw:permcomb';
  if (/^binomial(_cdf)?\(/.test(ins)) return 'sw:binomial';
  return null;
}

function press(ins) {
  if (wiz.isOpen() && wiz.key(ins)) return;
  if (rowops.isOpen() && rowops.key(ins)) return;
  if (rowopsSym.isOpen() && rowopsSym.key(ins)) return;
  if (adjoint.isOpen() && adjoint.key(ins)) return;
  if (determinant.isOpen() && determinant.key(ins)) return;
  if (stepwiz.isOpen() && stepwiz.key(ins)) return;
  if (explorer.isOpen() && explorer.key(ins)) return;
  if (ins === 'VCALC' || ins === 'VGRAPH') return setView(ins === 'VCALC' ? 'calc' : 'graph');
  if (ins === 'MENU') { deselect(); return menu.isOpen() ? menu.close() : openMenu(); }
  if (menu.isOpen()) { menu.key(ins); return; }
  if (ins === 'ENTERAPPROX') return sel ? pasteSelected() : busy ? cancel() : run('approx');   // 2nd + ↵ : this answer as a decimal
  if (ins === 'ENTER') return sel ? pasteSelected() : busy ? cancel() : run();
  if (ins === 'ESC') { if (busy) return cancel(); if (sel) return deselect(); return target === entry ? entry.setValue('') : setVal('', 0); }
  if (ins === 'UP' || ins === 'DOWN') return moveSel(ins === 'UP' ? -1 : 1);
  // STPM954: a function key that has a step-by-step wizard opens the wizard instead of giving a bare answer
  if (profile === 'stpm' && !anyDialog()) { const act = stpmKeyWizard(ins); if (act) { deselect(); return runAction(act); } }
  // a function key with several inputs (solve, d/dx, integral, nCr ...) opens its input form, not just the menu entries
  if (wizardOn && typeof ins === 'string' && !anyDialog()) { const sp = specFor(ins); if (sp) { deselect(); wiz.open(sp); return; } }
  deselect();
  if (ins === 'NEG') ins = '-';
  else if (target === entry && lastAns && ANS_OPS.has(ins) && !entry.getValue('latex-expanded').trim()) mathPress(entry, 'ans');
  if (target === entry || target.tagName === 'MATH-FIELD') return mathPress(target, ins);   // the entry line and the wizards' natural-input boxes
  target.focus();
  const s = target.selectionStart, e = target.selectionEnd, v = target.value;
  if (ins === 'BACK') {
    if (s !== e) setVal(v.slice(0, s) + v.slice(e), s);
    else if (s > 0) setVal(v.slice(0, s - 1) + v.slice(e), s - 1);
    return;
  }
  if (ins === 'HOME') return target.setSelectionRange(0, 0);
  if (ins === 'END') return target.setSelectionRange(v.length, v.length);
  if (ins === 'CLEAR') return setVal('', 0);
  if (ins === 'LEFT') return target.setSelectionRange(Math.max(0, s - 1), Math.max(0, s - 1));
  if (ins === 'RIGHT') return target.setSelectionRange(s + 1, s + 1);
  const caret = ins.indexOf('|');
  const text = ins.replace('|', '');
  setVal(v.slice(0, s) + text + v.slice(e), s + (caret < 0 ? text.length : caret));
}
function setVal(v, pos) { target.value = v; target.setSelectionRange(pos, pos); target.dispatchEvent(new Event("input")); }

// ---- history ------------------------------------------------------------
let mode = 'exact';
let items = [];
try { items = JSON.parse(localStorage.getItem('cas-history') || '[]'); } catch {}
let lastAns = items.length ? items[items.length - 1].text : null;

// Selection in the history (Nspire: up-arrow highlights an earlier entry, Enter pastes it)
let sel = null; // { idx, part: 'in' | 'out' }
function deselect() { if (sel) { sel = null; paintSel(); } }
function paintSel() {
  rowsBox.querySelectorAll('.sel').forEach((n) => n.classList.remove('sel'));
  if (!sel) return;
  const row = rowsBox.children[sel.idx];
  const node = row && row.querySelector(sel.part === 'in' ? '.in' : '.out');
  if (node) { node.classList.add('sel'); node.scrollIntoView({ block: 'nearest' }); }
}
function moveSel(d) {
  if (!items.length) return;
  if (!sel) { if (d < 0) sel = { idx: items.length - 1, part: 'out' }; }
  else if (d < 0) {
    if (sel.part === 'out') sel.part = 'in';
    else if (sel.idx > 0) sel = { idx: sel.idx - 1, part: 'out' };
  } else if (sel.part === 'in') sel.part = 'out';
  else if (sel.idx < items.length - 1) sel = { idx: sel.idx + 1, part: 'in' };
  else sel = null;
  paintSel();
  if (!sel) hist.scrollTop = hist.scrollHeight;
}
function pasteSelected() {
  const it = items[sel.idx], part = sel.part;
  deselect();
  target = entry; entry.focus();
  if (part === 'in') {
    if (it.latex) entry.insert(it.latex, { focus: true, feedback: false });
    else pasteResult(entry, it.input);
  } else if (!it.err) pasteResult(entry, it.text);
}

const saveHistory = () => { try { localStorage.setItem('cas-history', JSON.stringify(items.slice(-100))); } catch {} };
function render() {
  sel = null;
  rowsBox.innerHTML = '';
  for (const it of items) {
    const row = document.createElement('div');
    row.className = 'row' + (it.err ? ' err' : '') + (it.kind === 'step' ? ' step' : '');
    const i = document.createElement('div');
    i.className = 'in' + (it.kind === 'step' ? ' step' : '');
    if (it.kind === 'step') i.textContent = it.input;            // wizard step titles are labels, not maths
    else {
      // typed lines carry MathLive's LaTeX; other lines (the input forms) are Giac text and are converted here
      const shown = it.latex || it.nat || giacToLatex(it.input);
      if (shown) {
        try { katex.render(shown, i, { throwOnError: true }); if (!it.latex) it.nat = shown; }
        catch { i.textContent = it.input; i.classList.add('plain'); }
      } else { i.textContent = it.input; i.classList.add('plain'); }
    }
    const o = document.createElement('div');
    o.className = 'out';
    if (it.err) o.textContent = it.err;
    else {
      try { katex.render(it.tex, o, { throwOnError: true, displayMode: false }); }
      catch { o.textContent = it.text; }
    }
    // tap an entry to paste it into the entry line, tap a result to paste the result
    i.onclick = () => { sel = { idx: [...rowsBox.children].indexOf(row), part: 'in' }; pasteSelected(); };
    if (!it.err) o.onclick = () => { sel = { idx: [...rowsBox.children].indexOf(row), part: 'out' }; pasteSelected(); };
    row.append(i, o);
    rowsBox.append(row);
  }
  hist.scrollTop = hist.scrollHeight;
  saveHistory();
}

let busy = false, engineReady = false;
async function runInput(input) {
  if (busy || !engineReady) return;
  busy = true; hint('Calculating… press esc to stop');
  try {
    const r = await evaluate(input, { mode, ans: lastAns });
    items.push({ input, text: r.text, tex: r.tex });
    if (!r.assigned) lastAns = r.text;
  } catch (err) {
    items.push({ input, err: String(err.message || err) });
  }
  busy = false; hint('');
  render();
}

async function run(forceMode) {
  if (busy || !engineReady) return;
  const latex = entry.getValue('latex-expanded').trim();
  if (!latex) return;
  let input;
  try { input = latexToGiac(latex, { isFunc: isUserFunction }); }
  catch (err) { items.push({ input: latex, latex, err: String(err.message || err) }); render(); return; }
  busy = true; hint('Calculating… press esc to stop'); entry.setValue('');
  try {
    const r = await evaluate(input, { mode: forceMode || mode, ans: lastAns });
    items.push({ input, latex, text: r.text, tex: r.tex });
    if (!r.assigned) lastAns = r.text;
  } catch (err) {
    items.push({ input, latex, err: String(err.message || err) });
  }
  busy = false; hint('');
  render();
}

entry.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !menu.isOpen()) { e.preventDefault(); e.stopPropagation(); press(e.ctrlKey || e.shiftKey ? 'ENTERAPPROX' : 'ENTER'); } }, true);
// physical arrows move through the history while the entry line is empty
entry.addEventListener('keydown', (e) => {
  if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !menu.isOpen() && (sel || !entry.getValue('latex-expanded').trim())) { e.preventDefault(); e.stopPropagation(); press(e.key === 'ArrowUp' ? 'UP' : 'DOWN'); }
  else if (e.key === 'Escape' && !menu.isOpen() && (sel || busy)) { e.preventDefault(); e.stopPropagation(); press('ESC'); }
}, true);
// click on the empty part of the screen = focus the entry line
hist.addEventListener('pointerdown', (e) => { if (e.target === hist || e.target === rowsBox || e.target.id === 'entryrow') { e.preventDefault(); target = entry; entry.focus(); } });

// Physical keyboard: F2 or Ctrl+M opens the menu; while it is open, digits/letters pick items.
const KEYMAP = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', Enter: 'ENTER', Escape: 'ESC', Backspace: 'BACK' };
document.addEventListener('keydown', (e) => {
  if (e.key === 'F2' || (e.ctrlKey && e.key.toLowerCase() === 'm')) { e.preventDefault(); press('MENU'); return; }
  if (!menu.isOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
  const tok = KEYMAP[e.key] || (e.key.length === 1 ? e.key : null);
  if (!tok) return;
  e.preventDefault(); e.stopPropagation();
  menu.key(tok);
}, true);
document.addEventListener('pointerdown', (e) => { if (menu.isOpen() && !e.composedPath().some((n) => n.id === 'menu' || n.id === 'keys')) menu.close(); });
// ---- theme (dark / light) --------------------------------------------------
let theme = 'dark';
try { const t = localStorage.getItem('cas-theme'); if (t === 'light' || t === 'dark') theme = t; } catch {}
function applyTheme(t) {
  theme = t;
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('cas-theme', t); } catch {}
  $('theme').textContent = t === 'light' ? 'Dark' : 'Light';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', t === 'light' ? '#cfd4db' : '#1b1d22');
  setCurveTheme(t);
  if (typeof buildFnList === 'function' && graph) { buildFnList(); graph.resize(); }
}
$('theme').onclick = () => applyTheme(theme === 'dark' ? 'light' : 'dark');
$('profile').onclick = () => setProfile(profile === 'inspire' ? 'stpm' : 'inspire');
$('clear').onclick = () => { items = []; render(); };
let angle = 'deg';
try { if (localStorage.getItem('cas-angle') === 'rad') angle = 'rad'; } catch {}
function applyAngle(a) {
  angle = a;
  try { localStorage.setItem('cas-angle', a); } catch {}
  $('angle').textContent = a === 'deg' ? 'Deg' : 'Rad';
  $('angle').classList.toggle('on', a === 'rad');
  setAngle(a).catch(() => {});
}
$('angle').onclick = () => applyAngle(angle === 'deg' ? 'rad' : 'deg');
$('angle').textContent = angle === 'deg' ? 'Deg' : 'Rad';
$('angle').classList.toggle('on', angle === 'rad');
$('mode').onclick = () => {
  mode = mode === 'exact' ? 'approx' : 'exact';
  $('mode').textContent = mode === 'exact' ? 'Exact' : 'Approx';
  $('mode').classList.toggle('on', mode === 'approx');
};

// extra panels above the keypad (wide layout only; CSS hides them on narrow screens)
let zoomLevel = 1;
try { zoomLevel = Number(localStorage.getItem('cas-zoom')) || 1; } catch {}
hist.style.zoom = zoomLevel; $('rowops').style.zoom = zoomLevel;   // A-/A+ also enlarge the wizard steps (for the projector)
const termsOf = () => PROFILES.stpm.calc.items.filter((n) => /^Term/.test(n.l));
const anyDialog = () => wiz.isOpen() || rowops.isOpen() || rowopsSym.isOpen() || adjoint.isOpen() || determinant.isOpen() || stepwiz.isOpen() || explorer.isOpen();
// a key of the panels or of the second key block: types into an open wizard box, otherwise into the entry line
const panelPress = (t) => { if (anyDialog()) return press(t); target = entry; entry.focus(); insertTemplate(t); };
const openTopic = (ti, k) => {
  const term = termsOf()[ti];
  deselect();
  menu.openPath([PROFILES.stpm.calc, term, term.items[k]]);
};
function renderPad2() {
  buildBlock2(pad2, { profile, layout: keyLayout, syllabus: termsOf, onKey: panelPress, onTopic: openTopic });
  if (typeof fitSoon === 'function') fitSoon();
}
buildPanels($('extras'), {
  rowops: openRowOps,
  explore: openExplorer,
  rowopsSym: openRowOpsSym,
  adjoint: openAdjoint,
  determinant: openDeterminant,
  press: panelPress,
  wizard: () => wizardOn,
  toggleWizard: () => {
    wizardOn = !wizardOn;
    try { localStorage.setItem('cas-wizard', wizardOn ? 'on' : 'off'); } catch {}
  },
  syllabus: termsOf,
  openTopic: (ti, k) => {
    const term = termsOf()[ti];
    deselect();
    menu.openPath([PROFILES.stpm.calc, term, term.items[k]]);
  },
  getItem: () => (sel ? items[sel.idx] : items[items.length - 1]),
  getAll: () => items,
  zoom: (d) => {
    zoomLevel = Math.min(2, Math.max(0.7, Math.round((zoomLevel + d) * 10) / 10));
    hist.style.zoom = zoomLevel; $('rowops').style.zoom = zoomLevel;
    try { localStorage.setItem('cas-zoom', String(zoomLevel)); } catch {}
  },
  proxy: (id) => $(id).click(),
});
$('extras').hidden = false;
document.body.classList.toggle('prof-stpm', profile === 'stpm');

// The key area never scrolls: if the keys are taller than the room they have, shrink them (CSS var --kscale)
function fitKeys() {
  const keys = $('keys');
  const root = document.documentElement.style;
  root.setProperty('--kscale', '1');
  if (!keys.clientHeight) return;
  // the keys are pushed to the bottom, so overflow goes upwards and scrollHeight does not see it:
  // add up the heights of the blocks instead
  const needed = () => [...keys.children].reduce((h, c) => h + (c.hidden ? 0 : c.offsetHeight), 0);
  const shrink = () => {
    let scale = 1;
    for (let i = 0; i < 10 && needed() > keys.clientHeight + 1 && scale > 0.45; i++) {
      scale = Math.max(0.45, scale * (keys.clientHeight / needed()) * 0.98);
      root.setProperty('--kscale', scale.toFixed(3));
    }
  };
  keys.classList.remove('squeezed');
  shrink();
  // still too tall at the smallest key size: drop the panel rows above the keys and try again
  if (needed() > keys.clientHeight + 1) { keys.classList.add('squeezed'); root.setProperty('--kscale', '1'); shrink(); }
}
let fitTimer = 0;
const fitSoon = () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitKeys, 60); };
window.addEventListener('resize', fitSoon);
window.addEventListener('orientationchange', fitSoon);
if (window.visualViewport) window.visualViewport.addEventListener('resize', fitSoon);
$('extras').addEventListener('panelschange', fitSoon);

// while a wizard / explorer is open the second key block is hidden (CSS body.wiz-open) so the wizard gets more room
function updWizOpen() { document.body.classList.toggle('wiz-open', !$('rowops').hidden || !$('wiz').hidden || stepwiz.isOpen()); fitSoon(); }
{
  const upd = updWizOpen;
  const mo = new MutationObserver(upd);
  mo.observe($('rowops'), { attributes: true, attributeFilter: ['hidden'] });
  mo.observe($('wiz'), { attributes: true, attributeFilter: ['hidden'] });
}

// keys on the left or right of the screen (wide layouts)
let side = 'left';
try { if (localStorage.getItem('cas-side') === 'right') side = 'right'; } catch {}
function applySide(v) {
  side = v;
  document.body.dataset.side = v;
  $('side').textContent = v === 'right' ? 'Keys: right' : 'Keys: left';
  try { localStorage.setItem('cas-side', v); } catch {}
  requestAnimationFrame(() => { try { graph.resize(); } catch { /* graph not ready */ } });
}
$('side').onclick = () => applySide(side === 'left' ? 'right' : 'left');
applySide(side);

renderPad(); render(); fitSoon(); $('profile').textContent = PROFILES[profile].name;

// ---- Graph view ---------------------------------------------------------
import { createGraph, COLORS, setCurveTheme } from './graph.js';

const graph = createGraph($('canvas'));
let gfns = [{ src: '', on: true }, { src: '', on: true }, { src: '', on: true }, { src: '', on: true }];
try {
  const saved = JSON.parse(localStorage.getItem('cas-graph') || 'null');
  if (saved && saved.length === 4) gfns = saved;
} catch {}
if (!gfns.some((f) => f.src)) gfns[0].src = 'sin(x)';

const inputs = [];
function buildFnList() {
  const box = $('fnlist');
  box.innerHTML = '';
  gfns.forEach((f, i) => {
    const row = document.createElement('div'); row.className = 'fnrow';
    const dot = document.createElement('button'); dot.className = 'dot';
    dot.style.borderColor = COLORS[i]; dot.style.background = f.on ? COLORS[i] : 'transparent';
    dot.onclick = () => { f.on = !f.on; dot.style.background = f.on ? COLORS[i] : 'transparent'; applyGraph(); };
    const lbl = document.createElement('span'); lbl.className = 'lbl'; lbl.textContent = `f${i + 1}(x)=`;
    const inp = document.createElement('input');
    noKeyboard(inp); inp.autocomplete = 'off'; inp.spellcheck = false;
    inp.value = f.src;
    inp.addEventListener('input', () => { f.src = inp.value; applyGraph(); });
    inputs[i] = inp;
    row.append(dot, lbl, inp);
    box.append(row);
  });
}
async function applyGraph() {
  const errs = await graph.setFunctions(gfns);
  if (!errs) return;
  errs.forEach((e, i) => inputs[i] && inputs[i].classList.toggle('bad', !!e));
  $('gstatus').textContent = '';
  try { localStorage.setItem('cas-graph', JSON.stringify(gfns)); } catch {}
}

function setView(v) {
  menu.close();
  document.body.dataset.view = v;
  if (v === 'calc') document.body.classList.remove('editing');
  $('vCalc').classList.toggle('on', v === 'calc');
  $('vGraph').classList.toggle('on', v === 'graph');
  if (v === 'graph') { target = inputs[0] || target; requestAnimationFrame(() => graph.resize()); }
  else target = entry;
}
$('vCalc').onclick = () => setView('calc');
$('vGraph').onclick = () => setView('graph');

$('gEdit').onclick = () => {
  const on = document.body.classList.toggle('editing');
  $('gEdit').classList.toggle('on', on);
  if (on) { target = inputs.find((i) => !i.value) || inputs[0]; target.focus(); }
};
const status = (t) => { $('gstatus').textContent = t; };
$('gTrace').onclick = () => { const r = graph.toggleTrace(); $('gTrace').classList.toggle('on', !!r); status(r ? `Tracing ${r} — drag to move` : ''); };
const analyzeBtn = (id, kind, name) => { $(id).onclick = () => { const n = graph.analyze(kind); status(n ? `${n} ${name}` : `No ${name} in view`); }; };
analyzeBtn('gZero', 'zero', 'zeros');
analyzeBtn('gMin', 'min', 'minima');
analyzeBtn('gMax', 'max', 'maxima');
analyzeBtn('gInt', 'intersect', 'intersections');
$('gFit').onclick = () => graph.fit();
$('gIn').onclick = () => graph.zoom(0.7);
$('gOut').onclick = () => graph.zoom(1 / 0.7);
$('gReset').onclick = () => graph.reset();

new ResizeObserver(() => graph.resize()).observe($('canvas'));
buildFnList();
applyTheme(theme);
applyGraph();
graph.resize();
graph.reset();

// Warm up the engine in the background and tell the user when it is ready.
hint('Loading CAS engine…');
initEngine().then(() => setAngle(angle)).then(() => { engineReady = true; hint(''); })
  .catch((e) => { hint(String(e.message || e)); });

// The lesson view: a list of lessons, and a lesson page made from blocks (see ibp.js for the block types).
// Exercises take their answer in a natural-input box; the keypad on the left writes into it like anywhere else.
import katex from 'katex';
import { latexToGiac } from '../latex.js';
import { isUserFunction } from '../engine.js';
import { guardMathfield } from '../touch.js';
import { LESSONS } from './index.js';
import { checkAnswer } from './check.js';

const BS = String.fromCharCode(92);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
/** '@' stands for a backslash in lesson text */
const km = (s, display = false) => katex.renderToString(String(s).split('@').join(BS), { displayMode: display, throwOnError: false });
/** text with $maths$ and **bold** */
const rich = (text) => String(text).split(/(\$[^$]+\$)/).map((p) => (p.length > 1 && p.startsWith('$') && p.endsWith('$') ? km(p.slice(1, -1)) : esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'))).join('');

const KEY = 'cas-lessons';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const save = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private window: progress just is not kept */ } };
const taskIds = (lesson) => lesson.blocks.filter((b) => b.t === 'exercise' || b.t === 'choose').map((b) => b.id);

export function createLessonViewer(host, { openWizard, zoom }) {
  let progress = load();
  let current = null;
  const checks = new Map();      // math-field -> check function (so the keypad's Enter key can run it)

  const done = (id) => { progress[id] = true; save(progress); updateBar(); };
  const doneCount = (l) => taskIds(l).filter((i) => progress[i]).length;

  // ---- the list -------------------------------------------------------------------------------------------------------------
  function showIndex() {
    current = null; checks.clear();
    host.innerHTML = '';
    const top = mk('div', 'ls-top');
    top.append(mk('div', 'ls-title', 'Lessons'), zoomButtons());
    const body = mk('div', 'ls-body');
    body.append(mk('p', 'ls-lead', 'Short lessons with examples and exercises. Teach the idea here, then use the wizards to solve questions.'));
    const groups = new Map();
    for (const l of LESSONS) { const g = `Term ${l.term}  ·  Topic ${l.topic}`; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(l); }
    for (const [g, ls] of groups) {
      body.append(mk('div', 'ls-group', esc(g)));
      for (const l of ls) {
        const card = mk('button', `ls-card t${l.term - 1}`);
        const n = taskIds(l).length, d = doneCount(l);
        card.innerHTML = `<span class="ls-ct">${esc(l.title)}</span><span class="ls-cb">${esc(l.blurb)}</span><span class="ls-cm">about ${l.minutes} min  ·  exercises ${d}/${n}${d === n && n ? '  ✓' : ''}</span>`;
        card.addEventListener('click', () => open(l.id));
        body.append(card);
      }
    }
    host.append(top, body);
  }

  function zoomButtons() {
    const z = mk('div', 'ls-zoom');
    for (const [t, d] of [['A−', -0.1], ['A+', 0.1]]) { const b = mk('button', 'chip', t); b.addEventListener('click', () => zoom && zoom(d)); z.append(b); }
    return z;
  }

  // ---- one lesson -------------------------------------------------------------------------------------------------------------
  let bar = null;
  function updateBar() { if (bar && current) bar.textContent = `Exercises ${doneCount(current)}/${taskIds(current).length}`; }

  function open(id) {
    const lesson = LESSONS.find((l) => l.id === id);
    if (!lesson) return showIndex();
    current = lesson; checks.clear();
    host.innerHTML = '';
    const top = mk('div', 'ls-top');
    const back = mk('button', 'chip', '‹ Lessons'); back.addEventListener('click', showIndex);
    bar = mk('div', 'ls-prog');
    top.append(back, mk('div', 'ls-title', esc(lesson.title)), bar, zoomButtons());
    const body = mk('div', 'ls-body');
    const page = mk('div', 'ls-page');
    for (const b of lesson.blocks) { const el = block(b); if (el) page.append(el); }
    body.append(page);
    host.append(top, body);
    updateBar();
  }

  function block(b) {
    switch (b.t) {
      case 'h': return mk('h3', 'ls-h', rich(b.text));
      case 'p': return mk('p', 'ls-p', rich(b.text));
      case 'list': { const ul = mk('ul', 'ls-list'); for (const i of b.items) ul.append(mk('li', '', rich(i))); return ul; }
      case 'math': return mk('div', 'ls-math', km(b.tex, true));
      case 'idea': return mk('aside', 'ls-box idea', `<b class="ls-bt">${rich(b.title)}</b><div>${rich(b.text)}</div>`);
      case 'warn': return mk('aside', 'ls-box warn', `<b class="ls-bt">${rich(b.title)}</b><div>${rich(b.text)}</div>`);
      case 'table': {
        const t = mk('table', 'ls-table');
        t.innerHTML = `<thead><tr>${b.head.map((x) => `<th>${rich(x)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((x, i) => `<td${i === 0 ? ' class="k"' : ''}>${rich(x)}</td>`).join('')}</tr>`).join('')}</tbody>`;
        return t;
      }
      case 'figure': { const f = mk('figure', 'ls-fig'); const box = mk('div', 'ls-figbox'); f.append(box); if (b.caption) f.append(mk('figcaption', '', rich(b.caption))); queueMicrotask(() => b.build(box)); return f; }
      case 'derive': return stepper(null, b.steps, null);
      case 'example': return stepper(b, b.outline, b.wizard);
      case 'choose': return choose(b);
      case 'exercise': return exercise(b);
      case 'cta': { const c = mk('div', 'ls-cta'); c.append(mk('p', '', rich(b.text))); c.append(wizButton(b.label || 'Open the wizard', b.wizard, true)); return c; }
      default: return null;
    }
  }

  function wizButton(label, wizard, primary = false) {
    const btn = mk('button', `ls-btn${primary ? ' primary' : ''}`, esc(label));
    btn.addEventListener('click', () => openWizard(wizard.id, wizard.preset || {}));
    return btn;
  }

  /** lines revealed one at a time (a derivation, or the working of an example) */
  function stepper(ex, steps, wizard) {
    const card = mk('div', ex ? 'ls-example' : 'ls-derive');
    if (ex) { card.append(mk('div', 'ls-extitle', rich(ex.title))); card.append(mk('div', 'ls-math ls-problem', km(ex.problem, true))); }
    const list = mk('div', 'ls-steps');
    const rows = steps.map((s) => { const r = mk('div', 'ls-step'); r.hidden = true; r.append(mk('div', 'ls-math', km(s.tex, true)), mk('div', 'ls-why', rich(s.why))); list.append(r); return r; });
    let shown = 0;
    const next = mk('button', 'ls-btn primary'), all = mk('button', 'ls-btn', 'Show all'), reset = mk('button', 'ls-btn', 'Hide');
    const sync = () => { rows.forEach((r, i) => { r.hidden = i >= shown; }); next.textContent = shown === 0 ? (ex ? 'Show the working ▸' : 'Start ▸') : 'Next ▸'; next.hidden = all.hidden = shown >= rows.length; reset.hidden = shown === 0; };
    next.addEventListener('click', () => { shown = Math.min(rows.length, shown + 1); sync(); });
    all.addEventListener('click', () => { shown = rows.length; sync(); });
    reset.addEventListener('click', () => { shown = 0; sync(); });
    const bt = mk('div', 'ls-btns'); bt.append(next, all, reset);
    if (wizard) bt.append(wizButton('Open in the wizard ▸', wizard));
    card.append(list, bt); sync();
    return card;
  }

  function choose(b) {
    const card = mk('div', 'ls-choose');
    card.append(mk('div', 'ls-exq', rich(b.q)));
    const fb = mk('div', 'ls-fb'); fb.hidden = true;
    for (const o of b.options) {
      const btn = mk('button', 'ls-opt', rich(o.label));
      btn.addEventListener('click', () => { fb.hidden = false; fb.className = `ls-fb ${o.ok ? 'ok' : 'no'}`; fb.innerHTML = `${o.ok ? '✓ ' : '✗ '}${rich(o.why)}`; btn.classList.add(o.ok ? 'ok' : 'no'); if (o.ok) done(b.id); });
      card.append(btn);
    }
    card.append(fb);
    if (progress[b.id]) card.classList.add('solved');
    return card;
  }

  function exercise(ex) {
    const card = mk('div', 'ls-ex');
    card.append(mk('div', 'ls-exq', rich(ex.q)));
    const mf = document.createElement('math-field');
    mf.className = 'ls-mf';
    mf.setAttribute('inputmode', 'none'); mf.setAttribute('math-virtual-keyboard-policy', 'manual'); mf.setAttribute('smart-fence', 'true');
    mf.setAttribute('placeholder', BS + 'text{your answer}');
    queueMicrotask(() => guardMathfield(mf));
    const fb = mk('div', 'ls-fb'); fb.hidden = true;
    const hintBox = mk('div', 'ls-hint'); hintBox.hidden = true;
    let hintN = 0;
    const check = async () => {
      let ans = '', unreadable = false;
      try { const latex = mf.getValue('latex-expanded').trim(); ans = latex ? latexToGiac(latex, { isFunc: isUserFunction }) : ''; } catch (e) { unreadable = true; }
      fb.hidden = false; fb.className = 'ls-fb'; fb.textContent = 'Checking…';
      const res = unreadable ? { ok: false, msg: 'I could not read that. Check the brackets and that every × is written (for example 2x or 2 × x).' } : await checkAnswer(ex, ans);
      fb.className = `ls-fb ${res.ok ? 'ok' : 'no'}`;
      fb.innerHTML = `${res.ok ? '✓ ' : ''}${esc(res.msg)}${res.tex ? `<div class="ls-fbtex">${km(res.tex, true)}</div>` : ''}`;
      if (res.ok) { card.classList.add('solved'); done(ex.id); }
    };
    checks.set(mf, check);
    const bt = mk('div', 'ls-btns');
    const bc = mk('button', 'ls-btn primary', 'Check'); bc.addEventListener('click', check);
    const bh = mk('button', 'ls-btn', 'Hint');
    bh.addEventListener('click', () => {
      hintBox.hidden = false; hintBox.innerHTML = ex.hints.slice(0, ++hintN).map((h, i) => `<div><b>Hint ${i + 1}.</b> ${rich(h)}</div>`).join('');
      if (hintN >= ex.hints.length) bh.disabled = true;
    });
    bt.append(bc, bh, wizButton('Show solution ▸', ex.solution));
    card.append(mf, bt, fb, hintBox);
    if (progress[ex.id]) card.classList.add('solved');
    return card;
  }

  /** the keypad's Enter key checks the answer in the box that has the cursor */
  function key(ins) {
    if (ins !== 'ENTER' || !current) return false;
    const f = [...checks.keys()].find((m) => m === document.activeElement || m.contains(document.activeElement));
    if (!f) return false;
    checks.get(f)(); return true;
  }

  showIndex();
  return { open, showIndex, key, isLesson: () => !!current };
}

// A lesson page: a white, printable sheet read from top to bottom (concepts first, examples from easy to hard, then practice).
// Content is data (see ch7.js): a chapter is { n, title, sections: [{ h, blocks: [...] }] }. Block kinds:
//   { p }                       paragraph; $tex$ parts are maths, **bold** is bold
//   { rule: { title, tex, note } }   the boxed thing to remember
//   { tex }                     one displayed formula (an array = several lines)
//   { graph: { curves, points, view, caption } }   a plot2d scene (curves[].f are functions)
//   { table: { f, a, below, above, label } }       values of f as x approaches a from each side
//   { ex: { q, steps: [[tex, why], ...], ans, chk } }  a worked example; the working is hidden until "Show solution"
//   { mistake }                 a common slip
//   { practice: [{ q, a, why }] }   questions with the answer hidden until tapped
import katex from 'katex';
import './lesson.css';
import { createPlot2D } from '../plot2d.js';

const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const tex = (s, display = false) => { const e = el(display ? 'div' : 'span', display ? 'ltex' : ''); katex.render(s, e, { throwOnError: false, strict: false, displayMode: display }); return e; };
/** text with $tex$ and **bold** */
const rich = (parent, s) => {
  s.split('**').forEach((seg, j) => {
    if (!seg) return;
    const into = j % 2 ? parent.appendChild(el('b')) : parent;
    seg.split('$').forEach((part, i) => { if (!part) return; if (i % 2) into.append(tex(part)); else part.split('<br>').forEach((t, n) => { if (n) into.append(el('br')); if (t) into.append(document.createTextNode(t)); }); });
  });
  return parent;
};
const num = (v) => String(Math.round(v * 1e6) / 1e6);

const BLOCKS = {
  p: (b) => rich(el('p', 'lp'), b.p),
  tex: (b) => { const w = el('div', 'ltexs'); for (const t of [].concat(b.tex)) w.append(tex(t, true)); return w; },
  rule: ({ rule: r }) => {
    const box = el('div', 'lrule');
    box.append(el('div', 'lrule-t', r.title));
    if (r.tex) for (const t of [].concat(r.tex)) box.append(tex(t, true));
    if (r.note) box.append(rich(el('div', 'lrule-n'), r.note));
    return box;
  },
  mistake: (b) => { const box = el('div', 'lmistake'); box.append(el('b', '', 'Common slip  ')); rich(box, b.mistake); return box; },
  graph: ({ graph: g }) => {
    const wrap = el('figure', 'lfig'), box = el('div', 'lgraph');
    wrap.append(box);
    if (g.caption) rich(wrap.appendChild(el('figcaption')), g.caption);
    requestAnimationFrame(() => { createPlot2D(box).setScene({ curves: g.curves || [], points: g.points || [], segments: g.segments || [], view: g.view }); });
    return wrap;
  },
  table: ({ table: t }) => {
    const wrap = el('div', 'ltable'), tb = el('table');
    const row = (label, xs, side) => {
      const x = el('tr'), y = el('tr');
      x.append(el('th', '', label)); y.append(el('th', '', `f(x)`));
      for (const v of xs) { const a = el('td'); a.append(tex(num(v))); x.append(a); const b = el('td'); b.append(tex(num(t.f(v)))); y.append(b); }
      tb.append(x, y);
    };
    row(`x → ${t.a}⁻`, t.below || [], '-');
    row(`x → ${t.a}⁺`, t.above || [], '+');
    wrap.append(tb);
    if (t.caption) rich(wrap.appendChild(el('div', 'lcap')), t.caption);
    return wrap;
  },
  ex: ({ ex: e }, ctx) => {
    const box = el('div', 'lex');
    const head = el('div', 'lex-h');
    head.append(el('span', 'lex-n', `Example ${++ctx.n}`));
    if (e.level) head.append(el('span', 'lex-l', e.level));
    box.append(head);
    rich(box.appendChild(el('div', 'lex-q')), e.q);
    const sol = el('div', 'lsol');
    for (const [t, why] of e.steps) {
      const line = el('div', 'lstep');
      line.append(tex(t, true));
      if (why) rich(line.appendChild(el('div', 'lwhy')), why);
      sol.append(line);
    }
    if (e.ans) { const a = el('div', 'lans'); a.append(el('b', '', 'Answer  '), tex(e.ans)); sol.append(a); }
    const btn = el('button', 'lbtn', 'Show solution');
    btn.type = 'button';
    btn.addEventListener('click', () => { const open = box.classList.toggle('open'); btn.textContent = open ? 'Hide solution' : 'Show solution'; });
    box.append(btn, sol);
    return box;
  },
  practice: ({ practice: list }) => {
    const box = el('div', 'lprac');
    box.append(el('div', 'lprac-t', 'Practice'));
    list.forEach((q, i) => {
      const row = el('div', 'lpq');
      const t = el('div', 'lpq-q'); t.append(el('b', '', `${i + 1}.  `)); rich(t, q.q);
      const a = el('div', 'lpq-a'); a.append(el('b', '', 'Answer  '), tex(q.a));
      if (q.why) rich(a.appendChild(el('div', 'lwhy')), q.why);
      const btn = el('button', 'lbtn small', 'Show answer');
      btn.type = 'button';
      btn.addEventListener('click', () => { const open = row.classList.toggle('open'); btn.textContent = open ? 'Hide answer' : 'Show answer'; });
      row.append(t, btn, a);
      box.append(row);
    });
    return box;
  },
};

function sectionEl(sec, k, ctx) {
  const s = el('section', 'lsec');
  s.id = `ls${k}`;
  const h = el('h3');
  h.append(el('span', 'lsec-n', `${k + 1}`), sec.h);
  s.append(h);
  for (const b of sec.blocks) {
    const kind = Object.keys(b).find((x) => BLOCKS[x]);
    s.append(BLOCKS[kind](b, ctx));
  }
  return s;
}

export function openLesson(ch) {
  document.getElementById('fsheet')?.remove();
  const box = el('div', 'lesson'); box.id = 'fsheet'; box.setAttribute('role', 'dialog');
  const bar = el('div', 'fbar'), paper = el('div', 'fpaper');
  const title = document.title;
  const button = (label, cls, fn) => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const pick = el('select');
  pick.setAttribute('aria-label', 'Section');
  ch.sections.forEach((s, k) => { const o = el('option', '', `${k + 1}  ${s.h}`); o.value = k; pick.append(o); });
  pick.addEventListener('change', () => paper.querySelector(`#ls${pick.value}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  const all = button('Show all solutions', 'fstep', () => { const on = box.classList.toggle('all'); all.textContent = on ? 'Hide all solutions' : 'Show all solutions'; });
  const save = button('⎙  Print / Save PDF', 'fprint', () => {
    const was = box.classList.contains('all');
    box.classList.add('all');
    document.title = `Lesson ${ch.n} - ${ch.title}`;
    const done = () => { if (!was) box.classList.remove('all'); document.title = title; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    if (window.desktop) window.desktop.savePdf(document.title); else window.print();
  });
  const shut = button('✕  Close', 'fclose', () => close());
  bar.append(pick, all, el('span', 'fgap'), save, shut);
  paper.append(el('div', 'fhead', `STPM 954 Mathematics (T)  ·  Lesson  ·  Supbar954`));
  const head = el('h2'); head.append(el('span', 'fnum', `Chapter ${ch.n}`), el('span', '', ch.title));
  paper.append(head);
  if (ch.intro) rich(paper.appendChild(el('p', 'lintro')), ch.intro);
  const ctx = { n: 0 };
  ch.sections.forEach((s, k) => paper.append(sectionEl(s, k, ctx)));
  const onKey = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); } };
  function close() { document.removeEventListener('keydown', onKey, true); document.body.classList.remove('sheet'); document.title = title; box.remove(); }
  box.append(bar, paper);
  document.body.classList.add('sheet');
  document.body.append(box);
  document.addEventListener('keydown', onKey, true);
  document.activeElement?.blur();
}

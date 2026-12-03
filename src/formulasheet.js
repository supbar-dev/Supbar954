// The formula page of a chapter (or all chapters as a booklet): a white sheet that prints or saves as PDF.
import katex from 'katex';
import { CHAPTERS } from './formulas.js';

const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const math = (tex) => { const e = el('span'); katex.render(`${String.fromCharCode(92)}displaystyle ${tex}`, e, { throwOnError: false, strict: false }); return e; };
/** plain text with $tex$ parts */
const rich = (parent, s) => { s.split('$').forEach((part, i) => { if (!part) return; if (i % 2) { const m = el('span'); katex.render(part, m, { throwOnError: false, strict: false }); parent.append(m); } else parent.append(part); }); return parent; };

function chapterPage(ch) {
  const page = el('section', 'fchap');
  const head = el('h2');
  head.append(el('span', 'fnum', `Chapter ${ch.n}`), el('span', '', ch.title));
  page.append(head);
  for (const sec of ch.sections) {
    page.append(el('h3', '', sec.h));
    for (const f of sec.items) {
      const card = el('div', 'fcard');
      const left = el('div', 'fleft'), right = el('div', 'fright');
      const m = el('div', 'fmath'); m.dataset.tex = f.tex;
      left.append(el('div', 'fname', f.name), m);
      if (f.note) left.append(rich(el('div', 'fnote'), f.note));
      const dl = el('dl');
      for (const [sym, meaning] of f.where) { const dt = el('dt'); dt.append(math(sym)); dl.append(dt, rich(el('dd'), meaning)); }
      right.append(dl);
      card.append(left, right);
      page.append(card);
    }
  }
  return page;
}

/** a line of several formulae that is too wide is split between them; one still too wide is made smaller (screen and paper alike) */
const BS = String.fromCharCode(92);
const SPLIT = new RegExp(`${BS}${BS}q?quad(?![a-z])`);
function fit(root) {
  for (const box of root.querySelectorAll('.fleft .fmath')) {
    const draw = (tex) => { katex.render(tex, box, { throwOnError: false, displayMode: true, strict: false }); return box.querySelector('.katex'); };
    const wide = (k) => k.getBoundingClientRect().width > box.getBoundingClientRect().width + 1;
    let k = draw(box.dataset.tex);
    const parts = box.dataset.tex.split(SPLIT);
    if (wide(k) && parts.length > 1) k = draw(`${BS}begin{aligned}${parts.map((q) => `&${q}`).join(` ${BS}${BS}[4pt] `)}${BS}end{aligned}`);
    for (let size = 1.15; wide(k) && size > 0.7; size -= 0.05) k.style.fontSize = `${size}em`;
  }
}

/** n = chapter number 1..18, or 0 for every chapter */
export function openFormulas(n = 1) {
  document.getElementById('fsheet')?.remove();
  const box = el('div'); box.id = 'fsheet'; box.setAttribute('role', 'dialog');
  const bar = el('div', 'fbar'), paper = el('div', 'fpaper');
  const title = document.title;
  let at = n;
  const button = (label, cls, fn) => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const pick = el('select');
  pick.setAttribute('aria-label', 'Chapter');
  for (const ch of CHAPTERS) { const o = el('option', '', `${ch.n}  ${ch.title}`); o.value = ch.n; pick.append(o); }
  const all = el('option', '', 'All 18 chapters (booklet)'); all.value = 0; pick.append(all);
  const prev = button('◀', 'fstep', () => show(at <= 1 ? CHAPTERS.length : at - 1));
  const next = button('▶', 'fstep', () => show(at >= CHAPTERS.length || at === 0 ? 1 : at + 1));
  const save = button('⎙  Print / Save PDF', 'fprint', () => {
    document.title = at ? `Formulae ${at} - ${CHAPTERS[at - 1].title}` : 'Formulae - STPM 954 all chapters';
    if (window.desktop) window.desktop.savePdf(document.title); else window.print();
  });
  const shut = button('✕  Close', 'fclose', () => close());
  pick.addEventListener('change', () => show(Number(pick.value)));
  bar.append(prev, pick, next, el('span', 'fgap'), save, shut);

  function show(k) {
    at = k; pick.value = String(k);
    paper.innerHTML = '';
    paper.append(el('div', 'fhead', 'STPM 954 Mathematics (T)  ·  Formulae  ·  Supbar954'));
    for (const ch of k ? [CHAPTERS[k - 1]] : CHAPTERS) paper.append(chapterPage(ch));
    box.scrollTop = 0;
    fit(paper);
    document.fonts.ready.then(() => fit(paper));
  }
  const onKey = (ev) => {
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); }
    else if (ev.target !== pick && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) { ev.preventDefault(); ev.stopPropagation(); (ev.key === 'ArrowLeft' ? prev : next).click(); }
  };
  function close() {
    document.removeEventListener('keydown', onKey, true);
    document.body.classList.remove('sheet');
    document.title = title;
    box.remove();
  }
  box.append(bar, paper);
  document.body.classList.add('sheet');
  document.body.append(box);
  document.addEventListener('keydown', onKey, true);
  document.activeElement?.blur();
  show(n);
}

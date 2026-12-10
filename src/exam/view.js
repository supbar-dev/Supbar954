// The exam calculator on the screen: display, keypad, and a strip showing every key pressed (for demonstrating in class).
import katex from 'katex';
import './exam.css';
import { createCalc, ROWS, KEYS } from './calc.js';
import { iconMenu, listMenu } from './menus.js';

const STORE = 'cas-exam';
const ARROWS = { up: '▲', down: '▼', left: '◀', right: '▶' };
const KEYBOARD = {
  '+': 'add', '-': 'sub', '*': 'mul', '/': 'div', '(': 'lp', ')': 'rp', '.': 'dot', '^': 'pow', x: 'x',
  Enter: 'eq', '=': 'eq', Backspace: 'del', Delete: 'del', Escape: 'ac', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
};

const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; parent?.append(e); return e; };
// stacked fractions in a matrix need space between the rows
const roomy = (src) => (src.includes('tfrac') && src.includes('bmatrix') ? `\\def\\arraystretch{1.5}${src}` : src);
const tex = (target, src) => katex.render(roomy(src), target, { throwOnError: false, strict: false, trust: true });
/** a key face: LaTeX when it starts with $, plain text otherwise */
const face = (target, f) => { if (f.startsWith('$')) tex(target, f.slice(1)); else target.textContent = f; };

export function initExam(root) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch { /* start empty */ }
  const calc = createCalc(saved);
  const buttons = {};

  // the enlarged screen (for the projector) and the keys pressed, then the calculator itself
  const left = el('div', 'xleft', root);
  const makeScreen = (parent, cls) => {
    const lcd = el('div', `xlcd ${cls}`, parent);
    return { flags: el('div', 'xflags', lcd), input: el('div', 'xin', lcd), output: el('div', 'xout', lcd), menu: el('div', 'xmenu', lcd) };
  };
  const big = makeScreen(left, 'big');
  const note = el('div', 'xnote', left);
  const strip = el('div', 'xstrip', left);
  const head = el('div', 'xstriphead', strip);
  el('b', '', head).textContent = 'Keys pressed';
  const clear = el('button', 'chip', head);
  clear.textContent = 'Clear keys';
  const list = el('div', 'xkeys', strip);
  clear.onclick = () => list.replaceChildren();

  function record(done) {
    if (!done) return;
    const { key, layer, variable } = done;
    const k = KEYS[key];
    const chip = el('span', `xk ${/^(\d|dot)$/.test(key) ? 'num' : key === 'shift' ? 's' : key === 'alpha' ? 'a' : ''}`, list);
    if (!k) chip.textContent = ARROWS[key];
    else {
      face(el('span', 'xkface', chip), k.face);
      const also = variable || (layer === 'shift' ? k.s : layer === 'alpha' && !k.a.startsWith('~') ? k.a : '');
      if (also) face(el('small', variable || layer === 'alpha' ? 'a' : 's', chip), also);
    }
    if (key === 'eq' || key === 'ac') el('i', 'xbreak', list);
    while (list.children.length > 150) list.firstChild.remove();
    list.scrollTop = list.scrollHeight;
  }

  function drawMenu(box, m) {
    box.hidden = !m;
    box.replaceChildren();
    if (!m) return;
    box.className = `xmenu ${m.kind}`;
    const choose = (i) => { calc.pick(i); save(); draw(); };
    if (m.kind === 'icons') iconMenu(box, m, choose);
    else if (m.kind === 'recall') {
      // the stored values, two to a line; press the variable's key to use one
      m.items.forEach((item, i) => {
        const [name, math] = item.split('$');
        const cell = el('button', '', box);
        cell.style.gridColumn = i < 5 ? '1' : '2';
        cell.style.gridRow = String((i % 5) + 1);
        cell.append(name);
        tex(el('span', '', cell), math);
        cell.onclick = () => choose(i);
      });
    } else listMenu(box, m, choose);
  }
  function drawScreen(screen, s) {
    const { flags, input, output, menu } = screen;
    flags.replaceChildren(...s.flags.map((f) => { const b = el('span', f === 'Math' ? 'math' : ''); b.textContent = f; return b; }));
    tex(input, s.input || '\\;');
    const cur = input.querySelector('.xcur');
    if (cur) {
      const c = cur.getBoundingClientRect(), box = input.getBoundingClientRect();
      if (c.right > box.right - 8) input.scrollLeft += c.right - box.right + 24;
      else if (c.left < box.left + 8) input.scrollLeft -= box.left - c.left + 24;
    } else input.scrollLeft = 0;
    output.replaceChildren();
    if (s.error) { el('div', 'xerr', output).textContent = s.error; el('div', 'xerrhint', output).textContent = '[AC] :Cancel\n[◀][▶]:Goto'; }
    else if (s.output !== null) { if (s.label) el('span', 'xlabel', output).textContent = s.label; tex(el('span', '', output), s.output); }
    if (s.menu || !(s.grid || s.form || s.lines || s.page !== undefined)) drawMenu(menu, s.menu);
    else drawSheet(menu, s);
  }
  /** the screens of the other modes: input form, answer, result list and grid of numbers */
  function drawSheet(box, s) {
    box.hidden = false;
    box.replaceChildren();
    const arrows = () => { if (s.more) el('div', 'xmore', box).textContent = `${s.more.up ? '▲' : ''}${s.more.down ? '▼' : ''}`; };
    if (s.form) {
      box.className = 'xmenu range';
      el('div', '', box).textContent = s.form.title;
      // four boxes are on the screen at a time
      const first = Math.max(0, Math.min(s.form.sel - 2, s.form.rows.length - 3));
      s.form.rows.slice(first, first + 3).forEach((r, i) => {
        const row = el('div', first + i === s.form.sel ? 'on' : '', box);
        el('span', '', row).textContent = `${r.name.padEnd(5, ' ')}:`;
        tex(el('span', '', row), r.value || '0');
      });
    } else if (s.page !== undefined) {
      box.className = 'xmenu page';
      arrows();
      tex(el('div', '', box), s.page);
    } else if (s.lines) {
      box.className = 'xmenu lines';
      for (const line of s.lines) tex(el('div', '', box), line);
      arrows();
    } else {
      const { head, rows, row, col, bottom } = s.grid;
      box.className = 'xmenu table';
      const grid = el('div', 'xgrid', box);
      grid.style.gridTemplateColumns = `2.2em repeat(${head.length}, 1fr)`;
      el('b', '', grid);
      for (const h of head) tex(el('b', '', grid), h);
      // four rows are on the screen at a time
      const first = Math.max(0, Math.min(row - 3, rows.length - 4));
      // no spare rows under a matrix or a short table
      for (let i = first; i < Math.min(rows.length, first + 4); i++) {
        el('b', '', grid).textContent = String(i + 1);
        head.forEach((_, c) => tex(el('span', i === row && c === col ? 'on' : '', grid), rows[i]?.[c] || ''));
      }
      tex(el('div', 'xcellvalue', box), bottom || '');
    }
  }
  function draw() {
    const s = calc.state();
    drawScreen(big, s);
    drawScreen(small, s);
    note.textContent = s.message;
    root.dataset.layer = s.layer || '';
  }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(calc.save())); } catch { /* private window */ } };
  function press(id) {
    record(calc.press(id));
    save();
    draw();
  }

  // ---- keypad ----------------------------------------------------------------------------------------------------------
  const pad = el('div', 'xcalc', root);
  el('div', 'xbrand', pad).textContent = 'Exam calculator';
  const small = makeScreen(el('div', 'xwindow', pad), 'small');
  const key = (parent, id, cls) => {
    const k = KEYS[id];
    const cell = el('div', 'xcell', parent);
    const over = el('div', 'xover', cell);
    if (k?.s) face(el('span', `s${k.sact === 'later' ? ' off' : ''}`, over), k.s);
    // ~ marks the blue Base-N labels
    if (k?.a?.startsWith('~')) el('span', 'b off', over).textContent = k.a.slice(1);
    else if (k?.a) face(el('span', `a${k.aact === 'later' ? ' off' : ''}`, over), k.a);
    const b = el('button', `xkey ${cls}`, cell);
    b.type = 'button';
    if (k) face(b, k.face); else b.textContent = ARROWS[id];
    b.title = id;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(id); });
    buttons[id] = b;
    return cell;
  };
  // as on the calculator, the arrow pad sits in the middle of the first two rows
  const top = el('div', 'xrow top', pad);
  const place = (cell, row, column) => { cell.style.gridRow = String(row); cell.style.gridColumn = String(column); };
  ['shift', 'alpha', 'menu', 'on'].forEach((id, i) => {
    const cell = key(top, id, 'round');
    place(cell, 1, [1, 2, 5, 6][i]);
    // these four are named above the button, not on it
    const name = el('span', id === 'shift' ? 's' : id === 'alpha' ? 'a' : '');
    name.textContent = KEYS[id].face;
    cell.firstChild.prepend(name);
  });
  ROWS.fn[0].forEach((k, i) => place(key(top, k.id, 'fn'), 2, [1, 2, 5, 6][i]));
  const dpad = el('div', 'xdpad', top);
  for (const d of ['up', 'left', 'right', 'down']) key(dpad, d, 'arrow').classList.add(d);
  for (const row of ROWS.fn.slice(1)) {
    const box = el('div', 'xrow six', pad);
    for (const k of row) key(box, k.id, 'fn');
  }
  ROWS.num.forEach((row) => {
    const box = el('div', 'xrow five', pad);
    for (const k of row) key(box, k.id, k.id === 'del' || k.id === 'ac' ? 'big del' : 'big');
  });

  // a real keyboard works too (handy on a laptop in class)
  document.addEventListener('keydown', (e) => {
    if (document.body.dataset.view !== 'exam' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[role=dialog]')) return;
    const id = /^\d$/.test(e.key) ? e.key : KEYBOARD[e.key];
    if (!id) return;
    e.preventDefault();
    press(id);
    const b = buttons[id];
    b.classList.add('hit');
    setTimeout(() => b.classList.remove('hit'), 140);
  });

  draw();
  return { show: draw };
}

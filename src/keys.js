// Calculator-style keyboard with 2nd (shift), α (alpha / alpha-lock) and caps,
// in the spirit of the TI-89 / Casio layouts.
//
//   2nd      one-shot: next key runs the function printed top-left (blue)
//   α        one-shot letter -> tap again for alpha-lock -> tap again to turn off
//   2nd + α  capital letters
//
// Every key: p = primary, s = shift function, letter = alpha character (auto-assigned a..z).

// helpers: label, inserted text ("|" = caret position)
const f = (name, label = name) => ({ l: label, i: `${name}(|)` });
const t = (l, i = l) => ({ l, i });

export const ROWS = [
  // row 0: Menu / navigation (Nspire style): digits pick items while a menu is open
  [
    { p: t('menu', 'MENU'), ctl: true, w: 2 },
    { p: t('esc', 'ESC'), ctl: true },
    { p: t('▲', 'UP'), ctl: true },
    { p: t('▼', 'DOWN'), ctl: true },
  ],
  // row 1: modifiers + editing keys
  [
    { mod: 'shift', p: t('2nd', ''), },
    { mod: 'alpha', p: t('α', ''), },
    { p: t('◀', 'LEFT'), s: t('⇤', 'HOME'), edit: true },
    { p: t('▶', 'RIGHT'), s: t('⇥', 'END'), edit: true },
    { p: t('⌫', 'BACK'), s: t('CLR', 'CLEAR'), edit: true },
  ],
  [
    { p: t('x'), s: t('y') },
    { p: t('sin', 'sin(|)'), s: f('asin', 'sin⁻¹') },
    { p: t('cos', 'cos(|)'), s: f('acos', 'cos⁻¹') },
    { p: t('tan', 'tan(|)'), s: f('atan', 'tan⁻¹') },
    { p: t('^'), s: t('√', 'sqrt(|)') },
  ],
  [
    { p: t('('), s: t('[') },
    { p: t(')'), s: t(']') },
    { p: t('ln', 'ln(|)'), s: f('exp', 'eˣ') },
    { p: t(','), s: t('=') },
    { p: t('÷', '/'), s: t('π') },
  ],
  [
    { p: t('7'), s: t('solve', 'solve(|,x)') },
    { p: t('8'), s: f('factor') },
    { p: t('9'), s: f('expand') },
    { p: t('×', '*'), s: f('simplify', 'simp') },
    { p: t('x²', '^2'), s: f('abs') },
  ],
  [
    { p: t('4'), s: t('d/dx', 'diff(|,x)') },
    { p: t('5'), s: t('∫dx', 'integrate(|,x)') },
    { p: t('6'), s: t('lim', 'limit(|,x,0)') },
    { p: t('−', '-'), s: t('Σ', 'sum(|,k,1,n)') },
    { p: t('e'), s: t('∞') },
  ],
  [
    { p: t('1'), s: f('det') },
    { p: t('2'), s: f('inv') },
    { p: t('3'), s: f('trans') },
    { p: t('+'), s: t('∫ab', 'integrate(|,x,a,b)') },
    { p: t('ans'), s: t(':=') },
  ],
  [
    { p: t('0'), s: t('[ ]', '[|]') },
    { p: t('.'), s: t('taylor', 'taylor(|,x=0,5)') },
    { p: t('(−)', 'NEG'), s: t('n!', '!') },
    { p: t('↵', 'ENTER'), ctl: true, w: 2, s: t('≈', 'ENTERAPPROX') },
  ],
];

// ---- HP Prime layout: nav cross top-left, function column on the left, number block on the right,
// wide orange Enter bottom-right. Same tokens and shifted functions, different arrangement.
const HP_ROWS = [
  [
    { p: t('Home', 'VCALC'), ctl: true },
    { p: t('Plot', 'VGRAPH'), ctl: true },
    { p: t('Menu', 'MENU'), ctl: true },
    { p: t('Esc', 'ESC'), ctl: true },
    { p: t('⌫', 'BACK'), s: t('CLR', 'CLEAR'), edit: true },
  ],
  [
    { mod: 'shift', p: t('Shift', '') },
    { p: t('x'), s: t('y') },
    { p: t('▲', 'UP'), ctl: true },
    { p: t('^'), s: t('√', 'sqrt(|)') },
    { mod: 'alpha', p: t('α', '') },
  ],
  [
    { p: t('('), s: t('[') },
    { p: t('◀', 'LEFT'), s: t('⇤', 'HOME'), edit: true },
    { p: t('▼', 'DOWN'), ctl: true },
    { p: t('▶', 'RIGHT'), s: t('⇥', 'END'), edit: true },
    { p: t(')'), s: t(']') },
  ],
  [
    { p: t('sin', 'sin(|)'), s: f('asin', 'sin⁻¹') },
    { p: t('7'), s: t('solve', 'solve(|,x)') },
    { p: t('8'), s: f('factor') },
    { p: t('9'), s: f('expand') },
    { p: t('÷', '/'), s: t('π') },
  ],
  [
    { p: t('cos', 'cos(|)'), s: f('acos', 'cos⁻¹') },
    { p: t('4'), s: t('d/dx', 'diff(|,x)') },
    { p: t('5'), s: t('∫dx', 'integrate(|,x)') },
    { p: t('6'), s: t('lim', 'limit(|,x,0)') },
    { p: t('×', '*'), s: f('simplify', 'simp') },
  ],
  [
    { p: t('tan', 'tan(|)'), s: f('atan', 'tan⁻¹') },
    { p: t('1'), s: f('det') },
    { p: t('2'), s: f('inv') },
    { p: t('3'), s: f('trans') },
    { p: t('−', '-'), s: t('Σ', 'sum(|,k,1,n)') },
  ],
  [
    { p: t('ln', 'ln(|)'), s: f('exp', 'eˣ') },
    { p: t('0'), s: t('[ ]', '[|]') },
    { p: t('.'), s: t('taylor', 'taylor(|,x=0,5)') },
    { p: t('(−)', 'NEG'), s: t('n!', '!') },
    { p: t('+'), s: t('∫ab', 'integrate(|,x,a,b)') },
  ],
  [
    { p: t(','), s: t('e') },
    { p: t('x²', '^2'), s: f('abs') },
    { p: t('ans'), s: t(':=') },
    { p: t('↵', 'ENTER'), ctl: true, w: 2, s: t('≈', 'ENTERAPPROX') },
  ],
];

export const LAYOUTS = {
  inspire: { name: 'Standard', rows: ROWS, first: 2 },
  hp: { name: 'HP Prime', rows: HP_ROWS, first: 0 },
  teacher: { name: 'Teacher', rows: [], first: 0 },     // built by teacherkeys.js
};

// alpha characters, assigned in reading order to every letter-capable key of a layout
const ALPHA = [...'abcdefghijklmnopqrstuvwxyz', ' ', '_', "'", ':'];
for (const L of Object.values(LAYOUTS)) {
  let n = 0;
  for (const row of L.rows.slice(L.first)) for (const k of row) if (!k.ctl && !k.edit && !k.mod) k.a = ALPHA[n++] ?? '';
}

// HP Prime style colour groups: light digit keys, dark operator keys, accent enter key
function keyKind(k) {
  const l = k.p.l;
  if (/^[0-9.]$/.test(l) || l === '(−)') return ' num';
  if ('÷×−+'.includes(l) && l.length === 1) return ' opk';
  if (l === '↵') return ' enterk';
  return '';
}

export function buildKeys(container, press, layout = 'inspire') {
  const state = { shift: false, alpha: 'off' }; // alpha: off | once | lock
  const buttons = [];

  container.innerHTML = '';
  container.classList.toggle('hp', layout === 'hp');
  (LAYOUTS[layout] || LAYOUTS.inspire).rows.forEach((row) => row.forEach((k) => {
    const b = document.createElement('button');
    if (k.w) b.style.gridColumn = 'span ' + k.w;
    b.type = 'button';
    b.className = 'key' + (k.mod ? ' mod ' + k.mod : '') + (k.edit ? ' edit' : '') + (k.ctl ? ' ctl' : '') + keyKind(k);
    const sl = document.createElement('span'); sl.className = 'sl'; sl.textContent = k.s ? k.s.l : '';
    const al = document.createElement('span'); al.className = 'al'; al.textContent = k.a && k.a !== ' ' ? k.a : (k.a === ' ' ? '␣' : '');
    const pl = document.createElement('span'); pl.className = 'pl';
    b.append(sl, al, pl);
    // pointerdown + preventDefault keeps focus (and the caret) in the text field
    b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); onKey(k); });
    container.append(b);
    buttons.push([b, k, pl]);
  }));

  function current(k) {
    // what does this key do right now?
    if (state.alpha !== 'off' && k.a) {
      const ch = state.shift ? k.a.toUpperCase() : k.a;
      return { l: ch === ' ' ? '␣' : ch, i: ch, letter: true };
    }
    if (state.shift && k.s) return k.s;
    return k.p;
  }

  function onKey(k) {
    if (k.mod === 'shift') state.shift = !state.shift;
    else if (k.mod === 'alpha') state.alpha = { off: 'once', once: 'lock', lock: 'off' }[state.alpha];
    else {
      const c = current(k);
      if (c.i) press(c.i);
      state.shift = false;
      if (state.alpha === 'once') state.alpha = 'off';
    }
    paint();
  }

  function paint() {
    container.dataset.shift = state.shift ? '1' : '0';
    container.dataset.alpha = state.alpha;
    for (const [b, k, pl] of buttons) {
      if (k.mod === 'shift') { pl.textContent = state.alpha !== 'off' ? 'Caps' : '2nd'; b.classList.toggle('active', state.shift); continue; }
      if (k.mod === 'alpha') {
        pl.textContent = state.alpha === 'lock' ? 'α lock' : 'α';
        b.classList.toggle('active', state.alpha === 'lock');
        b.classList.toggle('once', state.alpha === 'once');
        continue;
      }
      const c = current(k);
      pl.textContent = c.l;
      b.classList.toggle('is-shift', state.shift && !!k.s && state.alpha === 'off');
      b.classList.toggle('is-letter', !!c.letter);
    }
  }
  paint();
  return { reset() { state.shift = false; state.alpha = 'off'; paint(); } };
}

// ---- wizard keypads: only the keys a step-by-step wizard needs (docked above the screen area while a wizard is open) ----
// Every set has the digits, the operators, ( ) , and the field-navigation keys; the extra rows depend on the topic.
const W = (l, i = l, cls = '') => ({ l, i, cls });
const DIGITS = [
  [W('7'), W('8'), W('9'), W('÷', '/', 'opk'), W('⌫', 'BACK', 'edit')],
  [W('4'), W('5'), W('6'), W('×', '*', 'opk'), W('^', '^', 'opk')],
  [W('1'), W('2'), W('3'), W('−', '-', 'opk'), W('(', '(', 'opk')],
  [W('0'), W('.'), W(','), W('+', '+', 'opk'), W(')', ')', 'opk')],
];
export const WIZ_EXTRA = {
  num: [[W('k'), W('√', 'sqrt(|)'), W('π'), W('e'), W('n')]],
  calc: [[W('x'), W('y'), W('√', 'sqrt(|)'), W('π'), W('e')], [W('sin', 'sin(|)'), W('cos', 'cos(|)'), W('tan', 'tan(|)'), W('ln', 'ln(|)'), W('eˣ', 'exp(|)')]],
  vec: [[W('x'), W('y'), W('z'), W('='), W('√', 'sqrt(|)')], [W('i'), W('j'), W('k'), W('π'), W('e')]],
  mat: [[W('['), W(']'), W('x'), W('k'), W('n')]],
  cx: [[W('i'), W('π'), W('e'), W('√', 'sqrt(|)'), W('θ')], [W('sin', 'sin(|)'), W('cos', 'cos(|)'), W('tan', 'tan(|)'), W('ln', 'ln(|)'), W('x')]],
};
export const WIZ_STEP_KEYS = [
  [W('◂ Back', 'SW:back', 'ctl'), W('Next ▸', 'SW:next', 'enterk')],
  [W('Show all', 'SW:all', 'ctl'), W('Restart', 'SW:restart', 'ctl')],
  [W('Edit values', 'SW:edit', 'ctl'), W('To history', 'SW:send', 'enterk')],
  [W('▶ Present', 'SW:present', 'enterk'), W('Close', 'SW:close', 'ctl')],
];

/** build the wizard keypad into container; stage 'entry' = the typing keys, 'steps' = the Back/Next actions */
export function buildWizKeys(container, press, set = 'calc', stage = 'entry') {
  container.innerHTML = '';
  container.className = `wizkeys ${stage}`;
  container.style.setProperty('--wcols', stage === 'steps' ? 2 : 5);
  const add = (k, style = {}) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `wk ${k.cls || ''}`.trim();
    Object.assign(b.style, style);
    b.textContent = k.l;
    if (k.title) b.title = k.title;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(k.i); });
    container.append(b);
  };
  if (stage === 'steps') {
    for (const row of WIZ_STEP_KEYS) for (const k of row) add(k, row.length === 1 ? { gridColumn: 'span 2' } : {});
    return;
  }
  for (const row of WIZ_EXTRA[set] || WIZ_EXTRA.calc) for (const k of row) add(k);
  // arrow keys as on a keyboard (▲ above ▼, ◀ ▶ beside it), above the digits; Start beside them
  const col = (n) => ({ gridColumn: String(n), gridRow: 'auto' });
  add({ l: ' ', i: '', cls: 'ghost' }, col(1));
  add({ l: '▲', i: 'UP', cls: 'edit', title: 'Previous box' }, col(2));
  add({ l: ' ', i: '', cls: 'ghost' }, col(3));
  add({ l: 'Start ↵', i: 'SW:start', cls: 'enterk' }, { gridColumn: '4 / span 2', gridRow: 'span 2' });
  add({ l: '◀', i: 'LEFT', cls: 'edit', title: 'Cursor left' }, col(1));
  add({ l: '▼', i: 'DOWN', cls: 'edit', title: 'Next box' }, col(2));
  add({ l: '▶', i: 'RIGHT', cls: 'edit', title: 'Cursor right' }, col(3));
  for (const row of DIGITS) for (const k of row) add(k);
}

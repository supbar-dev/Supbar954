// Keypads for the step-by-step wizards (the teacher key panel itself is in teacherkeys.js).
// ---- wizard keypads: only the keys a step-by-step wizard needs (docked above the screen area while a wizard is open) ----
// Every set has the digits, the operators, ( ) , and the field-navigation keys; the extra rows depend on the topic.
const W = (l, i = l, cls = '') => ({ l, i, cls });
const DIGITS = [
  [W('7', '7', 'blk'), W('8', '8', 'blk'), W('9', '9', 'blk'), W('÷', '/', 'opk'), W('⌫', 'BACK', 'edit')],
  [W('4', '4', 'blk'), W('5', '5', 'blk'), W('6', '6', 'blk'), W('×', '*', 'opk'), W('^', '^', 'opk')],
  [W('1', '1', 'blk'), W('2', '2', 'blk'), W('3', '3', 'blk'), W('−', '-', 'opk'), W('(', '(', 'opk')],
  [W('0', '0', 'blk'), W('.', '.', 'blk'), W(',', ',', 'blk'), W('+', '+', 'opk'), W(')', ')', 'opk')],
];
// fast keys: powers, and the trig functions already squared
const POWERS = [W('x²', 'POW2'), W('x³', 'POW3'), W('sin²', 'sin^2(|)'), W('cos²', 'cos^2(|)'), W('tan²', 'tan^2(|)')];
const INVERSE = [W('sin⁻¹', 'asin(|)'), W('cos⁻¹', 'acos(|)'), W('tan⁻¹', 'atan(|)'), W('|x|', 'abs(|)'), W('∞')];
const COMPARE = [W('='), W('<'), W('>'), W('≤'), W('≥')];
// letters that sit in the two free places beside ▲
const BESIDE_UP = { calc: [W('t'), W('k')] };
export const WIZ_EXTRA = {
  seq: [[W('n'), W('u'), W('v'), W('√', 'sqrt(|)'), W('e')], [W('π'), W('x²', 'POW2'), W('sin', 'sin(|)'), W('cos', 'cos(|)'), W('ln', 'ln(|)')], [W('a'), W('b'), W('c'), W(','), W('=')]],
  num: [[W('k'), W('√', 'sqrt(|)'), W('π'), W('e'), W('n')]],
  calc: [[W('x'), W('y'), W('√', 'sqrt(|)'), W('π'), W('e')], [W('sin', 'sin(|)'), W('cos', 'cos(|)'), W('tan', 'tan(|)'), W('ln', 'ln(|)'), W('eˣ', 'exp(|)')], POWERS, INVERSE, COMPARE],
  de: [[W('x'), W('y'), W('′', "'"), W('='), W('dy/dx', 'DYDX')], [W('v'), W('eˣ', 'exp(|)'), W('ln', 'ln(|)'), W('sin', 'sin(|)'), W('cos', 'cos(|)')], POWERS],
  opt: [[W('r'), W('h'), W('x'), W('y'), W('R')], [W('H'), W('a'), W('A'), W('V'), W('π')], [W('='), W('√', 'sqrt(|)'), W('S'), W('P'), W('D')], POWERS],
  vec: [[W('x'), W('y'), W('z'), W('='), W('√', 'sqrt(|)')], [W('i'), W('j'), W('k'), W('π'), W('e')]],
  mat: [[W('x'), W('y'), W('z'), W('='), W('k')], [W('m'), W('n'), W('p'), W('q'), W('r')]],
  cx: [[W('i'), W('π'), W('e'), W('√', 'sqrt(|)'), W('θ')], [W('sin', 'sin(|)'), W('cos', 'cos(|)'), W('tan', 'tan(|)'), W('ln', 'ln(|)'), W('x')], POWERS],
};
export const WIZ_STEP_KEYS = [
  [W('Back', 'SW:back', 'sk sk-back'), W('Next', 'SW:next', 'sk sk-next')],
  [W('Show all', 'SW:all', 'sk sk-all'), W('Restart', 'SW:restart', 'sk sk-restart')],
  [W('Edit values', 'SW:edit', 'sk sk-edit'), W('Try first', 'SW:try', 'sk sk-try')],
  [W('Present', 'SW:present', 'sk sk-present'), W('Board / one step', 'SW:board', 'sk sk-board')],
  [W('Save PDF', 'SW:pdf', 'sk sk-pdf'), W('Close', 'SW:close', 'sk sk-close')],
];
// the work screen of the row operation tools: the actions, then the keys needed to type a multiplier
const OPS_KEYS = [
  [W('▶  Next step', 'SW:next', 'sk sk-next w3'), W('Auto', 'SW:auto', 'sk sk-all w2')],
  [W('↶  Undo', 'SW:undo', 'sk sk-back w2'), W('New random', 'SW:random', 'sk sk-board w3')],
  [W('✎  Edit values', 'SW:edit', 'sk sk-edit w2'), W('↺  Restart', 'SW:restart', 'sk sk-restart w2'), W('✕', 'SW:close', 'sk sk-close')],
  [W('◀', 'LEFT', 'edit'), W('▶', 'RIGHT', 'edit'), W('k'), W('x'), W('Apply ↵', 'SW:apply', 'enterk')],
  ...DIGITS,
];
const STEP_ICONS = { 'SW:back': '◀', 'SW:next': '▶', 'SW:all': '☰', 'SW:restart': '↺', 'SW:edit': '✎', 'SW:try': '?', 'SW:present': '⛶', 'SW:board': '▦', 'SW:pdf': '⎙', 'SW:close': '✕' };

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
    if (stage === 'steps' && STEP_ICONS[k.i]) {
      const ic = document.createElement('span'); ic.className = 'ic'; ic.textContent = STEP_ICONS[k.i];
      const tx = document.createElement('span'); tx.textContent = k.l;
      // Next puts its arrow after the word, every other key before it
      if (k.i === 'SW:next') b.append(tx, ic); else b.append(ic, tx);
    } else b.textContent = k.l;
    if (k.title) b.title = k.title;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(k.i); });
    container.append(b);
  };
  if (stage === 'ops') {
    container.classList.add('tall');
    for (const row of OPS_KEYS) for (const k of row) { const span = / w(\d)/.exec(k.cls); add(k, span ? { gridColumn: `span ${span[1]}` } : {}); }
    return;
  }
  if (stage === 'steps') {
    for (const row of WIZ_STEP_KEYS) for (const k of row) add(k, row.length === 1 ? { gridColumn: 'span 2' } : {});
    return;
  }
  const extra = WIZ_EXTRA[set] || WIZ_EXTRA.calc;
  if (extra.length > 3) container.classList.add('tall');
  for (const row of extra) for (const k of row) add(k);
  // arrow keys as on a keyboard (▲ above ▼, ◀ ▶ beside it), above the digits; Start beside them
  const col = (n) => ({ gridColumn: String(n), gridRow: 'auto' });
  const [left, right] = BESIDE_UP[set] || [{ l: ' ', i: '', cls: 'ghost' }, { l: ' ', i: '', cls: 'ghost' }];
  add(left, col(1));
  add({ l: '▲', i: 'UP', cls: 'edit', title: 'Previous box' }, col(2));
  add(right, col(3));
  add({ l: 'Start ↵', i: 'SW:start', cls: 'enterk' }, { gridColumn: '4 / span 2', gridRow: 'span 2' });
  add({ l: '◀', i: 'LEFT', cls: 'edit', title: 'Cursor left' }, col(1));
  add({ l: '▼', i: 'DOWN', cls: 'edit', title: 'Next box' }, col(2));
  add({ l: '▶', i: 'RIGHT', cls: 'edit', title: 'Cursor right' }, col(3));
  for (const row of DIGITS) for (const k of row) add(k);
}

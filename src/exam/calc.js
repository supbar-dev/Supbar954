// The calculator itself, without any drawing: press(id) changes the state, state() says what the screen shows.
import * as N from './num.js';
import { createEditor } from './editor.js';
import { evaluate, addBrackets } from './evaluate.js';

// ---- the keys ----------------------------------------------------------------------------------------------------------
// [id, face, SHIFT face, ALPHA face, action, SHIFT action, ALPHA action]. Faces are LaTeX when they start with $.
// An action is: 't:key' types a token, 'p:name' opens a template, 'c:name' is a command, 'later' is a later stage.
const K = (id, face, s, a, act, sact, aact) => ({ id, face, s, a, act, sact, aact });
const v = (name) => `t:${name}`;

export const ROWS = {
  top: [
    K('shift', 'SHIFT', '', '', 'c:shift'), K('alpha', 'ALPHA', '', '', 'c:alpha'),
    K('menu', 'MENU', 'SETUP', '', 'c:menu', 'c:setup'), K('on', 'ON', '', '', 'c:on'),
  ],
  fn: [
    [K('optn', 'OPTN', 'QR', '', 'c:optn', 'later'), K('calc', 'CALC', 'SOLVE', '=', 'later', 'later', 'later'),
      K('integ', '$\\int_{\\blacksquare}^{\\blacksquare}', '$\\dfrac{d}{dx}', ':', 'later', 'later', 'later'), K('x', '$x', '$\\Sigma', '', v('x'), 'later')],
    [K('frac', '$\\dfrac{\\blacksquare}{\\blacksquare}', '$\\blacksquare\\dfrac{\\blacksquare}{\\blacksquare}', '', 'p:frac', 'p:mixed'),
      K('sqrt', '$\\sqrt{\\blacksquare}', '$\\sqrt[3]{\\blacksquare}', '', 'p:sqrt', 'p:cbrt'), K('sq', '$x^{2}', '$x^{3}', '~DEC', v('sq'), v('cube')),
      K('pow', '$x^{\\blacksquare}', '$\\sqrt[\\blacksquare]{\\blacksquare}', '~HEX', 'p:pow', 'p:nroot'), K('logb', '$\\log_{\\blacksquare}\\blacksquare', '$10^{\\blacksquare}', '~BIN', 'p:logb', 'p:ten'),
      K('ln', '$\\ln', '$e^{\\blacksquare}', '~OCT', v('ln('), 'p:exp')],
    [K('neg', '$(-)', '$\\log', 'A', v('neg'), v('log('), v('A')), K('dms', '$^{\\circ\\,\\prime\\,\\prime\\prime}', 'FACT', 'B', 'c:dms', 'c:fact', v('B')),
      K('inv', '$x^{-1}', '$x!', 'C', v('inv'), v('fact'), v('C')), K('sin', '$\\sin', '$\\sin^{-1}', 'D', v('sin('), v('asin('), v('D')),
      K('cos', '$\\cos', '$\\cos^{-1}', 'E', v('cos('), v('acos('), v('E')), K('tan', '$\\tan', '$\\tan^{-1}', 'F', v('tan('), v('atan('), v('F'))],
    [K('sto', 'STO', 'RECALL', '', 'c:sto', 'c:recall'), K('eng', 'ENG', '←', '$i', 'c:eng', 'c:engback', 'later'),
      K('lp', '(', 'Abs', '', v('('), 'p:abs'), K('rp', ')', ',', '$x', v(')'), v(','), v('x')),
      K('sd', '$\\mathrm{S}{\\Leftrightarrow}\\mathrm{D}', '$a\\tfrac{b}{c}{\\Leftrightarrow}\\tfrac{d}{c}', '$y', 'c:sd', 'c:mixed', v('y')),
      K('mplus', 'M+', 'M−', 'M', 'c:mplus', 'c:mminus', v('M'))],
  ],
  num: [
    [K('7', '7', 'CONST', '', v('7'), 'later'), K('8', '8', 'CONV', '', v('8'), 'later'), K('9', '9', 'RESET', '', v('9'), 'c:reset'),
      K('del', 'DEL', 'INS', 'UNDO', 'c:del', 'later', 'later'), K('ac', 'AC', 'OFF', '', 'c:ac', 'c:ac')],
    [K('4', '4', '', '', v('4')), K('5', '5', '', '', v('5')), K('6', '6', '', '', v('6')),
      K('mul', '$\\times', '$n\\mathrm{P}r', '', v('*'), v('nPr')), K('div', '$\\div', '$n\\mathrm{C}r', '', v('/'), v('nCr'))],
    [K('1', '1', '', '', v('1')), K('2', '2', '', '', v('2')), K('3', '3', '', '', v('3')),
      K('add', '$+', 'Pol', '', v('+'), 'later'), K('sub', '$-', 'Rec', '', v('-'), 'later')],
    [K('0', '0', 'Rnd', '', v('0'), 'later'), K('dot', '.', 'Ran#', 'RanInt', v('.'), v('ran'), 'later'),
      K('exp', '$\\times10^{x}', '$\\pi', '$e', v('EXP'), v('pi'), v('e')), K('ans', 'Ans', '%', '', v('Ans'), v('pct')), K('eq', '=', '≈', '', 'c:eq', 'c:approx')],
  ],
};
export const KEYS = Object.fromEntries([...ROWS.top, ...ROWS.fn.flat(), ...ROWS.num.flat()].map((k) => [k.id, k]));
const VAR_KEYS = { neg: 'A', dms: 'B', inv: 'C', sin: 'D', cos: 'E', tan: 'F', rp: 'x', x: 'x', sd: 'y', mplus: 'M' };
export const VARS = ['A', 'B', 'C', 'D', 'E', 'F', 'M', 'x', 'y'];
// typed first on a result screen, these carry on from Ans
const FROM_ANS = new Set(['+', '-', '*', '/', 'sq', 'cube', 'inv', 'fact', 'pct', 'nPr', 'nCr', 'dms']);

const MODES = ['Calculate', 'Complex', 'Base-N', 'Matrix', 'Vector', 'Statistics', 'Distribution', 'Spreadsheet', 'Table', 'Equation/Func', 'Inequality', 'Ratio'];
// SETUP has several screens of four; ▼ and ▲ turn them
const SETUP = [
  ['Input/Output', 'Angle Unit', 'Number Format', 'Engineer Symbol'],
  ['Fraction Result', 'Complex', 'Statistics', 'Spreadsheet'],
  ['Equation/Func', 'Table', 'Decimal Mark', 'Digit Separator'],
  ['MultiLine Font', 'QR Code'],
];
// the RECALL screen reads in two columns: A C E M x on the left, B D F y on the right
const RECALL = ['A', 'C', 'E', 'M', 'x', 'B', 'D', 'F', 'y'];
const HYP = ['sinh(', 'cosh(', 'tanh(', 'asinh(', 'acosh(', 'atanh('];

export function createCalc(saved = {}) {
  const ed = createEditor();
  const revive = (d) => (d && d.e ? N.num(d.x, new Map(d.e.map(([b, [n, m]]) => [b, [BigInt(n), BigInt(m)]]))) : N.num(d?.x || 0, d ? null : new Map()));
  const keep = (v2) => ({ x: v2.x, e: v2.e && [...v2.e].map(([b, [n, m]]) => [b, [String(n), String(m)]]) });
  const ctx = { angle: saved.angle || 'deg', ans: revive(saved.ans), vars: {} };
  for (const name of VARS) if (saved.vars?.[name]) ctx.vars[name] = revive(saved.vars[name]);
  let format = saved.format || { type: 'norm', n: 1 };
  let layer = null;          // 'shift' | 'alpha'
  let store = false;         // STO is waiting for a variable key
  let result = null;         // { value, show: 'exact' | 'dec' | 'mixed' | 'dms' | 'fact' | 'eng', shift, label }
  let error = null;          // 'Math ERROR' | 'Syntax ERROR'
  let menu = null;           // { kind, title, items: [text], pick(i), sel, page, pages }
  let message = '';
  const history = [];        // { nodes, result }
  let back = -1;             // how far up the history the screen is

  const fresh = () => { ed.clear(); result = null; error = null; back = -1; };

  function compute(show, after) {
    if (ed.empty) return;
    try {
      const { value, brackets } = evaluate(ed.nodes, ctx);
      addBrackets(brackets);
      ed.toEnd();
      ctx.ans = value;
      const label = after ? after(value) : '';
      result = { value, show: show || 'exact', shift: 0, label };
      error = null;
      history.push({ nodes: structuredClone(ed.nodes), result: { ...result } });
      if (history.length > 30) history.shift();
      back = -1;
    } catch (e) {
      if (!['Math ERROR', 'Syntax ERROR'].includes(e.message)) console.warn(e);
      error = e.message === 'Syntax ERROR' ? e.message : 'Math ERROR';
      result = null;
    }
  }

  function type(action) {
    const [kind, name] = [action[0], action.slice(2)];
    if (error) { error = null; }
    if (result) {
      const carry = kind === 't' ? FROM_ANS.has(name) : name === 'pow';
      fresh();
      if (carry) ed.key('Ans');
    }
    if (kind === 'p') ed.template(name); else ed.key(name);
  }

  const openMenu = (items, pick, extra = {}) => { menu = { kind: 'list', title: '', items, pick, sel: 0, ...extra }; };
  const angleMenu = () => openMenu(['Degree', 'Radian', 'Gradian'], (i) => { ctx.angle = ['deg', 'rad', 'gra'][i]; });
  const askDigits = (type_, from, to) => openMenu([], (n) => {
    if (n >= from && n <= to) format = { type: type_, n };
  }, { title: `${type_ === 'fix' ? 'Fix' : type_ === 'sci' ? 'Sci' : 'Norm'} ${from}~${to}?` });

  const commands = {
    shift: () => { layer = layer === 'shift' ? null : 'shift'; },
    alpha: () => { layer = layer === 'alpha' ? null : 'alpha'; },
    on: () => fresh(),
    ac: () => fresh(),
    del: () => {
      if (result || error) { error = null; result = null; return; }
      ed.del();
    },
    eq: () => compute(),
    approx: () => compute('dec'),
    sd: () => {
      if (!result) return;
      if (result.show === 'exact' || result.show === 'mixed') result.show = N.exactTex(result.value) ? 'dec' : 'exact';
      else result.show = 'exact';
    },
    mixed: () => { if (result) result.show = result.show === 'mixed' ? 'exact' : 'mixed'; },
    dms: () => {
      if (result) result.show = result.show === 'dms' ? 'dec' : 'dms';
      else type('t:dms');
    },
    fact: () => {
      if (!result) return;
      if (N.factorTex(result.value)) result.show = 'fact'; else message = 'FACT needs a whole number';
    },
    eng: () => {
      if (!result) compute();
      if (!result) return;
      if (result.show === 'eng') result.shift++; else { result.show = 'eng'; result.shift = 0; }
    },
    engback: () => { if (result?.show === 'eng') result.shift--; else commands.eng(); },
    sto: () => { store = true; },
    recall: () => openMenu(RECALL.map((name) => `${name}=$${show(ctx.vars[name] || N.rat(0n))}`), (i) => type(`t:${RECALL[i]}`), { kind: 'recall' }),
    mplus: () => memory(1),
    mminus: () => memory(-1),
    menu: () => openMenu(MODES, (i) => { if (i) message = `${MODES[i]} mode is not in this version yet`; else fresh(); }, { kind: 'icons' }),
    // numbered as on the calculator: Angle Unit is 2
    setup: () => openMenu(SETUP[0], (i) => {
      if (i === 1) angleMenu();
      else if (i === 2) openMenu(['Fix', 'Sci', 'Norm'], (j) => { if (j === 0) askDigits('fix', 0, 9); else if (j === 1) askDigits('sci', 0, 9); else askDigits('norm', 1, 2); });
      else message = 'Not in this version yet';
    }, { pages: SETUP, page: 0 }),
    optn: () => openMenu(['Hyperbolic Func', 'Angle Unit', 'Engineer Symbol'], (i) => {
      if (i === 0) openMenu(['sinh', 'cosh', 'tanh', 'sinh⁻¹', 'cosh⁻¹', 'tanh⁻¹'], (j) => type(`t:${HYP[j]}`));
      else if (i === 1) angleMenu();
      else message = 'Not in this version yet';
    }),
    reset: () => openMenu(['Setup Data', 'Memory', 'Initialize All'], (i) => {
      openMenu(['[=]  :Yes', '[AC] :Cancel'], (j) => {
        if (j !== 0) return;
        if (i !== 1) { ctx.angle = 'deg'; format = { type: 'norm', n: 1 }; }
        if (i !== 0) { history.length = 0; ctx.ans = N.rat(0n); ctx.vars = {}; }
        fresh();
      }, { title: `${['Setup Data', 'Memory', 'Initialize All'][i]}?`, kind: 'confirm' });
    }, { title: 'Reset?' }),
  };

  function memory(sign) {
    compute(null, (value) => { ctx.vars.M = N.add(ctx.vars.M || N.rat(0n), sign > 0 ? value : N.neg(value)); return sign > 0 ? 'M+' : 'M−'; });
  }
  function storeIn(name) {
    if (ed.empty) { ed.key('Ans'); }
    compute(null, (value) => { ctx.vars[name] = value; return `→${name}`; });
  }

  /** the arrow keys: 'up' | 'down' | 'left' | 'right' */
  function arrow(dir) {
    if (menu) return;
    if (error) { error = null; return; }   // back to the expression, to correct it
    if (dir === 'left' || dir === 'right') {
      if (result) { result = null; ed.load(ed.nodes, dir === 'left'); } else ed[dir]();
      return;
    }
    if (!result && ed.vertical(dir === 'up' ? -1 : 1)) return;
    if (!result && !ed.empty) return;
    // replay: earlier and later calculations
    const next = back + (dir === 'up' ? 1 : -1) + (back < 0 && result && dir === 'up' ? 1 : 0);
    const item = history[history.length - 1 - next];
    if (next < 0 || !item) return;
    back = next;
    ed.load(item.nodes);
    result = { ...item.result };
  }

  /** choose line i of a menu (0 = the key "1") */
  function pick(i) {
    const m = menu;
    if (!m.items.length) { menu = null; m.pick(i + 1); return; }
    if (i < 0 || i >= m.items.length) return;
    menu = null;
    m.pick(m.pages ? m.page * 4 + i : i);
  }
  function menuKey(id) {
    if (id === 'ac' || id === 'on' || id === 'del') { menu = null; return; }
    if (menu.kind === 'confirm') { if (id === 'eq') pick(0); return; }
    if (menu.kind === 'recall') {
      const name = VAR_KEYS[id];
      if (name) pick(RECALL.indexOf(name));
      return;
    }
    if (menu.kind === 'icons') {
      // the arrows move the highlight over the icons (four to a row), = chooses it
      const step = { left: -1, right: 1, up: -4, down: 4 }[id];
      if (step) { const to = menu.sel + step; if (to >= 0 && to < menu.items.length) menu.sel = to; return; }
      if (id === 'eq') { pick(menu.sel); return; }
    }
    if (menu.pages && (id === 'up' || id === 'down')) {
      const to = menu.page + (id === 'down' ? 1 : -1);
      if (menu.pages[to]) { menu.page = to; menu.items = menu.pages[to]; }
      return;
    }
    if (!menu.items.length) { if (/^\d$/.test(id)) pick(Number(id) - 1); return; }
    if (/^[1-9]$/.test(id)) pick(Number(id) - 1);
    // A, B, C are on the (−), ° ' ", x⁻¹ keys, as on the calculator
    else if (VAR_KEYS[id] && 'ABC'.includes(VAR_KEYS[id])) pick(9 + 'ABC'.indexOf(VAR_KEYS[id]));
  }

  /** press a key. Returns what was done, for the key strip: { key, layer, action } or null */
  function press(id) {
    message = '';
    if (['up', 'down', 'left', 'right'].includes(id)) { if (menu) menuKey(id); else arrow(id); layer = null; return { key: id, layer: null }; }
    const key = KEYS[id];
    if (!key) return null;
    const used = layer;
    if (id === 'shift' || id === 'alpha') { if (!menu) commands[id](); return { key: id, layer: null }; }
    layer = null;
    if (menu) { menuKey(id); return { key: id, layer: null }; }
    if (store) {
      store = false;
      if (VAR_KEYS[id]) { storeIn(VAR_KEYS[id]); return { key: id, layer: null, variable: VAR_KEYS[id] }; }
      if (id === 'ac') return { key: id, layer: null };
    }
    const action = used === 'shift' ? key.sact : used === 'alpha' ? key.aact : key.act;
    if (!action) return null;
    if (action === 'later') message = 'Not in this version yet';
    else if (action.startsWith('c:')) commands[action.slice(2)]();
    else type(action);
    return { key: id, layer: used };
  }

  const show = (value, how = 'exact', shift = 0) => {
    if (how === 'eng') return N.engTex(value.x, shift);
    if (how === 'dms') return N.dmsTex(value.x) || N.decimalTex(value.x, format);
    if (how === 'fact') return N.factorTex(value) || N.decimalTex(value.x, format);
    if (how !== 'dec') { const t = N.exactTex(value, { mixed: how === 'mixed' }); if (t) return t; }
    return N.decimalTex(value.x, format);
  };

  return {
    press,
    pick,
    state() {
      return {
        input: ed.tex(!result && !error && !menu),
        output: result ? show(result.value, result.show, result.shift) : null,
        label: result?.label || '',
        error, message, menu: menu && { title: menu.title, items: menu.items, kind: menu.kind, sel: menu.sel, up: menu.page > 0, down: !!menu.pages?.[menu.page + 1] },
        flags: [layer === 'shift' && 'S', layer === 'alpha' && 'A', store && 'STO', ctx.vars.M?.x ? 'M' : false,
          { deg: 'D', rad: 'R', gra: 'G' }[ctx.angle], format.type === 'fix' && 'FIX', format.type === 'sci' && 'SCI', 'Math'].filter(Boolean),
        layer,
      };
    },
    save() {
      return { angle: ctx.angle, format, ans: keep(ctx.ans), vars: Object.fromEntries(Object.entries(ctx.vars).map(([k, v2]) => [k, keep(v2)])) };
    },
  };
}

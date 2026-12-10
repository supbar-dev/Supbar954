// The calculator itself, without any drawing: press(id) changes the state, state() says what the screen shows.
import * as N from './num.js';
import { createEditor } from './editor.js';
import { evaluate, addBrackets, variablesOf } from './evaluate.js';
import { solve, tidy } from './numeric.js';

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
    [K('optn', 'OPTN', 'QR', '', 'c:optn', 'later'), K('calc', 'CALC', 'SOLVE', '=', 'c:calc', 'c:solve', v('eqsign')),
      K('integ', '$\\int_{\\blacksquare}^{\\blacksquare}', '$\\dfrac{d}{dx}', ':', 'p:integ', 'p:deriv', 'later'), K('x', '$x', '$\\Sigma', '', v('x'), 'p:sum')],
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

const BS = String.fromCharCode(92);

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
  let mode = 'calculate';    // or 'table'
  let flow = null;           // a screen that asks for something: CALC, SOLVE or a step of TABLE
  let again = null;          // after CALC, = asks for the values again
  let solved = null;         // the SOLVE answer on the screen
  const table = { f: [], g: [], range: ['1', '5', '1'], values: null };

  const fresh = () => { ed.clear(); result = null; error = null; back = -1; flow = null; again = null; solved = null; };
  /** where typed keys go: the box of the screen that is asking, or the input line */
  const line = () => flow?.field || ed;
  const fail = (e) => {
    if (!['Math ERROR', 'Syntax ERROR', "Can't Solve"].includes(e.message)) console.warn(e);
    error = ['Syntax ERROR', "Can't Solve"].includes(e.message) ? e.message : 'Math ERROR';
    result = null; flow = null; solved = null;
  };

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
    } catch (e) { fail(e); }
  }

  function type(action) {
    const [kind, name] = [action[0], action.slice(2)];
    if (flow) {
      if (!flow.field) return;
      if (kind === 'p') flow.field.template(name); else flow.field.key(name);
      return;
    }
    solved = null; again = null;
    if (error) { error = null; }
    if (result) {
      const carry = kind === 't' ? FROM_ANS.has(name) : name === 'pow';
      fresh();
      if (carry) ed.key('Ans');
    }
    if (kind === 'p') ed.template(name); else ed.key(name);
  }

  const valueOf = (name) => ctx.vars[name] || N.rat(0n);
  /** what was typed in a box, as a value; null when nothing was typed */
  const typed = (field) => (field.empty ? null : evaluate(field.nodes, ctx).value);

  /** split "left = right" at the = typed with ALPHA CALC */
  const sides = (nodes) => {
    const at = nodes.findIndex((n) => n.k === 'eqsign');
    return at < 0 ? [null, nodes] : [nodes.slice(0, at), nodes.slice(at + 1)];
  };

  /** ask for each variable in turn, then carry on */
  function ask(names, done, i = 0) {
    if (i >= names.length) { flow = null; done(); return; }
    const name = names[i];
    flow = {
      kind: 'ask', name, field: createEditor(),
      enter() {
        const value = typed(this.field);
        if (value) ctx.vars[name] = value;
        ask(names, done, i + 1);
      },
    };
  }
  function startCalc(nodes) {
    const [left, right] = sides(nodes);
    const target = left && left.length === 1 && /^[A-FMxy]$/.test(left[0].k) ? left[0].k : null;
    if (left && !target) { fail(new Error('Syntax ERROR')); return; }
    const names = variablesOf(right);
    ed.load(nodes);
    result = null; error = null; solved = null;
    ask(names, () => {
      try {
        const { value } = evaluate(right, ctx);
        ctx.ans = value;
        if (target) ctx.vars[target] = value;
        result = { value, show: 'exact', shift: 0, label: target ? `${target}=` : '' };
        again = names.length ? nodes : null;
      } catch (e) { fail(e); }
    });
  }
  function startSolve(nodes) {
    const [left, right] = sides(nodes);
    const all = variablesOf(nodes);
    if (!all.length || !right.length || (left && !left.length)) { fail(new Error('Syntax ERROR')); return; }
    const unknown = all.includes('x') ? 'x' : all[0];
    const gap = () => {
      const r = evaluate(right, ctx).value.x;
      return left ? evaluate(left, ctx).value.x - r : r;
    };
    ed.load(nodes);
    result = null; error = null; solved = null;
    // the other variables first, then the starting value of the unknown
    ask([...all.filter((n) => n !== unknown), unknown], () => {
      const g = (x) => { ctx.vars[unknown] = N.num(x); return gap(); };
      const start = valueOf(unknown);
      try {
        const root = tidy(solve(g, start.x), 1e-11);
        const rest = g(root.x);
        ctx.vars[unknown] = root;
        ctx.ans = root;
        solved = { name: unknown, x: root.x, rest: Math.abs(rest) < 1e-9 ? 0 : rest, nodes };
      } catch (e) { ctx.vars[unknown] = start; fail(e); }
    });
  }

  // ---- TABLE: f(x)=, g(x)=, the range, then the table of values ---------------------------------------------------------
  function tableFunction(name) {
    const field = createEditor();
    field.load(table[name]);
    flow = {
      kind: 'fn', name, field,
      enter() {
        table[name] = structuredClone(this.field.nodes);
        if (name === 'f') tableFunction('g');
        else if (table.f.length || table.g.length) tableRange(0);
        else tableFunction('f');
      },
    };
    error = null;
  }
  function tableRange(sel) {
    flow = {
      kind: 'range', sel, field: createEditor(),
      enter() {
        if (!this.field.empty) {
          const value = typed(this.field);
          table.range[this.sel] = N.decimalTex(value.x);
          tableRange(Math.min(2, this.sel + 1));
        } else if (this.sel < 2) tableRange(this.sel + 1);
        else makeTable();
      },
    };
  }
  function makeTable() {
    const [start, end, step] = table.range.map(Number);
    const count = step ? Math.floor((end - start) / step + 1e-9) + 1 : 0;
    // the calculator keeps 45 rows for one function and 30 for two
    if (!(count >= 1) || count > (table.f.length && table.g.length ? 30 : 45)) { flow = null; error = 'Range ERROR'; return; }
    const names = ['f', 'g'].filter((n) => table[n].length);
    const old = ctx.vars.x;
    const rows = Array.from({ length: count }, (_, i) => {
      const x = Number((start + i * step).toPrecision(12));
      ctx.vars.x = N.num(x);
      return [N.decimalTex(x), ...names.map((n) => { try { return N.decimalTex(evaluate(table[n], ctx).value.x); } catch (e) { return `${BS}text{ERROR}`; } })];
    });
    ctx.vars.x = old;
    table.values = { head: ['x', ...names.map((n) => `${n}(x)`)], rows };
    flow = { kind: 'table', row: 0, col: 1 };
  }
  function flowArrow(dir) {
    if (flow.kind === 'table') {
      const { rows, head } = table.values;
      if (dir === 'up') flow.row = (flow.row + rows.length - 1) % rows.length;
      else if (dir === 'down') flow.row = (flow.row + 1) % rows.length;
      else flow.col = Math.min(head.length - 1, Math.max(0, flow.col + (dir === 'left' ? -1 : 1)));
    } else if (flow.kind === 'range' && (dir === 'up' || dir === 'down')) tableRange(Math.min(2, Math.max(0, flow.sel + (dir === 'up' ? -1 : 1))));
    else if (dir === 'left' || dir === 'right') flow.field[dir]();
    else flow.field.vertical(dir === 'up' ? -1 : 1);
  }
  function flowKey(action) {
    if (action === 'c:eq' || action === 'c:approx') {
      try { flow.enter?.(); } catch (e) { fail(e); }
    } else if (action === 'c:del') flow.field?.del();
    else if (action === 'c:ac' || action === 'c:on') {
      if (mode === 'table') tableFunction('f');
      else { flow = null; result = null; }
    } else if (action.startsWith('c:')) {
      if (['c:menu', 'c:setup', 'c:optn', 'c:recall', 'c:reset', 'c:dms'].includes(action)) { if (action === 'c:dms') type('t:dms'); else commands[action.slice(2)](); }
    } else if (action === 'later') message = 'Not in this version yet';
    else type(action);
  }

  const openMenu = (items, pick, extra = {}) => { menu = { kind: 'list', title: '', items, pick, sel: 0, ...extra }; };
  const angleMenu = () => openMenu(['Degree', 'Radian', 'Gradian'], (i) => { ctx.angle = ['deg', 'rad', 'gra'][i]; });
  const askDigits = (type_, from, to) => openMenu([], (n) => {
    if (n >= from && n <= to) format = { type: type_, n };
  }, { title: `${type_ === 'fix' ? 'Fix' : type_ === 'sci' ? 'Sci' : 'Norm'} ${from}~${to}?` });

  const commands = {
    shift: () => { layer = layer === 'shift' ? null : 'shift'; },
    alpha: () => { layer = layer === 'alpha' ? null : 'alpha'; },
    on: () => { fresh(); if (mode === 'table') tableFunction('f'); },
    ac: () => { fresh(); if (mode === 'table') tableFunction('f'); },
    calc: () => { if (!ed.empty && mode === 'calculate') startCalc(structuredClone(ed.nodes)); },
    solve: () => { if (!ed.empty && mode === 'calculate') startSolve(structuredClone(ed.nodes)); },
    del: () => {
      if (result || error) { error = null; result = null; return; }
      ed.del();
    },
    eq: () => {
      if (again) startCalc(again);
      else if (solved) startSolve(solved.nodes);
      else compute();
    },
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
    menu: () => openMenu(MODES, (i) => {
      if (i === 0) { mode = 'calculate'; fresh(); }
      else if (i === 8) { mode = 'table'; fresh(); table.f = []; table.g = []; tableFunction('f'); }
      else message = `${MODES[i]} mode is not in this version yet`;
    }, { kind: 'icons' }),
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
        if (i !== 1) mode = 'calculate';
        fresh();
        if (mode === 'table') tableFunction('f');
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
    if (flow) { flowArrow(dir); return; }
    if (error && mode === 'table') { tableFunction('f'); return; }
    if (solved) { solved = null; ed.load(ed.nodes, dir === 'left'); return; }
    again = null;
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
    if (flow) { flowKey(action); return { key: id, layer: used }; }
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

  /** the two parts of the screen, or the table */
  function screen() {
    if (flow?.kind === 'ask') {
      const value = flow.field.empty ? show(valueOf(flow.name)) : flow.field.tex(!menu);
      return { input: ed.tex(false), output: value, label: `${flow.name}?` };
    }
    if (flow?.kind === 'fn') return { input: `${flow.name}(x)=${flow.field.tex(!menu)}`, output: null, label: '' };
    if (flow?.kind === 'range') return { range: { rows: ['Start', 'End', 'Step'].map((n, i) => ({ name: n, value: i === flow.sel && !flow.field.empty ? flow.field.tex(true) : table.range[i] })), sel: flow.sel }, input: '', output: null, label: '' };
    if (flow?.kind === 'table') return { table: { ...table.values, row: flow.row, col: flow.col }, input: '', output: null, label: '' };
    if (solved) return { input: ed.tex(false), output: `\\begin{aligned}${solved.name}&=${N.decimalTex(solved.x, format)}\\\\L{-}R&=${N.decimalTex(solved.rest, format)}\\end{aligned}`, label: '' };
    return {
      input: ed.tex(!result && !error && !menu),
      output: result ? show(result.value, result.show, result.shift) : null,
      label: result?.label || '',
    };
  }

  return {
    press,
    pick,
    state() {
      return {
        ...screen(),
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

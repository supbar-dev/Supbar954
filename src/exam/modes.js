// The modes besides Calculate that have their own screens: Table, Equation, Inequality, Statistics, Distribution,
// Ratio, and the editors for matrices and vectors. A screen ("flow") answers to enter, arrow, cancel and del, and says
// what to show with view().
import * as N from './num.js';
import * as M from './maths.js';
import { createEditor } from './editor.js';
import { evaluate } from './evaluate.js';

const BS = String.fromCharCode(92);
const words = (s) => `${BS}text{${s}}`;

export function createModes(api) {
  const { ctx, openMenu, setFlow, fail } = api;
  const show = (v) => api.show(v);
  const dec = (x) => (Number.isFinite(x) ? N.decimalTex(x, api.format()) : words('ERROR'));
  const typed = (field) => (field.empty ? null : evaluate(field.nodes, ctx).value);
  const realOnly = (v) => { if (v.im || v.mat || v.vec) throw new N.MathError(); return v; };

  // ---- the shared screens ----------------------------------------------------------------------------------------
  /** a grid of numbers: type a value and press = to move on; = again on the last box carries on */
  function grid({ head, rows, done, leave, grow, changed, down = false, at = [0, 0] }) {
    let [row, col] = at;
    const flow = {
      field: createEditor(),
      enter() {
        const last = !grow && row === rows.length - 1 && col === rows[0].length - 1;
        if (!this.field.empty) {
          const value = realOnly(typed(this.field));
          if (grow && row === rows.length) rows.push(grow());
          rows[row][col] = value;
          changed?.();
          this.field.clear();
          if (down) row = Math.min(grow ? rows.length : rows.length - 1, row + 1);
          else if (!last) { col = (col + 1) % rows[0].length; if (!col) row++; }
        } else if (last || grow) done?.();
        else { col = (col + 1) % rows[0].length; if (!col) row++; }
      },
      arrow(dir) {
        if (!this.field.empty) { if (dir === 'left' || dir === 'right') this.field[dir](); return; }
        const width = rows[0]?.length || head.length, height = rows.length + (grow ? 1 : 0);
        if (dir === 'up') row = (row + height - 1) % height;
        else if (dir === 'down') row = (row + 1) % height;
        else col = Math.min(width - 1, Math.max(0, col + (dir === 'left' ? -1 : 1)));
      },
      del() { if (grow && row < rows.length) rows.splice(row, 1); },
      cancel() { if (!this.field.empty) this.field.clear(); else leave(); },
      view() {
        const cells = rows.map((r) => r.map((v) => (v ? show(v) : '')));
        if (grow) cells.push(head.map(() => ''));
        const current = cells[row]?.[col] ?? '';
        return { grid: { head, rows: cells, row, col, bottom: this.field.empty ? current : this.field.tex(true) } };
      },
    };
    setFlow(flow);
  }

  /** named boxes one under another (Table Range, the distributions) */
  function form({ title, fields, done, leave, at = 0 }) {
    let sel = at;
    setFlow({
      field: createEditor(),
      enter() {
        if (!this.field.empty) {
          fields[sel].value = realOnly(typed(this.field));
          this.field.clear();
          sel = Math.min(fields.length - 1, sel + 1);
        } else if (sel < fields.length - 1) sel++;
        else done();
      },
      arrow(dir) {
        if (dir === 'left' || dir === 'right') this.field[dir]();
        else { this.field.clear(); sel = Math.min(fields.length - 1, Math.max(0, sel + (dir === 'up' ? -1 : 1))); }
      },
      cancel() { if (!this.field.empty) this.field.clear(); else leave(); },
      view() {
        return { form: { title, sel, rows: fields.map((f, i) => ({ name: f.name, value: i === sel && !this.field.empty ? this.field.tex(true) : show(f.value) })) } };
      },
    });
  }

  /** one answer to a screen: = or ▼ shows the next, then goes back */
  function pages(list, back) {
    let i = 0;
    setFlow({
      enter() { if (i < list.length - 1) i++; else back(); },
      arrow(dir) { if (dir === 'down' && i < list.length - 1) i++; else if (dir === 'up' && i) i--; },
      cancel: back,
      view: () => ({ page: list[i], more: { up: i > 0, down: i < list.length - 1 } }),
    });
  }

  /** a long list of results, four lines at a time */
  function lines(list, back) {
    let top = 0;
    setFlow({
      enter: back,
      arrow(dir) { if (dir === 'down') top = Math.min(Math.max(0, list.length - 4), top + 1); else if (dir === 'up') top = Math.max(0, top - 1); },
      cancel: back,
      view: () => ({ lines: list.slice(top, top + 4), more: { up: top > 0, down: top + 4 < list.length } }),
    });
  }

  const guard = (fn) => () => { try { fn(); } catch (e) { fail(e); } };
  const blank = () => N.rat(0n);

  // ---- Table -----------------------------------------------------------------------------------------------------
  const table = { f: [], g: [], range: [] };
  function tableStart() {
    table.f = []; table.g = [];
    table.range = [{ name: 'Start', value: N.rat(1n) }, { name: 'End', value: N.rat(5n) }, { name: 'Step', value: N.rat(1n) }];
    tableFunction('f');
  }
  function tableFunction(name) {
    const field = createEditor();
    field.load(table[name]);
    setFlow({
      field,
      enter() {
        table[name] = structuredClone(this.field.nodes);
        if (name === 'f') tableFunction('g');
        else if (table.f.length || table.g.length) form({ title: 'Table Range', fields: table.range, done: guard(tableShow), leave: () => tableFunction('f') });
        else tableFunction('f');
      },
      arrow(dir) { if (dir === 'left' || dir === 'right') this.field[dir](); else this.field.vertical(dir === 'up' ? -1 : 1); },
      cancel() { this.field.clear(); },
      view() { return { prompt: `${name}(x)=${this.field.tex(true)}` }; },
    });
  }
  function tableShow() {
    const [start, end, step] = table.range.map((f) => f.value.x);
    const count = step ? Math.floor((end - start) / step + 1e-9) + 1 : 0;
    // the calculator keeps 45 rows for one function and 30 for two
    if (!(count >= 1) || count > (table.f.length && table.g.length ? 30 : 45)) { fail(new Error('Range ERROR')); return; }
    const names = ['f', 'g'].filter((n) => table[n].length);
    const old = ctx.vars.x;
    const rows = Array.from({ length: count }, (_, i) => {
      const x = Number((start + i * step).toPrecision(12));
      ctx.vars.x = N.num(x);
      return [dec(x), ...names.map((n) => { try { return dec(realOnly(evaluate(table[n], ctx).value).x); } catch { return words('ERROR'); } })];
    });
    ctx.vars.x = old;
    const head = ['x', ...names.map((n) => `${n}(x)`)];
    let row = 0, col = 1;
    setFlow({
      enter() { row = (row + 1) % rows.length; },
      arrow(dir) {
        if (dir === 'up') row = (row + rows.length - 1) % rows.length;
        else if (dir === 'down') row = (row + 1) % rows.length;
        else col = Math.min(head.length - 1, Math.max(0, col + (dir === 'left' ? -1 : 1)));
      },
      cancel: () => tableFunction('f'),
      view: () => ({ grid: { head, rows, row, col, bottom: rows[row][col] } }),
    });
  }

  // ---- Equation / Func ---------------------------------------------------------------------------------------------
  const COEF = ['a', 'b', 'c', 'd', 'e'];
  const XS = (n) => Array.from({ length: n }, (_, i) => (n > 1 ? `x_{${i + 1}}` : 'x'));
  function equationStart() {
    openMenu(['Simul Equation', 'Polynomial'], (type) => {
      if (type === 0) openMenu([], (n) => { if (n === 2 || n === 3) simultaneous(n); else equationStart(); }, { title: 'Unknowns? 2~3' });
      else openMenu([], (n) => { if (n >= 2 && n <= 4) polynomial(n); else equationStart(); }, { title: 'Degree? 2~4' });
    });
  }
  function simultaneous(n, rows = Array.from({ length: n }, () => Array.from({ length: n + 1 }, blank))) {
    const edit = () => grid({
      head: COEF.slice(0, n + 1), rows, leave: equationStart,
      done: guard(() => {
        const sol = M.linearSystem(rows);
        if (typeof sol === 'string') pages([words(sol)], edit);
        else pages(sol.map((v, i) => `${'xyz'[i]}=${show(v)}`), edit);
      }),
    });
    edit();
  }
  function polynomial(degree) {
    const rows = [Array.from({ length: degree + 1 }, blank)];
    const edit = () => grid({
      head: COEF.slice(0, degree + 1), rows, leave: equationStart,
      done: guard(() => {
        const roots = M.polyRoots(rows[0]);
        const names = XS(degree);
        // a repeated root is listed once
        const seen = roots.filter((r, i) => roots.findIndex((s) => Math.abs(s.x - r.x) < 1e-9 && Math.abs((s.im?.x || 0) - (r.im?.x || 0)) < 1e-9) === i);
        const out = seen.map((r, i) => `${seen.length > 1 ? names[i] : 'x'}=${show(r)}`);
        if (degree === 2) {
          const v = M.vertex(rows[0]);
          out.push(`${words(`x-Value ${v.name}=`)}${show(v.x)}`, `${words(`y-Value ${v.name}=`)}${show(v.y)}`);
        }
        pages(out, edit);
      }),
    });
    edit();
  }

  // ---- Inequality ---------------------------------------------------------------------------------------------------
  const POLY = { 2: 'ax²+bx+c', 3: 'ax³+bx²+cx+d', 4: 'ax⁴+bx³+cx²+dx+e' };
  function inequalityStart() {
    openMenu([], (n) => {
      if (n < 2 || n > 4) { inequalityStart(); return; }
      openMenu(M.SIGNS.map((s) => `${POLY[n]}${s}0`), (i) => solveInequality(n, M.SIGNS[i]));
    }, { title: 'Degree? 2~4' });
  }
  function solveInequality(degree, sign) {
    const rows = [Array.from({ length: degree + 1 }, blank)];
    const edit = () => grid({
      head: COEF.slice(0, degree + 1), rows, leave: inequalityStart,
      done: guard(() => {
        const { pieces, closed, all } = M.inequality(rows[0], sign);
        const le = closed ? `${BS}le ` : '<';
        const text = all ? words('All Real Numbers') : !pieces.length ? words('No Solution') : pieces.map((p) => {
          if (p.at) return `x=${show(p.at)}`;
          if (p.lo === null) return `x${le}${show(p.hi)}`;
          if (p.hi === null) return `${show(p.lo)}${le}x`;
          return `${show(p.lo)}${le}x${le}${show(p.hi)}`;
        }).join(`,${BS};`);
        pages([text], edit);
      }),
    });
    edit();
  }

  // ---- Ratio ---------------------------------------------------------------------------------------------------------
  function ratioStart() {
    openMenu(['A:B=X:D', 'A:B=C:X'], (type) => {
      const names = type === 0 ? ['A', 'B', 'D'] : ['A', 'B', 'C'];
      const fields = names.map((name) => ({ name, value: N.rat(1n) }));
      const edit = () => form({
        title: type === 0 ? 'A:B=X:D' : 'A:B=C:X', fields, leave: ratioStart,
        done: guard(() => {
          const [a, b, c] = fields.map((f) => f.value);
          pages([`X=${show(type === 0 ? N.div(N.mul(a, c), b) : N.div(N.mul(b, c), a))}`], edit);
        }),
      });
      edit();
    });
  }

  // ---- Statistics ---------------------------------------------------------------------------------------------------
  const stats = { type: null, rows: [], freq: false };   // type: null = 1-variable, else a regression number
  const TYPES = ['1-Variable', ...M.REGRESSIONS];
  function statsStart() {
    openMenu(TYPES.slice(0, 4), (i) => statsType(i), { pages: [TYPES.slice(0, 4), TYPES.slice(4)], page: 0 });
  }
  function statsType(i) {
    stats.type = i === 0 ? null : i - 1;
    stats.rows = [];
    statsEditor();
  }
  const columns = () => [...(stats.type === null ? ['x'] : ['x', 'y']), ...(stats.freq ? [`${words('Freq')}`] : [])];
  function statsEditor() {
    const head = columns();
    // rows keep their width when Frequency is switched on or off
    stats.rows = stats.rows.map((r) => head.map((h, i) => r[i] || N.rat(h === 'x' || h === 'y' ? 0n : 1n)));
    grid({
      head, rows: stats.rows, down: true, leave: () => setFlow(null),
      grow: () => head.map((h) => N.rat(h === 'x' || h === 'y' ? 0n : 1n)),
      at: [0, 0],
    });
  }
  const data = () => stats.rows.map((r) => r.map((v) => v.x));
  const results = (list) => lines(list.map(([name, v]) => `${name}=${dec(v)}`), () => setFlow(null));
  function statsOptions() {
    const two = stats.type !== null;
    const items = ['Select Type', two ? '2-Variable Calc' : '1-Variable Calc', ...(two ? ['Regression Calc'] : []), 'Data'];
    openMenu(items, (i) => {
      const what = items[i];
      if (what === 'Select Type') statsStart();
      else if (what === 'Data') statsEditor();
      else guard(() => {
        if (what === 'Regression Calc') results(M.regression(stats.type, data()));
        else results(two ? M.twoVariable(data()) : M.oneVariable(data()));
      })();
    });
  }

  // ---- Distribution -------------------------------------------------------------------------------------------------
  const D = (name, value) => ({ name, value });
  const one = () => N.rat(1n);
  const DISTS = [
    ['Normal PD', () => [D('x', blank()), D('σ', one()), D('μ', blank())], M.normalPD, 'p'],
    ['Normal CD', () => [D('Lower', blank()), D('Upper', blank()), D('σ', one()), D('μ', blank())], M.normalCD, 'p'],
    ['Inverse Normal', () => [D('Area', blank()), D('σ', one()), D('μ', blank())], M.inverseNormal, 'xInv'],
    ['Binomial PD', () => [D('x', blank()), D('N', blank()), D('p', blank())], M.binomialPD, 'p'],
    ['Binomial CD', () => [D('x', blank()), D('N', blank()), D('p', blank())], M.binomialCD, 'p'],
    ['Poisson PD', () => [D('x', blank()), D('λ', blank())], M.poissonPD, 'p'],
    ['Poisson CD', () => [D('x', blank()), D('λ', blank())], M.poissonCD, 'p'],
  ];
  function distributionStart() {
    const names = DISTS.map((d) => d[0]);
    openMenu(names.slice(0, 4), (i) => {
      // the discrete ones ask for a list of x or a single value
      if (i >= 3) openMenu(['List', 'Variable'], (j) => { if (j === 0) { api.say('List is not in this version yet'); distributionStart(); } else distribution(i); });
      else distribution(i);
    }, { pages: [names.slice(0, 4), names.slice(4)], page: 0 });
  }
  function distribution(i) {
    const [title, make, f, label] = DISTS[i];
    const fields = make();
    const edit = () => form({
      title, fields, leave: distributionStart,
      done: guard(() => {
        const value = f(...fields.map((x) => x.value.x));
        ctx.ans = N.num(value);
        pages([`${label}=${dec(value)}`], edit);
      }),
    });
    edit();
  }

  // ---- matrices and vectors ----------------------------------------------------------------------------------------
  const NAMES = ['A', 'B', 'C', 'D'];
  const home = () => setFlow(null);
  function editMatrix(name) {
    const m = ctx.mats[name];
    grid({ head: m.mat[0].map((_, j) => String(j + 1)), rows: m.mat, leave: home, done: home });
  }
  function editVector(name) {
    const v = ctx.vcts[name];
    // a vector is a column
    const rows = v.vec.map((x) => [x]);
    grid({ head: [`Vct${name}`], rows, leave: home, done: home, changed: () => { v.vec = rows.map((r) => r[0]); } });
  }
  function defineMatrix() {
    openMenu(NAMES.map((n) => `Mat${n}`), (i) => {
      openMenu([], (r) => {
        if (r < 1 || r > 3) return;
        openMenu([], (c) => {
          if (c < 1 || c > 3) return;
          ctx.mats[NAMES[i]] = { mat: Array.from({ length: r }, () => Array.from({ length: c }, blank)) };
          editMatrix(NAMES[i]);
        }, { title: 'Columns? 1~3' });
      }, { title: 'Rows? 1~3' });
    });
  }
  function defineVector() {
    openMenu(NAMES.map((n) => `Vct${n}`), (i) => {
      openMenu([], (d) => {
        if (d !== 2 && d !== 3) return;
        ctx.vcts[NAMES[i]] = { vec: Array.from({ length: d }, blank) };
        editVector(NAMES[i]);
      }, { title: 'Dimension? 2~3' });
    });
  }
  const choose = (prefix, have, edit) => openMenu(NAMES.map((n) => `${prefix}${n}`), (i) => { if (have[NAMES[i]]) edit(NAMES[i]); else api.say(`${prefix}${NAMES[i]} is not defined`); });

  return {
    tableStart, equationStart, inequalityStart, ratioStart, statsStart, statsOptions, distributionStart, defineMatrix, defineVector,
    editMatrix: () => choose('Mat', ctx.mats, editMatrix),
    editVector: () => choose('Vct', ctx.vcts, editVector),
    frequency(on) { stats.freq = on; stats.rows = []; },
  };
}

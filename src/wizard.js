import { noKeyboard, guardMathfield } from './touch.js';
import { latexToGiac } from './latex.js';
import { isUserFunction } from './engine.js';
// Input wizard: a small form that pops up for functions with several arguments
// (dot product, matrix determinant, integrate between limits, binomial ...), so
// vectors, matrices and lists are filled in cell by cell instead of typed as one line.
//
//   specFor(template)  -> spec | null   (spec says which fields to ask for)
//   createWizard(box, { onSubmit(text) })  -> { open(spec), close(), isOpen(), key(token) }

const BS = String.fromCharCode(92);

// ---- template parsing ---------------------------------------------------------
function splitTop(str) {
  const out = []; let depth = 0, cur = '';
  for (const ch of str) {
    if ('([{'.includes(ch)) depth++;
    if (')]}'.includes(ch)) depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out;
}
function parseTpl(tpl) {
  const m = tpl.match(/^([A-Za-z_]\w*)\(([\s\S]*)\)$/);
  return m ? { name: m[1], args: splitTop(m[2]) } : null;
}

// argument labels per function (position by position)
const LABELS = {
  integrate: ['f(x)', 'variable', 'lower limit a', 'upper limit b'],
  diff: ['f(x)', 'variable', 'order'],
  limit: ['f(x)', 'variable', 'x approaches', 'side (-1 left, 1 right)'],
  sum: ['expression', 'index', 'from', 'to'], product: ['expression', 'index', 'from', 'to'],
  seq: ['expression', 'index', 'from', 'to'],
  taylor: ['f(x)', 'expand about  x=', 'terms'],
  solve: ['equation', 'variable'], csolve: ['equation', 'variable'],
  desolve: ['equation', 'independent', 'dependent'],
  coeff: ['f(x)', 'variable', 'power'],
  subst: ['expression', 'substitute'],
  arclen: ['f(x)', 'variable', 'from a', 'to b'],
  newton: ['f(x)', 'variable', 'start x0'],
  trapezoid: ['f(x)', 'x=a..b', 'strips n'],
  nCr: ['n', 'r'], nPr: ['n', 'r'],
  binomial: ['n (trials)', 'p', 'r'], binomial_cdf: ['n (trials)', 'p', 'r  (P(X ≤ r))'],
  poisson: ['λ (mean)', 'r'], poisson_cdf: ['λ (mean)', 'r  (P(X ≤ r))'],
  normald: ['μ', 'σ', 'x'], normald_cdf: ['μ', 'σ', 'x'], normald_icdf: ['μ', 'σ', 'probability p'],
  normal_cdf: ['μ', 'σ', 'lower a', 'upper b'],
  student_cdf: ['degrees of freedom', 't'], student_icdf: ['degrees of freedom', 'probability p'],
  logb: ['x', 'base'], gcd: ['a', 'b'], lcm: ['a', 'b'], rem: ['a', 'b'], quo: ['a', 'b'], irem: ['a', 'b'],
  when: ['condition', 'if true', 'otherwise'],
  expand: ['expression to expand'], factor: ['expression to factor'], simplify: ['expression to simplify'], normal: ['expression'], ifactor: ['integer to factorise'],
  partfrac: ['fraction'], propfrac: ['fraction'], tcollect: ['trigonometric expression'], texpand: ['trigonometric expression'], tlin: ['trigonometric expression'],
  evalf: ['expression (decimal value)'], approx: ['expression (decimal value)'], idn: ['size n'],
  ibpdv: ['u', 'dv'], simpson: ['f(x)', 'x=a..b', 'strips n (even)'], rsolve: ['recurrence', 'unknown  u(n)', 'initial  u(0)='],
};

// functions whose arguments are vectors / matrices / lists
const TYPED = {
  dot: [['vec', 'Vector u'], ['vec', 'Vector v']],
  cross: [['vec', 'Vector u'], ['vec', 'Vector v']],
  norm: [['vec', 'Vector']], unitV: [['vec', 'Vector']],
  det: [['mat', 'Matrix']], inv: [['mat', 'Matrix']], tran: [['mat', 'Matrix']], trans: [['mat', 'Matrix']],
  mean: [['list', 'Data']], median: [['list', 'Data']], stddev: [['list', 'Data']], stddevp: [['list', 'Data']],
  variance: [['list', 'Data']], min: [['list', 'Data']], max: [['list', 'Data']], sum: [['list', 'Data']], sort: [['list', 'Data']],
  rref: [['mat', 'Matrix']], trace: [['mat', 'Matrix']], rank: [['mat', 'Matrix']], eigenvals: [['mat', 'Matrix']], eigenvects: [['mat', 'Matrix']],
  linear_regression: [['list', 'x values'], ['list', 'y values']],
  correlation: [['list', 'x values'], ['list', 'y values']],
};

const tx = (l, ph = '') => ({ t: 'text', l, v: '', dflt: '', ph });

// functions that only exist for a square matrix: the form keeps rows = columns
const SQUARE = new Set(['det', 'inv', 'trace', 'eigenvals', 'eigenvects']);

// operations with a single input that also get a form (the answer is the point, so ask for the input clearly)
const OPS_SINGLE = new Set(['expand', 'factor', 'simplify', 'normal', 'ifactor', 'partfrac', 'propfrac', 'tcollect', 'texpand', 'tlin', 'evalf', 'approx', 'idn']);

const PLACEHOLDER = /^(?:[abnrpk]|x0)$/;
const emptyish = (a) => a === '|' || a === '' || PLACEHOLDER.test(a) || /=$/.test(a);

const vecField = (l, n = 3) => ({ t: 'vec', l, n });
const matField = (l, r = 2, c = 2) => ({ t: 'mat', l, r, c });

// exact templates that need their own form
const SPECIAL = {
  '[[|,],[,]]': { title: 'Matrix', store: true, fields: [matField('Entries', 2, 2)], build: (v) => v[0] },
  '[[|,,],[,,],[,,]]': { title: 'Matrix', store: true, fields: [matField('Entries', 3, 3)], build: (v) => v[0] },
  '[|]': { title: 'Vector', store: true, fields: [vecField('Components', 3)], build: (v) => v[0] },
  '[|,,]': { title: 'Vector', store: true, fields: [vecField('Components', 3)], build: (v) => v[0] },
  '[|,,]+t*[,,]': { title: 'Line  r = a + λb', fields: [vecField('Point a'), vecField('Direction b')], build: (v) => `${v[0]}+t*${v[1]}` },
  'acos(dot(|,)/(norm()*norm()))': {
    title: 'Angle between vectors', fields: [vecField('Vector u'), vecField('Vector v')],
    build: (v) => `acos(dot(${v[0]},${v[1]})/(norm(${v[0]})*norm(${v[1]})))`,
  },
  'integrate(|-(),x,a,b)': { title: 'Area between curves', fields: [tx('upper curve  f(x)'), tx('lower curve  g(x)'), tx('from  a'), tx('to  b')], build: (v) => `integrate((${v[0]})-(${v[1]}),x,${v[2]},${v[3]})` },
  'pi*integrate((|)^2,x,a,b)': { title: 'Volume about the x-axis', fields: [tx('y = f(x)'), tx('from  a'), tx('to  b')], build: (v) => `pi*integrate((${v[0]})^2,x,${v[1]},${v[2]})` },
  'pi*integrate((|)^2,y,a,b)': { title: 'Volume about the y-axis', fields: [tx('x = g(y)'), tx('from  a'), tx('to  b')], build: (v) => `pi*integrate((${v[0]})^2,y,${v[1]},${v[2]})` },
  'integrate(x*(|),x,a,b)': { title: 'E(X) from a pdf', fields: [tx('pdf  f(x)'), tx('from  a'), tx('to  b')], build: (v) => `integrate(x*(${v[0]}),x,${v[1]},${v[2]})` },
  'integrate(taylor(|,x=0,6),x,a,b)': { title: 'Approximate ∫ with a series', fields: [tx('f(x)'), tx('from  a'), tx('to  b')], build: (v) => `integrate(taylor(${v[0]},x=0,6),x,${v[1]},${v[2]})` },
  'correlation(ranks(|),ranks())': {
    title: 'Spearman rank correlation', fields: [{ t: 'list', l: 'x values' }, { t: 'list', l: 'y values' }],
    build: (v) => `correlation(ranks(${v[0]}),ranks(${v[1]}))`,
  },
};

export function specFor(tpl) {
  if (SPECIAL[tpl]) return SPECIAL[tpl];
  // equations system: linsolve([|],[x,y,z]) / solve([|],[x,y])
  let m = tpl.match(/^(linsolve|solve)\(\[\|\],\[([^\]]*)\]\)$/);
  if (m) {
    const vars = m[2].split(',').map((s) => s.trim());
    return { title: 'System of equations', fields: [{ t: 'eqs', l: 'Equations', n: vars.length, vars }], build: (v, f) => `${m[1]}([${v[0]}],[${f[0].vars.slice(0, f[0].n).join(',')}])` };
  }
  const p = parseTpl(tpl);
  if (!p) return null;
  const ty = TYPED[p.name];
  if (ty && ty.length === p.args.length && p.args[0] === '|') {
    return { title: p.name + '( )', fields: ty.map(([t, l]) => ({ t, l, n: 3, r: 2, c: 2, square: SQUARE.has(p.name) })), build: (v) => `${p.name}(${v.join(',')})` };
  }
  if (p.args.some((a) => a !== '|' && a.includes('|'))) return null;
  // every function that takes more than one input gets a form (prefilled parts such as the variable x stay editable)
  if (p.args.length >= 2 || (OPS_SINGLE.has(p.name) && p.args[0] === '|')) {
    const labels = LABELS[p.name] || [];
    const fields = p.args.map((a, i) => {
      const eq = /=$/.test(a);
      const blank = a === '|' || a === '' || eq;
      return {
        t: 'text', l: labels[i] || (blank ? (p.args.length === 1 ? 'expression' : `value ${i + 1}`) : a), prefix: eq ? a : '',
        v: blank || PLACEHOLDER.test(a) ? '' : a, dflt: PLACEHOLDER.test(a) ? a : '', ph: PLACEHOLDER.test(a) ? a : '',
      };
    });
    return { title: p.name + '( )', fields, build: (v) => `${p.name}(${v.join(',')})` };
  }
  return null;
}

// ---- the dialog -----------------------------------------------------------------
// per-profile limits (STPM 954 vectors have at most x, y, z)
const limits = { maxVec: 5, maxMat: 5 };
export const setWizardLimits = (o) => Object.assign(limits, o);
export const getWizardLimits = () => limits;

export function createWizard(box, { onSubmit, onClose = () => {} }) {
  box.hidden = true;
  let inputs = [], getters = [], spec = null, fields = [], nameBox = null;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const cell = (ph = '', w = '') => {
    const i = el('input', 'wcell'); i.type = 'text'; i.placeholder = ph; i.autocomplete = 'off'; i.spellcheck = false; noKeyboard(i);
    if (w) i.style.width = w; inputs.push(i); return i;
  };
  // natural (2D) input box, like the entry line; configured once it is in the page
  const nat = (ph, initial) => {
    const mf = document.createElement('math-field');
    mf.className = 'wfm';
    mf.setAttribute('inputmode', 'none'); mf.setAttribute('math-virtual-keyboard-policy', 'manual'); mf.setAttribute('smart-fence', 'true');
    if (ph) mf.setAttribute('placeholder', BS + 'text{' + ph + '}');
    inputs.push(mf);
    queueMicrotask(() => {
      if (!mf.isConnected) return;
      guardMathfield(mf);
      mf.inlineShortcuts = { ...mf.inlineShortcuts, log: BS + 'log' };
      if (initial) mf.setValue(initial, { format: 'ascii-math' });
    });
    return mf;
  };
  const natLatex = (mf) => mf.getValue('latex-expanded').trim();
  const natGiac = (mf) => { const l = natLatex(mf); return l ? latexToGiac(l, { isFunc: isUserFunction }) : ''; };
  const stepper = (label, fn) => { const b = el('button', 'wstep', label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); }); return b; };

  function buildField(f, idx) {
    const wrap = el('div', 'wfield');
    wrap.append(el('div', 'wlabel', f.l));
    const body = el('div', 'wbody'); wrap.append(body);
    const mine = []; // inputs of this field
    const mk = (ph, w) => { const c = cell(ph, w); mine.push(c); return c; };

    if (f.t === 'text') {
      const c = nat(f.ph || '', f.v || ''); mine.push(c);
      if (f.prefix) body.append(el('span', 'wpre', f.prefix));
      body.append(c);
      getters[idx] = () => {
        let s;
        try { s = natGiac(c) || f.dflt; } catch { s = ''; }
        c.classList.toggle('bad', !s);
        return s ? f.prefix + s : null;
      };
    } else if (f.t === 'list') {
      const c = nat('e.g. 2, 4, 5, 8'); mine.push(c); body.append(c);
      getters[idx] = () => {
        let s;
        try { s = natGiac(c); } catch { s = ''; }
        c.classList.toggle('bad', !s);
        return s ? (s[0] === '[' ? s : `[${s}]`) : null;
      };
    } else if (f.t === 'vec') {
      const max = limits.maxVec; let n = Math.min(f.n, max); const row = el('div', 'wrow'); const cells = [];
      const draw = () => {
        const keep = cells.map((c) => c.value);
        row.innerHTML = ''; cells.length = 0;
        mine.forEach((c) => { const k = inputs.indexOf(c); if (k >= 0) inputs.splice(k, 1); }); mine.length = 0;
        for (let k = 0; k < n; k++) { const c = mk(['x', 'y', 'z', 'w'][k] || ''); c.value = keep[k] || ''; cells.push(c); row.append(c); }
      };
      draw(); body.append(row, stepper('−', () => { if (n > 2) { n--; draw(); refocus(); } }), stepper('+', () => { if (n < max) { n++; draw(); refocus(); } }));
      getters[idx] = () => `[${cells.map((c) => c.value.trim() || '0').join(',')}]`;
    } else if (f.t === 'mat') {
      const max = limits.maxMat; let r = Math.min(f.r, max), c = Math.min(f.c, max); const grid = el('div', 'wgrid'); let cells = [];
      const draw = () => {
        const keep = cells.map((row) => row.map((x) => x.value));
        grid.innerHTML = ''; cells = [];
        mine.forEach((x) => { const k = inputs.indexOf(x); if (k >= 0) inputs.splice(k, 1); }); mine.length = 0;
        grid.style.gridTemplateColumns = `repeat(${c}, 56px)`;
        for (let i = 0; i < r; i++) { cells.push([]); for (let j = 0; j < c; j++) { const x = mk(''); x.value = (keep[i] && keep[i][j]) || ''; cells[i].push(x); grid.append(x); } }
      };
      draw();
      const dims = el('div', 'wdims');
      if (f.square) {
        // square matrix only (determinant, inverse): one size control moves rows and columns together
        r = c = Math.min(r, c);
        dims.append(el('span', '', 'size'), stepper('−', () => { if (r > 1) { r--; c--; draw(); refocus(); } }), stepper('+', () => { if (r < max) { r++; c++; draw(); refocus(); } }), el('span', 'wnote', 'square matrix'));
      } else {
        dims.append(el('span', '', 'rows'), stepper('−', () => { if (r > 1) { r--; draw(); refocus(); } }), stepper('+', () => { if (r < max) { r++; draw(); refocus(); } }),
          el('span', '', 'cols'), stepper('−', () => { if (c > 1) { c--; draw(); refocus(); } }), stepper('+', () => { if (c < max) { c++; draw(); refocus(); } }));
      }
      body.append(grid, dims);
      getters[idx] = () => `[${cells.map((row) => `[${row.map((x) => x.value.trim() || '0').join(',')}]`).join(',')}]`;
    } else if (f.t === 'eqs') {
      const col = el('div', 'wcol'); const note = el('div', 'wnote');
      body.append(col);
      f.n = Math.min(f.n, f.vars.length); if (f.n > 2 && !f.touched) f.n = 2;
      let cs = [];
      const draw = () => {
        const keep = cs.map((c) => natLatex(c));
        col.innerHTML = ''; cs = [];
        mine.forEach((x) => { const k = inputs.indexOf(x); if (k >= 0) inputs.splice(k, 1); }); mine.length = 0;
        for (let k = 0; k < f.n; k++) { const c = nat(`equation ${k + 1}, e.g. 2x+y=5`); mine.push(c); if (keep[k]) queueMicrotask(() => { if (c.isConnected) c.setValue(keep[k]); }); cs.push(c); col.append(c); }
        note.textContent = 'unknowns: ' + f.vars.slice(0, f.n).join(', ');
      };
      draw();
      body.append(stepper('−', () => { if (f.n > 2) { f.n--; f.touched = true; draw(); refocus(); } }), stepper('+', () => { if (f.n < f.vars.length) { f.n++; f.touched = true; draw(); refocus(); } }), note);
      getters[idx] = () => {
        const vals = cs.map((c) => { try { return natGiac(c); } catch { return ''; } });
        cs.forEach((c, k) => c.classList.toggle('bad', !vals[k]));
        return vals.every(Boolean) ? vals.join(',') : null;
      };
    }
    return wrap;
  }

  let lastFocused = null;
  box.addEventListener('keydown', (e) => {
    if (!spec) return;
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); key('ENTER'); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  }, true);
  box.addEventListener('focusin', (e) => { if (e.target.classList?.contains('wcell') || e.target.classList?.contains('wfm')) lastFocused = e.target; });
  const refocus = () => { inputs = [...box.querySelectorAll('input.wcell, math-field.wfm')]; (inputs.includes(lastFocused) ? lastFocused : inputs[0])?.focus(); };

  function open(sp) {
    spec = sp; inputs = []; getters = []; fields = sp.fields;
    box.innerHTML = ''; box.hidden = false;
    box.append(el('div', 'wtitle', sp.title));
    const form = el('div', 'wform');
    fields.forEach((f, i) => form.append(buildField(f, i)));
    nameBox = null;
    if (sp.store) {
      const w = el('div', 'wfield'); w.append(el('div', 'wlabel', 'Store as  (optional, e.g. a)'));
      nameBox = cell('name'); nameBox.classList.add('wname'); w.append(nameBox); form.append(w);
    }
    box.append(form);
    const foot = el('div', 'wfoot');
    const ok = el('button', 'wok', 'OK  ↵'); ok.type = 'button'; ok.addEventListener('pointerdown', (e) => { e.preventDefault(); submit(); });
    const no = el('button', 'wno', 'Cancel'); no.type = 'button'; no.addEventListener('pointerdown', (e) => { e.preventDefault(); close(); });
    foot.append(no, ok); box.append(foot);
    queueMicrotask(() => inputs[0]?.focus());   // after the natural-input boxes have been configured
  }

  function close() { const was = !!spec; box.hidden = true; box.innerHTML = ''; spec = null; inputs = []; getters = []; nameBox = null; lastFocused = null; if (was) onClose(); }

  function submit() {
    if (!spec) return;
    const vals = getters.map((g) => g());
    if (vals.some((v) => v == null)) { inputs.find((i) => i.classList.contains('bad'))?.focus(); return; }
    let text = spec.build(vals, fields);
    if (nameBox) {
      const nm = nameBox.value.trim();
      nameBox.classList.remove('bad');
      if (nm) {
        if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(nm)) { nameBox.classList.add('bad'); nameBox.focus(); return; }
        text = `${nm}:=${text}`;
      }
    }
    close();
    onSubmit(text);
  }

  function move(d) {
    const k = inputs.indexOf(document.activeElement);
    inputs[Math.min(inputs.length - 1, Math.max(0, (k < 0 ? 0 : k) + d))]?.focus();
  }

  // keypad / keyboard tokens. Returns true when the wizard used the key.
  function key(tok) {
    if (!spec) return false;
    if (tok === 'ENTER' || tok === 'ENTERAPPROX') { if (inputs.indexOf(document.activeElement) >= inputs.length - 1) submit(); else move(1); return true; }
    if (tok === 'ESC' || tok === 'MENU' || tok === 'VCALC' || tok === 'VGRAPH') { close(); return true; }
    if (tok === 'DOWN') { move(1); return true; }
    if (tok === 'UP') { move(-1); return true; }
    return false;
  }

  return { open, close, isOpen: () => !!spec, key, submit };
}

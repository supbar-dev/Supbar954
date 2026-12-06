// How each wizard's input page is laid out. Display only: the values entered, and the working, are not changed.
//
// For a field (by key) a wizard may say:
//   showIf(v)   the box appears only while this is true; v holds the choices made and the text typed so far
//   group       a heading above the box
//   row         boxes with the same row name stand side by side
//   wide        a wider box in a row
//   more        boxes with the same text are tucked under that heading, opened when something is typed in them
//   labelFn(v), hintFn(v)   a label or hint that follows the choices
// and `preview(L, lab)` draws the question in textbook form from what has been typed (L: the LaTeX of each box,
// lab(key): the wording of the choice made). A hidden box counts as empty.

/** the highest derivative typed in a differential equation: y' is 1, y'' is 2 ... (the math field writes them as primes or as \prime commands) */
const primesIn = (s) => { const t = String(s || ''); const m = [...t.matchAll(/y\s*(\^\{([^{}]*)\}|('+))/g)].map((q) => { const w = q[2] ?? q[3]; return (w.match(/'/g) || []).length + (w.match(/\\prime/g) || []).length + 2 * (w.match(/\\doubleprime/g) || []).length + 3 * (w.match(/\\tripleprime/g) || []).length; }); return Math.max(0, ...m); };
const has = (s) => !!(s && String(s).trim());
const g = (s, d = '\\ldots') => (has(s) ? s : d);
const text = (s) => `\\text{${String(s).replace(/[{}\\%&#$_^~]/g, ' ')}}`;
const lines = (rows) => `\\begin{array}{l}${rows.filter(Boolean).join('\\\\[4pt]')}\\end{array}`;
const is = (...ks) => (v) => ks.includes(v);

// ---- previews ------------------------------------------------------------------------------------------------
function continuityTex(L) {
  const a = g(L.a, 'a'), b = g(L.b, 'b');
  const second = has(L.b) || has(L.f3);
  const leftA = L.ina === 'f1', valA = L.ina === 'val';
  const leftB = L.inb === 'f2', valB = L.inb === 'val';
  const rows = [];
  rows.push([g(L.f1, 'f_1(x)'), `x ${leftA ? '\\le' : '<'} ${a}`]);
  if (valA) rows.push([g(L.va, 'f(a)'), `x = ${a}`]);
  const lowOp = leftA || valA ? '<' : '\\le';
  if (!second) rows.push([g(L.f2, 'f_2(x)'), `x ${leftA || valA ? '>' : '\\ge'} ${a}`]);
  else {
    rows.push([g(L.f2, 'f_2(x)'), `${a} ${lowOp} x ${leftB || valB ? (leftB ? '\\le' : '<') : '<'} ${b}`]);
    if (valB) rows.push([g(L.vb, 'f(b)'), `x = ${b}`]);
    rows.push([g(L.f3, 'f_3(x)'), `x ${leftB || valB ? '>' : '\\ge'} ${b}`]);
  }
  return `f(x) = \\begin{cases}${rows.map(([e, c]) => `${e} & ${c}`).join('\\\\')}\\end{cases}`;
}

function demodelTex(L, lab) {
  const sym = { theta: '\\theta', v: 'v', P: 'P', y: 'y' }[L.sym] || 'y';
  const k = L.form === 'free' ? '' : '-';
  let eq;
  if (L.sit === 'growth') eq = `\\dfrac{d${sym}}{dt} = ${k}k${sym}`;
  else if (L.sit === 'logistic') eq = L.lform === 'r' ? `\\dfrac{d${sym}}{dt} = r${sym}\\left(1 - \\dfrac{${sym}}{${g(L.S, 'M')}}\\right)` : `\\dfrac{d${sym}}{dt} = k${sym}\\left(${g(L.S, 'M')} - ${sym}\\right)`;
  else eq = `\\dfrac{d${sym}}{dt} = ${k}k\\left(${sym} - ${g(L.S, 'S')}\\right)`;
  const unit = (L.yu && L.yu !== 'none') ? `\\ ${text(lab('yu'))}` : '';
  const read = [];
  if (has(L.y0)) read.push(`${sym}(0) = ${L.y0}${unit}`);
  if (has(L.t1) || has(L.y1)) read.push(`${sym}(${g(L.t1, 't_1')}) = ${g(L.y1, '?')}${unit}`);
  const find = [];
  if (has(L.target)) find.push(`t \\text{ when } ${sym} = ${L.target}`);
  if (has(L.tq)) find.push(`${sym} \\text{ at } t = ${L.tq}`);
  if (L.extra === 'integral') find.push(`\\int ${sym}\\, dt`);
  return lines([eq, read.length ? read.join(',\\quad ') : '', find.length ? `${text('Find: ')}${find.join(',\\quad ')}` : '']);
}

function ratesTex(L, lab) {
  const tank = ['cone', 'pyramid', 'hemisphere', 'cylinder'].includes(L.shape);
  const dims = [];
  if (tank && has(L.R)) dims.push(`R = ${L.R}`);
  if (tank && has(L.H) && ['cone', 'pyramid'].includes(L.shape)) dims.push(`H = ${L.H}`);
  const shape = L.shape === 'own' ? (has(L.rel) ? L.rel : '') : `${text(lab('shape'))}${dims.length ? `,\\quad ${dims.join(',\\quad ')}` : ''}`;
  const given = has(L.rate) ? `${text('Given rate: ')}${L.rate}` : '';
  const inflow = L.find === 'out' && has(L.inflow) ? `${text('Water flows in at ')}${L.inflow}` : '';
  const at = has(L.at) ? `${text(`At the instant when the ${L.atkind === 'Q' ? 'volume (area)' : 'length'} is `)}${L.at}` : '';
  const second = L.shape === 'own' && L.also === 'yes' && has(L.rel2) ? L.rel2 : '';
  return lines([shape, second, text(lab('find')), given, inflow, at]);
}

const curves = (L, axis, yfx) => {
  const v = axis === 'y' && !yfx ? 'x' : 'y';
  const lim = has(L.a) || has(L.b) ? `,\\quad ${g(L.a, '\\ldots')} \\le ${axis === 'y' ? 'y' : 'x'} \\le ${g(L.b, '\\ldots')}` : '';
  return `${text('Region between ')}${v} = ${g(L.f, 'f')}${text(' and ')}${has(L.g) ? `${v} = ${L.g}` : text(axis === 'y' ? 'the y-axis' : 'the x-axis')}${lim}`;
};
const areaTex = (L) => lines([curves(L, 'x')]);
const volumeTex = (L) => lines([curves(L, L.axis === 'x' ? 'x' : 'y', L.axis === 'yfx'), text(`Rotated completely about the ${L.axis === 'x' ? 'x' : 'y'}-axis`)]);

function relRatesTex(L) {
  const rel = L.shape === 'ladder' ? `x^{2} + y^{2} = ${g(L.L, 'L')}^{2}` : (has(L.rel) ? L.rel.replace(/\\cdot/g, '') : '');
  const given = L.given === 'y' ? '\\dfrac{dy}{dt}' : '\\dfrac{dx}{dt}';
  return lines([rel, has(L.rate) ? `${given} = ${L.rate}` : '', has(L.at) ? `${text('At the instant when ')}${L.atvar === 'y' ? 'y' : 'x'} = ${L.at}` : '']);
}
const dyTex = (L) => lines([`\\dfrac{dy}{dx} = ${g(L.rhs, 'f(x,\\,y)')}`, has(L.sub) ? `${text('Substitution: ')}${g(L.name, 'u')} = ${L.sub}` : '', has(L.x0) && has(L.y0) ? `y = ${L.y0} ${text(' when ')} x = ${L.x0}` : '']);
const delinTex = (L) => lines([`\\dfrac{dy}{dx} + \\left(${g(L.p, 'f(x)')}\\right)y = ${g(L.q, 'g(x)')}`, has(L.x0) && has(L.y0) ? `y = ${L.y0} ${text(' when ')} x = ${L.x0}` : '']);
const limitTex = (L, lab) => `\\lim_{x \\to ${g(L.a, 'a')}${L.side === 'left' ? '^-' : L.side === 'right' ? '^+' : ''}} \\left(${g(L.f, 'f(x)')}\\right)`;
const newtonTex = (L) => lines([`${g(L.f, 'f(x)')} = 0`, has(L.x0) ? `x_0 = ${L.x0}` : '']);
const trapTex = (L) => lines([`\\int_{${g(L.a, 'a')}}^{${g(L.b, 'b')}} ${g(L.f, 'f(x)')}\\, dx`, has(L.n) ? text(`${L.n} strips`) : '']);
const defintTex = (L) => `\\int_{${g(L.a, 'a')}}^{${g(L.b, 'b')}} ${g(L.f, 'f(x)')}\\, dx`;

const tank = is('cone', 'pyramid', 'hemisphere', 'cylinder');

export const LAYOUT = {
  // ---- Term 2
  limit: { preview: limitTex, fields: { a: { row: 'a' }, side: { row: 'a' } } },
  continuity: {
    preview: continuityTex,
    fields: {
      f1: { group: 'The function, in pieces', row: 'p1', wide: true }, a: { row: 'p1' },
      va: { showIf: (v) => v.ina === 'val' },
      b: { more: 'Add a second join (optional)', row: 'q1' }, f3: { more: 'Add a second join (optional)', row: 'q1', wide: true },
      inb: { more: 'Add a second join (optional)' }, vb: { more: 'Add a second join (optional)', showIf: (v) => v.inb === 'val' },
      lo: { more: 'Where the first piece starts (optional)' },
    },
  },
  parametricdiff: { fields: { x: { row: 'xy' }, y: { row: 'xy' }, t0: { group: 'A point (optional)' } } },
  implicit: { fields: { x0: { group: 'A point on the curve (optional)', row: 'pt' }, y0: { row: 'pt' } } },
  stationary: { fields: { lo: { more: 'Only on an interval (optional)', row: 'iv' }, hi: { more: 'Only on an interval (optional)', row: 'iv' } } },
  tangent: { fields: { a: { row: 'fa' } } },
  maxsolid: { fields: { R: { row: 'dim' }, H: { row: 'dim', showIf: (v) => ['cylcone', 'boxpyramid'].includes(v.shape) } } },
  maxown: { fields: { lo: { more: 'The variable and its range (optional)', row: 'rg' }, hi: { more: 'The variable and its range (optional)', row: 'rg' }, var: { more: 'The variable and its range (optional)' } } },
  rates: {
    preview: ratesTex,
    fields: {
      shape: { group: 'The picture' },
      R: { row: 'dim', hint: '', showIf: (v) => tank(v.shape) }, H: { row: 'dim', showIf: (v) => ['cone', 'pyramid'].includes(v.shape) },
      rel: { showIf: (v) => v.shape === 'own' },
      find: { group: 'What is given and wanted' }, rate: { row: 'gv' }, inflow: { row: 'gv', showIf: (v) => v.find === 'out' },
      at: { group: 'At what moment', row: 'at' }, atkind: { row: 'at' },
      also: {}, rel2: { showIf: (v) => v.shape === 'own' && v.also === 'yes' },
    },
  },
  relrates: {
    preview: relRatesTex,
    fields: {
      shape: { group: 'The picture' }, L: { showIf: (v) => v.shape === 'ladder' }, rel: { showIf: (v) => v.shape === 'own' },
      given: { group: 'The rates' }, rate: { row: 'gv' },
      atvar: { group: 'At what moment' }, at: { row: 'at' },
    },
  },
  relrates3: { fields: { rx: { row: 'rr', showIf: (v) => v.wanted !== 'x' }, ry: { row: 'rr', showIf: (v) => v.wanted !== 'y' }, rz: { row: 'rr', showIf: (v) => v.wanted !== 'z' }, vx: { row: 'vv' }, vy: { row: 'vv' }, vz: { row: 'vv' } } },
  macode: { fields: { y0: { row: 'ic' }, y1: { row: 'ic', showIf: (v) => primesIn(v.rel) >= 2 }, y2: { row: 'ic', showIf: (v) => primesIn(v.rel) >= 3 } } },
  demodel: {
    preview: demodelTex,
    fields: {
      sit: { group: 'The situation' }, form: { showIf: (v) => v.sit !== 'logistic' }, lform: { showIf: (v) => v.sit === 'logistic' },
      S: { showIf: (v) => v.sit !== 'growth' },
      y0: { group: 'The readings', row: 'rd' }, t1: { row: 'rd' }, y1: { row: 'rd' },
      target: { group: 'What to find', row: 'fd' }, tq: { row: 'fd' },
      tu: { more: 'Units (optional)' }, yu: { more: 'Units (optional)' },
    },
  },
  integsub: { fields: { a: { group: 'Limits (leave both empty for an indefinite integral)', row: 'ab' }, b: { row: 'ab' } } },
  integparts: { fields: { a: { group: 'Limits (leave both empty for an indefinite integral)', row: 'ab' }, b: { row: 'ab' } } },
  integtrig: { fields: { a: { group: 'Limits (leave both empty for an indefinite integral)', row: 'ab' }, b: { row: 'ab' } } },
  defint: { preview: defintTex, fields: { a: { row: 'ab' }, b: { row: 'ab' } } },
  area: { preview: areaTex, fields: { f: { row: 'fg' }, g: { row: 'fg' }, a: { group: 'Limits (optional if the curves meet)', row: 'ab' }, b: { row: 'ab' } } },
  volume: {
    preview: volumeTex,
    fields: {
      axis: { group: 'Rotated completely about' },
      f: { row: 'fg', egFn: (v) => (v.axis === 'y' ? 'sqrt(y)' : 'sqrt(x)'), labelFn: (v) => (v.axis === 'y' ? 'Outer curve  x =' : 'Outer curve  y ='), hintFn: (v) => (v.axis === 'y' ? 'write x as a function of y, using the letter y' : v.axis === 'yfx' ? 'as in the question, y = f(x), using x: the wizard solves it for x' : 'the curve further from the axis') },
      g: { row: 'fg', egFn: (v) => (v.axis === 'y' ? 'y^2' : 'x^2'), labelFn: (v) => (v.axis === 'y' ? 'Inner curve  x =  (optional)' : 'Inner curve  y =  (optional)'), hintFn: (v) => 'leave empty if the region reaches the axis' },
      a: { group: 'Limits (optional if two curves meet)', row: 'ab', labelFn: (v) => (v.axis === 'x' ? 'From x =' : 'From y =') }, b: { row: 'ab', labelFn: (v) => (v.axis === 'x' ? 'To x =' : 'To y =') },
    },
  },
  delin: { preview: delinTex, fields: { p: { row: 'pq' }, q: { row: 'pq' }, x0: { group: 'A condition (optional)', row: 'c' }, y0: { row: 'c' } } },
  desep: { preview: dyTex, fields: { x0: { group: 'A condition (optional)', row: 'c' }, y0: { row: 'c' }, ask: { group: 'A further question (optional)' }, askval: { showIf: (v) => v.ask === 'x' || v.ask === 'y', labelFn: (v) => (v.ask === 'x' ? 'The value of y' : 'The value of x') } } },
  desub: { preview: dyTex, fields: { sub: { row: 's', wide: true }, name: { row: 's' }, x0: { group: 'A condition (optional)', row: 'c' }, y0: { row: 'c' } } },
  maclaurin: { fields: { use: { group: 'What to do with the series' }, k: { row: 'lim', showIf: (v) => v.use === 'limit' }, subtract: { showIf: (v) => v.use === 'limit' }, den: { showIf: (v) => v.use === 'limit' } } },
  autoseries: {
    fields: {
      use: { group: 'What to do with the series' }, c: { showIf: (v) => v.use === 'value' },
      a: { row: 'ab', showIf: (v) => v.use === 'integral' }, b: { row: 'ab', showIf: (v) => v.use === 'integral' },
      k: { row: 'lim', showIf: (v) => v.use === 'limit' }, subtract: { showIf: (v) => v.use === 'limit' }, den: { showIf: (v) => v.use === 'limit' },
    },
  },
  binomquot: { fields: { use: { group: 'What to do with the series' }, c: { showIf: (v) => v.use === 'value' }, est: { showIf: (v) => v.use === 'value' } } },
  binomialseries: { fields: { a: { row: 'ab' }, b: { row: 'ab' } } },
  binomialmac: { fields: { a: { row: 'ab' }, b: { row: 'ab' } } },
  newton: { preview: newtonTex, fields: { x0: { row: 'x' }, n: { row: 'x' }, dp: { row: 'x' }, a: { more: 'Show that a root lies in an interval (optional)', row: 'iv' }, b: { more: 'Show that a root lies in an interval (optional)', row: 'iv' }, g: { more: 'Sketch two graphs to show there is exactly one root (optional)', row: 'gh' }, h: { more: 'Sketch two graphs to show there is exactly one root (optional)', row: 'gh' } } },
  trapsimp: { preview: trapTex, fields: { a: { row: 'ab' }, b: { row: 'ab' }, exactform: { group: 'Exact form (optional)' }, deduce: { showIf: (v) => v.exactform === 'yes' } } },

  // ---- Term 3
  binomial: { fields: { n: { row: 'np' }, p: { row: 'np' }, k: { row: 'k' }, k2: { row: 'k', showIf: (v) => v.mode === 'between' } } },
  poisson: { fields: { m: { row: 'mp' }, periods: { row: 'mp' }, k: { row: 'k' }, k2: { row: 'k', showIf: (v) => v.mode === 'between' } } },
  normal: {
    fields: {
      mu: { row: 'ms' }, sd: { row: 'ms' },
      a: { row: 'ab', showIf: (v) => v.mode === 'between' || v.mode === 'above' }, b: { row: 'ab', showIf: (v) => v.mode === 'between' || v.mode === 'below' },
      p: { showIf: (v) => v.mode === 'inv' }, side: { showIf: (v) => v.mode === 'inv' },
    },
  },
  normapprox: { fields: { n: { row: 'np' }, p: { row: 'np' }, k: { row: 'k' }, k2: { row: 'k', showIf: (v) => v.mode === 'between' } } },
  normfind: { fields: { known: { showIf: (v) => v.kind !== 'both' }, x1: { row: 'c1' }, p1: { row: 'c1' }, x2: { row: 'c2', showIf: (v) => v.kind === 'both' }, p2: { row: 'c2', showIf: (v) => v.kind === 'both' }, side2: { showIf: (v) => v.kind === 'both' } } },
  pdf: {
    fields: {
      a: { row: 'ab' }, b: { row: 'ab' },
      cut: { more: 'Two pieces (optional)', row: 'two' }, f2: { more: 'Two pieces (optional)', row: 'two', wide: true },
      from: { more: 'Probability between two values (optional)', row: 'ft' }, to: { more: 'Probability between two values (optional)', row: 'ft' },
    },
  },

  // ---- Term 1
  matops: { fields: { b: { showIf: (v) => v.op !== 'trans' && v.op !== 'scalar' }, k: { showIf: (v) => v.op === 'scalar' } } },
  binomialint: { fields: { h: { showIf: (v) => v.then !== 'none' } } },
};

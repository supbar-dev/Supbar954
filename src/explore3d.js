// Explore lines and planes together on one 3D graph. Add lines (point + direction) and planes
// (Cartesian equation); the graph updates as you type and the relationships between every pair
// (intersecting, parallel, skew, lying in the plane ...) are listed, with the intersections drawn.
//
//   createExplorer(box, { onClose() }) -> { open(), close(), isOpen(), key(token) }
import { createGraph3D } from './graph3d.js';
import { latexToGiac } from './latex.js';
import { isUserFunction } from './engine.js';
import { parseVec, parsePlane, numOf } from './stepwizards.js';
import { guardMathfield } from './touch.js';

const BS = String.fromCharCode(92);
const COLORS = ['#1769c9', '#d6342b', '#1e8e3e', '#b07d00', '#7b3fc4', '#0b8f8c'];
const EPS = 1e-9;

// ---- small vector helpers ------------------------------------------------------------------------
const sub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
const add = (u, v) => [u[0] + v[0], u[1] + v[1], u[2] + v[2]];
const mul = (k, u) => [k * u[0], k * u[1], k * u[2]];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const norm = (u) => Math.hypot(u[0], u[1], u[2]);
const zero = (u, scale = 1) => norm(u) <= EPS * Math.max(1, scale);
const deg = (r) => (r * 180) / Math.PI;

/** a number as a tidy fraction when possible */
function show(x) {
  if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
  for (let q = 2; q <= 60; q++) { const p = Math.round(x * q); if (Math.abs(x - p / q) < 1e-9) return `${p}/${q}`; }
  return String(Math.round(x * 1000) / 1000);
}
const showPt = (p) => `(${p.map(show).join(', ')})`;
const showAngle = (r) => `${Math.round(deg(r) * 10) / 10}°`;

// ---- relationships ------------------------------------------------------------------------------------
function lineLine(L1, L2) {
  const c = cross(L1.b, L2.b), ab = sub(L2.a, L1.a);
  if (zero(c, norm(L1.b) * norm(L2.b))) {
    const off = cross(ab, L1.b);
    if (zero(off, norm(L1.b))) return { text: 'are the same line', kind: 'same' };
    return { text: `are parallel, distance apart ${show(norm(off) / norm(L1.b))}`, kind: 'parallel' };
  }
  const s = dot(ab, c);
  const ang = showAngle(Math.acos(Math.min(1, Math.abs(dot(L1.b, L2.b)) / (norm(L1.b) * norm(L2.b)))));
  if (Math.abs(s) <= 1e-9 * Math.max(1, norm(c), norm(ab))) {
    const t = dot(cross(ab, L2.b), c) / dot(c, c);
    const p = add(L1.a, mul(t, L1.b));
    return { text: `intersect at ${showPt(p)}, angle between them ${ang}`, kind: 'meet', point: p };
  }
  return { text: `are skew (they never meet), shortest distance ${show(Math.abs(s) / norm(c))}, angle between directions ${ang}`, kind: 'skew' };
}
function linePlane(L, P) {
  const nb = dot(P.n, L.b), off = dot(P.n, L.a) - P.d;
  if (Math.abs(nb) <= EPS * norm(P.n) * norm(L.b)) {
    return Math.abs(off) <= 1e-9 * Math.max(1, norm(P.n)) ? { text: 'the line lies in the plane', kind: 'in' } : { text: `the line is parallel to the plane, distance ${show(Math.abs(off) / norm(P.n))}`, kind: 'parallel' };
  }
  const t = -off / nb, p = add(L.a, mul(t, L.b));
  const ang = showAngle(Math.asin(Math.min(1, Math.abs(nb) / (norm(P.n) * norm(L.b)))));
  return { text: `meet at ${showPt(p)}, angle between line and plane ${ang}`, kind: 'meet', point: p };
}
function planePlane(P, Q) {
  const c = cross(P.n, Q.n);
  if (zero(c, norm(P.n) * norm(Q.n))) {
    const k = dot(Q.n, P.n) / dot(P.n, P.n);
    if (Math.abs(Q.d - k * P.d) <= 1e-9 * Math.max(1, Math.abs(Q.d))) return { text: 'are the same plane', kind: 'same' };
    const d1 = P.d / norm(P.n), d2 = (Q.d / norm(Q.n)) * (dot(P.n, Q.n) < 0 ? -1 : 1);
    return { text: `are parallel, distance apart ${show(Math.abs(d1 - d2))}`, kind: 'parallel' };
  }
  const cc = dot(c, c);
  const p = add(mul(P.d / cc, cross(Q.n, c)), mul(Q.d / cc, cross(c, P.n)));
  const ang = showAngle(Math.acos(Math.min(1, Math.abs(dot(P.n, Q.n)) / (norm(P.n) * norm(Q.n)))));
  return { text: `meet in the line  r = ${showPt(p)} + λ${showPt(c)},  angle between the planes ${ang}`, kind: 'line', line: { a: p, b: c } };
}

// ---- the dialog --------------------------------------------------------------------------------------------
export function createExplorer(box, { onClose = () => {} }) {
  box.hidden = true;
  let open_ = false, objs = [], graph = null, timer = 0, counter = { line: 0, plane: 0 };

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (label, fn, cls = 'xb') => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); }); return b; };

  function natBox(ph, initial, onChange, isLatex = false) {
    const mf = document.createElement('math-field');
    mf.className = 'wfm ex-box';
    mf.setAttribute('inputmode', 'none'); mf.setAttribute('math-virtual-keyboard-policy', 'manual'); mf.setAttribute('smart-fence', 'true');
    if (ph) mf.setAttribute('placeholder', BS + 'text{' + ph + '}');
    queueMicrotask(() => {
      if (!mf.isConnected) return;
      guardMathfield(mf);
      if (initial) mf.setValue(initial, isLatex ? undefined : { format: 'ascii-math' });
    });
    mf.addEventListener('input', onChange);
    return mf;
  }
  const giacOf = (mf) => { const l = mf.getValue('latex-expanded').trim(); return l ? latexToGiac(l, { isFunc: isUserFunction }) : ''; };

  // ---- object list
  function addObj(type, a = '', b = '', defer = false) {
    if (objs.length >= 6) return;
    const n = ++counter[type];
    objs.push({ type, name: type === 'line' ? `L${n}` : `P${n}`, color: COLORS[objs.length % COLORS.length], on: true, fields: {}, data: null, err: '', init: { a, b } });
    if (!defer) drawAll();
  }

  function drawAll() {
    // remember what is typed in the boxes before they are rebuilt
    for (const o of objs) if (o.fields.a && o.fields.a.isConnected) o.keep = { a: o.fields.a.getValue('latex-expanded'), b: o.fields.b ? o.fields.b.getValue('latex-expanded') : '' };
    box.innerHTML = '';
    box.hidden = false;
    box.append(el('div', 'wtitle', 'Explore lines and planes in 3D'));
    const form = el('div', 'wform ex-form');
    form.append(el('div', 'adjnote', 'Add lines and planes. The graph and the list of relationships update as you type. Drag to rotate, scroll or pinch to zoom.'));
    const gbox = el('div', 'ex-graph'); form.append(gbox);
    const list = el('div', 'ex-list'); form.append(list);
    const rel = el('div', 'ex-rel'); form.append(rel);
    box.append(form);

    graph = createGraph3D(gbox);
    for (const o of objs) {
      const row = el('div', 'ex-row');
      row.style.borderLeftColor = o.color;
      const head = el('div', 'ex-head');
      const dotEl = el('span', 'ex-dot'); dotEl.style.background = o.color;
      const cb = el('input'); cb.type = 'checkbox'; cb.checked = o.on; cb.title = 'show / hide'; cb.addEventListener('change', () => { o.on = cb.checked; schedule(0); });
      head.append(dotEl, el('b', '', `${o.name}  ·  ${o.type === 'line' ? 'line  r = a + λb' : 'plane  ax + by + cz = d'}`), cb, btn('✕', () => { objs = objs.filter((x) => x !== o); drawAll(); schedule(0); }, 'ex-del'));
      row.append(head);
      const fields = el('div', 'ex-fields');
      if (o.type === 'line') {
        o.fields.a = natBox('(1, 2, 3)', o.keep ? o.keep.a : o.init.a, schedule, !!o.keep); o.fields.b = natBox('(2, -1, 1)', o.keep ? o.keep.b : o.init.b, schedule, !!o.keep);
        fields.append(el('label', 'ex-lab', 'point a'), o.fields.a, el('label', 'ex-lab', 'direction b'), o.fields.b);
      } else {
        o.fields.a = natBox('2x - y + z = 5', o.keep ? o.keep.a : o.init.a, schedule, !!o.keep);
        fields.append(el('label', 'ex-lab', 'equation'), o.fields.a);
      }
      row.append(fields);
      o.errEl = el('div', 'ex-err'); row.append(o.errEl);
      list.append(row);
    }
    const foot = el('div', 'wfoot rfoot');
    foot.append(btn('+ Line', () => addObj('line')), btn('+ Plane', () => addObj('plane')), btn('Example', example), btn('Clear all', () => { objs = []; counter = { line: 0, plane: 0 }; drawAll(); schedule(0); }), btn('Close', close, 'wno'));
    box.append(foot);
    box._rel = rel;
    schedule(0);
  }

  function example() {
    objs = []; counter = { line: 0, plane: 0 };
    addObj('line', '(1, 2, 3)', '(2, -1, 1)', true);
    addObj('plane', 'x + 2y - z = 4', '', true);
    addObj('plane', '2x - y + z = 3', '', true);
    drawAll();
  }

  // ---- reading the boxes, drawing, and the relationships
  const schedule = (ms = 350) => { clearTimeout(timer); timer = setTimeout(refresh, ms); };

  async function refresh() {
    if (!open_ || !graph) return;
    for (const o of objs) {
      o.data = null; o.err = '';
      try {
        if (o.type === 'line') {
          const sa = giacOf(o.fields.a), sb = giacOf(o.fields.b);
          if (!sa || !sb) continue;
          const a = await Promise.all((await parseVec(sa)).map(numOf)), b = await Promise.all((await parseVec(sb)).map(numOf));
          if (![...a, ...b].every(Number.isFinite)) throw new Error('Use numbers only.');
          if (zero(b)) throw new Error('The direction vector must not be zero.');
          o.data = { a, b };
        } else {
          const s = giacOf(o.fields.a);
          if (!s) continue;
          const p = await parsePlane(s);
          const n = await Promise.all(p.n.map(numOf)), d = await numOf(p.d);
          if (![...n, d].every(Number.isFinite)) throw new Error('Use numbers only.');
          if (zero(n)) throw new Error('The equation needs x, y or z in it.');
          o.data = { n, d };
        }
      } catch (e) { o.err = String(e.message || e).slice(0, 110); }
      if (o.errEl) o.errEl.textContent = o.err;
    }
    const live = objs.filter((o) => o.on && o.data);
    const scene = { lines: [], points: [], vectors: [], planes: [] };
    for (const o of live) {
      if (o.type === 'line') {
        scene.lines.push({ a: o.data.a, b: o.data.b, color: o.color, label: o.name });
        scene.points.push({ p: o.data.a, color: o.color, noDrop: true });
      } else scene.planes.push({ n: o.data.n, d: o.data.d, color: o.color, label: o.name });
    }
    // relationships between each pair
    const lines = [];
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const A = live[i], B = live[j];
      let r, who = `${A.name} and ${B.name}`;
      if (A.type === 'line' && B.type === 'line') r = lineLine(A.data, B.data);
      else if (A.type === 'plane' && B.type === 'plane') r = planePlane(A.data, B.data);
      else { const L = A.type === 'line' ? A : B, P = A.type === 'plane' ? A : B; r = linePlane(L.data, P.data); who = `${L.name} and ${P.name}`; }
      lines.push({ who, r, colors: [A.color, B.color] });
      if (r.point) scene.points.push({ p: r.point, color: '#d6342b', label: showPt(r.point), noDrop: false });
      if (r.line) scene.lines.push({ a: r.line.a, b: r.line.b, color: '#d6342b', label: 'meet' });
    }
    graph.setScene(scene);
    const rel = box._rel;
    if (rel) {
      rel.innerHTML = '';
      rel.append(el('div', 'ex-reltitle', live.length < 2 ? 'Add two or more objects to see how they relate.' : 'How they relate'));
      for (const l of lines) {
        const row = el('div', 'ex-relrow');
        const who = el('b', '', l.who); who.style.color = l.colors[0];
        row.append(who, document.createTextNode(`  ${l.r.text}`));
        rel.append(row);
      }
    }
  }

  function open() { open_ = true; objs = []; counter = { line: 0, plane: 0 }; example(); }
  function close() { const was = open_; open_ = false; clearTimeout(timer); box.hidden = true; box.innerHTML = ''; graph = null; if (was) onClose(); }

  box.addEventListener('keydown', (e) => { if (open_ && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }, true);
  function key(tok) {
    if (!open_) return false;
    if (tok === 'ESC' || tok === 'MENU' || tok === 'VCALC' || tok === 'VGRAPH') { close(); return true; }
    return false;
  }
  return { open, close, isOpen: () => open_, key };
}

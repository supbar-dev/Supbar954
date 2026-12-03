// Function grapher: canvas rendering, pan/pinch/wheel zoom, trace, and
// numeric analysis (zeros, extrema, intersections).
import { compileFn } from './engine.js';

export const COLORS = ['#4cc2ff', '#ff7b72', '#7ee787', '#f2cc60', '#d2a8ff', '#ffa657'];
const CURVES = {
  dark: ['#4cc2ff', '#ff7b72', '#7ee787', '#f2cc60', '#d2a8ff', '#ffa657'],
  light: ['#1769c9', '#d6342b', '#1e8e3e', '#b07d00', '#7b3fc4', '#c8650f'],
};
/** Switch curve colours for the theme (COLORS is updated in place). */
export function setCurveTheme(name) { COLORS.splice(0, COLORS.length, ...(CURVES[name] || CURVES.dark)); }

export function createGraph(canvas, onChange = () => {}) {
  const ctx = canvas.getContext('2d');
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const view = { xmin: -10, xmax: 10, ymin: -7, ymax: 7 };
  let fnVer = 0;
  let fns = [];          // {src, fn, err, on}
  let markers = [];      // {x, y, label}
  let trace = { on: false, x: 0, i: 0 };
  let W = 0, H = 0, dpr = 1;

  // ---- coordinate transforms
  const px = (x) => ((x - view.xmin) / (view.xmax - view.xmin)) * W;
  const py = (y) => H - ((y - view.ymin) / (view.ymax - view.ymin)) * H;
  const wx = (p) => view.xmin + (p / W) * (view.xmax - view.xmin);
  const wy = (p) => view.ymin + ((H - p) / H) * (view.ymax - view.ymin);

  function resize() {
    dpr = window.devicePixelRatio || 1;
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    // keep the aspect ratio of the window when the canvas changes shape
    const oldW = W, oldH = H;
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (oldW && oldH) {
      const cx = (view.xmin + view.xmax) / 2, cy = (view.ymin + view.ymax) / 2;
      const sx = (view.xmax - view.xmin) / oldW, sy = (view.ymax - view.ymin) / oldH;
      view.xmin = cx - (sx * W) / 2; view.xmax = cx + (sx * W) / 2;
      view.ymin = cy - (sy * H) / 2; view.ymax = cy + (sy * H) / 2;
    }
    else { const r = H / W; view.ymin = -10 * r; view.ymax = 10 * r; }
    draw();
  }

  function niceStep(range, target) {
    const raw = range / target;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }
  const fmt = (v) => {
    if (Math.abs(v) < 1e-12) return '0';
    const a = Math.abs(v);
    return a >= 1e6 || a < 1e-4 ? v.toExponential(2) : String(parseFloat(v.toPrecision(6)));
  };

  // ---- drawing
  function draw() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = css('--bg'); ctx.fillRect(0, 0, W, H);
    ctx.font = '11px system-ui'; ctx.textBaseline = 'top';

    const sx = niceStep(view.xmax - view.xmin, W / 70);
    const sy = niceStep(view.ymax - view.ymin, H / 70);
    ctx.lineWidth = 1;
    const ax0 = Math.min(Math.max(px(0), 0), W - 1), ay0 = Math.min(Math.max(py(0), 0), H - 1);
    for (let x = Math.ceil(view.xmin / sx) * sx; x <= view.xmax; x += sx) {
      ctx.strokeStyle = css('--grid'); ctx.beginPath(); ctx.moveTo(px(x) + 0.5, 0); ctx.lineTo(px(x) + 0.5, H); ctx.stroke();
      if (Math.abs(x) > sx / 2) { ctx.fillStyle = css('--dim'); ctx.textAlign = 'center'; ctx.fillText(fmt(x), px(x), Math.min(ay0 + 3, H - 14)); }
    }
    for (let y = Math.ceil(view.ymin / sy) * sy; y <= view.ymax; y += sy) {
      ctx.strokeStyle = css('--grid'); ctx.beginPath(); ctx.moveTo(0, py(y) + 0.5); ctx.lineTo(W, py(y) + 0.5); ctx.stroke();
      if (Math.abs(y) > sy / 2) { ctx.fillStyle = css('--dim'); ctx.textAlign = 'left'; ctx.fillText(fmt(y), Math.min(ax0 + 4, W - 40), py(y) + 2); }
    }
    ctx.strokeStyle = css('--axis'); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, ay0 + 0.5); ctx.lineTo(W, ay0 + 0.5); ctx.moveTo(ax0 + 0.5, 0); ctx.lineTo(ax0 + 0.5, H); ctx.stroke();

    // curves
    ctx.lineWidth = 2; ctx.lineJoin = 'round';
    fns.forEach((f, i) => {
      if (!f.fn || !f.on) return;
      ctx.strokeStyle = COLORS[i % COLORS.length];
      ctx.beginPath();
      let pen = false, prev = 0;
      for (let p = 0; p <= W; p += 1) {
        const y = f.fn(wx(p));
        const q = py(y);
        if (!Number.isFinite(y) || Math.abs(q) > 1e5) { pen = false; continue; }
        // break the line across asymptotes / big jumps
        if (pen && Math.abs(q - prev) > H * 1.5) pen = false;
        if (pen) ctx.lineTo(p, q); else ctx.moveTo(p, q);
        pen = true; prev = q;
      }
      ctx.stroke();
    });

    // the graph always works in radians (calculus does): say so when it matters
    if (fns.some((f) => f.fn && f.on && /(sin|cos|tan|sec|csc|cot)/.test(f.src))) {
      const t = 'x in radians (the Deg / Rad button is for the calculator)';
      ctx.font = '13px system-ui'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
      const w = ctx.measureText(t).width + 14;
      ctx.fillStyle = css('--bg'); ctx.fillRect(W - w - 4, H - 25, w, 21);
      ctx.fillStyle = css('--fg'); ctx.fillText(t, W - 11, H - 7);
    }

    // analysis markers
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    markers.forEach((m) => {
      ctx.fillStyle = css('--marker'); ctx.beginPath(); ctx.arc(px(m.x), py(m.y), 4, 0, 7); ctx.fill();
      ctx.fillStyle = css('--fg'); ctx.font = '12px system-ui';
      const t = `${m.label}(${fmt(m.x)}, ${fmt(m.y)})`;
      const tx = Math.min(px(m.x) + 6, W - ctx.measureText(t).width - 4);
      ctx.fillText(t, Math.max(4, tx), Math.max(14, py(m.y) - 6));
    });

    // trace
    if (trace.on) {
      const f = fns[trace.i];
      if (f && f.fn) {
        const y = f.fn(trace.x);
        ctx.strokeStyle = css('--guide'); ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(px(trace.x), 0); ctx.lineTo(px(trace.x), H); ctx.stroke(); ctx.setLineDash([]);
        if (Number.isFinite(y)) {
          ctx.fillStyle = COLORS[trace.i % COLORS.length];
          ctx.beginPath(); ctx.arc(px(trace.x), py(y), 5, 0, 7); ctx.fill();
        }
        const label = `f${trace.i + 1}   x = ${fmt(trace.x)}   y = ${Number.isFinite(y) ? fmt(y) : 'undefined'}`;
        ctx.font = '14px system-ui'; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
        const w = ctx.measureText(label).width + 16;
        ctx.fillStyle = '#000b'; ctx.fillRect(8, 8, w, 28);
        ctx.fillStyle = '#fff'; ctx.fillText(label, 16, 14);
      }
    }
  }

  // ---- gestures: 1 finger pan (or move trace), 2 fingers pinch, wheel zoom
  const ptrs = new Map();
  let pinch = null;
  function zoomAt(fx, fy, k) { // k<1 zoom in
    const cx = wx(fx), cy = wy(fy);
    view.xmin = cx - (cx - view.xmin) * k; view.xmax = cx + (view.xmax - cx) * k;
    view.ymin = cy - (cy - view.ymin) * k; view.ymax = cy + (view.ymax - cy) * k;
    draw();
  }
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    if (ptrs.size === 2) pinch = dist();
    if (trace.on && ptrs.size === 1) { trace.x = wx(e.offsetX); draw(); }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const nx = e.offsetX, ny = e.offsetY;
    if (ptrs.size === 1) {
      if (trace.on) { trace.x = wx(nx); }
      else {
        const dx = ((nx - p.x) / W) * (view.xmax - view.xmin), dy = ((ny - p.y) / H) * (view.ymax - view.ymin);
        view.xmin -= dx; view.xmax -= dx; view.ymin += dy; view.ymax += dy;
      }
      p.x = nx; p.y = ny; draw();
    } else if (ptrs.size === 2) {
      p.x = nx; p.y = ny;
      const d = dist(), mid = midpoint();
      if (pinch && d > 0) zoomAt(mid.x, mid.y, pinch / d);
      pinch = d;
    }
  });
  const up = (e) => { ptrs.delete(e.pointerId); pinch = null; };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, e.deltaY > 0 ? 1.15 : 1 / 1.15); }, { passive: false });
  const dist = () => { const [a, b] = [...ptrs.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const midpoint = () => { const [a, b] = [...ptrs.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };

  // ---- numeric analysis over the visible window
  const N = 1500;
  function bisect(g, a, b) {
    let fa = g(a);
    for (let i = 0; i < 60; i++) {
      const m = (a + b) / 2, fm = g(m);
      if (fa * fm <= 0) b = m; else { a = m; fa = fm; }
    }
    return (a + b) / 2;
  }
  function roots(g) {
    const out = [];
    const h = (view.xmax - view.xmin) / N;
    let x0 = view.xmin, y0 = g(x0);
    for (let i = 1; i <= N; i++) {
      const x1 = view.xmin + i * h, y1 = g(x1);
      if (Number.isFinite(y0) && Number.isFinite(y1)) {
        if (y0 === 0) out.push(x0);
        else if (y0 * y1 < 0) {
          const r = bisect(g, x0, x1);
          // reject poles (sign change through infinity)
          if (Math.abs(g(r)) < 1e-6 * (1 + Math.abs(y0) + Math.abs(y1))) out.push(r);
        }
      }
      x0 = x1; y0 = y1;
    }
    return out;
  }
  const clean = (v) => (Math.abs(v) < 1e-9 ? 0 : parseFloat(v.toPrecision(10)));
  const active = () => fns.map((f, i) => ({ ...f, i })).filter((f) => f.fn && f.on);

  function analyze(kind) {
    markers = [];
    const act = active();
    if (kind === 'zero') {
      act.forEach((f) => roots(f.fn).forEach((x) => markers.push({ x: clean(x), y: 0, label: '' })));
    } else if (kind === 'min' || kind === 'max') {
      act.forEach((f) => {
        const h = (view.xmax - view.xmin) / 1e5;
        const d = (x) => (f.fn(x + h) - f.fn(x - h)) / (2 * h);
        roots(d).forEach((x) => {
          const second = (f.fn(x + 100 * h) + f.fn(x - 100 * h) - 2 * f.fn(x));
          if ((kind === 'min' && second > 0) || (kind === 'max' && second < 0)) markers.push({ x: clean(x), y: clean(f.fn(x)), label: '' });
        });
      });
    } else if (kind === 'intersect') {
      for (let a = 0; a < act.length; a++) for (let b = a + 1; b < act.length; b++) {
        roots((x) => act[a].fn(x) - act[b].fn(x)).forEach((x) => markers.push({ x: clean(x), y: clean(act[a].fn(x)), label: '' }));
      }
    }
    markers = markers.slice(0, 12);
    draw();
    return markers.length;
  }

  // ---- public API
  return {
    resize,
    draw,
    view,
    async setFunctions(list) {
      const ver = ++fnVer;
      const compiled = await Promise.all(list.map(async (f) => {
        let fn = null, err = null;
        if (f.src.trim()) { try { fn = await compileFn(f.src); fn(1); } catch (e) { fn = null; err = String(e.message || e); } }
        return { ...f, fn, err };
      }));
      if (ver !== fnVer) return null; // superseded by a newer edit
      fns = compiled;
      markers = [];
      draw();
      return fns.map((f) => f.err);
    },
    analyze,
    clearMarkers() { markers = []; draw(); },
    reset() { if (!W) return; const r = H / W; Object.assign(view, { xmin: -10, xmax: 10, ymin: -10 * r, ymax: 10 * r }); draw(); },
    zoom(k) { zoomAt(W / 2, H / 2, k); },
    // fit y to the first visible function over current x range
    fit() {
      let lo = Infinity, hi = -Infinity;
      active().forEach((f) => { for (let p = 0; p <= W; p += 4) { const y = f.fn(wx(p)); if (Number.isFinite(y) && Math.abs(y) < 1e6) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } });
      if (lo < hi) { const pad = (hi - lo) * 0.1; view.ymin = lo - pad; view.ymax = hi + pad; draw(); }
    },
    toggleTrace() {
      if (!trace.on) { trace.on = true; trace.x = (view.xmin + view.xmax) / 2; const a = active(); trace.i = a.length ? a[0].i : 0; }
      else {
        const a = active();
        const idx = a.findIndex((f) => f.i === trace.i);
        if (a.length > 1 && idx < a.length - 1) trace.i = a[idx + 1].i; else trace.on = false;
      }
      draw();
      return trace.on ? `f${trace.i + 1}` : null;
    },
    getState() { return { view: { ...view } }; },
    setView(v) { if (v) Object.assign(view, v); draw(); },
  };
}

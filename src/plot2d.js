// Small 2D plotting widget for the wizards: function curves, parametric and polar curves, points, segments,
// shaded regions; grid, axes with ticks, drag to pan, wheel / pinch to zoom, "Fit" and "Reset" buttons.
//
//   const g = createPlot2D(container);
//   g.setScene({ curves:[{ f:(x)=>y, color, label, dash }], param:[{ x:(t)=>.., y:(t)=>.., t0, t1, color, label }],
//                polar:[{ r:(th)=>.., t0, t1, color, label }], points:[{ p:[x,y], label, color }],
//                segments:[{ a:[x,y], b:[x,y], color, dash, arrow }], fills:[{ f1, f2, x0, x1, color }],
//                view:{ xmin, xmax, ymin, ymax } })
let styleHost = document.documentElement;   // the plot being drawn: a page can restyle its own plots with CSS variables
const css = (name, dflt) => getComputedStyle(styleHost).getPropertyValue(name).trim() || dflt;
const niceStep = (range) => {
  const raw = range / 8, pow = 10 ** Math.floor(Math.log10(raw)), f = raw / pow;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * pow;
};
const fmt = (n) => (Math.abs(n) < 1e-9 ? '0' : String(Math.round(n * 1e6) / 1e6));

export function createPlot2D(container) {
  container.innerHTML = '';
  container.classList.add('g3d');
  const bar = document.createElement('div'); bar.className = 'g3d-bar';
  const canvas = document.createElement('canvas'); canvas.className = 'g3d-canvas p2d-canvas';
  container.append(bar, canvas);
  const ctx = canvas.getContext('2d');

  let scene = {};
  let home = { xmin: -6, xmax: 6, ymin: -4, ymax: 4 };
  let v = { ...home };
  let W = 0, H = 0, dpr = 1;
  let asked = { ...home };        // the window the scene wants; with equal scales it is widened, never cut
  function fit() {
    home = { ...asked };
    if (scene.equal && W && H) {
      const unit = Math.max((asked.xmax - asked.xmin) / W, (asked.ymax - asked.ymin) / H);     // one unit per pixel, the same both ways
      const cx = (asked.xmin + asked.xmax) / 2, cy = (asked.ymin + asked.ymax) / 2;
      home = { xmin: cx - (unit * W) / 2, xmax: cx + (unit * W) / 2, ymin: cy - (unit * H) / 2, ymax: cy + (unit * H) / 2 };
    }
    v = { ...home };
  }

  for (const [label, fn] of [['Fit', () => { v = { ...home }; }], ['Zoom in', () => zoom(0.7)], ['Zoom out', () => zoom(1.4)]]) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'g3d-btn'; b.textContent = label;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); draw(); });
    bar.append(b);
  }
  function zoom(k, cx = (v.xmin + v.xmax) / 2, cy = (v.ymin + v.ymax) / 2) {
    v = { xmin: cx + (v.xmin - cx) * k, xmax: cx + (v.xmax - cx) * k, ymin: cy + (v.ymin - cy) * k, ymax: cy + (v.ymax - cy) * k };
  }
  const X = (x) => ((x - v.xmin) / (v.xmax - v.xmin)) * W;
  const Y = (y) => H - ((y - v.ymin) / (v.ymax - v.ymin)) * H;
  const inv = (px, py) => [v.xmin + (px / W) * (v.xmax - v.xmin), v.ymin + ((H - py) / H) * (v.ymax - v.ymin)];

  function polyline(pts, color, w, dash) {
    ctx.beginPath(); let pen = false;
    for (const p of pts) {
      if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.abs(p[1]) > 1e6) { pen = false; continue; }
      const x = X(p[0]), y = Y(p[1]);
      if (!pen) { ctx.moveTo(x, y); pen = true; } else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
  }
  const text = (t, x, y, color, size = 13, dx = 6, dy = -6) => { ctx.font = `${size}px system-ui, sans-serif`; ctx.fillStyle = color; ctx.fillText(t, X(x) + dx, Y(y) + dy); };

  function draw() {
    styleHost = container;
    if (!W || !H) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const fg = css('--fg', '#222'), dim = css('--dim', '#778'), grid = css('--line2', '#ccc'), acc = css('--acc', '#1769c9');
    const sx = niceStep(v.xmax - v.xmin), sy = niceStep(v.ymax - v.ymin);
    ctx.lineWidth = 0.6; ctx.strokeStyle = grid;
    for (let x = Math.ceil(v.xmin / sx) * sx; x <= v.xmax; x += sx) { ctx.beginPath(); ctx.moveTo(X(x), 0); ctx.lineTo(X(x), H); ctx.stroke(); }
    for (let y = Math.ceil(v.ymin / sy) * sy; y <= v.ymax; y += sy) { ctx.beginPath(); ctx.moveTo(0, Y(y)); ctx.lineTo(W, Y(y)); ctx.stroke(); }
    // axes
    ctx.strokeStyle = fg; ctx.lineWidth = 1.4;
    if (v.ymin <= 0 && v.ymax >= 0) { ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.stroke(); }
    if (v.xmin <= 0 && v.xmax >= 0) { ctx.beginPath(); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), H); ctx.stroke(); }
    ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = dim;
    const ay = Math.min(Math.max(Y(0), 12), H - 4), ax = Math.min(Math.max(X(0), 4), W - 28);
    for (let x = Math.ceil(v.xmin / sx) * sx; x <= v.xmax; x += sx) if (Math.abs(x) > 1e-9) ctx.fillText(fmt(x), X(x) + 2, ay + 11);
    for (let y = Math.ceil(v.ymin / sy) * sy; y <= v.ymax; y += sy) if (Math.abs(y) > 1e-9 && Y(y) > 28) ctx.fillText(fmt(y), ax + 3, Y(y) - 3);   // not under the axis name
    ctx.fillStyle = fg; ctx.font = '13px system-ui, sans-serif'; const [nx, ny] = scene.axes || ['x', 'y'];
    ctx.fillText(nx, W - 6 - ctx.measureText(nx).width, Math.min(Math.max(Y(0), 14), H - 14) - 6); ctx.fillText(ny, Math.min(Math.max(X(0), 6), W - 24) + 6, 14);

    // shaded regions between two curves
    for (const fl of scene.fills || []) {
      const n = 160, pts = [];
      for (let i = 0; i <= n; i++) { const x = fl.x0 + ((fl.x1 - fl.x0) * i) / n; pts.push([x, fl.f1(x)]); }
      for (let i = n; i >= 0; i--) { const x = fl.x0 + ((fl.x1 - fl.x0) * i) / n; pts.push([x, fl.f2 ? fl.f2(x) : 0]); }
      ctx.beginPath(); pts.forEach((p, i) => { if (!Number.isFinite(p[1])) return; if (i === 0) ctx.moveTo(X(p[0]), Y(p[1])); else ctx.lineTo(X(p[0]), Y(p[1])); });
      ctx.closePath(); ctx.globalAlpha = 0.28; ctx.fillStyle = fl.color || '#7b3fc4'; ctx.fill(); ctx.globalAlpha = 1;
    }
    // curves
    for (const c of scene.curves || []) {
      const pts = [];
      const n = Math.max(200, Math.round(W * 1.2));
      for (let i = 0; i <= n; i++) { const x = v.xmin + ((v.xmax - v.xmin) * i) / n; let y; try { y = c.f(x); } catch { y = NaN; } pts.push([x, y]); }
      polyline(pts, c.color || acc, 2.4, c.dash);
      if (c.label) { const xe = v.xmax - (v.xmax - v.xmin) * 0.12; let y; try { y = c.f(xe); } catch { y = NaN; } if (Number.isFinite(y)) text(c.label, xe, y, c.color || acc, 14); }
    }
    for (const c of scene.param || []) {
      const pts = [], n = 600;
      for (let i = 0; i <= n; i++) { const t = c.t0 + ((c.t1 - c.t0) * i) / n; let p; try { p = [c.x(t), c.y(t)]; } catch { p = null; } pts.push(p); }
      polyline(pts, c.color || acc, 2.4, c.dash);
    }
    for (const c of scene.polar || []) {
      const pts = [], n = 720;
      for (let i = 0; i <= n; i++) { const t = c.t0 + ((c.t1 - c.t0) * i) / n; let r; try { r = c.r(t); } catch { r = NaN; } pts.push([r * Math.cos(t), r * Math.sin(t)]); }
      polyline(pts, c.color || acc, 2.4, c.dash);
    }
    for (const s of scene.segments || []) {
      polyline([s.a, s.b], s.color || acc, 2, s.dash ? [6, 4] : []);
      if (s.arrow) {
        const a = [X(s.a[0]), Y(s.a[1])], b = [X(s.b[0]), Y(s.b[1])], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - 10 * Math.cos(ang - 0.4), b[1] - 10 * Math.sin(ang - 0.4)); ctx.lineTo(b[0] - 10 * Math.cos(ang + 0.4), b[1] - 10 * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fillStyle = s.color || acc; ctx.fill();
      }
      if (s.label) text(s.label, (s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2, s.color || acc, 13);
    }
    for (const p of scene.points || []) {
      if (p.open) { ctx.beginPath(); ctx.arc(X(p.p[0]), Y(p.p[1]), 5, 0, Math.PI * 2); ctx.fillStyle = css('--bg', '#fff'); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = p.color || fg; ctx.stroke(); }   // not a point of the graph
      else if (!p.bare) { ctx.beginPath(); ctx.arc(X(p.p[0]), Y(p.p[1]), 4.5, 0, Math.PI * 2); ctx.fillStyle = p.color || fg; ctx.fill(); }
      if (!p.label) continue;
      if (!p.out) { text(p.label, p.p[0], p.p[1], p.color || fg, 13, 8, -8); continue; }
      // 'out': the label goes on the side away from the origin, clear of the line that leads to the point
      ctx.font = '15px system-ui, sans-serif';
      const wide = ctx.measureText(p.label).width;
      text(p.label, p.p[0], p.p[1], p.color || fg, 15, p.p[0] < -1e-9 ? -wide - 9 : 9, p.p[1] < -1e-9 ? 19 : -9);
    }
  }

  function resize() {
    dpr = window.devicePixelRatio || 1;
    const r = canvas.getBoundingClientRect();
    W = Math.max(60, Math.round(r.width)); H = Math.max(60, Math.round(r.height));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    // keep the aspect ratio of x and y equal when the scene asks for it
    if (scene.equal) fit();
    draw();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas);

  const pointers = new Map(); let lastPinch = 0;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); lastPinch = 0; });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 1) {
      const dx = ((e.clientX - prev[0]) / W) * (v.xmax - v.xmin), dy = ((e.clientY - prev[1]) / H) * (v.ymax - v.ymin);
      v = { xmin: v.xmin - dx, xmax: v.xmax - dx, ymin: v.ymin + dy, ymax: v.ymax + dy };
    } else if (pointers.size === 2) {
      const [p, q] = [...pointers.values()], dist = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (lastPinch) zoom(lastPinch / dist);
      lastPinch = dist;
    }
    draw();
  });
  const up = (e) => { pointers.delete(e.pointerId); lastPinch = 0; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); const r = canvas.getBoundingClientRect(); const [cx, cy] = inv(e.clientX - r.left, e.clientY - r.top); zoom(e.deltaY < 0 ? 0.88 : 1.14, cx, cy); draw(); }, { passive: false });

  function setScene(s) {
    scene = s;
    if (s.view) asked = { ...s.view };
    else {
      // fit the points; otherwise keep a symmetric default window
      let xs = [-6, 6], ys = [-4, 4];
      const pts = [...(s.points || []).map((p) => p.p), ...(s.segments || []).flatMap((q) => [q.a, q.b])];
      if (pts.length) {
        const mx = Math.max(...pts.map((p) => Math.abs(p[0])), 3), my = Math.max(...pts.map((p) => Math.abs(p[1])), 2);
        xs = [-mx * 1.4, mx * 1.4]; ys = [-my * 1.5, my * 1.5];
      }
      asked = { xmin: xs[0], xmax: xs[1], ymin: ys[0], ymax: ys[1] };
    }
    fit();
    draw();
  }
  return { setScene, draw, destroy: () => ro.disconnect() };
}

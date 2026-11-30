// Small 3D plotting widget (plain canvas, no library): axes with ticks, a floor grid, lines, points and
// vectors, with drag-to-rotate, wheel / pinch zoom and view buttons. Used by the vector wizards.
//
//   const g = createGraph3D(container);          // builds a toolbar and a canvas inside container
//   g.setScene({ lines: [{ a:[x,y,z], b:[x,y,z], color, label }],
//                points: [{ p:[x,y,z], label, color }],
//                vectors: [{ from:[..], to:[..], color, label }],
//                planes: [{ n:[..], d, color, label }] })       // plane  n·r = d
//   g.reset();  g.destroy();
const TAU = Math.PI * 2;

const css = (name, dflt) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || dflt;
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const niceStep = (range) => {
  const raw = range / 6, pow = 10 ** Math.floor(Math.log10(raw)), f = raw / pow;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * pow;
};
const fmt = (n) => (Math.abs(n) < 1e-9 ? '0' : String(Math.round(n * 100) / 100));

export function createGraph3D(container) {
  container.innerHTML = '';
  container.classList.add('g3d');
  const bar = document.createElement('div'); bar.className = 'g3d-bar';
  const canvas = document.createElement('canvas'); canvas.className = 'g3d-canvas';
  container.append(bar, canvas);
  const ctx = canvas.getContext('2d');

  let scene = { lines: [], points: [], vectors: [], planes: [] };
  let R = 5;                                   // half-size of the box shown
  const view = { yaw: -0.9, pitch: 0.45, zoom: 1 };
  let W = 0, H = 0, dpr = 1;

  const presets = {
    reset: () => Object.assign(view, { yaw: -0.9, pitch: 0.45, zoom: 1 }),
    xy: () => Object.assign(view, { yaw: -Math.PI / 2, pitch: Math.PI / 2 - 0.001, zoom: 1 }),
    xz: () => Object.assign(view, { yaw: -Math.PI / 2, pitch: 0.001, zoom: 1 }),
    yz: () => Object.assign(view, { yaw: 0, pitch: 0.001, zoom: 1 }),
  };
  for (const [key, label] of [['reset', 'Reset view'], ['xy', 'Top  (x–y)'], ['xz', 'Front  (x–z)'], ['yz', 'Side  (y–z)']]) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'g3d-btn'; b.textContent = label;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); presets[key](); draw(); });
    bar.append(b);
  }

  // ---- projection -----------------------------------------------------------------------------
  function basis() {
    const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    const pos = [cp * cy, cp * sy, sp];                      // direction from the origin to the camera
    return { right: [-sy, cy, 0], up: [-sp * cy, -sp * sy, cp], pos };
  }
  function project(p, B) {
    const D = 4.2 * R;
    const depth = D - dot(p, B.pos);
    const k = (Math.min(W, H) / (2 * R)) * 0.92 * view.zoom * (D / Math.max(depth, 0.05 * D)) * 0.92;
    return [W / 2 + dot(p, B.right) * k, H / 2 - dot(p, B.up) * k, depth];
  }
  const seg = (p, q, B, style) => {
    const a = project(p, B), b = project(q, B);
    if (a[2] <= 0 || b[2] <= 0) return;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    ctx.strokeStyle = style.color; ctx.lineWidth = style.w || 1; ctx.setLineDash(style.dash || []); ctx.stroke(); ctx.setLineDash([]);
  };
  const label = (text, p, B, color, dx = 6, dy = -6, size = 13) => {
    const a = project(p, B);
    if (a[2] <= 0) return;
    ctx.font = `${size}px system-ui, sans-serif`; ctx.fillStyle = color; ctx.fillText(text, a[0] + dx, a[1] + dy);
  };
  function arrowHead(from, to, B, color, w = 2.4) {
    const a = project(from, B), b = project(to, B);
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), len = 10;
    ctx.beginPath(); ctx.moveTo(b[0], b[1]);
    ctx.lineTo(b[0] - len * Math.cos(ang - 0.4), b[1] - len * Math.sin(ang - 0.4));
    ctx.lineTo(b[0] - len * Math.cos(ang + 0.4), b[1] - len * Math.sin(ang + 0.4));
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    void w;
  }

  // ---- drawing --------------------------------------------------------------------------------
  function draw() {
    if (!W || !H) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const fg = css('--fg', '#222'), dim = css('--dim', '#778'), grid = css('--line2', '#bbb'), acc = css('--acc', '#1769c9');
    const B = basis();
    const step = niceStep(2 * R);

    // floor grid (z = 0)
    for (let t = -Math.floor(R / step) * step; t <= R + 1e-9; t += step) {
      seg([t, -R, 0], [t, R, 0], B, { color: grid, w: 0.6 });
      seg([-R, t, 0], [R, t, 0], B, { color: grid, w: 0.6 });
    }
    // planes: draw as a translucent square patch clipped to the box
    for (const pl of scene.planes) drawPlane(pl, B);
    // axes with ticks
    const axes = [[[1, 0, 0], 'x', '#d6342b'], [[0, 1, 0], 'y', '#1e8e3e'], [[0, 0, 1], 'z', '#1769c9']];
    for (const [d, name, col] of axes) {
      seg([-d[0] * R, -d[1] * R, -d[2] * R], [d[0] * R, d[1] * R, d[2] * R], B, { color: col, w: 1.6 });
      arrowHead([d[0] * R * 0.9, d[1] * R * 0.9, d[2] * R * 0.9], [d[0] * R, d[1] * R, d[2] * R], B, col);
      label(name, [d[0] * R * 1.06, d[1] * R * 1.06, d[2] * R * 1.06], B, col, -4, 4, 15);
      for (let t = -Math.floor(R / step) * step; t <= R + 1e-9; t += step) {
        if (Math.abs(t) < 1e-9) continue;
        const p = [d[0] * t, d[1] * t, d[2] * t];
        label(fmt(t), p, B, dim, 3, 12, 10.5);
      }
    }
    label('O', [0, 0, 0], B, dim, -12, 14, 12);

    // lines clipped to the box
    for (const ln of scene.lines) {
      let t0 = -1e9, t1 = 1e9;
      for (let i = 0; i < 3; i++) {
        if (Math.abs(ln.b[i]) < 1e-12) { if (Math.abs(ln.a[i]) > R) { t0 = 1; t1 = 0; } continue; }
        const u = (-R - ln.a[i]) / ln.b[i], v = (R - ln.a[i]) / ln.b[i];
        t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
      }
      if (t0 > t1) { t0 = -3; t1 = 3; }
      const P = (t) => [ln.a[0] + t * ln.b[0], ln.a[1] + t * ln.b[1], ln.a[2] + t * ln.b[2]];
      seg(P(t0), P(t1), B, { color: ln.color || acc, w: 3 });
      if (ln.label) label(ln.label, P(t1 * 0.92 + t0 * 0.08), B, ln.color || acc, 8, -8, 15);
    }
    // vectors (arrows)
    for (const v of scene.vectors) {
      seg(v.from, v.to, B, { color: v.color || '#e8590c', w: v.dash ? 1.6 : 2.4, dash: v.dash ? [6, 4] : [] });
      if (!v.noHead) arrowHead(v.from, v.to, B, v.color || '#e8590c');
      if (v.label) label(v.label, [(v.from[0] + v.to[0]) / 2, (v.from[1] + v.to[1]) / 2, (v.from[2] + v.to[2]) / 2], B, v.color || '#e8590c', 6, -6, 14);
    }
    // points with drop lines to the floor
    for (const pt of scene.points) {
      if (!pt.noDrop) seg(pt.p, [pt.p[0], pt.p[1], 0], B, { color: pt.color || dim, w: 1, dash: [3, 3] });
      const a = project(pt.p, B);
      if (a[2] > 0) { ctx.beginPath(); ctx.arc(a[0], a[1], 4.5, 0, TAU); ctx.fillStyle = pt.color || fg; ctx.fill(); }
      if (pt.label) label(pt.label, pt.p, B, pt.color || fg, 8, -8, 14);
    }
  }

  function drawPlane(pl, B) {
    // intersect the plane with the box edges, order the points around their centre and fill the polygon
    const n = pl.n, d = pl.d, pts = [];
    const corners = [];
    for (const x of [-R, R]) for (const y of [-R, R]) for (const z of [-R, R]) corners.push([x, y, z]);
    const edges = [];
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
      const diff = corners[i].filter((c, k) => c !== corners[j][k]).length;
      if (diff === 1) edges.push([corners[i], corners[j]]);
    }
    for (const [p, q] of edges) {
      const fp = dot(n, p) - d, fq = dot(n, q) - d;
      if (fp * fq < 0) { const t = fp / (fp - fq); pts.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]), p[2] + t * (q[2] - p[2])]); }
      else if (Math.abs(fp) < 1e-9) pts.push(p);
    }
    if (pts.length < 3) return;
    const c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]);
    // order by angle around the centre in the plane
    const u = Math.abs(n[2]) < 0.9 ? [-n[1], n[0], 0] : [1, 0, 0];
    const ul = Math.hypot(...u); const uu = u.map((x) => x / ul);
    const vv = [n[1] * uu[2] - n[2] * uu[1], n[2] * uu[0] - n[0] * uu[2], n[0] * uu[1] - n[1] * uu[0]];
    pts.sort((p, q) => Math.atan2(dot([p[0] - c[0], p[1] - c[1], p[2] - c[2]], vv), dot([p[0] - c[0], p[1] - c[1], p[2] - c[2]], uu)) - Math.atan2(dot([q[0] - c[0], q[1] - c[1], q[2] - c[2]], vv), dot([q[0] - c[0], q[1] - c[1], q[2] - c[2]], uu)));
    ctx.beginPath();
    pts.forEach((p, i) => { const a = project(p, B); if (i === 0) ctx.moveTo(a[0], a[1]); else ctx.lineTo(a[0], a[1]); });
    ctx.closePath();
    ctx.globalAlpha = 0.22; ctx.fillStyle = pl.color || '#7b3fc4'; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = pl.color || '#7b3fc4'; ctx.lineWidth = 1.2; ctx.stroke();
    if (pl.label) label(pl.label, c, B, pl.color || '#7b3fc4', 0, 0, 14);
  }

  // ---- sizing and interaction -----------------------------------------------------------------
  function resize() {
    dpr = window.devicePixelRatio || 1;
    const r = canvas.getBoundingClientRect();
    W = Math.max(50, Math.round(r.width)); H = Math.max(50, Math.round(r.height));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    draw();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas);

  const pointers = new Map();
  let lastPinch = 0;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); lastPinch = 0; });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 1) {
      view.yaw -= (e.clientX - prev[0]) * 0.01;
      view.pitch = Math.max(-1.5, Math.min(1.5, view.pitch + (e.clientY - prev[1]) * 0.01));
    } else if (pointers.size === 2) {
      const [p, q] = [...pointers.values()];
      const dist = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (lastPinch) view.zoom = Math.max(0.4, Math.min(6, view.zoom * (dist / lastPinch)));
      lastPinch = dist;
    }
    draw();
  });
  const up = (e) => { pointers.delete(e.pointerId); lastPinch = 0; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); view.zoom = Math.max(0.4, Math.min(6, view.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1))); draw(); }, { passive: false });

  function setScene(s) {
    scene = { lines: [], points: [], vectors: [], planes: [], ...s };
    // box size: enough for every point / vector end, with some room
    let m = 1;
    const eat = (p) => p.forEach((c) => { if (Number.isFinite(c)) m = Math.max(m, Math.abs(c)); });
    scene.points.forEach((p) => eat(p.p));
    scene.vectors.forEach((v) => { eat(v.from); eat(v.to); });
    scene.planes.forEach((pl) => { const n2 = dot(pl.n, pl.n) || 1; eat(pl.n.map((q) => (q * pl.d) / n2)); });
    scene.lines.forEach((l) => { eat(l.a); eat([l.a[0] + l.b[0], l.a[1] + l.b[1], l.a[2] + l.b[2]]); });
    R = Math.max(2, Math.ceil(m * 1.4));
    draw();
  }

  return { setScene, reset: () => { presets.reset(); draw(); }, draw, destroy: () => { ro.disconnect(); } };
}

// Pictures for the probability wizards: a Venn diagram and a tree diagram drawn as SVG (works in light and dark themes:
// the text uses currentColor, the regions use fixed colours with some transparency).
// Colour code: A blue, B orange, both (A and B) purple.
export const CA = '#1769c9', CB = '#e8590c', CAB = '#7b3fc4';
const fmt = (x) => String(Math.round(x * 1e4) / 1e4);

/** two events in a sample space of probability 1; the four regions are labelled with their probabilities.
 *  Not to scale: the circles only show which regions exist. `focus` = 'A' | 'B' | null puts a ring round one event. */
export function venn({ pa, pb, pab, focus = null }) {
  const apart = pab <= 1e-12;
  const ax = apart ? 105 : 140, bx = apart ? 255 : 220, cy = 110, r = apart ? 62 : 72;
  const aOnly = pa - pab, bOnly = pb - pab, none = 1 - (pa + pb - pab);
  const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${o.size || 15}" font-weight="${o.bold ? 700 : 400}" fill="${o.fill || 'currentColor'}">${s}</text>`;
  const ring = (cx, col) => `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="6 4"/>`;
  return (box) => {
    box.innerHTML = `<svg viewBox="0 0 360 220" style="width:100%;max-width:640px;display:block;margin:6px auto" role="img" aria-label="Venn diagram of A and B">
      <defs><clipPath id="vclip"><circle cx="${ax}" cy="${cy}" r="${r}"/></clipPath></defs>
      <rect x="6" y="6" width="348" height="208" rx="10" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="1.5"/>
      ${text(24, 24, 'S', { size: 14, bold: true })}${text(318, 24, 'total = 1', { size: 12 })}
      <circle cx="${ax}" cy="${cy}" r="${r}" fill="${CA}" fill-opacity=".30" stroke="${CA}" stroke-width="2.5"/>
      <circle cx="${bx}" cy="${cy}" r="${r}" fill="${CB}" fill-opacity=".30" stroke="${CB}" stroke-width="2.5"/>
      ${apart ? '' : `<circle cx="${bx}" cy="${cy}" r="${r}" fill="${CAB}" fill-opacity=".45" clip-path="url(#vclip)"/>`}
      ${focus === 'A' ? ring(ax, CA) : ''}${focus === 'B' ? ring(bx, CB) : ''}
      ${text(ax - (apart ? 0 : 36), 44, 'A', { fill: CA, bold: true, size: 20 })}${text(bx + (apart ? 0 : 36), 44, 'B', { fill: CB, bold: true, size: 20 })}
      ${text(apart ? ax : ax - 30, cy + 5, fmt(aOnly), { bold: true })}
      ${text(apart ? bx : bx + 30, cy + 5, fmt(bOnly), { bold: true })}
      ${apart ? '' : text((ax + bx) / 2, cy + 5, fmt(pab), { bold: true })}
      ${apart ? '' : text((ax + bx) / 2, cy + 24, 'A and B', { size: 11 })}
      ${text(318, 200, fmt(none), { bold: true })}${text(318, 184, 'neither', { size: 11 })}
    </svg>`;
  };
}

/** a two-stage tree: first A / not A, then B / not B on each branch.
 *  pa = P(A), pBgA = P(B | A), pBgNA = P(B | not A). Either conditional may be NaN when its branch has probability 0. */
export function tree({ pa, pBgA, pBgNA, highlight = 'AB' }) {
  const na = 1 - pa;
  const nb = (x) => (Number.isFinite(x) ? 1 - x : NaN);
  const f = (x) => (Number.isFinite(x) ? fmt(x) : '–');
  const J = (p, q) => (Number.isFinite(q) ? p * q : 0);
  const ends = [
    { y: 36, lab: "A ∩ B", val: J(pa, pBgA), key: 'AB', col: CAB },
    { y: 98, lab: "A ∩ B′", val: J(pa, nb(pBgA)), key: 'AB\'', col: CA },
    { y: 162, lab: "A′ ∩ B", val: J(na, pBgNA), key: 'A\'B', col: CB },
    { y: 224, lab: "A′ ∩ B′", val: J(na, nb(pBgNA)), key: 'A\'B\'', col: 'currentColor' },
  ];
  const probs = [pBgA, nb(pBgA), pBgNA, nb(pBgNA)];
  const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-size="${o.size || 14}" font-weight="${o.bold ? 700 : 400}" fill="${o.fill || 'currentColor'}">${s}</text>`;
  const line = (x1, y1, x2, y2, on) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? CAB : 'currentColor'}" stroke-opacity="${on ? 1 : 0.55}" stroke-width="${on ? 3.5 : 1.8}"/>`;
  const hl = (k) => highlight === k;
  const parts = [];
  // first stage
  const n1 = [{ x: 190, y: 67, lab: 'A', p: pa, col: CA, on: hl('AB') || hl("AB'") }, { x: 190, y: 193, lab: "A′", p: na, col: 'currentColor', on: false }];
  n1.forEach((n, i) => {
    parts.push(line(24, 130, n.x, n.y, n.on && (highlight === 'AB' && i === 0)));
    parts.push(t((24 + n.x) / 2 + (i === 0 ? -8 : -8), (130 + n.y) / 2 + (i === 0 ? -8 : 16), fmt(n.p), { bold: true }));
    parts.push(`<circle cx="${n.x}" cy="${n.y}" r="5" fill="${n.col}"/>`, t(n.x + 4, n.y - 12, n.lab, { fill: n.col, bold: true, size: 17 }));
  });
  // second stage
  ends.forEach((e, i) => {
    const parent = i < 2 ? n1[0] : n1[1];
    const on = hl(e.key);
    parts.push(line(parent.x, parent.y, 360, e.y, on));
    parts.push(t((parent.x + 360) / 2 + 6, (parent.y + e.y) / 2 + (i % 2 === 0 ? -8 : 17), f(probs[i]), { bold: true, fill: on ? CAB : 'currentColor' }));
    parts.push(`<circle cx="360" cy="${e.y}" r="4" fill="${e.col}"/>`);
    parts.push(t(372, e.y - 2, e.lab, { anchor: 'start', fill: e.col, bold: true, size: 14 }));
    parts.push(t(372, e.y + 15, `= ${fmt(e.val)}`, { anchor: 'start', size: 13, fill: on ? CAB : 'currentColor', bold: on }));
  });
  parts.push(t(24, 150, 'start', { size: 11 }));
  return (box) => {
    box.innerHTML = `<svg viewBox="0 0 520 250" style="width:100%;max-width:780px;display:block;margin:6px auto" role="img" aria-label="Tree diagram">${parts.join('')}</svg>`;
  };
}

// ---- a tree with one cause per branch (Bayes' theorem) ------------------------------------------------------------------
const CAUSE = ['#1769c9', '#e8590c', '#0d9488', '#c2185b'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

/** causes B1..Bn (stage 1) and the observed event A or not A (stage 2).
 *  hi = null: plain tree; 'A': the paths that end in A are drawn bold (total probability);
 *  'k': the path of cause k that ends in A is bold and the other A paths are dimmed (Bayes). */
export function treeN({ names, priors, likes, evt = 'A', hi = null, k = 0 }) {
  const n = priors.length, rowH = 50, top = 16, H = top * 2 + n * 2 * rowH;
  const rootY = H / 2, X1 = 215, X2 = 430;
  const joint = priors.map((p, i) => p * likes[i]);
  const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-size="${o.size || 14}" font-weight="${o.bold ? 700 : 400}" fill="${o.fill || 'currentColor'}" fill-opacity="${o.op == null ? 1 : o.op}">${s}</text>`;
  const ln = (x1, y1, x2, y2, col, w, op) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}"/>`;
  const parts = [];
  for (let i = 0; i < n; i++) {
    const col = CAUSE[i % CAUSE.length];
    const yA = top + 2 * i * rowH + rowH / 2, yN = yA + rowH, yc = (yA + yN) / 2;
    const onCause = hi === 'k' ? i === k : true;
    const rootOp = hi === 'k' ? (i === k ? 1 : 0.3) : 0.85, rootW = hi === 'k' && i === k ? 4 : 2.2;
    parts.push(ln(24, rootY, X1, yc, col, rootW, rootOp));
    parts.push(t((24 + X1) / 2 - 4, (rootY + yc) / 2 + (yc < rootY ? -8 : yc > rootY ? 18 : -8), fmt(priors[i]), { bold: true, fill: col, op: rootOp < 0.5 ? 0.5 : 1 }));
    parts.push(`<circle cx="${X1}" cy="${yc}" r="5" fill="${col}"/>`, t(X1 - 6, yc - 10, esc(clip(names[i], 12)), { anchor: 'end', fill: col, bold: true, size: 13 }));
    [[yA, likes[i], true], [yN, 1 - likes[i], false]].forEach(([y, p, isA]) => {
      let op = 0.55, w = 1.8, c = 'currentColor';
      if (hi === 'A') { if (isA) { op = 1; w = 3.5; c = CAB; } else { op = 0.3; } }
      else if (hi === 'k') { if (isA && i === k) { op = 1; w = 3.5; c = CAB; } else if (isA) { op = 0.55; } else { op = 0.25; } }
      parts.push(ln(X1, yc, X2, y, c, w, op));
      parts.push(t((X1 + X2) / 2 + 4, (yc + y) / 2 + (isA ? -7 : 17), fmt(p), { bold: c === CAB, fill: c === CAB ? CAB : 'currentColor', op: op < 0.4 ? 0.5 : 1 }));
      parts.push(`<circle cx="${X2}" cy="${y}" r="4" fill="${isA ? CAB : 'currentColor'}" fill-opacity="${isA ? 1 : 0.5}"/>`);
      const lab = `${esc(clip(names[i], 9))} ∩ ${isA ? esc(evt) : esc(evt) + '′'}`;
      const val = (isA ? joint[i] : priors[i] * (1 - likes[i]));
      const strong = c === CAB;
      parts.push(t(X2 + 12, y - 2, lab, { anchor: 'start', size: 12, fill: isA ? CAB : 'currentColor', op: op < 0.4 ? 0.5 : 1, bold: strong }));
      parts.push(t(X2 + 12, y + 14, `= ${fmt(val)}`, { anchor: 'start', size: 13, bold: strong, op: op < 0.4 ? 0.5 : 1 }));
    });
    void onCause;
  }
  parts.push(t(24, rootY + 18, 'start', { size: 11, op: 0.7 }));
  return (box) => {
    box.innerHTML = `<svg viewBox="0 0 590 ${H}" style="width:100%;max-width:820px;display:block;margin:6px auto" role="img" aria-label="Tree diagram for Bayes theorem">${parts.join('')}</svg>`;
  };
}

// Pictures used inside lessons (inline SVG; text uses currentColor so it works in light and dark themes).
export const CU = '#1769c9', CDV = '#d9731a', CDU = '#7b3fc4', CV = '#0e8f8f';

/** Integration by parts as areas: plot u against v. The curve cuts the rectangle (width v, height u) in two:
 *  the area under the curve is the integral of u dv, the area to its left is the integral of v du, and together they make u v. */
export function partsAreas() {
  const X = (v) => 56 + v * 250, Y = (u) => 214 - u * 176;
  const curve = []; for (let i = 0; i <= 40; i++) { const v = i / 40; curve.push([v, Math.sqrt(v)]); }
  const pts = (arr) => arr.map(([v, u]) => `${X(v).toFixed(1)},${Y(u).toFixed(1)}`).join(' ');
  const under = pts([...curve, [1, 0], [0, 0]]);
  const left = pts([...curve, [0, 1]]);
  const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-size="${o.size || 15}" font-weight="${o.bold ? 700 : 400}" fill="${o.fill || 'currentColor'}">${s}</text>`;
  return (box) => {
    box.innerHTML = `<svg viewBox="0 0 380 250" style="width:100%;max-width:520px;display:block;margin:8px auto" role="img" aria-label="Integration by parts as areas">
      <polygon points="${under}" fill="${CU}" fill-opacity=".30"/>
      <polygon points="${left}" fill="${CV}" fill-opacity=".30"/>
      <rect x="${X(0)}" y="${Y(1)}" width="250" height="176" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-dasharray="6 4"/>
      <polyline points="${pts(curve)}" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(1) + 24}" y2="${Y(0)}" stroke="currentColor" stroke-width="1.5"/>
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(1) - 20}" stroke="currentColor" stroke-width="1.5"/>
      ${t(X(1) + 34, Y(0) + 5, 'v', { size: 17, bold: true })}${t(X(0) - 2, Y(1) - 28, 'u', { size: 17, bold: true })}
      ${t(X(0.56), Y(0.32), '∫ u dv', { fill: CU, bold: true, size: 17 })}
      ${t(X(0.17), Y(0.82), '∫ v du', { fill: CV, bold: true, size: 17 })}
      ${t(X(1), Y(0) + 20, 'v', { size: 13 })}${t(X(0) - 12, Y(1) + 5, 'u', { size: 13, anchor: 'end' })}
      ${t(X(0.5), Y(1) - 8, 'rectangle area = u v', { size: 13 })}
    </svg>`;
  };
}

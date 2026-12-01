// Number-line (sign chart) widgets for the inequality wizard.
//   chart = { crit: [{ tex, kind: 'zero'|'pole' }], rows: [{ tex, signs: [+1|-1|0 per interval], marks: { critIndex: '0'|'x' } }],
//             result: { signs: [...], marks: {...} } , solution: { seg: [bool per interval], dot: [bool closed per crit] } }
import katex from 'katex';

const k = (tex) => { const s = document.createElement('span'); try { katex.render(tex, s, { throwOnError: false }); } catch { s.textContent = tex; } return s; };
const div = (cls) => { const d = document.createElement('div'); d.className = cls; return d; };

export function numberLine(box, chart, parts = { factors: true, solution: true }) {
  const m = chart.crit.length;
  const at = (i) => ((i + 1) / (m + 1)) * 100;                 // position of critical value i (percent)
  const mid = (j) => ((j === 0 ? 0 : at(j - 1)) + (j === m ? 100 : at(j))) / 2;   // middle of interval j
  const wrap = div('nl');
  const track = (label) => {
    const row = div('nlrow');
    const lab = div('nllab'); if (label) lab.append(label);
    const tr = div('nltrack');
    chart.crit.forEach((c, i) => { const g = div('nlguide'); g.style.left = at(i) + '%'; tr.append(g); });
    row.append(lab, tr); wrap.append(row);
    return tr;
  };
  const put = (tr, pct, node, cls = '') => { const s = div('nlcell ' + cls); s.style.left = pct + '%'; s.append(node); tr.append(s); };
  const signNode = (v) => { const s = document.createElement('span'); s.textContent = v > 0 ? '+' : v < 0 ? '−' : '0'; return s; };
  const fill = (tr, signs, marks) => {
    signs.forEach((v, j) => put(tr, mid(j), signNode(v), v > 0 ? 'nlpos' : v < 0 ? 'nlneg' : ''));
    Object.entries(marks || {}).forEach(([i, t]) => put(tr, at(+i), document.createTextNode(t === 'x' ? '✕' : '0'), t === 'x' ? 'nlx' : 'nlz'));
  };
  // critical values on top
  const head = track(null);
  chart.crit.forEach((c, i) => put(head, at(i), k(c.tex), 'nlcrit'));
  if (parts.factors) {
    for (const r of chart.rows) {
      const tr = track(k(r.tex));
      if (r.texts) { r.texts.forEach((t, j) => put(tr, mid(j), k(t), 'nltext')); Object.entries(r.marks || {}).forEach(([i, t]) => put(tr, at(+i), document.createTextNode(t === 'x' ? '✕' : '0'), t === 'x' ? 'nlx' : 'nlz')); }
      else fill(tr, r.signs, r.marks);
    }
    if (chart.result) {
      const res = track(k(chart.result.tex || 'g(x)'));
      res.parentElement.classList.add('nlres');
      fill(res, chart.result.signs, chart.result.marks);
    }
  }
  if (parts.solution && chart.solution) {
    const sol = track(k(chart.solution.tex || 'x'));
    sol.parentElement.classList.add('nlsol');
    const line = div('nlaxis'); sol.append(line);
    chart.solution.seg.forEach((on, j) => {
      if (!on) return;
      const a = j === 0 ? 0 : at(j - 1), b = j === m ? 100 : at(j);
      const s = div('nlseg'); s.style.left = a + '%'; s.style.width = (b - a) + '%'; sol.append(s);
    });
    chart.crit.forEach((c, i) => { const d = div('nldot' + (chart.solution.dot[i] ? ' closed' : '')); d.style.left = at(i) + '%'; sol.append(d); });
  }
  box.append(wrap);
}

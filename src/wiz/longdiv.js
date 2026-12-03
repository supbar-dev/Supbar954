// Polynomial long division laid out as it is written by hand, one quotient term per step.
// Left: the tableau built up so far (the new quotient term green, the product orange, what is left blue).
// Right: the three actions of this round - divide, multiply, subtract.
import katex from 'katex';
import { BS, GREEN, ORANGE, BLUE, color, norm, texOf, degreeOf } from './common.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const k = (tex) => { const s = document.createElement('span'); katex.render(tex, s, { throwOnError: false }); return s; };

/** coefficients from the highest power down to the constant */
async function coeffs(p, x) {
  const n = Number(await degreeOf(p, x));
  const out = [];
  for (let i = n; i >= 0; i--) out.push(await norm(`coeff(${p},${x},${i})`));
  return out;
}

/** one term c·x^pow; `lead` = first in its row (no plus sign) */
async function term(c, pow, x, lead) {
  const neg = c.startsWith('-');
  const mag = neg ? await norm(`-(${c})`) : c;
  const xp = pow === 0 ? '' : pow === 1 ? x : `${x}^{${pow}}`;
  const num = mag === '1' && pow > 0 ? '' : await texOf(mag);
  return `${neg ? '-' : lead ? '' : '+'}${num}${xp}`;
}

const poly = async (list, x, topPow) => (await Promise.all(list.map((c, i) => term(c, topPow - i, x, i === 0)))).join(' ');

/** draws the tableau as it stands after round `upto` */
function tableau(data, upto) {
  const { cols, divisorTex, dividend, rounds, quotient } = data;
  const t = el('table', 'ldiv');
  const row = () => { const tr = el('tr'); const head = el('td', 'ldhead'); tr.append(head); const cells = []; for (let i = 0; i < cols; i++) { const td = el('td'); tr.append(td); cells.push(td); } t.append(tr); return { head, cells }; };
  const put = (td, tex, colour) => td.append(k(colour ? color(colour, tex) : tex));
  const top = row();
  for (let i = 0; i <= upto; i++) put(top.cells[rounds[i].at], quotient[i], i === upto ? GREEN : '');
  const first = row();
  first.head.className = 'ldhead lddivisor';
  put(first.head, divisorTex);
  first.cells.forEach((td, i) => { td.classList.add('ldbar'); put(td, dividend[i]); });
  for (let i = 0; i <= upto; i++) {
    const r = rounds[i];
    const prod = row();
    prod.head.append(el('span', 'ldminus', '−'));
    r.product.forEach((tex, j) => { const td = prod.cells[i + j]; td.classList.add('ldline'); put(td, tex, i === upto ? ORANGE : ''); });
    const left = row();
    r.left.forEach(({ col, tex }) => put(left.cells[col], tex, i === upto ? BLUE : ''));
  }
  return t;
}

/** steps for f ÷ d (both normalised Giac text in x) */
export async function longDivisionSteps(f, d, x = 'x') {
  const A = await coeffs(f, x), B = await coeffs(d, x);
  const n = A.length - 1, m = B.length - 1;
  if (n < m || m < 1) return [];
  const [fT, dT] = await Promise.all([f, d].map(texOf));
  const data = { cols: n + 1, divisorTex: dT, dividend: [], rounds: [], quotient: [] };
  for (let i = 0; i <= n; i++) data.dividend.push(await term(A[i], n - i, x, i === 0));
  const cur = [...A];
  const qs = [];
  // where the quotient really ends: zero terms after that are not worked through, everything left is simply brought down
  let end = 0;
  {
    const t = [...A];
    for (let i = 0; i <= n - m; i++) {
      const q = await norm(`(${t[i]})/(${B[0]})`);
      if (q === '0') continue;
      end = i;
      for (let j = 0; j <= m; j++) t[i + j] = await norm(`(${t[i + j]})-(${q})*(${B[j]})`);
    }
  }
  for (let i = 0; i <= end; i++) {
    const lead = cur[i];
    const q = await norm(`(${lead})/(${B[0]})`);
    const qPow = n - m - i;
    const qTex = await term(q, qPow, x, i === 0);
    const qAlone = await term(q, qPow, x, true);
    const prod = [];
    for (let j = 0; j <= m; j++) prod.push(await norm(`(${q})*(${B[j]})`));
    for (let j = 0; j <= m; j++) cur[i + j] = await norm(`(${cur[i + j]})-(${prod[j]})`);
    const last = i === end;
    // what is left: the difference, and the next term brought down
    const shown = [];
    for (let j = i + 1; j <= (last ? n : i + m + 1); j++) shown.push(j);
    while (last && shown.length > 1 && cur[shown[0]] === '0') shown.shift();
    const left = [];
    for (let s = 0; s < shown.length; s++) left.push({ col: shown[s], tex: await term(cur[shown[s]], n - shown[s], x, s === 0) });
    qs.push(q);
    data.quotient.push(qTex);
    data.rounds.push({
      at: m + i,                                               // the quotient term sits over the same power
      product: await Promise.all(prod.map((c, j) => term(c, n - i - j, x, j === 0))),
      left,
      acts: [
        ['Divide the first terms', `${await term(lead, n - i, x, true)} ${BS}div ${await term(B[0], m, x, true)} = ${color(GREEN, qAlone)}`],
        ['Multiply back', `${color(GREEN, qAlone)}${BS},(${dT}) = ${color(ORANGE, await poly(prod, x, n - i))}`],
        [last ? 'Subtract: this is the remainder' : 'Subtract, bring down the next term', color(BLUE, left.map((c) => c.tex).join(' '))],
      ],
    });
  }
  const remList = cur.slice(n - m + 1);
  let rem = '0';
  for (let j = 0; j < remList.length; j++) rem = await norm(`(${rem})+(${remList[j]})*${x}^${m - 1 - j}`);
  let quo = '0';
  for (let i = 0; i < qs.length; i++) quo = await norm(`(${quo})+(${qs[i]})*${x}^${n - m - i}`);
  const [quoT, remT] = await Promise.all([quo, rem].map(texOf));

  return data.rounds.map((r, i) => ({
    title: `Long division: round ${i + 1} of ${data.rounds.length}`,
    link: i === 0 ? 'Now divide in full, to find the quotient as well' : 'Do the same again with what is left',
    blocks: [],
    fold: i < data.rounds.length - 1,                          // on the board only the finished tableau is needed
    keep: i === data.rounds.length - 1,
    text: i === data.rounds.length - 1 ? `long division: quotient ${quo}, remainder ${rem}` : `long division, round ${i + 1}`,
    tex: i === data.rounds.length - 1 ? `${fT} = (${dT})(${quoT}) + (${remT})` : `${BS}text{round ${i + 1}}`,
    widget: (box) => {
      const wrap = el('div', 'ldwrap');
      const side = el('div', 'ldacts');
      r.acts.forEach(([name, tex], a) => { const card = el('div', 'ldact'); card.append(el('div', 'ldname', `${a + 1}. ${name}`), k(tex)); side.append(card); });
      wrap.append(tableau(data, i), side);
      box.append(wrap);
    },
  }));
}

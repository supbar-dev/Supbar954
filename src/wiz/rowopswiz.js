// Topic 3: the two row operation tools. The entry form is the ordinary wizard one; the work screen is
// interactive, because the user chooses each operation (swap, scale, add, combine) or asks for the next
// Gauss-Jordan step. One tool works with numbers only (exact fractions), the other allows letters (CAS).
import katex from 'katex';
import * as num from '../rowops.js';
import * as sym from '../rowopsym.js';
import { latexToGiac } from '../latex.js';
import { isUserFunction } from '../engine.js';
import { guardMathfield } from '../touch.js';
import { noDot } from '../nodot.js';
import { BS, ORANGE, color, mat, sel, norm, parseMat, matTexOf } from './common.js';

/** augmented matrices have square brackets and a bar, other matrices round brackets */
function boardTex(texes, aug, hi = []) {
  const rows = texes.map((r, i) => r.map((t) => (hi.includes(i) ? color(ORANGE, t) : t)));
  if (!aug) return matTexOf(rows);
  return `${BS}left[${BS}begin{array}{${'c'.repeat(rows[0].length - 1)}|c}${rows.map((r) => r.join(' & ')).join(` ${BS}${BS} `)}${BS}end{array}${BS}right]`;
}

// ---- the two kinds of arithmetic, with the same face ------------------------------------------------------------------
const NUMBERS = {
  async read(m) {
    return m.map((r) => r.map((e) => {
      const q = num.parseQ(e);
      if (!q) throw new Error('Numbers only here. For letters use "Row operations (with variables)".');
      return q;
    }));
  },
  async scalar(text) { try { return num.parseQ(await norm(text)); } catch { return null; } },
  isZero: num.isZero,
  async apply(m, op) {
    if (op.type === 'combo') op = { type: 'lin', i: op.i, terms: [{ k: op.i, c: op.a }, { k: op.j, c: op.b }].filter((t) => !num.isZero(t.c)) };
    return num.applyOp(m, op);
  },
  next: (m, nc) => num.nextOp(m, nc),
  status: (m, aug) => num.status(m, aug),
  tex: async (m) => m.map((r) => r.map(num.tex)),
  random: (rows, nc) => num.randomSystem(rows, nc),
};
const LETTERS = {
  async read(m) { return m; },                          // parseMat has already simplified every entry
  async scalar(text) { try { return await norm(text); } catch { return null; } },
  isZero: (e) => e === '0',
  apply: (m, op) => sym.applyOp(m, op),
  next: (m, nc) => sym.nextOp(m, nc),
  status: (m, aug, assumed) => sym.status(m, aug, assumed),
  tex: (m) => sym.texMatrix(m),
  random: (rows, nc) => num.randomSystem(rows, nc).map((r) => r.map(num.txt)),
};

async function session(kind, values, redraw) {
  const start = await kind.read(await parseMat(values.a));
  let aug = values.aug !== 'no' && start[0].length > 1;
  let assumed = [], msg = '', busy = false, pending = null, apply = {};
  const entry = async (m, label, more = {}) => ({ label, mat: m, tex: await kind.tex(m), ...more });
  const log = [await entry(start, aug ? 'Augmented matrix' : 'Matrix')];
  const cur = () => log[log.length - 1];
  const ncoef = () => (aug ? cur().mat[0].length - 1 : cur().mat[0].length);

  /** one change at a time; a second key press while the CAS is working is ignored */
  async function run(job) {
    if (busy) return;
    busy = true; msg = '';
    try { await job(); } catch (e) { msg = `Could not do that: ${String(e.message || e).slice(0, 90)}`; }
    busy = false; redraw();
  }
  async function push(op) {
    const r = await kind.apply(cur().mat, op);
    if (op.assume && !assumed.includes(op.assume)) assumed.push(op.assume);
    log.push(await entry(r.mat, r.label, { hi: r.hi, kind: r.kind, assume: op.assume || null }));
  }
  const say = (text) => { msg = text; redraw(); };

  const ctl = {
    log,
    next: () => run(async () => {
      const op = kind.next(cur().mat, ncoef());
      if (op) await push(op); else msg = kind.status(cur().mat, aug, assumed) || 'Already reduced.';
    }),
    auto: () => run(async () => {
      for (let n = 0; n < 60; n++) { const op = kind.next(cur().mat, ncoef()); if (!op) break; await push(op); }
    }),
    undo: () => run(async () => {
      if (log.length < 2) return;
      const gone = log.pop();
      if (gone.assume && !log.some((s) => s.assume === gone.assume)) assumed = assumed.filter((a) => a !== gone.assume);
    }),
    random: () => run(async () => {
      const rows = cur().mat.length;
      const m = kind.random(rows, Math.max(1, Math.min(ncoef(), 3)));
      aug = true; assumed = [];
      log.length = 0; log.push(await entry(m, 'Augmented matrix'));
    }),
    /** Enter / Apply: the operation whose box has the cursor, else the next step */
    enter: () => { const f = apply[pending]; if (f) f(); else ctl.next(); },

    render(body, docked) {
      const m = cur().mat;
      pending = null;
      const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
      const view = el('div', 'rmat');
      try { katex.render(noDot(boardTex(cur().tex, aug, cur().hi || [])), view, { throwOnError: true, displayMode: true }); } catch { view.textContent = JSON.stringify(m); }
      body.append(view);
      if (!docked) {
        const list = el('div', 'rlog');
        log.forEach((s, i) => list.append(el('div', `rstep ${i === log.length - 1 ? 'last ' : ''}${s.kind || 'start'}`, i === 0 ? s.label : `${i}.  ${s.label}`)));
        body.append(list);
      }
      const st = kind.status(m, aug, assumed);
      body.append(el('div', 'rmsg', msg || st));
      if (assumed.length && !st) body.append(el('div', 'rassume', `Assuming ${assumed.map(sym.pretty).join(', ')} ≠ 0`));

      const rowSel = (def) => { const s = el('select', 'rsel'); m.forEach((_, k) => { const o = el('option', '', `R${k + 1}`); o.value = k; s.append(o); }); s.value = String(Math.min(def, m.length - 1)); return s; };
      const rname = (s, before, after = '') => { const sp = el('span', 'rname'); const set = () => { sp.textContent = `${before}R${Number(s.value) + 1}${after}`; }; s.addEventListener('change', set); set(); return sp; };
      const box = (op, label) => {
        const f = document.createElement('math-field');
        f.className = 'wfm rk'; f.setAttribute('inputmode', 'none'); f.setAttribute('math-virtual-keyboard-policy', 'manual'); f.setAttribute('aria-label', label);
        f.addEventListener('focusin', () => { pending = op; });
        queueMicrotask(() => guardMathfield(f));
        return f;
      };
      /** the number in a box, or null (and the box marked) */
      const read = async (f, allowZero = false) => {
        const latex = f.getValue('latex-expanded').trim();
        const v = latex ? await kind.scalar(latexToGiac(latex, { isFunc: isUserFunction })) : null;
        const ok = v != null && (allowZero || !kind.isZero(v));
        f.classList.toggle('bad', !ok);
        return ok ? v : null;
      };
      const row = (cls, title, label, ...parts) => {
        const r = el('div', `rop ${cls}`);
        const b = el('button', 'xb', 'Apply'); b.type = 'button';
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); apply[cls](); });
        r.append(el('span', 'rtitle', title), ...parts, b);
        body.append(r);
      };
      const num2 = (s) => Number(s.value);
      const differ = (i, j) => { if (i !== j) return true; say('Choose two different rows.'); return false; };
      const go = (op) => run(() => push(op));

      const s1 = rowSel(0), s1b = rowSel(1);
      row('swap', 'Swap', 'swap', s1, el('span', '', '↔'), s1b);
      const s2 = rowSel(0), k2 = box('scale', 'multiplier');
      row('scale', 'Scale', 'scale', s2, el('span', '', '→'), k2, rname(s2, '× '));
      const s3 = rowSel(1), k3 = box('add', 'multiplier'), s3b = rowSel(0);
      row('add', 'Add', 'add', s3, el('span', '', '→'), rname(s3, '', ' +'), k3, el('span', '', '×'), s3b);
      const s4 = rowSel(1), a4 = box('combo', 'first multiplier'), b4 = box('combo', 'second multiplier'), s4b = rowSel(0);
      row('combo', 'Combine', 'combo', s4, el('span', '', '→'), a4, rname(s4, '× ', ' +'), b4, el('span', '', '×'), s4b);

      apply = {
        swap: () => { if (differ(num2(s1), num2(s1b))) go({ type: 'swap', i: num2(s1), j: num2(s1b) }); },
        scale: async () => { const k = await read(k2); if (k != null) go({ type: 'scale', i: num2(s2), k }); },
        add: async () => { const k = await read(k3); if (k != null && differ(num2(s3), num2(s3b))) go({ type: 'add', i: num2(s3), j: num2(s3b), k }); },
        combo: async () => {
          const a = await read(a4), b = await read(b4, true);
          if (a != null && b != null && differ(num2(s4), num2(s4b))) go({ type: 'combo', i: num2(s4), j: num2(s4b), a, b });
        },
      };
    },
  };
  return ctl;
}

const fields = (hint) => [
  mat('a', 'Matrix', { rows: 3, cols: 4, max: 3, maxCols: 4, augBy: 'aug', hint }),
  sel('aug', 'Kind of matrix', [['yes', 'augmented  [A | b]: the last column holds the constants'], ['no', 'ordinary matrix']], 'yes'),
];

export const SPECS = {
  rowops: {
    title: 'Row operations',
    intro: 'Choose each row operation yourself, or press Next step for the Gauss-Jordan step. Exact fractions.',
    fields: fields('Whole numbers, decimals or fractions. An empty box is 0.'),
    work: (v, redraw) => session(NUMBERS, v, redraw),
  },
  rowopsym: {
    title: 'Row operations with variables',
    intro: 'As Row operations, but entries and multipliers may contain letters, such as k or 2k + 1.',
    fields: fields('Numbers or expressions with letters. An empty box is 0.'),
    work: (v, redraw) => session(LETTERS, v, redraw),
  },
};

export const TESTS = [];

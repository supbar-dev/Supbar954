// The input line. An expression is a list of nodes. A node is a key token { k } or a template { k, a: [list, …] }
// (fraction, root, power …) whose boxes are lists too. The cursor is the list it is in and a position in that list.

export const TEMPLATES = {
  frac: 2, mixed: 3, sqrt: 1, cbrt: 1, nroot: 2, pow: 1, logb: 2, exp: 1, ten: 1, abs: 1,
  // the function first, then the lower and upper limits (or the point)
  integ: 3, deriv: 2, sum: 3,
};

const TEX = {
  '+': '+', '-': '-', '*': '\\times ', '/': '\\div ', neg: '\\text{-}', '(': '(', ')': ')', ',': ',\\,', '.': '.',
  pi: '\\pi ', e: '\\mathrm{e}', Ans: '\\text{Ans}', ran: '\\text{Ran\\#}', eqsign: '=',
  sq: '{}^{2}', cube: '{}^{3}', inv: '{}^{-1}', fact: '!', pct: '\\%', dms: '{}^{\\circ}',
  nPr: '\\,\\mathbf{P}\\,', nCr: '\\,\\mathbf{C}\\,', EXP: '{\\scriptstyle\\times 10}\\hspace{0.1em}',
  i: '{i}',
  angle: '\\angle ',
  dot: '\\cdot ',
  topolar: '\\blacktriangleright r\\angle\\theta',
  torect: '\\blacktriangleright a{+}bi',
  MatA: '\\text{MatA}',
  MatB: '\\text{MatB}',
  MatC: '\\text{MatC}',
  MatD: '\\text{MatD}',
  MatAns: '\\text{MatAns}',
  VctA: '\\text{VctA}',
  VctB: '\\text{VctB}',
  VctC: '\\text{VctC}',
  VctD: '\\text{VctD}',
  VctAns: '\\text{VctAns}',
  'det(': '\\text{det}(',
  'Trn(': '\\text{Trn}(',
  'Identity(': '\\text{Identity}(',
  'Arg(': '\\text{Arg}(',
  'Conjg(': '\\text{Conjg}(',
  'ReP(': '\\text{ReP}(',
  'ImP(': '\\text{ImP}(',
  'Angle(': '\\text{Angle}(',
  'UnitV(': '\\text{UnitV}(',
  'sin(': '\\sin(', 'cos(': '\\cos(', 'tan(': '\\tan(', 'asin(': '\\sin^{-1}(', 'acos(': '\\cos^{-1}(', 'atan(': '\\tan^{-1}(',
  'sinh(': '\\sinh(', 'cosh(': '\\cosh(', 'tanh(': '\\tanh(', 'asinh(': '\\sinh^{-1}(', 'acosh(': '\\cosh^{-1}(', 'atanh(': '\\tanh^{-1}(',
  'ln(': '\\ln(', 'log(': '\\log(', 'GCD(': '\\text{GCD}(', 'LCM(': '\\text{LCM}(', 'Int(': '\\text{Int}(', 'Intg(': '\\text{Intg}(',
};

export function createEditor() {
  let top = [];
  let list = top, pos = 0;
  /** where each template box sits, so the cursor can leave it */
  const parentOf = (target, seq = top) => {
    for (let i = 0; i < seq.length; i++) {
      for (let s = 0; s < (seq[i].a?.length || 0); s++) {
        if (seq[i].a[s] === target) return { seq, i, s, node: seq[i] };
        const deeper = parentOf(target, seq[i].a[s]);
        if (deeper) return deeper;
      }
    }
    return null;
  };

  /** how many nodes before the cursor form one number or bracketed value (the numerator of a new fraction) */
  const operandStart = () => {
    let i = pos;
    const digit = (n) => /^[\d.]$/.test(n.k);
    if (i && digit(list[i - 1])) { while (i && digit(list[i - 1])) i--; return i; }
    if (i && list[i - 1].k === ')') {
      let depth = 0;
      while (i) {
        const k = list[--i].k;
        if (k === ')') depth++;
        else if (k.endsWith('(') && --depth === 0) return i;
      }
      return i;
    }
    if (i && (['pi', 'e', 'Ans'].includes(list[i - 1].k) || /^[A-FMxy]$/.test(list[i - 1].k))) return i - 1;
    return pos;
  };

  const api = {
    get nodes() { return top; },
    get empty() { return !top.length; },
    load(nodes, atEnd = true) { top = structuredClone(nodes); list = top; pos = atEnd ? top.length : 0; },
    clear() { top = []; list = top; pos = 0; },
    key(k) { list.splice(pos++, 0, { k }); },
    template(k) {
      const node = { k, a: Array.from({ length: TEMPLATES[k] }, () => []) };
      let first = 0;
      if (k === 'frac') {
        const start = operandStart();
        if (start < pos) { node.a[0] = list.splice(start, pos - start); pos = start; first = 1; }
      }
      list.splice(pos, 0, node);
      list = node.a[first]; pos = list.length;
    },
    left() {
      if (pos) {
        const n = list[pos - 1];
        if (n.a) { list = n.a[n.a.length - 1]; pos = list.length; } else pos--;
        return;
      }
      const p = parentOf(list);
      if (!p) { pos = list.length; return; }   // from the start, wrap to the end
      if (p.s) { list = p.node.a[p.s - 1]; pos = list.length; } else { list = p.seq; pos = p.i; }
    },
    right() {
      if (pos < list.length) {
        const n = list[pos];
        if (n.a) { list = n.a[0]; pos = 0; } else pos++;
        return;
      }
      const p = parentOf(list);
      if (!p) { pos = 0; return; }
      if (p.s < p.node.a.length - 1) { list = p.node.a[p.s + 1]; pos = 0; } else { list = p.seq; pos = p.i + 1; }
    },
    /** up / down between the boxes of a fraction; false when there is nothing there */
    vertical(dir) {
      let seq = list;
      for (let p = parentOf(seq); p; p = parentOf(seq)) {
        if (p.node.k === 'frac' || p.node.k === 'mixed') {
          const num = p.node.k === 'frac' ? 0 : 1, to = dir < 0 ? num : num + 1;
          if (p.s !== to && p.s >= num) { list = p.node.a[to]; pos = list.length; return true; }
        }
        // ▲ and ▼ jump to the upper and lower limits of ∫ and Σ
        if (p.node.k === 'integ' || p.node.k === 'sum') {
          const to = dir < 0 ? 2 : 1;
          if (p.s !== to) { list = p.node.a[to]; pos = list.length; return true; }
        }
        seq = p.seq;
      }
      return false;
    },
    del() {
      if (pos) {
        const n = list[pos - 1];
        if (n.a) { list = n.a[n.a.length - 1]; pos = list.length; } else list.splice(--pos, 1);
        return;
      }
      const p = parentOf(list);
      if (!p) return;
      if (p.s) { list = p.node.a[p.s - 1]; pos = list.length; return; }
      // deleting from the first box removes the template and keeps what was typed in it
      const kept = p.node.a.flat();
      p.seq.splice(p.i, 1, ...kept);
      list = p.seq; pos = p.i + kept.length;
    },
    toEnd() { list = top; pos = top.length; },
    tex(cursor = true) {
      const CUR = '\\htmlClass{xcur}{\\rule[-0.2em]{0.08em}{1em}}';
      const seqTex = (seq, box) => {
        const parts = seq.map((n) => nodeTex(n));
        if (cursor && seq === list) parts.splice(pos, 0, CUR);
        if (!parts.length) return box ? '\\square' : '';
        if (box && !seq.length) parts.push('\\square');
        return parts.join(' ');
      };
      const nodeTex = (n) => {
        if (!n.a) return TEX[n.k] ?? (n.k.length === 1 ? `{${n.k}}` : n.k);
        const [a, b, c] = n.a.map((s) => seqTex(s, true));
        switch (n.k) {
          case 'frac': return `\\dfrac{${a}}{${b}}`;
          case 'mixed': return `{${a}}\\dfrac{${b}}{${c}}`;
          case 'sqrt': return `\\sqrt{${a}}`;
          case 'cbrt': return `\\sqrt[3]{${a}}`;
          case 'nroot': return `\\sqrt[{${a}}]{${b}}`;
          case 'pow': return `{}^{${a}}`;
          case 'logb': return `\\log_{${a}}\\left(${b}\\right)`;
          case 'exp': return `\\mathrm{e}^{${a}}`;
          case 'ten': return `10^{${a}}`;
          case 'integ': return `\\int_{${b}}^{${c}} ${a}\\,dx`;
          case 'deriv': return `\\dfrac{d}{dx}\\left(${a}\\right)\\Big|_{x=${b}}`;
          case 'sum': return `\\displaystyle\\sum_{x=${b}}^{${c}}\\left(${a}\\right)`;
          default: return `\\left|${a}\\right|`;
        }
      };
      return seqTex(top, false);
    },
  };
  return api;
}

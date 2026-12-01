// Differentiation from first principles, worked the way the textbook does it for each kind of function:
//   polynomial      expand f(x + h), subtract f(x), divide by h, let h -> 0
//   fraction        common denominator, expand the numerator, divide by h, let h -> 0           (1/x, 1/(x+1), x/(x+1) ...)
//   square root     multiply top and bottom by the conjugate, divide by h, let h -> 0           (c sqrt(ax + b))
//   sin and cos     compound-angle formula, then the standard limits sin(kh)/h -> k, (cos(kh) - 1)/h -> 0
import { BS, GREEN, color, text, wrap, isZ, E, giac, norm, texOf, numOf, inRadians } from './common.js';

const cdotOff = (t) => t.replace(/([\da-z}])\s*\\cdot\s*(?=[a-z(]|\\left\()/g, '$1 ');           // 3x and 2(x + h), not 3·x and 2·(x + h)
const T = async (g) => cdotOff(await texOf(g));
const hasX = (t) => /(^|[^A-Za-z_])x([^A-Za-z_]|$)/.test(t);
const bad = (t) => /undef|infinity|error|\?/i.test(t);
const okLine = (ok, good = 'Agrees with the usual rules ') => (ok ? `${text(good)}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.'));
const CH = '#d9731a';                                                                             // h is orange wherever it appears in the key steps

/** the text between the brackets of fn( ... ) starting at index i (the "(" is at s[i]) */
const argOf = (s, i) => {
  let d = 0;
  for (let j = i; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')' && --d === 0) return s.slice(i + 1, j); }
  return null;
};

async function classify(rawF, f) {
  const onlySqrt = /sqrt\(/.test(rawF) && !/sin|cos|tan|exp|ln|log|abs/.test(rawF);
  if (onlySqrt) {
    const L = argOf(rawF, rawF.indexOf('sqrt(') + 4);
    if (L && hasX(L)) {
      const c = await norm(`simplify((${f})/sqrt(${L}))`);
      if (!hasX(c) && !bad(c)) return { kind: 'sqrt', L, c };
    }
    return null;
  }
  const sc = rawF.match(/(sin|cos)\(/);
  if (sc && !/tan|exp|ln|log|abs|sqrt/.test(rawF)) {
    const fn = sc[1], arg = argOf(rawF, rawF.indexOf(`${fn}(`) + fn.length);
    if (arg && hasX(arg)) {
      const k = await norm(`simplify((${arg})/x)`);
      const c = await norm(`simplify((${f})/${fn}(${arg}))`);
      if (!hasX(k) && !hasX(c) && !bad(k) && !bad(c)) return { kind: 'trig', fn, k, c };
    }
    return null;
  }
  if (/sin|cos|tan|exp|ln|log|abs|sqrt/.test(rawF)) return null;
  const den = await norm(`denom(normal(${f}))`);
  return hasX(den) ? { kind: 'fraction' } : { kind: 'poly' };
}

export async function firstPrinciples(v) {
  return inRadians(async () => {
    const rawF = E(v.f).trim();
    const f = await norm(rawF);
    const cls = await classify(rawF, f);
    if (!cls) throw new Error('First principles is worked here for polynomials, fractions such as 1/x or 1/(x + 1), square roots such as sqrt(x), and sin or cos of kx.');
    const fT = cdotOff(await texOf(rawF));
    const steps = [];
    const hC = (t) => t.replace(/(?<![A-Za-z\\])h(?![A-Za-z])/g, color(CH, 'h'));
    steps.push({
      title: 'The definition', goal: `f(x) = ${fT}`,
      note: 'The derivative is the limit of the gradient of a chord as the chord shrinks to a point.',
      blocks: [`f(x) = ${fT}`, `f'(x) = ${BS}lim_{h ${BS}to 0}${BS}frac{f(x+h) - f(x)}{h}`], text: `f(x)=${f}`,
    });
    const subG = rawF.replace(/(?<![A-Za-z_])x(?![A-Za-z_(])/g, '(x+h)');
    const fxhT = hC(cdotOff(await texOf(subG)));
    let res;

    if (cls.kind === 'poly') {
      const fxh = await norm(`expand(${subG})`);
      steps.push({ title: 'Write f(x + h)', link: 'The definition needs f(x + h): replace every x by x + h, then expand the brackets.', blocks: [`f(x+h) = ${fxhT}`, `${BS}phantom{f(x+h)} = ${hC(cdotOff(await texOf(fxh)))}`], text: `f(x+h)=${fxh}` });
      const num0 = await norm(`expand((${fxh})-(${f}))`);
      steps.push({
        title: 'Find f(x + h) − f(x)', link: 'Subtract f(x): the terms without h cancel.',
        blocks: [`f(x+h) - f(x) = ${wrap(hC(cdotOff(await texOf(fxh))))} - ${wrap(fT)}`, `${BS}phantom{f(x+h) - f(x)} = ${color(GREEN, hC(cdotOff(await texOf(num0))))}`], text: `numerator ${num0}`,
      });
      const quo = await norm(`expand((${num0})/h)`);
      steps.push({
        title: 'Divide by h', link: 'Take h out of the numerator and cancel it, so that h is no longer in the denominator.',
        blocks: [`${BS}frac{f(x+h)-f(x)}{h} = ${BS}frac{${hC(cdotOff(await texOf(num0)))}}{h}`, `${BS}phantom{${BS}frac{f(x+h)-f(x)}{h}} = ${BS}frac{h${BS}left(${hC(cdotOff(await texOf(quo)))}${BS}right)}{h} = ${hC(cdotOff(await texOf(quo)))}`], text: `quotient ${quo}`,
      });
      res = await norm(`limit(${quo},h,0)`);
      steps.push({ title: 'Let h → 0', link: 'Every term that still has h in it tends to 0.', blocks: [`f'(x) = ${BS}lim_{h ${BS}to 0} ${wrap(hC(cdotOff(await texOf(quo))))} = ${color(GREEN, cdotOff(await texOf(res)))}`], text: `f'(x)=${res}` });
    } else if (cls.kind === 'fraction') {
      const Nn = await norm(`numer(normal(${f}))`), Dn = await norm(`denom(normal(${f}))`);
      const Nh = String(await giac(`subst(${Nn},x=x+h)`)).trim(), Dh = String(await giac(`subst(${Dn},x=x+h)`)).trim();
      const [NT, DT, NhT, DhT] = [await T(Nn), await T(Dn), hC(await T(Nh)), hC(await T(Dh))];
      steps.push({ title: 'Write f(x + h)', link: 'The definition needs f(x + h): replace every x by x + h.', blocks: [`f(x+h) = ${fxhT}`], text: `f(x+h) = (${Nh})/(${Dh})` });
      const numer = await norm(`expand((${Nh})*(${Dn})-(${Nn})*(${Dh}))`);
      if (!isZ(await norm(`subst(${numer},h=0)`))) throw new Error('Could not factor h out of this fraction.');
      steps.push({
        title: 'Find f(x + h) − f(x) over a common denominator', link: 'Two fractions are subtracted: put them over a common denominator, then expand the top.',
        blocks: [
          `f(x+h) - f(x) = ${BS}frac{${NhT}}{${DhT}} - ${BS}frac{${NT}}{${DT}}`,
          `${BS}phantom{f(x+h) - f(x)} = ${BS}frac{${wrap(NhT)}${wrap(DT)} - ${wrap(NT)}${wrap(DhT)}}{${wrap(DT)}${wrap(DhT)}}`,
          `${BS}phantom{f(x+h) - f(x)} = ${BS}frac{${color(GREEN, hC(await T(numer)))}}{${wrap(DT)}${wrap(DhT)}}`,
        ], text: `numerator ${numer}`,
      });
      const q = await norm(`expand((${numer})/h)`);
      steps.push({
        title: 'Divide by h', link: 'Every term of the top has h: take h out and cancel it with the h underneath.',
        blocks: [`${BS}frac{f(x+h)-f(x)}{h} = ${BS}frac{${hC(await T(numer))}}{h${BS},${wrap(DT)}${wrap(DhT)}}`, `${BS}phantom{${BS}frac{f(x+h)-f(x)}{h}} = ${BS}frac{h${BS}left(${hC(await T(q))}${BS}right)}{h${BS},${wrap(DT)}${wrap(DhT)}} = ${BS}frac{${hC(await T(q))}}{${wrap(DT)}${wrap(DhT)}}`], text: `quotient ${q}/(${Dn})(${Dh})`,
      });
      const q0 = await norm(`subst(${q},h=0)`);
      res = await norm(`limit((${q})/((${Dn})*(${Dh})),h,0)`);
      const fac = String(await giac(`factor(${res})`)).trim();
      const resShown = bad(fac) ? res : fac;                                    // -1/(x+1)^2 rather than -1/(x^2+2x+1)
      steps.push({
        title: 'Let h → 0', link: 'Put h = 0 everywhere it is left.',
        blocks: [`f'(x) = ${BS}lim_{h ${BS}to 0} ${BS}frac{${hC(await T(q))}}{${wrap(DT)}${wrap(DhT)}} = ${BS}frac{${await T(q0)}}{${wrap(DT)}${wrap(DT)}} = ${color(GREEN, await T(resShown))}`], text: `f'(x)=${res}`,
      });
    } else if (cls.kind === 'sqrt') {
      const { L, c } = cls;
      const Lh = String(await giac(`subst(${L},x=x+h)`)).trim();
      const [LT, LhT, cT] = [await T(L), hC(await T(Lh)), await T(c)];
      const cPre = c === '1' ? '' : `${wrap(cT)}`;
      const kh = await norm(`expand((${Lh})-(${L}))`);
      const k = await norm(`simplify((${kh})/h)`);
      steps.push({ title: 'Write f(x + h)', link: 'The definition needs f(x + h): replace every x by x + h.', blocks: [`f(x+h) = ${fxhT}`], text: `f(x+h)` });
      steps.push({
        title: 'Find f(x + h) − f(x)', link: 'Subtract f(x).',
        blocks: [`f(x+h) - f(x) = ${cPre}${BS}left(${BS}sqrt{${LhT}} - ${BS}sqrt{${LT}}${BS}right)`], text: 'numerator',
      });
      steps.push({
        title: 'Multiply top and bottom by the conjugate', link: 'There is no h to cancel yet: the difference of two square roots hides it. Multiply by the conjugate, (A − B)(A + B) = A² − B².',
        blocks: [
          `${BS}frac{f(x+h)-f(x)}{h} = ${cPre}${BS}frac{${BS}sqrt{${LhT}} - ${BS}sqrt{${LT}}}{h}`,
          `${BS}phantom{${BS}frac{f(x+h)-f(x)}{h}} = ${cPre}${BS}frac{${BS}sqrt{${LhT}} - ${BS}sqrt{${LT}}}{h} ${BS}cdot ${BS}frac{${BS}sqrt{${LhT}} + ${BS}sqrt{${LT}}}{${BS}sqrt{${LhT}} + ${BS}sqrt{${LT}}}`,
          `${BS}phantom{${BS}frac{f(x+h)-f(x)}{h}} = ${cPre}${BS}frac{${wrap(LhT)} - ${wrap(LT)}}{h${BS}left(${BS}sqrt{${LhT}} + ${BS}sqrt{${LT}}${BS}right)}`,
          `${BS}phantom{${BS}frac{f(x+h)-f(x)}{h}} = ${cPre}${BS}frac{${hC(await T(kh))}}{h${BS}left(${BS}sqrt{${LhT}} + ${BS}sqrt{${LT}}${BS}right)}`,
        ], text: 'conjugate',
      });
      steps.push({
        title: 'Cancel h', link: 'Now the top is a multiple of h: cancel it with the h underneath.',
        blocks: [`${BS}frac{f(x+h)-f(x)}{h} = ${cPre}${BS}frac{${await T(k)}}{${BS}sqrt{${LhT}} + ${BS}sqrt{${LT}}}`], text: 'cancel h',
      });
      res = await norm(`limit((${c})*(${k})/(sqrt(${Lh})+sqrt(${L})),h,0)`);
      steps.push({
        title: 'Let h → 0', link: 'Put h = 0: the two square roots become equal.',
        blocks: [`f'(x) = ${cPre}${BS}frac{${await T(k)}}{${BS}sqrt{${LT}} + ${BS}sqrt{${LT}}} = ${cPre}${BS}frac{${await T(k)}}{2${BS}sqrt{${LT}}}`, color(GREEN, `f'(x) = ${await T(await norm(`(${c})*(${k})/2`))}${BS}cdot ${BS}frac{1}{${BS}sqrt{${LT}}}`)], text: `f'(x)=${res}`,
      });
    } else {
      const { fn, k, c } = cls;
      const kT = await T(k), cT = await T(c);
      const cPre = c === '1' ? '' : (c === '-1' ? '-' : wrap(cT));
      const kx = k === '1' ? 'x' : `${wrap(kT)}x`, kxh = k === '1' ? 'x + h' : `${wrap(kT)}(x + h)`, kh = k === '1' ? 'h' : `${kT}h`;
      const S = (a) => `${BS}sin(${a})`, C = (a) => `${BS}cos(${a})`;
      const [A, B] = [kx, kh];
      const compound = fn === 'sin' ? `${S(A)}${C(B)} + ${C(A)}${S(B)}` : `${C(A)}${C(B)} - ${S(A)}${S(B)}`;
      steps.push({ title: 'Write f(x + h)', link: 'The definition needs f(x + h): replace every x by x + h.', blocks: [`f(x+h) = ${cPre}${BS}${fn}(${hC(kxh)})`], text: 'f(x+h)' });
      steps.push({
        title: 'Expand with the compound-angle formula', link: `${fn} of a sum of two angles can be split: use the compound-angle formula.`,
        note: fn === 'sin' ? 'sin(A + B) = sin A cos B + cos A sin B' : 'cos(A + B) = cos A cos B − sin A sin B',
        blocks: [`${fn === 'sin' ? 'sin' : 'cos'}(A + B) = ${fn === 'sin' ? 'sin A cos B + cos A sin B' : 'cos A cos B - sin A sin B'}`.replace(/(sin|cos)/g, `${BS}$1 `), `f(x+h) = ${cPre}${BS}left[${hC(compound)}${BS}right]`],
        text: 'compound angle',
      });
      const sign = fn === 'sin' ? '' : '-';
      const diff = fn === 'sin'
        ? `${S(A)}(${C(B)} - 1) + ${C(A)}${S(B)}`
        : `${C(A)}(${C(B)} - 1) - ${S(A)}${S(B)}`;
      steps.push({
        title: 'Find f(x + h) − f(x)', link: `Subtract f(x) = ${plain(c)}${fn}(${plain(kx)}): the ${fn}(${plain(kx)}) terms combine.`,
        blocks: [`f(x+h) - f(x) = ${cPre}${BS}left[${hC(diff)}${BS}right]`], text: 'numerator',
      });
      steps.push({
        title: 'Divide by h', link: 'Divide by h, term by term, so that the standard limits can be used.',
        blocks: [`${BS}frac{f(x+h)-f(x)}{h} = ${cPre}${BS}left[${fn === 'sin' ? S(A) : C(A)}${BS}cdot ${BS}frac{${C(B)} - 1}{h} ${fn === 'sin' ? '+' : '-'} ${fn === 'sin' ? C(A) : S(A)}${BS}cdot ${BS}frac{${S(B)}}{h}${BS}right]`.replace(/(?<![A-Za-z\\])h(?![A-Za-z])/g, (m, off, str) => m)], text: 'divide by h',
      });
      void sign;
      res = await norm(`limit((${c})*(${fn === 'sin' ? `sin(${cls.k}*x)*(cos(${cls.k}*h)-1)/h+cos(${cls.k}*x)*sin(${cls.k}*h)/h` : `cos(${cls.k}*x)*(cos(${cls.k}*h)-1)/h-sin(${cls.k}*x)*sin(${cls.k}*h)/h`}),h,0)`);
      steps.push({
        title: 'Use the standard limits', link: 'As h → 0 the two fractions have standard limits (θ in radians).',
        note: 'lim sin θ / θ = 1 and lim (cos θ − 1) / θ = 0.',
        blocks: [
          `${BS}lim_{h ${BS}to 0}${BS}frac{${S(B)}}{h} = ${k === '1' ? '' : `${wrap(kT)}${BS}cdot `}${BS}lim_{h ${BS}to 0}${BS}frac{${S(B)}}{${B}} = ${k === '1' ? '1' : kT}`,
          `${BS}lim_{h ${BS}to 0}${BS}frac{${C(B)} - 1}{h} = 0`,
        ], text: 'standard limits',
      });
      steps.push({
        title: 'Let h → 0', link: 'Put the two limits into the expression.',
        blocks: [`f'(x) = ${cPre}${BS}left[${fn === 'sin' ? `${S(A)}${BS}cdot 0 + ${C(A)}${BS}cdot ${k === '1' ? '1' : wrap(kT)}` : `${C(A)}${BS}cdot 0 - ${S(A)}${BS}cdot ${k === '1' ? '1' : wrap(kT)}`}${BS}right] = ${color(GREEN, await T(res))}`], text: `f'(x)=${res}`,
      });
    }
    const chk = await norm(`normal(simplify((${res})-diff(${f},x)))`);
    let okv = isZ(chk);
    if (!okv) {
      okv = true;
      for (const x of [0.37, 0.71, 1.3, 2.2]) {
        const p = await numOf(`subst(${res},x=${x})`), q = await numOf(`subst(diff(${f},x),x=${x})`);
        if (Number.isFinite(p) && Number.isFinite(q) && Math.abs(p - q) > 1e-7 * Math.max(1, Math.abs(q))) okv = false;
      }
    }
    steps.push({ title: 'Check', link: 'Make sure the answer is right: compare it with the usual rules.', blocks: [okLine(okv)], text: okv ? 'check ok' : 'check failed' });
    return steps;
  });
}
const plain = (g) => String(g).replace(/\\/g, '').replace(/\*/g, '');

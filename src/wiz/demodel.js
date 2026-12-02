// Topic 10, applied: rates and modelling.  One wizard, three situations:
//   limit     dy/dt = -k(y - S)   or  k(y - S)    Newton's law of cooling, a boat speeding up towards the wind speed ...  y = S + A e^(mt)
//   growth    dy/dt = k y         or  -k y        population growth, radioactive decay, interest                          y = A e^(mt)   (the limit case with S = 0)
//   logistic  dy/dt = k y (M - y) or r y (1 - y/M) limited growth: levels off at M (partial fractions)                       y = M / (1 + B e^(-Mkt))
// The same path every time: the model from the words, separate, integrate, remove the logarithm (= the "show that" part), use the starting value
// for A, use a second reading for k, then answer: the value at a time, the time to reach a value (and the FURTHER time), a distance (integral), a sketch.
import { BS, GREEN, color, text, E, giac, norm, texOf, inRadians, numOf, lines, expr, sel, opt } from './common.js';
import { createPlot2D } from '../plot2d.js';

const CK = '#7b3fc4', CA = '#d9731a', CS = '#0e8f8f';       // k purple, A orange, the level S teal (same colour on every step)
const bad = (t) => /undef|infinity|error|\?/i.test(t);
const tidy = (t) => t.replace(/([\da-z}])\s*\\cdot\s*(?=[a-z]|\\left\()/g, '$1 ');
const T = async (g) => tidy(await texOf(g));
const sf = (n, d = 4) => String(Number(Number(n).toPrecision(d)));        // 4 significant figures
const plot = (scene) => (box) => { createPlot2D(box).setScene(scene); };
const okLine = (ok, good) => (ok ? `${text(good)}${color(GREEN, BS + 'checkmark')}` : text('The check did not agree, please compare the working.'));

const SYM = {
  theta: { y: `${BS}theta`, ys: 'θ', S: `${BS}theta_{0}`, Ss: 'θ₀', what: 'temperature' },
  v: { y: 'v', ys: 'v', S: 'V', Ss: 'V', what: 'velocity' },
  P: { y: 'P', ys: 'P', S: 'S', Ss: 'S', what: 'amount' },
  y: { y: 'y', ys: 'y', S: 'S', Ss: 'S', what: 'quantity' },
};

/** read the data: Giac texts and numbers */
async function readData(v, logistic) {
  const need = (k, label) => { if (!(v[k] || '').trim()) throw new Error(`Fill in ${label}.`); };
  need('y0', 'the value at t = 0'); need('t1', 'the time of the second reading'); need('y1', 'the value at the second reading');
  const sit = v.sit || 'limit';
  if (sit !== 'growth') need('S', logistic ? 'the limit M' : 'the level S that the quantity approaches');
  const d = {
    S: sit === 'growth' ? '0' : await norm(E(v.S)),
    y0: await norm(E(v.y0)), t1: await norm(E(v.t1)), y1: await norm(E(v.y1)),
    tg: (v.target || '').trim() ? await norm(E(v.target)) : '', tq: (v.tq || '').trim() ? await norm(E(v.tq)) : '',
  };
  for (const k of ['S', 'y0', 't1', 'y1', 'tg', 'tq']) if (d[k] && bad(d[k])) throw new Error('One of the numbers could not be read.');
  for (const k of ['S', 'y0', 't1', 'y1']) d[`${k}n`] = await numOf(d[k]);
  for (const k of ['tg', 'tq']) d[`${k}n`] = d[k] ? await numOf(d[k]) : NaN;
  if (![d.Sn, d.y0n, d.t1n, d.y1n].every(Number.isFinite)) throw new Error('Use numbers for the values and the times (the constant k is found by the wizard).');
  if (d.t1n <= 0) throw new Error('The time of the second reading must be positive.');
  if (d.y0n === d.y1n) throw new Error('The two readings are equal, so nothing changes.');
  return d;
}

const unitOf = (u) => (u && u !== 'none' ? u : '');            // the 'no unit' choice is 'none' (an empty choice would count as an unfilled box)
const unitTex = (u) => (u ? `${BS},${BS}text{${u}}` : '');

// ---------------------------------------------------------------------------------------------------------------------------------------------
async function limitGrowth(v) {
  return inRadians(async () => {
    const g = v.sit === 'growth', neg = v.form !== 'free';
    const sy = SYM[v.sym] || SYM.y, Y = sy.y, SS = sy.S, ys = sy.ys;
    const tu = unitOf(v.tu), yu = unitOf(v.yu);
    const d = await readData(v);
    const { S, y0, t1, y1 } = d;
    const A = await norm(`(${y0})-(${S})`);
    if (A === '0') throw new Error('The quantity starts at the level it is heading for, so it never changes.');
    const r = await norm(`((${y1})-(${S}))/(${A})`), rn = await numOf(r);
    if (!(rn > 0)) throw new Error(g ? 'The two readings must have the same sign.' : `The second reading must be on the same side of ${sy.Ss} as the starting value (the quantity never crosses the level it approaches).`);
    if (Math.abs(rn - 1) < 1e-12) throw new Error('The two readings are equal, so nothing changes.');
    const rInv = await norm(`1/(${r})`);
    const kStr = neg ? (t1 === '1' ? `ln(${rInv})` : `ln(${rInv})/(${t1})`) : (t1 === '1' ? `ln(${r})` : `ln(${r})/(${t1})`);
    const kn = await numOf(kStr), mn = neg ? -kn : kn;
    const [ST, y0T, t1T, y1T, AT, rT, rInvT, kT] = [await T(S), await T(y0), await T(t1), await T(y1), await T(A), await T(r), await T(rInv), await T(kStr)];
    const sgn = neg ? '-' : '';                               // sign in the exponent
    const SA = g ? wrapNeg(AT) : `${ST}${AT.startsWith('-') ? ` - ${AT.slice(1)}` : ` + ${AT}`}`;      // S + A, with the sign of A absorbed
    const over = (a) => (t1T === '1' ? a : `${a}/${t1T}`);          // t/t1, or just t when t1 = 1
    const tk = t1T === '1' ? '' : t1T;                                // the t1 in front of k
    const ex = `e^{${sgn}kt}`;
    const kk = color(CK, 'k'), AA = color(CA, 'A');
    const steps = [];

    // 1. the model, from the words
    const rate = g ? `${sgn}k${Y}` : neg ? `-k(${Y} - ${SS})` : `k(${Y} - ${SS})`;
    const rateNum = g ? '' : neg ? `-k(${Y} - ${ST})` : `k(${Y} - ${ST})`;
    steps.push({
      title: 'The model, from the words of the question',
      link: g ? 'The rate of change of the amount is proportional to the amount present: that is a differential equation.' : `The rate of change of ${sy.what} is proportional to how far it is from the level ${sy.Ss} that it is heading for: that is a differential equation.`,
      note: g
        ? (neg ? 'k > 0 and the minus sign says that the amount decays.' : 'k is a constant. k > 0 means growth, k < 0 means decay: the data will tell which.')
        : (neg ? `k > 0. The minus sign is there because the quantity moves towards ${sy.Ss}: above it the quantity falls, below it the quantity rises.` : 'k is a constant whose sign is not given: the data will decide it.'),
      blocks: [`${BS}frac{d${Y}}{dt} = ${rate}`, ...(g ? [] : [`${BS}frac{d${Y}}{dt} = ${rateNum}${BS}qquad (${SS} = ${color(CS, ST)})`]),
        `${Y}(0) = ${y0T}${unitTex(yu)},${BS}qquad ${Y}(${t1T}) = ${y1T}${unitTex(yu)}`],
      text: `d${ys}/dt = ${g ? '' : ''}${g ? (neg ? '-k' : 'k') + ys : (neg ? '-k(' : 'k(') + ys + ' - ' + S + ')'}`,
    });

    // 2. separate
    const den = g ? Y : `${Y} - ${SS}`;
    steps.push({
      title: 'Separate the variables',
      link: `Put everything with ${ys} and d${ys} on one side and everything with t and dt on the other.`,
      note: `Dividing by ${g ? ys : `(${ys} − ${sy.Ss})`} assumes it is not 0. ${g ? 'The constant 0 is also a solution (nothing there to grow).' : `The constant ${sy.Ss} is also a solution: it is the level the quantity is heading for.`}`,
      blocks: [`${BS}frac{1}{${den}}${BS},d${Y} = ${sgn}${kk}${BS},dt`], text: `1/(${ys}${g ? '' : ' - S'}) d${ys} = ${sgn}k dt`,
    });

    // 3. integrate
    steps.push({
      title: 'Integrate both sides',
      link: 'Each side has one variable, so each side can be integrated on its own.',
      note: 'One constant of integration c is enough, put on the right.',
      blocks: [`${BS}int ${BS}frac{1}{${den}}${BS},d${Y} = ${BS}int ${sgn}${kk}${BS},dt`, `${BS}ln|${den}| = ${sgn}${kk}t + c`], text: `ln|${ys}${g ? '' : ' - S'}| = ${sgn}kt + c`,
    });

    // 4. remove the logarithm  (the 'show that' part)
    steps.push({
      title: 'Remove the logarithm',
      link: 'Take e to the power of both sides to undo the ln, then rename the constant.',
      note: `e^c is a positive number; with the ± from the absolute value it becomes one arbitrary constant A (A = ±e^c). This is the result that a "show that ${ys} = ${g ? '' : sy.Ss + ' + '}Ae^${neg ? '(−kt)' : '(kt)'}" question asks for.`,
      blocks: [lines([`|${den}| &= e^{${sgn}${kk}t + c} = e^{c}${BS},${ex.replace('k', kk)}`, `${den} &= ${AA}${BS},${ex.replace('k', kk)}${BS}qquad (A = ${BS}pm e^{c})`]), `${Y} = ${g ? '' : `${SS} + `}${color(GREEN, `${AA}${BS},${ex.replace('k', kk)}`)}`],
      text: `${ys} = ${g ? '' : 'S + '}A e^(${sgn}kt)`,
    });

    // 5. the starting value gives A
    steps.push({
      title: `Use the starting value  ${ys}(0) = ${y0T}`,
      link: 'The first reading is at t = 0, where e^0 = 1, so it gives A at once.',
      blocks: g ? [`${y0T} = ${AA}${BS},e^{0} = ${AA}`, `A = ${color(CA, y0T)}`] : [`${y0T} = ${color(CS, ST)} + ${AA}${BS},e^{0} = ${color(CS, ST)} + ${AA}`, `A = ${y0T} - ${wrapNeg(ST)} = ${color(CA, AT)}`],
      text: `A = ${A}`,
    });

    // 6. the second reading gives k
    steps.push({
      title: `Use the second reading  ${ys}(${t1T}) = ${y1T}  to find k`,
      link: `Put t = ${t1T} and ${ys} = ${y1T} into the solution: the only unknown left is k.`,
      note: neg && kn <= 0 ? 'Warning: k should be positive here, but the data give a negative k. Check that the readings move towards the level, not away from it.' : (!neg ? (kn < 0 ? 'k is negative: the quantity decreases.' : 'k is positive: the quantity increases.') : 'k is positive, as the model requires.'),
      blocks: [
        `${y1T} = ${SA}${BS},e^{${sgn}${kk}${t1T === '1' ? '' : `${BS}cdot ${t1T}`}}`,
        `e^{${sgn}${tk}${kk}} = ${g ? `${BS}frac{${y1T}}{${AT}}` : `${BS}frac{${y1T} - ${wrapNeg(ST)}}{${AT}}`} = ${color(CA, rT)}`,
        `${sgn}${tk}${kk} = ${BS}ln ${wrapNeg(rT)} ${BS}quad ${BS}Rightarrow ${BS}quad ${kk} = ${color(GREEN, kT)} ${BS}approx ${color(GREEN, sf(kn))}${tu ? `${BS},${BS}text{per ${tu.replace(/s$/, '')}}` : ''}`,
      ],
      text: `k = ${kStr} = ${sf(kn)}`,
    });

    // 7. the solution
    const solTex = (tt) => `${Y} = ${SA}${BS},e^{${sgn}${kT === '' ? 'k' : `(${kT})`}${BS},${tt}}`;
    steps.push({
      title: 'The particular solution',
      link: 'Put A and k back into the general solution.',
      note: `Since e^(${sgn}k·${t1}) = ${r}, the power can also be written with the base ${r}: e^(${sgn}kt) = (${r})^(t/${t1}). Many mark schemes give this form.`,
      blocks: [solTex('t'), `${Y} = ${SA}${BS}left(${rT}${BS}right)^{${over('t')}}`],
      text: `${ys} = ${g ? '' : S + ' + '}(${A})(${r})^(t/${t1})`,
    });

    // helpers for the model as numbers
    const fN = (t) => d.Sn + (d.y0n - d.Sn) * Math.pow(rn, t / d.t1n);
    const answers = [];
    let tTarget = NaN;

    // 8. the value at a given time
    if (d.tq) {
      const val = await norm(`(${S})+(${A})*(${r})^((${d.tq})/(${t1}))`);
      const valN = fN(d.tqn);
      const tqT = await T(d.tq);
      steps.push({
        title: `The value at  t = ${tqT}`,
        link: 'A question about a given time: put that value of t into the particular solution.',
        blocks: [`${Y}(${tqT}) = ${SA}${BS}left(${rT}${BS}right)^{${over(tqT)}} = ${color(GREEN, await T(val))}${/[a-z]/.test(val) || /\//.test(val) ? ` ${BS}approx ${color(GREEN, sf(valN))}` : ''}${unitTex(yu)}`],
        text: `${ys}(${d.tq}) = ${val} = ${sf(valN)}`,
      });
      answers.push(`${ys}(${d.tq}) ≈ ${sf(valN)}`);
    }

    // 9. the time to reach a given value (and the FURTHER time)
    if (d.tg) {
      const q = await norm(`((${d.tg})-(${S}))/(${A})`), qn = await numOf(q);
      if (!(qn > 0)) throw new Error(g ? 'That value cannot be reached: the amount never changes sign.' : `The quantity never reaches ${await plainOf(d.tg)}: it only approaches ${await plainOf(S)} from the side it started on.`);
      const tN = d.t1n * Math.log(qn) / Math.log(rn);
      if (!(tN >= 0)) throw new Error('That value is not reached for t ≥ 0 (the quantity is heading the other way).');
      tTarget = tN;
      const nice = Math.abs(tN - Math.round(tN)) < 1e-9;
      const tShow = nice ? String(Math.round(tN)) : await T(`(${t1})*ln(${q})/ln(${r})`);
      const tgT = await T(d.tg), qT = await T(q);
      const fut = tN - d.t1n;
      steps.push({
        title: `The time to reach  ${ys} = ${tgT}`,
        link: 'A question about a given value: put that value into the particular solution and solve for t. The exponent comes down with a logarithm.',
        blocks: [
          lines([`${tgT} &= ${SA}${BS}left(${rT}${BS}right)^{${over('t')}}`, `${BS}left(${rT}${BS}right)^{${over('t')}} &= ${BS}frac{${tgT}${g ? '' : ` - ${wrapNeg(ST)}`}}{${AT}} = ${qT}`]),
          `${BS}frac{t}{${t1T}} = ${BS}frac{${BS}ln ${wrapNeg(qT)}}{${BS}ln ${wrapNeg(rT)}} ${BS}quad ${BS}Rightarrow ${BS}quad t = ${color(GREEN, tShow)}${nice ? '' : ` ${BS}approx ${color(GREEN, sf(tN))}`}${tu ? `${BS},${BS}text{${tu}}` : ''}`,
        ],
        text: `t = ${sf(tN)}`,
      });
      const further = nice ? String(Math.round(fut)) : sf(fut);
      steps.push({
        title: 'Time from the start, and the FURTHER time',
        link: `The time t is measured from the start (t = 0). If the question asks for the further time after the reading at t = ${t1T}, subtract the time that has already passed.`,
        note: fut < 0 ? `This value was already reached before the second reading (t = ${t1T}).` : 'Read the question: "in what further time" = t − (time already gone). Giving t itself loses the mark.',
        blocks: [`t_{${BS}text{from start}} = ${color(GREEN, tShow)}${nice ? '' : ` ${BS}approx ${sf(tN)}`}${tu ? `${BS},${BS}text{${tu}}` : ''}`, `${BS}text{further time} = t - ${t1T} = ${color(GREEN, further)}${tu ? `${BS},${BS}text{${tu}}` : ''}`],
        text: `from the start ${sf(tN)}; further ${further}`,
      });
      answers.push(`further ${further}`);
    }

    // 10. the integral of y (the distance travelled)
    if (v.extra === 'integral') {
      const numT = await T(`(${A})*(${t1})`), cneg = numT.startsWith('-'), cabs = cneg ? numT.slice(1) : numT;                  // the coefficient A·t1 / ln r, sign pulled out
      const mT = g ? (cneg ? '-' : '') : `${wrapNeg(ST)}t ${cneg ? '-' : '+'} `;
      const coef = `${BS}frac{${cabs}}{${BS}ln ${wrapNeg(rT)}}`;
      const sN = d.tq ? d.Sn * d.tqn + (d.y0n - d.Sn) * d.t1n / Math.log(rn) * (Math.pow(rn, d.tqn / d.t1n) - 1) : NaN;
      steps.push({
        title: `The integral of ${ys} (for example the distance travelled)`,
        link: `If the quantity is a velocity, the distance is its integral: integrate the solution from 0 to t, with s = 0 at t = 0.`,
        note: `Integrating e^(mt) gives e^(mt)/m, and here m = ln(${r})/${t1} because e^(m·${t1}) = ${r}.`,
        blocks: [lines([`s(t) &= ${BS}int_0^{t} ${Y}${BS},dt = ${BS}int_0^{t} ${SA}${BS}left(${rT}${BS}right)^{${over('u')}}${BS},du`, `&= ${mT}${color(CA, coef)}${BS}left[${BS}left(${rT}${BS}right)^{${over('t')}} - 1${BS}right]`, ...(d.tq ? [`s(${await T(d.tq)}) &= ${color(GREEN, sf(sN))}${unitTex(yu === 'ft/s' ? 'ft' : yu === 'm/s' ? 'm' : yu === 'km/h' ? 'km' : '')}`] : [])])],
        text: `s(t) = ${g ? '' : S + ' t + '}(${A} * ${t1} / ln(${r})) * ((${r})^(t/${t1}) - 1)`,
      });
    }

    // 11. half-life / doubling time
    if (g) {
      const T2 = await T(`ln(2)*(${t1})/abs(ln(${r}))`), T2n = Math.log(2) * d.t1n / Math.abs(Math.log(rn));
      steps.push({
        title: mn > 0 ? 'Doubling time' : 'Half-life',
        link: mn > 0 ? 'The time for the amount to double does not depend on where it starts: A cancels.' : 'The time for the amount to halve does not depend on where it starts: A cancels.',
        blocks: [`${mn > 0 ? '2' : BS + 'tfrac{1}{2}'}${AA} = ${AA}${BS},e^{${mn > 0 ? '' : '-'}${kk}T} ${BS}Rightarrow T = ${BS}frac{${BS}ln 2}{${kk}} = ${color(GREEN, T2)} ${BS}approx ${color(GREEN, sf(T2n))}${tu ? `${BS},${BS}text{${tu}}` : ''}`],
        text: `T = ${sf(T2n)}`,
      });
    }

    // 12. graph
    {
      const pts = [[0, d.y0n], [d.t1n, d.y1n]];
      if (Number.isFinite(tTarget)) pts.push([tTarget, d.tgn]);
      let h = Math.max(2 * d.t1n, Number.isFinite(tTarget) ? tTarget * 1.2 : 0, Number.isFinite(d.tqn) ? d.tqn * 1.2 : 0);
      if (!g && mn < 0) h = Math.max(h, 3 / Math.abs(mn));
      const ys2 = []; for (let i = 0; i <= 80; i++) { const y = fN((h * i) / 80); if (Number.isFinite(y)) ys2.push(y); }
      const all = [...ys2, ...pts.map((p) => p[1]), ...(g ? [] : [d.Sn])];
      const lo = Math.min(...all), hi = Math.max(...all), pad = Math.max((hi - lo) * 0.14, 1e-9);
      steps.push({
        title: `Sketch of ${ys} against t`,
        link: g ? 'Finally, draw what the solution looks like.' : `Finally, draw it: the curve never reaches ${sy.Ss}, it gets closer and closer.`,
        note: g ? `${mn > 0 ? 'Exponential growth: it starts at A and climbs faster and faster.' : 'Exponential decay: it starts at A and falls towards 0 (the t-axis is the asymptote).'}` : `Dashed line: the level ${sy.Ss} = ${sf(d.Sn)} (a horizontal asymptote). The curve starts at (0, ${sf(d.y0n)}), passes through the second reading and levels off.`,
        blocks: [`${Y} = ${SA}${BS}left(${rT}${BS}right)^{${over('t')}}`],
        widget: plot({
          curves: [{ f: fN, color: '#1769c9', label: `${ys}(t)` }],
          points: pts.map((p, i) => ({ p, label: `(${sf(p[0], 3)}, ${sf(p[1], 3)})`, color: i === 2 ? '#7b3fc4' : '#e8590c' })),
          segments: g ? [] : [{ a: [-h * 0.05, d.Sn], b: [h * 1.02, d.Sn], color: '#0e8f8f', dash: true }],
          view: { xmin: -h * 0.12, xmax: h * 1.05, ymin: lo - pad, ymax: hi + pad },
        }),
        text: 'graph',
      });
    }

    // 13. check
    {
      let ok = Math.abs(fN(0) - d.y0n) < 1e-9 * Math.max(1, Math.abs(d.y0n)) && Math.abs(fN(d.t1n) - d.y1n) < 1e-9 * Math.max(1, Math.abs(d.y1n));
      const dm = mn;
      for (const t of [0.3, 1.1, 2.7]) { const h2 = 1e-5; const dydt = (fN(t + h2) - fN(t - h2)) / (2 * h2); if (Math.abs(dydt - dm * (fN(t) - d.Sn)) > 1e-5 * Math.max(1, Math.abs(dydt))) ok = false; }
      steps.push({
        title: 'Check',
        link: 'Finally, test the solution: it must give both readings, and it must satisfy the differential equation.',
        blocks: [okLine(ok, `Both readings are reproduced and dy/dt = ${neg ? '−' : ''}k(${g ? 'y' : 'y − S'}) holds `)], text: ok ? 'check ok' : 'check failed',
      });
    }
    steps.answer = answers.join('; ');
    return steps;
  });
}

const wrapNeg = (t) => (/^-/.test(t) ? `${BS}left(${t}${BS}right)` : t);
const plainOf = async (g) => String(g);

// ---------------------------------------------------------------------------------------------------------------------------------------------
async function logistic(v) {
  return inRadians(async () => {
    const sy = SYM[v.sym] || SYM.y, Y = sy.y, ys = sy.ys;
    const tu = unitOf(v.tu), yu = unitOf(v.yu);
    const d = await readData(v, true);
    const { S: M, y0: P0, t1, y1: P1 } = d;
    if (!(d.y0n > 0 && d.y0n < d.Sn && d.y1n > 0 && d.y1n < d.Sn)) throw new Error('For limited growth the amounts must be between 0 and the limit M.');
    const form = v.lform === 'r' ? 'r' : 'k';
    const A = await norm(`(${P0})/((${M})-(${P0}))`), B = await norm(`1/(${A})`);
    const rho = await norm(`((${P1})*((${M})-(${P0})))/(((${M})-(${P1}))*(${P0}))`), rhoN = await numOf(rho);
    if (Math.abs(rhoN - 1) < 1e-12) throw new Error('The two readings are equal, so nothing changes.');
    const Mk = `ln(${rho})/(${t1})`, kStr = `ln(${rho})/((${t1})*(${M}))`;
    const MkN = await numOf(Mk), kN = await numOf(kStr);
    const [MT, P0T, t1T, P1T, AT, BT, rhoT, MkT, kT] = [await T(M), await T(P0), await T(t1), await T(P1), await T(A), await T(B), await T(rho), await T(Mk), await T(kStr)];
    const AA = color(CA, 'A'), kk = color(CK, 'k'), MM = color(CS, MT);
    const over = (a) => (t1T === '1' ? a : `${a}/${t1T}`);          // t/t1, or just t when t1 = 1
    const steps = [];
    const Bn = await numOf(B);
    const fP = (t) => d.Sn / (1 + Bn * Math.pow(rhoN, -t / d.t1n));

    steps.push({
      title: 'The model, from the words of the question',
      link: `The growth rate depends on the amount ${ys} itself and on how much room is left (${sy.Ss === 'S' ? 'M' : 'M'} − ${ys}): that is a differential equation for limited growth.`,
      note: 'The amount grows while 0 < P < M, fastest at P = M/2, and levels off at M. The constants P = 0 and P = M are solutions.',
      blocks: [form === 'k' ? `${BS}frac{d${Y}}{dt} = ${kk}${Y}(M - ${Y})` : `${BS}frac{d${Y}}{dt} = r${Y}${BS}left(1 - ${BS}frac{${Y}}{M}${BS}right)`, `M = ${MM}${unitTex(yu)},${BS}qquad ${Y}(0) = ${P0T}${unitTex(yu)},${BS}qquad ${Y}(${t1T}) = ${P1T}${unitTex(yu)}`],
      text: form === 'k' ? `d${ys}/dt = k ${ys} (M - ${ys})` : `d${ys}/dt = r ${ys} (1 - ${ys}/M)`,
    });
    if (form === 'r') {
      steps.push({
        title: 'Write it in the form  k P (M − P)',
        link: 'The equation with r is the same equation: take 1/M into the constant.',
        blocks: [`r${Y}${BS}left(1 - ${BS}frac{${Y}}{M}${BS}right) = ${BS}frac{r}{M}${BS},${Y}(M - ${Y})`, `k = ${BS}frac{r}{M}${BS}qquad ${BS}text{(so } r = Mk ${BS}text{)}`], text: 'k = r/M',
      });
    }
    steps.push({
      title: 'Separate the variables',
      link: `Put everything with ${ys} on the left with d${ys}, and everything with t on the right with dt.`,
      blocks: [`${BS}frac{1}{${Y}(M - ${Y})}${BS},d${Y} = ${kk}${BS},dt`], text: `1/(${ys}(M-${ys})) d${ys} = k dt`,
    });
    steps.push({
      title: 'Split the left side into partial fractions',
      link: 'The left side has a product in the denominator, which cannot be integrated directly. Split it into two simple fractions.',
      note: `Cover-up: at ${ys} = 0 the first fraction is 1/M, at ${ys} = M the second is 1/M.`,
      blocks: [`${BS}frac{1}{${Y}(M - ${Y})} = ${BS}frac{1}{M}${BS}left(${BS}frac{1}{${Y}} + ${BS}frac{1}{M - ${Y}}${BS}right) = ${BS}frac{1}{${MM}}${BS}left(${BS}frac{1}{${Y}} + ${BS}frac{1}{${MT} - ${Y}}${BS}right)`], text: `1/(${ys}(M-${ys})) = (1/M)(1/${ys} + 1/(M-${ys}))`,
    });
    steps.push({
      title: 'Integrate both sides',
      link: 'Now each fraction is a standard logarithm. Take care with the sign of d(M − P) = −dP.',
      blocks: [lines([`${BS}frac{1}{M}${BS}left(${BS}ln|${Y}| - ${BS}ln|M - ${Y}|${BS}right) &= ${kk}t + c`, `${BS}ln${BS}left|${BS}frac{${Y}}{M - ${Y}}${BS}right| &= M${kk}t + Mc`])], text: `ln|${ys}/(M-${ys})| = M k t + c'`,
    });
    steps.push({
      title: 'Remove the logarithm',
      link: 'Take e to the power of both sides, and rename the constant.',
      note: 'The ± from the absolute value and e^(Mc) combine into one arbitrary constant A.',
      blocks: [`${BS}frac{${Y}}{M - ${Y}} = ${AA}${BS},e^{M${kk}t}`], text: `${ys}/(M-${ys}) = A e^(Mkt)`,
    });
    steps.push({
      title: `Solve for ${ys}`,
      link: `Make ${ys} the subject: clear the fraction, collect the ${ys} terms and factorise.`,
      blocks: [lines([`${Y} &= ${AA}${BS},e^{M${kk}t}(M - ${Y})`, `${Y}${BS}left(1 + ${AA}${BS},e^{M${kk}t}${BS}right) &= M${AA}${BS},e^{M${kk}t}`, `${Y} &= ${BS}frac{M${AA}${BS},e^{M${kk}t}}{1 + ${AA}${BS},e^{M${kk}t}} = ${color(GREEN, `${BS}frac{M}{1 + B${BS},e^{-M${kk}t}}`)} ${BS}quad (B = 1/A)`])], text: `${ys} = M/(1 + B e^(-Mkt))`,
    });
    steps.push({
      title: `Use the starting value  ${ys}(0) = ${P0T}`,
      link: 'At t = 0, e^0 = 1, so the first reading gives A (and B) at once.',
      blocks: [`${BS}frac{${P0T}}{${MT} - ${P0T}} = ${AA}`, `A = ${color(CA, AT)}${BS},${BS}qquad B = ${BS}frac{1}{A} = ${color(CA, BT)}`], text: `A = ${A}, B = ${B}`,
    });
    steps.push({
      title: `Use the second reading  ${ys}(${t1T}) = ${P1T}  to find k`,
      link: `Put t = ${t1T} and ${ys} = ${P1T} into  ${ys}/(M − ${ys}) = A e^(Mkt): the only unknown left is k.`,
      note: kN <= 0 ? 'Warning: k should be positive for growth, but the data give a negative k. Check the readings.' : 'k is positive: the amount grows towards M.',
      blocks: [
        `${BS}frac{${P1T}}{${MT} - ${P1T}} = ${AT}${BS},e^{M${kk}${BS}cdot ${t1T}}`,
        `e^{M${kk}${BS}cdot ${t1T}} = ${BS}frac{${P1T}(${MT} - ${P0T})}{(${MT} - ${P1T})${BS},${P0T}} = ${color(CA, rhoT)}`,
        `M${kk} = ${BS}frac{${BS}ln ${wrapNeg(rhoT)}}{${t1T}} = ${MkT} ${BS}approx ${sf(MkN)}${BS}quad ${BS}Rightarrow ${BS}quad ${kk} = ${color(GREEN, kT)} ${BS}approx ${color(GREEN, sf(kN))}`,
        ...(form === 'r' ? [`r = Mk = ${color(GREEN, MkT)} ${BS}approx ${color(GREEN, sf(MkN))}`] : []),
      ],
      text: `Mk = ${sf(MkN)}, k = ${sf(kN)}`,
    });
    steps.push({
      title: 'The particular solution',
      link: 'Put B and Mk back into the general solution.',
      note: `Since e^(Mk·${t1}) = ${rho}, the power can also be written with the base ${rho}: e^(−Mkt) = (${rho})^(−t/${t1}).`,
      blocks: [`${Y} = ${BS}frac{${MT}}{1 + ${wrapNeg(BT)}${BS},e^{-(${MkT})t}}`, `${Y} = ${BS}frac{${MT}}{1 + ${wrapNeg(BT)}${BS}left(${rhoT}${BS}right)^{-${over('t')}}}`], text: `${ys} = ${M}/(1 + (${B})(${rho})^(-t/${t1}))`,
    });

    const answers = [];
    let tTarget = NaN;
    if (d.tq) {
      const val = await norm(`(${M})/(1+(${B})*(${rho})^(-(${d.tq})/(${t1})))`), valN = fP(d.tqn), tqT = await T(d.tq);
      steps.push({
        title: `The amount at  t = ${tqT}`,
        link: 'A question about a given time: put that value of t into the particular solution.',
        blocks: [`${Y}(${tqT}) = ${BS}frac{${MT}}{1 + ${wrapNeg(BT)}${BS}left(${rhoT}${BS}right)^{-${over(tqT)}}} = ${color(GREEN, await T(val))} ${BS}approx ${color(GREEN, sf(valN))}${unitTex(yu)}`], text: `${ys}(${d.tq}) = ${sf(valN)}`,
      });
      answers.push(`${ys}(${d.tq}) ≈ ${sf(valN)}`);
    }
    if (d.tg) {
      if (!(d.tgn > 0 && d.tgn < d.Sn)) throw new Error('The target must be between 0 and the limit M (the amount never reaches M).');
      const q = await norm(`((${d.tg})*((${M})-(${P0})))/(((${M})-(${d.tg}))*(${P0}))`), qn = await numOf(q);
      const tN = d.t1n * Math.log(qn) / Math.log(rhoN);
      if (!(tN >= 0)) throw new Error('That amount is not reached for t ≥ 0.');
      tTarget = tN;
      const nice = Math.abs(tN - Math.round(tN)) < 1e-9, tgT = await T(d.tg), qT = await T(q);
      const tShow = nice ? String(Math.round(tN)) : await T(`(${t1})*ln(${q})/ln(${rho})`), fut = tN - d.t1n;
      steps.push({
        title: `The time to reach  ${ys} = ${tgT}`,
        link: `Put ${ys} = ${tgT} into  ${ys}/(M − ${ys}) = A e^(Mkt) and solve for t with a logarithm.`,
        blocks: [`${BS}frac{${tgT}}{${MT} - ${tgT}} = ${AT}${BS}left(${rhoT}${BS}right)^{${over('t')}} ${BS}Rightarrow ${BS}left(${rhoT}${BS}right)^{${over('t')}} = ${qT}`, `t = ${t1T}${BS},${BS}frac{${BS}ln ${wrapNeg(qT)}}{${BS}ln ${wrapNeg(rhoT)}} = ${color(GREEN, tShow)}${nice ? '' : ` ${BS}approx ${color(GREEN, sf(tN))}`}${tu ? `${BS},${BS}text{${tu}}` : ''}`],
        text: `t = ${sf(tN)}`,
      });
      const further = nice ? String(Math.round(fut)) : sf(fut);
      steps.push({
        title: 'Time from the start, and the FURTHER time',
        link: `The time t is measured from t = 0. For the further time after the reading at t = ${t1T}, subtract the time already gone.`,
        note: fut < 0 ? `This amount was already reached before the second reading (t = ${t1T}).` : 'Read the question: "in what further time" = t − (time already gone).',
        blocks: [`t_{${BS}text{from start}} = ${color(GREEN, tShow)}${nice ? '' : ` ${BS}approx ${sf(tN)}`}${tu ? `${BS},${BS}text{${tu}}` : ''}`, `${BS}text{further time} = t - ${t1T} = ${color(GREEN, further)}${tu ? `${BS},${BS}text{${tu}}` : ''}`], text: `from the start ${sf(tN)}; further ${further}`,
      });
      answers.push(`further ${further}`);
    }
    {
      const tmid = -d.t1n * Math.log(await numOf(A)) / Math.log(rhoN);
      steps.push({
        title: 'Long-term behaviour and fastest growth',
        link: 'What happens as time goes on, and where is the growth fastest?',
        note: 'The rate k P (M − P) is largest when P = M/2 (the top of the parabola in P).',
        blocks: [`${BS}lim_{t ${BS}to ${BS}infty} ${Y} = ${MM}`, `${BS}text{fastest growth at } ${Y} = ${BS}frac{M}{2} = ${await T(`(${M})/2`)}${tmid >= 0 ? `,${BS}quad t = ${sf(tmid)}${tu ? `${BS},${BS}text{${tu}}` : ''}` : `${BS}text{ (already passed at } t = 0 ${BS}text{)}`}`],
        text: `limit ${M}; fastest at ${ys} = ${d.Sn / 2}`,
      });
    }
    {
      const pts = [[0, d.y0n], [d.t1n, d.y1n]];
      if (Number.isFinite(tTarget)) pts.push([tTarget, d.tgn]);
      const h = Math.max(2.5 * d.t1n, Number.isFinite(tTarget) ? tTarget * 1.25 : 0, Number.isFinite(d.tqn) ? d.tqn * 1.2 : 0, tmid0(await numOf(A), rhoN, d.t1n) * 1.6);
      steps.push({
        title: `Sketch of ${ys} against t`,
        link: 'Finally, draw the S-shaped curve: slow start, fastest growth in the middle, then it levels off at M.',
        note: `Dashed lines: the limit M = ${sf(d.Sn)} and the level M/2 where the growth is fastest.`,
        blocks: [`${Y} = ${BS}frac{${MT}}{1 + ${wrapNeg(BT)}${BS}left(${rhoT}${BS}right)^{-${over('t')}}}`],
        widget: plot({
          curves: [{ f: fP, color: '#1769c9', label: `${ys}(t)` }],
          points: pts.map((p, i) => ({ p, label: `(${sf(p[0], 3)}, ${sf(p[1], 3)})`, color: i === 2 ? '#7b3fc4' : '#e8590c' })),
          segments: [{ a: [-h * 0.05, d.Sn], b: [h * 1.02, d.Sn], color: '#0e8f8f', dash: true }, { a: [-h * 0.05, d.Sn / 2], b: [h * 1.02, d.Sn / 2], color: '#9aa4b2', dash: true }],
          view: { xmin: -h * 0.12, xmax: h * 1.05, ymin: -d.Sn * 0.08, ymax: d.Sn * 1.12 },
        }),
        text: 'graph',
      });
    }
    {
      let ok = Math.abs(fP(0) - d.y0n) < 1e-9 * Math.max(1, d.y0n) && Math.abs(fP(d.t1n) - d.y1n) < 1e-9 * Math.max(1, d.y1n);
      for (const t of [0.3, 1.1, 2.7]) { const h2 = 1e-5, dydt = (fP(t + h2) - fP(t - h2)) / (2 * h2), p = fP(t); if (Math.abs(dydt - kN * p * (d.Sn - p)) > 1e-5 * Math.max(1, Math.abs(dydt))) ok = false; }
      steps.push({ title: 'Check', link: 'Finally, test the solution: both readings, and the differential equation.', blocks: [okLine(ok, 'Both readings are reproduced and dP/dt = kP(M − P) holds ')], text: ok ? 'check ok' : 'check failed' });
    }
    steps.answer = answers.join('; ');
    return steps;
  });
}
const tmid0 = (A, rho, t1) => (A > 0 && Math.log(rho) > 0 ? Math.max(0, (-t1 * Math.log(A)) / Math.log(rho)) : 0);

const build = (v) => (v.sit === 'logistic' ? logistic(v) : limitGrowth(v));

const SIT = [['limit', 'Approaches a limit (cooling, warming, a boat nearing the wind speed)'], ['growth', 'Growth or decay (rate proportional to the amount)'], ['logistic', 'Limited growth (levels off at a maximum M)']];

export const SPECS = {
  demodel: {
    title: 'Applied: rates and modelling',
    intro: 'Cooling and warming (Newton), growth and decay, and limited growth. Choose the situation, enter the numbers from the question: the wizard builds the model from the words, solves the equation (the "show that" part), finds k from the two readings, then answers the value at a time, the time (and the further time) to reach a value, the integral (distance) and the sketch.',
    fields: [
      sel('sit', 'Situation', SIT, 'limit'),
      sel('sym', 'The quantity is a', [['theta', 'temperature  θ'], ['v', 'velocity  v'], ['P', 'amount or population  P'], ['y', 'general  y']], 'theta'),
      sel('form', 'The rate equation is', [['neg', '−k(…) with k > 0   (cooling, decay)'], ['free', 'k(…) with k to be found (sign from the data)']], 'neg'),
      sel('lform', 'Limited growth is written', [['k', 'dP/dt = kP(M − P)'], ['r', 'dP/dt = rP(1 − P/M)']], 'k'),
      opt(expr('S', 'The level it approaches  (θ₀ / wind speed; the limit M for limited growth)', '20', 'needed for a limit or limited growth; leave empty for growth or decay')),
      expr('y0', 'Value at t = 0', '100'),
      expr('t1', 'Time of the second reading', '20'),
      expr('y1', 'Value at that time', '60'),
      opt(expr('target', 'Find the time when the value reaches (optional)', '30')),
      opt(expr('tq', 'Find the value at time t = (optional)', '10')),
      sel('extra', 'Also find the integral of the quantity, e.g. the distance travelled?', [['none', 'No'], ['integral', 'Yes']], 'none'),
      sel('tu', 'Time is in', [['minutes', 'minutes'], ['seconds', 'seconds'], ['hours', 'hours'], ['days', 'days'], ['weeks', 'weeks'], ['years', 'years'], ['none', 'no unit']], 'minutes'),
      sel('yu', 'The quantity is in', [['none', 'no unit'], ['°C', '°C'], ['ft/s', 'ft/s'], ['m/s', 'm/s'], ['km/h', 'km/h']], 'none'),
    ],
    examples: [
      { sit: 'limit', sym: 'theta', form: 'neg', lform: 'k', S: '20', y0: '100', t1: '20', y1: '60', target: '30', tq: '', extra: 'none', tu: 'minutes', yu: '°C' },
      { sit: 'limit', sym: 'theta', form: 'neg', lform: 'k', S: '28', y0: '80', t1: '2', y1: '67', target: '30', tq: '10', extra: 'none', tu: 'minutes', yu: '°C' },
      { sit: 'limit', sym: 'theta', form: 'free', lform: 'k', S: '25', y0: '85', t1: '10', y1: '55', target: '30', tq: '', extra: 'none', tu: 'minutes', yu: '°C' },
      { sit: 'limit', sym: 'v', form: 'neg', lform: 'k', S: '20', y0: '0', t1: '1', y1: '5', target: '', tq: '8', extra: 'integral', tu: 'seconds', yu: 'ft/s' },
      { sit: 'limit', sym: 'theta', form: 'neg', lform: 'k', S: '100', y0: '20', t1: '5', y1: '50', target: '80', tq: '', extra: 'none', tu: 'minutes', yu: '°C' },
      { sit: 'growth', sym: 'P', form: 'free', lform: 'k', S: '', y0: '1000', t1: '3', y1: '1500', target: '5000', tq: '10', extra: 'none', tu: 'hours', yu: 'none' },
      { sit: 'growth', sym: 'y', form: 'neg', lform: 'k', S: '', y0: '100', t1: '10', y1: '80', target: '50', tq: '', extra: 'none', tu: 'days', yu: 'none' },
      { sit: 'logistic', sym: 'P', form: 'neg', lform: 'k', S: '1000', y0: '100', t1: '2', y1: '200', target: '800', tq: '10', extra: 'none', tu: 'years', yu: 'none' },
      { sit: 'logistic', sym: 'P', form: 'neg', lform: 'r', S: '500', y0: '50', t1: '1', y1: '90', target: '250', tq: '', extra: 'none', tu: 'weeks', yu: 'none' },
    ],
    board: true,
    build,
  },
};

const mk = (o) => ['demodel', { lform: 'k', S: '', target: '', tq: '', extra: 'none', tu: 'minutes', yu: '', form: 'neg', sym: 'theta', ...o }];
export const TESTS = [
  mk({ sit: 'limit', S: '20', y0: '100', t1: '20', y1: '60', target: '30', yu: '°C' }),
  mk({ sit: 'limit', S: '28', y0: '80', t1: '2', y1: '67', target: '30', tq: '10', yu: '°C' }),
  mk({ sit: 'limit', form: 'free', S: '25', y0: '85', t1: '10', y1: '55', target: '30', yu: '°C' }),
  mk({ sit: 'limit', sym: 'v', S: '20', y0: '0', t1: '1', y1: '5', tq: '8', extra: 'integral', tu: 'seconds', yu: 'ft/s' }),
  mk({ sit: 'limit', S: '100', y0: '20', t1: '5', y1: '50', target: '80' }),
  mk({ sit: 'growth', sym: 'P', form: 'free', y0: '1000', t1: '3', y1: '1500', target: '5000', tq: '10', tu: 'hours' }),
  mk({ sit: 'growth', sym: 'y', form: 'neg', y0: '100', t1: '10', y1: '80', target: '50', tu: 'days' }),
  mk({ sit: 'growth', sym: 'P', form: 'free', y0: '50', t1: '2', y1: '30', target: '10', extra: 'integral' }),
  mk({ sit: 'logistic', sym: 'P', S: '1000', y0: '100', t1: '2', y1: '200', target: '800', tq: '10', tu: 'years' }),
  mk({ sit: 'logistic', sym: 'P', lform: 'r', S: '500', y0: '50', t1: '1', y1: '90', target: '250', tu: 'weeks' }),
];

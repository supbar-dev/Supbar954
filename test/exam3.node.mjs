// Exam calculator, the other modes: node test/exam3.node.mjs
import { createCalc } from '../src/exam/calc.js';

const keys = (s) => s.split(' ').filter(Boolean).flatMap((k) => (/^[\d.]+$/.test(k) ? [...k].map((c) => (c === '.' ? 'dot' : c)) : [k]));
const run = (seq, calc = createCalc()) => { for (const k of keys(seq)) calc.press(k); return calc; };
let bad = 0, count = 0;
const check = (name, got, want) => {
  count++;
  if (got !== want) { bad++; console.log('FAIL ', name, '\n   want', want, '\n   got ', got); }
};
const screen = (c) => { const s = c.state(); return s.error || s.page || s.output; };
const R = String.raw;
// values typed into a grid or form, = after each
const fill = (...values) => values.map((v) => `${String(v).startsWith('-') ? `neg ${String(v).slice(1)}` : v} eq`).join(' ');

// ---- complex (MENU 2): ENG types i ----------------------------------------------------------------------------------
const cx = 'menu 2';
check('(1+i)(2-i)', screen(run(`${cx} lp 1 add eng rp lp 2 sub eng rp eq`)), '3+i');
check('1/(1+i)', screen(run(`${cx} frac 1 down 1 add eng eq`)), R`\dfrac{1}{2}-\dfrac{1}{2}i`);
check('(1+i)^8', screen(run(`${cx} lp 1 add eng rp pow 8 eq`)), '16');
check('i squared', screen(run(`${cx} eng sq eq`)), '-1');
check('sqrt(-4)', screen(run(`${cx} sqrt neg 4 eq`)), '2i');
check('modulus', screen(run(`${cx} shift lp 3 add 4 eng eq`)), '5');
check('argument', screen(run(`${cx} optn 1 1 add eng rp eq`)), '45');
check('conjugate', screen(run(`${cx} optn 2 2 add 3 eng rp eq`)), '2-3i');
check('to polar', screen(run(`${cx} 1 add eng optn down 1 eq`)), R`\sqrt{2}\angle 45`);
check('from polar', screen(run(`${cx} 2 shift eng 60 eq`)), R`1+\sqrt{3}i`);
check('i outside complex mode', screen(run('alpha eng eq')), null);

// ---- matrix (MENU 4) ---------------------------------------------------------------------------------------------------
let c = run(`menu 4 1 2 2 ${fill(1, 2, 3, 4)} ac`);
check('MatA squared', screen(run('optn 3 sq eq', c)), R`\begin{bmatrix}7&10\\ 15&22\end{bmatrix}`);
check('det A', screen(run('ac optn down 4 optn 3 rp eq', c)), '-2');
check('inverse', screen(run('ac optn 3 inv eq', c)), R`\begin{bmatrix}-2&1\\ \tfrac{3}{2}&-\tfrac{1}{2}\end{bmatrix}`);
check('transpose', screen(run('ac optn down down 1 optn 3 rp eq', c)), R`\begin{bmatrix}1&3\\ 2&4\end{bmatrix}`);
check('MatAns used', screen(run('ac optn down 3 mul 2 eq', c)), R`\begin{bmatrix}2&6\\ 4&8\end{bmatrix}`);
check('undefined matrix', screen(run('ac optn 4 eq', c)), 'Dimension ERROR');
check('wrong size', screen(run(`ac optn 1 2 1 3 ${fill(1, 2, 3)} ac optn 3 mul optn 4 eq`, c)), 'Dimension ERROR');

// ---- vector (MENU 5) -----------------------------------------------------------------------------------------------------
c = run(`menu 5 1 3 ${fill(1, 2, 2)} ac optn 1 2 3 ${fill(2, 0, 1)} ac`);
check('|VctA|', screen(run('shift lp optn 3 eq', c)), '3');
check('dot', screen(run('ac optn 3 optn down 4 optn 4 eq', c)), '4');
check('cross', screen(run('ac optn 3 mul optn 4 eq', c)), R`\begin{bmatrix}2\\ 3\\ -4\end{bmatrix}`);
check('angle', screen(run('ac optn down down 1 optn 3 shift rp optn 4 rp eq', c)), '53.39572356');

// ---- equations (MENU A) -----------------------------------------------------------------------------------------------
const eqn = 'menu neg';
c = run(`${eqn} 1 2 ${fill(1, 1, 5, 1, -1, 1)} eq`);
check('simultaneous x', screen(c), 'x=3');
check('simultaneous y', screen(run('eq', c)), 'y=2');
check('back to the editor', !!run('eq', c).state().grid, true);
check('three unknowns', screen(run(`${eqn} 1 3 ${fill(1, 1, 1, 6, 0, 2, 5, -4, 2, 5, -1, 27)} eq`)), 'x=5');
check('no solution', screen(run(`${eqn} 1 2 ${fill(1, 1, 1, 1, 1, 2)} eq`)), R`\text{No Solution}`);
check('infinite', screen(run(`${eqn} 1 2 ${fill(1, 1, 1, 2, 2, 2)} eq`)), R`\text{Infinite Solution}`);
c = run(`${eqn} 2 2 ${fill(1, -5, 6)} eq`);
check('quadratic x1', screen(c), 'x_{1}=3');
check('quadratic x2', screen(run('down', c)), 'x_{2}=2');
check('minimum', screen(run('down down', c)), R`\text{y-Value Minimum=}-\dfrac{1}{4}`);
check('surd roots', screen(run(`${eqn} 2 2 ${fill(1, -1, -1)} eq`)), R`x_{1}=\dfrac{1+\sqrt{5}}{2}`);
check('complex roots', screen(run(`${eqn} 2 2 ${fill(1, 2, 5)} eq`)), 'x_{1}=-1+2i');
check('repeated root', screen(run(`${eqn} 2 2 ${fill(1, -4, 4)} eq`)), 'x=2');
c = run(`${eqn} 2 3 ${fill(1, -6, 11, -6)} eq`);
check('cubic', [screen(c), screen(run('down', c)), screen(run('down', c))].join(' '), 'x_{1}=3 x_{2}=2 x_{3}=1');
c = run(`${eqn} 2 3 ${fill(1, -1, -2, 2)} eq`);
check('cubic with surds', [screen(c), screen(run('down', c))].join(' '), R`x_{1}=\sqrt{2} x_{2}=1`);
check('quartic', screen(run(`${eqn} 2 4 ${fill(1, 0, -5, 0, 4)} eq`)), 'x_{1}=2');

// ---- inequalities (MENU B) --------------------------------------------------------------------------------------------
const ineq = (degree, sign, ...co) => screen(run(`menu dms ${degree} ${sign} ${fill(...co)} eq`));
check('x²-5x+6>0', ineq(2, 1, 1, -5, 6), R`x<2,\;3<x`);
check('x²-5x+6<0', ineq(2, 2, 1, -5, 6), '2<x<3');
check('x²-4<=0', ineq(2, 4, 1, 0, -4), R`-2\le x\le 2`);
check('perfect square >0', ineq(2, 1, 1, -2, 1), R`x<1,\;1<x`);
check('perfect square >=0', ineq(2, 3, 1, -2, 1), R`\text{All Real Numbers}`);
check('perfect square <=0', ineq(2, 4, 1, -2, 1), 'x=1');
check('never', ineq(2, 2, 1, 0, 1), R`\text{No Solution}`);
check('cubic', ineq(3, 1, 1, -6, 11, -6), R`1<x<2,\;3<x`);

// ---- ratio (MENU C) ------------------------------------------------------------------------------------------------------
check('ratio', screen(run(`menu inv 1 ${fill(2, 3, 12)} eq`)), 'X=8');

// ---- statistics (MENU 6) ----------------------------------------------------------------------------------------------------
c = run(`menu 6 1 ${fill(2, 4, 4, 4, 5, 5, 7, 9)} ac optn 2`);
check('1-variable first lines', c.state().lines?.slice(0, 3).join(' '), R`\bar{x}=5 \Sigma x=40 \Sigma x^{2}=232`);
run('down down down down', c);
check('sd', c.state().lines?.join(' '), R`\sigma x=2 s^{2}x=4.571428571 sx=2.138089935 n=8`);
run('down down down down down', c);
check('quartiles', c.state().lines?.join(' '), R`Q_{1}=4 \mathrm{Med}=4.5 Q_{3}=6 \mathrm{max}(x)=9`);
// the x column, then ▼ wraps to the top, ▶ and the y column
c = run(`menu 6 2 ${fill(1, 2, 3)} down right ${fill(3, 5, 7)} ac optn 3`);
check('regression', c.state().lines?.join(' '), 'a=1 b=2 r=1');
c = run(`shift menu down 3 1 menu 6 1 ${fill(1, 2)} up up right ${fill(3, 1)} ac optn 2`);
check('with frequency', c.state().lines?.[0], R`\bar{x}=1.25`);

// ---- distribution (MENU 7) ----------------------------------------------------------------------------------------------------
const dist = 'menu 7';
check('normal CD', screen(run(`${dist} 2 ${fill(-1.96, 1.96, 1, 0)} eq`)), 'p=0.9500042097');
check('normal PD', screen(run(`${dist} 1 ${fill(0, 1, 0)} eq`)), 'p=0.3989422804');
check('inverse normal', screen(run(`${dist} 3 ${fill(0.975, 1, 0)} eq`)), 'xInv=1.959963985');
check('binomial PD', screen(run(`${dist} 4 2 ${fill(3, 10, 0.5)} eq`)), 'p=0.1171875');
check('binomial CD', screen(run(`${dist} down 1 2 ${fill(3, 10, 0.5)} eq`)), 'p=0.171875');
check('poisson PD', screen(run(`${dist} down 2 2 ${fill(2, 3)} eq`)), 'p=0.2240418077');
check('poisson CD', screen(run(`${dist} down 3 2 ${fill(2, 3)} eq`)), 'p=0.4231900811');
check('bad p', screen(run(`${dist} 4 2 ${fill(3, 10, 2)} eq`)), 'Math ERROR');

// ---- leaving a mode -------------------------------------------------------------------------------------------------------------
check('back to calculate', screen(run(`${eqn} 1 2 menu 1 2 add 2 eq`)), '4');
check('reset', screen(run('menu 2 shift 9 3 eq 1 add 1 eq')), '2');

console.log(bad ? `${bad} of ${count} FAILED` : `all ${count} passed`);
process.exitCode = bad ? 1 : 0;

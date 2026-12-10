// Exam calculator, ∫ d/dx Σ CALC SOLVE TABLE: node test/exam2.node.mjs
import { createCalc } from '../src/exam/calc.js';

const keys = (s) => s.split(' ').filter(Boolean).flatMap((k) => (/^[\d.]+$/.test(k) ? [...k].map((c) => (c === '.' ? 'dot' : c)) : [k]));
const run = (seq, calc = createCalc()) => { for (const k of keys(seq)) calc.press(k); return calc; };
let bad = 0, count = 0;
const check = (name, got, want) => {
  count++;
  if (got !== want) { bad++; console.log('FAIL ', name, '\n   want', want, '\n   got ', got); }
};
const answer = (seq) => { const s = run(seq).state(); return s.error || s.output; };

const rad = 'shift menu 2 2';
const X = 'x';   // the x key
// integrals: function, ▶ lower, ▶ upper
check('x^2 from 0 to 1', answer(`integ ${X} sq right 0 right 1 eq`), String.raw`\dfrac{1}{3}`);
check('2x from 1 to 3', answer(`integ 2 ${X} right 1 right 3 eq`), '8');
check('sin 0 to pi', answer(`${rad} integ sin ${X} rp right 0 right shift exp eq`), '2');
check('1/x 1 to 2', answer(`integ frac 1 down ${X} right right 1 right 2 eq`), '0.6931471806');
check('4/(1+x^2)', answer(`integ frac 4 down 1 add ${X} sq right right 0 right 1 eq`), '3.141592654');
check('sqrt(x) 0 to 1', answer(`integ sqrt ${X} right right 0 right 1 eq`), String.raw`\dfrac{2}{3}`);
check('reversed limits', answer(`integ 1 right 2 right 0 eq`), '-2');
check('integral plus 1', answer(`integ 2 ${X} right 0 right 2 right add 1 eq`), '5');
// derivatives
check('d/dx x^2 at 3', answer(`shift integ ${X} sq right 3 eq`), '6');
check('d/dx sin at 0', answer(`${rad} shift integ sin ${X} rp right 0 eq`), '1');
check('d/dx e^x at 1', answer(`shift integ shift ln ${X} right right 1 eq`), '2.718281828');
check('d/dx 1/x at 2', answer(`shift integ frac 1 down ${X} right right 2 eq`), String.raw`-\dfrac{1}{4}`);
// sums
check('sum of x 1..10', answer(`shift ${X} ${X} right 1 right 10 eq`), '55');
check('sum of 1/2^x', answer(`shift ${X} frac 1 down 2 pow ${X} right right right 1 right 3 eq`), String.raw`\dfrac{7}{8}`);
check('sum bad limits', answer(`shift ${X} ${X} right 3 right 1 eq`), 'Math ERROR');

// CALC
let c = run(`${X} sq add 1 calc`);
check('calc asks x', c.state().label, 'x?');
run('3 eq', c);
check('calc result', c.state().output, '10');
run('eq 5 eq', c);
check('calc again', c.state().output, '26');
c = run(`alpha neg ${X} add alpha dms calc 4 eq 2 eq 1 eq`);   // A x + B with A first as it appears
check('calc two variables', c.state().output, '9');
c = run(`alpha sd alpha calc ${X} sq calc 7 eq`);
check('calc y = x^2', c.state().output, '49');
check('calc keeps y', run('ac alpha sd eq', c).state().output, '49');

// SOLVE
const solved = (seq) => { const s = run(seq).state(); return s.error || s.output; };
const line = (x, r = '0') => String.raw`\begin{aligned}x&=${x}\\L{-}R&=${r}\end{aligned}`;
check('x^2 = 2', solved(`${X} sq alpha calc 2 shift calc 1 eq`), line('1.414213562'));
check('negative root from a negative guess', solved(`${X} sq alpha calc 2 shift calc neg 1 eq`), line('-1.414213562'));
check('2x+1 = 7', solved(`2 ${X} add 1 alpha calc 7 shift calc eq`), line('3'));
check('no equals sign', solved(`${X} sub 5 shift calc eq`), line('5'));
check('e^x = 5', solved(`shift ln ${X} right alpha calc 5 shift calc eq`), line('1.609437912'));
check('no real root', solved(`${X} sq add 1 alpha calc 0 shift calc eq`), "Can't Solve");
check('ln x = 1 from 0', solved(`ln ${X} rp alpha calc 1 shift calc eq`), line('2.718281828'));
c = run(`${X} sq alpha calc 4 shift calc 1 eq`);
check('x is stored', run('ac alpha rp eq', c).state().output, '2');

// TABLE
c = run('menu 9');
check('table asks f', c.state().input.startsWith('f(x)='), true);
run(`${X} sq eq`, c);
check('table asks g', c.state().input.startsWith('g(x)='), true);
run('eq', c);
check('range screen', c.state().range?.rows.map((r) => r.value).join(','), '1,5,1');
run('eq 3 eq eq', c);
check('range typed', c.state().table?.rows.map((r) => r.join(':')).join(' '), '1:1 2:4 3:9');
run('down down', c);
check('table cursor', c.state().table?.row, 2);
run('ac', c);
check('AC goes back to f', c.state().input.startsWith('f(x)='), true);
c = run(`menu 9 frac 1 down ${X} eq ${X} eq neg 1 eq 1 eq 1 eq eq`);
check('error cell and two functions', c.state().table?.rows.map((r) => r.join(':')).join(' '), String.raw`-1:-1:-1 0:\text{ERROR}:0 1:1:1`);
c = run(`menu 9 ${X} eq eq eq 100 eq eq`);
check('too many rows', c.state().error, 'Range ERROR');
c = run('menu 9 menu 1 2 add 2 eq');
check('back to calculate', c.state().output, '4');

console.log(bad ? `${bad} of ${count} FAILED` : `all ${count} passed`);
process.exitCode = bad ? 1 : 0;

// Browser-run engine tests: open http://localhost:5173/tests.html (results also in window.__tests)
import { evaluate, compileFn, clearVars, giac, setAngle } from '../src/engine.js';
import { toFunction } from '../src/tofn.js';
import { latexToGiac } from '../src/latex.js';

const cases = [
  // [input, regex the plain-text result must match, options]
  ['integrate(x*sin(x),x)', /^-x\*cos\(x\)\+sin\(x\)\+C$/],   // calculus must not pick up degree factors
  ['diff(sin(x),x)', /^cos\(x\)$/],
  ['log(100)', /^2$/],   // plain log is base 10 (STPM), ln is natural
  ['logb(8,2)', /^3$/],
  ['tan(30)', /^sqrt\(3\)\/3$/],   // default angle unit is degrees
  ['sin(30)', /^1\/2$/],
  ['atan(1)', /^45$/],
  ['integrate(x^2,x,0,3)', /^9$/],
  ['int(1/(1+x^4),x)', /atan/],
  ['diff(x^3*exp(x),x)', /exp\(x\)/],
  ['limit(sin(x)/x,x,0)', /^1$/],
  ['limit(1/x,x,0)', /undef|infinity|inf/],
  ['factor(x^4-1)', /\(x-1\)\*\(x\+1\)/],
  ['expand((x+1)^3)', /x\^3\+3\*x\^2\+3\*x\+1/],
  ['simplify(sin(x)^2+cos(x)^2)', /^1$/],
  ['solve(x^2-4*x+3=0,x)', /x=1 or x=3/],
  ['solve(sqrt(x)=x-2,x)', /^x=4$/],
  ['solve(x^2=-1,x)', /^no real roots$/],
  ['solve(x^2+2*x+5=0)', /^no real roots$/],
  ['solve(x^2<0,x)', /^no solution$/],
  ['csolve(x^2=-1,x)', /x=.*i.* or x=.*i/],
  ['csolve(x^2+2*x+5=0)', /x=.*i.* or x=.*i/],
  ['solve(x^2-4)', /x=-2 or x=2/],
  ['solve({x+y=3,x-y=1},{x,y})', /^x=2 and y=1$/],
  ['sqrt(8)', /^2\*sqrt\(2\)$/],
  ['1/3+1/4', /^7\/12$/],
  ['2^100', /^1267650600228229401496703205376$/],
  ['sin(π/6)', /^1\/2$/, { angle: 'rad' }],
  ['tan(30)', /^tan\(30\)$/, { angle: 'rad' }],
  ['a:=5', /^5$/],
  ['a^2+1', /^26$/],
  ['f(t):=t^2+1', /^Done$/],
  ['f(3)', /^10$/],
  ['7→b', /^7$/],
  ['b*2', /^14$/],
  ['det([[1,2],[3,4]])', /^-2$/],
  ['inv([[1,2],[3,4]])', /^\[\[-2,1\],\[3\/2,-1\/2\]\]$/],
  ['[[1,2],[3,4]]^2', /^\[\[7,10\],\[15,22\]\]$/],
  ['trans([[1,2],[3,4]])', /^\[\[1,3\],\[2,4\]\]$/],
  ['nCr(5,2)', /^10$/],
  ['sum(k,k,1,10)', /^55$/],
  ['taylor(sin(x),x=0,5)', /x-1\/6\*x\^3/],
  ['desolve(y\'\'+y=0,x,y)', /cos\(x\)/],
  ['2*π', /^2\*pi$/],
  ['2*π', /^6\.28318530718$/, { mode: 'approx' }],
  ['sqrt(2)', /^1\.41421356237$/, { mode: 'approx' }],
  ['1/', null, { expectError: true }],
  ['foo(', null, { expectError: true }],
  ['5+ans', /^9$/, { ans: '4' }],
];

const rows = [];
let fail = 0;
const show = (ok, ...a) => { rows.push((ok ? 'ok   ' : 'FAIL ') + a.join(' ')); if (!ok) fail++; };

for (const [input, re, opts = {}] of cases) {
  const t0 = performance.now();
  try {
    if (opts.angle) await setAngle(opts.angle);
    const r = await evaluate(input, opts);
    if (opts.angle) await setAngle('deg');
    const ms = Math.round(performance.now() - t0);
    if (opts.expectError) show(false, input, '=> expected error, got', r.text);
    else show(re.test(r.text), `${input} => ${r.text}   [tex: ${r.tex}] ${ms}ms`);
  } catch (e) {
    const ms = Math.round(performance.now() - t0);
    if (opts.expectError) show(true, `${input} => error "${e.message}" ${ms}ms`);
    else show(false, input, 'THREW', e.message);
  }
}


// LaTeX -> Giac conversion ('@' stands for a backslash in these strings)
const BSL = String.fromCharCode(92);
const lcases = [
  ['@frac{x^{2}+1}{x-1}', '((x^(2)+1)/(x-1))'],
  ['@sqrt{x+1}', 'sqrt(x+1)'],
  ['@frac12+@frac13', '((1)/(2))+((1)/(3))'],
  ['@frac{1}2', '((1)/(2))'],
  ['@frac1{x+1}', '((1)/(x+1))'],
  ['@frac ab', '((a)/(b))'],
  ['x^23', 'x^(2)*3'],
  ['x^{23}', 'x^(23)'],
  ['@sqrt2', 'sqrt(2)'],
  ['@sqrt[3]2', '(2)^(1/(3))'],
  ['e^x', 'e^(x)'],
  ['x^{@frac12}', 'x^(((1)/(2)))'],
  ['@frac{@frac12}{3}', '((((1)/(2)))/(3))'],
  ['@sqrt[3]{8}', '(8)^(1/(3))'],
  ['2x+3', '2*x+3'],
  ['@left(x+1@right)@left(x-1@right)', '(x+1)*(x-1)'],
  ['x^{2}', 'x^(2)'],
  ['e^{-x}', 'e^(-x)'],
  ['@sin@left(x@right)', 'sin(x)'],
  ['@sin x', 'sin(x)'],
  ['@sin^{2}x', '(sin(x))^(2)'],
  ['@ln@left(x@right)', 'ln(x)'],
  ['@log@left(100@right)', 'log10(100)'],
  ['@pi r^{2}', 'pi*r^(2)'],
  ['2@pi', '2*pi'],
  ['@infty', 'inf'],
  ['@int_{0}^{3}x^{2}@,@mathrm{d}x', 'integrate(x^(2),x,0,3)'],
  ['@int x@sin x@,dx', 'integrate(x*sin(x),x)'],
  ['@int_{0}^{1}@frac{1}{1+x^{2}}dx+1', 'integrate(((1)/(1+x^(2))),x,0,1)+1'],
  ['@frac{@mathrm{d}}{@mathrm{d}x}@left(x^{3}@right)', 'diff(x^(3),x)'],
  ['@frac{d^{2}}{dx^{2}}@left(x^{4}@right)', 'diff(x^(4),x,2)'],
  ['@sum_{k=1}^{n}@left(k^{2}@right)', 'sum((k^(2)),k,1,n)'],
  ['@sum_{k=1}^{10}k+5', 'sum(k,k,1,10)+5'],
  ['@prod_{k=1}^{5}k', 'product(k,k,1,5)'],
  ['@lim_{x@to 0}@left(@frac{@sin x}{x}@right)', 'limit((((sin(x))/(x))),x,0)'],
  ['@lim_{x@to @infty}@frac{1}{x}', 'limit(((1)/(x)),x,inf)'],
  ['@operatorname{solve}@left(x^{2}=4,x@right)', 'solve(x^(2)=4,x)'],
  ['@mathrm{ans}+1', 'ans+1'],
  ['@begin{pmatrix}1&2@@3&4@end{pmatrix}', '[[1,2],[3,4]]'],
  ['@left|x-2@right|', 'abs(x-2)'],
  ['x_{1}+x_{2}', 'x_1+x_2'],
  ['a:=5', 'a:=5'],
  ['@log_{@left(100@right)}', 'log10(100)'],   // typed "log(" in MathLive
  ['@log_{2}8', 'logb(8,2)'],
  ['@log_{@frac12}4', 'logb(4,((1)/(2)))'],
  ['v@coloneq @left@lbrack 1,2,3@right@rbrack ', 'v:=[1,2,3]'],   // what the physical [ key produces in MathLive
  ['@left@lbrack 1,2,3@right@rbrack ', '[1,2,3]'],   // MathLive turns a typed := into @coloneq
  ['@frac{1}{2}x', '((1)/(2))*x'],
  ['3!', '(3)!'],
  ['@left[1,2,3@right]', '[1,2,3]'],
  ['x@cdot y', 'x*y'],
  ['5@to a', '5->a'],
];
for (const [src, want] of lcases) {
  const latex = src.split('@@').join('').split('@').join(BSL).split('').join(BSL + BSL);
  try { const got = latexToGiac(latex); show(got === want, 'latex', src, '=>', got, got === want ? '' : '(want ' + want + ')'); }
  catch (e) { show(false, 'latex', src, 'THREW', e.message); }
}
// functions the user defined are calls, other single letters multiply
try {
  const a = latexToGiac('f' + BSL + 'left(3' + BSL + 'right)', { isFunc: (n) => n === 'f' });
  const b = latexToGiac('x' + BSL + 'left(3' + BSL + 'right)');
  show(a === 'f(3)' && b === 'x*(3)', 'latex f(3) vs x(3):', a, b);
} catch (e) { show(false, 'latex call', e.message); }
// end to end: latex -> giac -> result
for (const [src, re] of [
  ['@int_{0}^{3}x^{2}@,@mathrm{d}x', /^9$/],
  ['@frac{@mathrm{d}}{@mathrm{d}x}@left(x^{3}@right)', /^3[*]x.2$/],
  ['@sum_{k=1}^{10}k', /^55$/],
  ['@lim_{x@to 0}@frac{@sin x}{x}', /^1$/],
  ['@sqrt{8}', /sqrt.2./],
]) {
  const latex = src.split('@').join(BSL);
  try { const r = await evaluate(latexToGiac(latex)); show(re.test(r.text), 'e2e', src, '=>', r.text); }
  catch (e) { show(false, 'e2e', src, e.message); }
}

// plot compiler
const fcases = [['x^2-2*x', 3, 3], ['2x+1', 2, 5], ['-x^2', 3, -9], ['sin(x)/x', 2, Math.sin(2) / 2], ['2^-x', 1, 0.5], ['x(x+1)', 2, 6], ['pi*x', 2, 2 * Math.PI], ['e^x', 0, 1], ['sqrt(x)+abs(-x)', 4, 6], ['(x+1)(x-1)', 3, 8]];
for (const [src, x, want] of fcases) {
  try { const v = toFunction(src)(x); show(Math.abs(v - want) < 1e-9, `plot ${src} @${x} = ${v}`); }
  catch (e) { show(false, 'plot', src, e.message); }
}
// user-defined function used by the grapher goes through Giac
try { const f = await compileFn('f(x)+1'); show(Math.abs(f(2) - 6) < 1e-9, 'compileFn f(x)+1 @2 =', f(2)); } catch (e) { show(false, 'compileFn user fn', e.message); }

// timeout + recovery: a hung computation must not freeze the page, and definitions survive the restart
const t0 = performance.now();
try {
  const slow = await giac('while(true){}');
  show(false, 'infinite loop returned', slow);
} catch (e) { show(/Timed out|cancel/i.test(e.message), `infinite loop => "${e.message}" after ${Math.round(performance.now() - t0)}ms`); }
try { const r = await evaluate('f(4)'); show(r.text === '17', 'definitions survive restart: f(4) =', r.text); } catch (e) { show(false, 'after restart', e.message); }

rows.push(fail ? `\n${fail} FAILED` : '\nALL PASSED');
document.getElementById('out').textContent = rows.join('\n');
window.__tests = { fail, rows };

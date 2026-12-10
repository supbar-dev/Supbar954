// Exam calculator tests: node test/exam.node.mjs
// Each case is a list of keys, as pressed on the calculator, and the text its screen should show.
import { createCalc } from '../src/exam/calc.js';

const S = 'shift', A = 'alpha';
const keys = (s) => s.split(' ').filter(Boolean).flatMap((k) => (/^[\d.]+$/.test(k) ? [...k].map((c) => (c === '.' ? 'dot' : c)) : [k]));
const rad = 'shift menu 2 2';

const CASES = [
  ['2 add 3 mul 4 eq', '14'],
  ['neg 2 sq eq', '-4'],
  ['lp neg 2 rp sq eq', '4'],
  ['1 div 2 shift exp eq', '0.1591549431'],          // 1 ÷ 2π is read as 1 ÷ (2π)
  ['6 div 2 lp 1 add 2 eq', '1'],
  ['frac 1 down 2 right add frac 1 down 3 eq', String.raw`\dfrac{5}{6}`],
  ['3 frac 4 eq', String.raw`\dfrac{3}{4}`],
  ['3 frac 4 eq sd', '0.75'],
  ['7 frac 2 eq shift sd', String.raw`3\dfrac{1}{2}`],
  ['shift frac 1 right 2 right 3 eq', String.raw`\dfrac{5}{3}`],
  ['sqrt 12 eq', String.raw`2\sqrt{3}`],
  ['frac 1 down sqrt 2 eq', String.raw`\dfrac{\sqrt{2}}{2}`],
  ['frac 1 down 1 add sqrt 2 eq', String.raw`-1+\sqrt{2}`],
  ['lp sqrt 2 right add sqrt 3 right rp sq eq', String.raw`5+2\sqrt{6}`],
  ['sqrt 2 eq sd', '1.414213562'],
  ['sqrt 2 shift eq', '1.414213562'],
  ['shift sqrt neg 27 eq', '-3'],
  ['8 pow frac 2 down 3 eq', '4'],
  ['2 pow 10 eq', '1024'],
  ['2 shift pow 5 eq', null],
  ['sin 30 eq', String.raw`\dfrac{1}{2}`],
  ['cos 45 eq', String.raw`\dfrac{\sqrt{2}}{2}`],
  ['sin 15 eq', String.raw`\dfrac{\sqrt{6}-\sqrt{2}}{4}`],
  ['tan 90 eq', 'Math ERROR'],
  ['shift sin 0.5 eq', '30'],
  [`${rad} sin shift exp frac 6 eq`, null],
  [`${rad} sin frac shift exp down 6 eq`, String.raw`\dfrac{1}{2}`],
  [`${rad} shift cos 0.5 eq`, String.raw`\dfrac{\pi}{3}`],
  [`${rad} 2 shift exp eq`, String.raw`2\pi`],
  [`${rad} shift tan 2 eq`, '1.107148718'],
  ['ln alpha exp pow 2 eq', null],
  ['shift neg 1000 eq', '3'],
  ['logb 2 right 8 eq', '3'],
  ['ln 2 eq', '0.6931471806'],
  ['1 frac 0 eq', 'Math ERROR'],
  ['2 add eq', 'Syntax ERROR'],
  ['5 shift inv eq', '120'],
  ['10 shift div 3 eq', '120'],
  ['10 shift mul 3 eq', '720'],
  ['1 exp 3 div 1 exp neg 3 eq', '1000000'],
  ['1 div 700 eq sd', String.raw`1.428571429{\times}10^{-3}`],
  ['2 exp 12 eq', String.raw`2{\times}10^{12}`],
  ['0.1 add 0.2 eq', String.raw`\dfrac{3}{10}`],
  ['3 mul 4 eq add 1 eq', '13'],
  ['3 mul 4 eq 5 eq', '5'],
  ['25 sto neg ac alpha neg sq eq', '625'],
  ['5 mplus 3 mplus 2 shift mplus alpha mplus eq', '6'],
  ['360 eq shift dms', String.raw`2^{3}{\times}3^{2}{\times}5`],
  ['2.5 eq dms', String.raw`2^{\circ}30^{\prime}0^{\prime\prime}`],
  ['1 dms 30 dms eq', String.raw`\dfrac{3}{2}`],
  ['123456 eq eng', String.raw`123.456{\times}10^{3}`],
  ['200 mul 15 shift ans eq', '30'],
  ['1 add 1 eq ac 2 add 2 eq ac up up', '2'],
  ['1 add 1 eq left add 5 eq', '7'],
  ['shift menu 3 1 3 2 frac 3 eq sd', '0.667'],
  ['optn 1 1 1 rp eq', '1.175201194'],
];

CASES.push(
  ['menu 1 5 eq', '5'],
  ['menu right left eq 7 eq', '7'],
  ['123456 eq eng shift eng', '0.123456{' + String.fromCharCode(92) + 'times}10^{6}'],
);

let bad = 0;
for (const [seq, want] of CASES) {
  const c = createCalc();
  for (const k of keys(seq)) c.press(k);
  const s = c.state();
  const got = s.error || s.output;
  if (want === null) { console.log('  look ', seq, ' => ', got); continue; }
  if (got !== want) { bad++; console.log('FAIL ', seq, '\n   want', want, '\n   got ', got, '\n   input', s.input); }
}
// the added brackets after ÷ must show on the screen
const c = createCalc(); for (const k of keys('6 div 2 lp 1 add 2 rp eq')) c.press(k);
if (!/div +[(]/.test(c.state().input)) { bad++; console.log('FAIL brackets', c.state().input); }
// memory survives a reload
const m = createCalc(); for (const k of keys('sqrt 2 right sto neg')) m.press(k);
const r = createCalc(JSON.parse(JSON.stringify(m.save()))); for (const k of keys('alpha neg sq eq')) r.press(k);
if (r.state().output !== '2') { bad++; console.log('FAIL reload', r.state().output); }
console.log(bad ? `${bad} FAILED` : `all ${CASES.length + 2} passed`);
process.exitCode = bad ? 1 : 0;

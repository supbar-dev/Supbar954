// Checks every `chk: [f, a, value]` in the lesson content: f(x) near a (both sides) must approach value.
import { CH7 } from '../src/lesson/ch7.js';
let n = 0, bad = 0;
const near = (f, a, v) => [-1, 1].every((s) => [1e-4, 1e-6].every((h) => Math.abs(f(a + s * h) - v) < 2e-2));
for (const sec of CH7.sections) for (const b of sec.blocks) {
  const items = b.ex ? [b.ex] : b.practice || [];
  for (const it of items) if (it.chk) { n++; const [f, a, v] = it.chk; if (!near(f, a, v)) { bad++; console.log('WRONG', it.q.slice(0, 70)); } }
}
console.log(`${n} checked, ${bad} wrong`);
process.exit(bad ? 1 : 0);

// Checks the lesson content (dev only, http://localhost:5173/lessons.html):
// every exercise accepts its model answer and rejects its wrong answers, every wizard link builds, every formula renders.
import katex from 'katex';
import { initEngine } from '../src/engine.js';
import { STEP_WIZARDS } from '../src/stepwizards.js';
import { LESSONS } from '../src/lessons/index.js';
import { checkAnswer } from '../src/lessons/check.js';

const BS = String.fromCharCode(92);
const out = []; let ok = 0, bad = 0;
const pass = (m) => { ok++; out.push('ok   ' + m); };
const fail = (m) => { bad++; out.push('FAIL ' + m); };
await initEngine();
const texOf = (s) => String(s).split('@').join(BS);
const walk = (o, fn, key = '') => { if (typeof o === 'string') fn(o, key); else if (Array.isArray(o)) o.forEach((x) => walk(x, fn, key)); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (typeof v !== 'function') walk(v, fn, k); };
for (const L of LESSONS) {
  // 1. every formula renders
  let n = 0, badTex = 0;
  const tryTex = (s) => { n++; try { katex.renderToString(texOf(s), { throwOnError: true }); } catch (e) { badTex++; fail(`${L.id}: LaTeX error ${String(e.message).slice(0, 80)} :: ${s.slice(0, 70)}`); } };
  walk(L.blocks, (s, key) => {
    if (key === 'tex' || key === 'problem') tryTex(s);
    else for (const m of s.matchAll(/\$([^$]+)\$/g)) tryTex(m[1]);
  });
  if (!badTex) pass(`${L.id}: ${n} formulas render`);
  // 2. exercises and wizard links
  for (const b of L.blocks) {
    if (b.t === 'exercise') {
      const good = await checkAnswer(b, b.sample);
      good.ok ? pass(`${b.id}: model answer accepted`) : fail(`${b.id}: model answer REJECTED (${good.msg})`);
      for (const w of b.wrong || []) { const r = await checkAnswer(b, w); r.ok ? fail(`${b.id}: wrong answer "${w}" ACCEPTED`) : pass(`${b.id}: rejects "${w}"`); }
    }
    const wz = b.t === 'exercise' ? b.solution : b.wizard;
    if (wz && wz.preset && Object.keys(wz.preset).length) {
      const spec = STEP_WIZARDS[wz.id];
      if (!spec) { fail(`${b.id || b.title}: no wizard ${wz.id}`); continue; }
      try { const st = await spec.build(wz.preset); const bf = st.some((s) => /check failed|did not agree/i.test(s.text || '')); bf ? fail(`${b.id || b.title}: the wizard's own check failed`) : pass(`${b.id || b.title}: wizard ${wz.id} builds (${st.length} steps)`); } catch (e) { fail(`${b.id || b.title}: wizard ${wz.id} error ${String(e.message).slice(0, 80)}`); }
    }
  }
}
out.unshift(`${ok} ok, ${bad} failed`);
document.getElementById('out').textContent = out.join('\n');
document.title = `${ok} ok, ${bad} failed`;

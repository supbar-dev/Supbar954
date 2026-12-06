// Runs every registered wizard test case: the wizard must build, every step needs a title and LaTeX blocks
// that KaTeX accepts. Open http://localhost:5173/wizards.html (add ?only=prefix to run a subset).
import katex from 'katex';
import { tidySigns } from '../src/signs.js';
import { initEngine } from '../src/engine.js';
import { STEP_WIZARDS, ALL_TESTS } from '../src/stepwizards.js';
import { PAINT, paintSteps } from '../src/wiz/paint.js';
import { withLinks } from '../src/wiz/links.js';

const only = new URLSearchParams(location.search).get('only') || '';
const out = [];
let ok = 0, bad = 0;
await initEngine();
for (const [id, v, note] of ALL_TESTS) {
  if (only && !id.startsWith(only)) continue;
  const spec = STEP_WIZARDS[id];
  const tag = `${id} ${JSON.stringify(v)}`;
  if (!spec) { out.push(`FAIL ${tag}: no such wizard`); bad++; continue; }
  try {
    const steps = paintSteps(withLinks(await spec.build(v)), PAINT[spec.id]);    // exactly what the app shows
    if (!steps.length) throw new Error('no steps');
    for (const [i, s] of steps.entries()) {
      if (!s.title) throw new Error(`step ${i + 1} has no title`);
      for (const b of [...(s.blocks || []), ...(s.stages || []).flat()]) { try { katex.renderToString(b, { throwOnError: true }); katex.renderToString(tidySigns(b), { throwOnError: true }); } catch (e) { throw new Error(`step ${i + 1} (${s.title}) LaTeX: ${String(e.message).slice(0, 90)} :: ${b.slice(0, 80)}`); } }
    }
    const last = steps[steps.length - 1];
    out.push(`ok   ${tag} -> ${steps.length} steps | ${String(steps[steps.length - 2 < 0 ? 0 : steps.length - 2].text).slice(0, 70)} | ${String(last.text).slice(0, 50)}${note ? '  [' + note + ']' : ''}`);
    ok++;
  } catch (e) { out.push(`FAIL ${tag}: ${String(e.message || e).slice(0, 220)}`); bad++; }
}
out.unshift(`${ok} ok, ${bad} failed`);
document.getElementById('out').textContent = out.join('\n');
document.title = `${ok} ok, ${bad} failed`;

// Bug audit over every registered wizard test case (dev only, http://localhost:5173/audit.html, ?only=prefix).
// 1. builds each case in Deg and in Rad and flags wizards whose output differs (angle-mode leaks)
// 2. scans the output for failed checks, errors, NaN / undefined and rational or long-decimal leaks
import { initEngine, setAngle } from '../src/engine.js';
import { STEP_WIZARDS, ALL_TESTS } from '../src/stepwizards.js';
import { PAINT, paintSteps } from '../src/wiz/paint.js';
import { withLinks } from '../src/wiz/links.js';

const only = new URLSearchParams(location.search).get('only') || '';
await initEngine();
const flat = (steps) => steps.map((s) => `${s.title}|${s.text}|${(s.blocks || []).join('~')}`).join('\n');
const SUSPECT = [
  [/check failed|did not agree|does not agree/i, 'failed check'],
  [/NaN|undefined|Infinity|GIAC_ERROR|\[object/, 'bad value'],
  [/\d{6,}\/\d{5,}/, 'huge fraction (evalf leaked into a rational)'],
  [/\d+\.\d{9,}/, 'long decimal'],
];
const res = { n: 0, angle: [], suspect: [], errors: [] };
window.__audit = res;
const cases = [...ALL_TESTS.map(([id, v]) => [id, v, 'test'])];
for (const [id, spec] of Object.entries(STEP_WIZARDS)) for (const v of [...(spec.examples || []), ...(spec.example ? [spec.example] : [])]) cases.push([id, v, 'example']);
const keypadForm = (v) => { const o = {}; let changed = false; for (const [k, x] of Object.entries(v)) { const y = typeof x === 'string' ? x.replace(/exp\(([^()]*)\)/g, 'e^($1)') : x; if (y !== x) changed = true; o[k] = y; } return changed ? o : null; };
res.variant = [];
for (const [id, v, src] of cases) {
  if (only && !id.startsWith(only)) continue;
  const spec = STEP_WIZARDS[id]; if (!spec || !spec.build) continue;   // the row operation tools have no fixed steps
  const tag = `${id} ${JSON.stringify(v)}`.slice(0, 110);
  const run = async (unit) => {
    await setAngle(unit);
    try { return flat(paintSteps(withLinks(await spec.build(v)), PAINT[spec.id])); } catch (e) { return 'ERR ' + String(e.message || e).slice(0, 120); }
  };
  const d = await run('deg'), r = await run('rad');
  res.n++;
  const kv = keypadForm(v);
  if (kv) {
    await setAngle('deg');
    let e2; try { e2 = flat(paintSteps(withLinks(await spec.build(kv)), PAINT[spec.id])); } catch (e) { e2 = 'ERR ' + String(e.message || e).slice(0, 100); }
    await setAngle('deg');
    const base = d;
    const norm1 = (s) => s.replace(/\s+/g, '');
    const last = (s) => s.split(String.fromCharCode(10)).slice(-2).join('|');
    if (e2.startsWith('ERR') || norm1(last(e2)) !== norm1(last(base))) res.variant.push(`${src} ${tag} as ${JSON.stringify(kv).slice(0, 60)} :: ${e2.startsWith('ERR') ? e2 : 'different ending: ' + last(e2).slice(0, 80)}`);
  }
  if (d.startsWith('ERR') || r.startsWith('ERR')) res.errors.push(`${tag} :: deg=${d.startsWith('ERR') ? d : 'ok'} rad=${r.startsWith('ERR') ? r : 'ok'}`);
  else if (d !== r) {
    const a = d.split('\n'), b = r.split('\n'); const i = a.findIndex((x, k) => x !== b[k]);
    res.angle.push(`${tag} :: step ${i + 1} ${String(a[i] || '').slice(0, 40)}`);
  }
  const NL = String.fromCharCode(10);
  const shown = d.split(NL).map((l) => l.split('|').slice(2).join('|')).join(NL);   // only the LaTeX blocks: what students see
  for (const [re, why] of SUSPECT) {
    const hay = why === 'long decimal' ? shown : d;
    const m = hay.match(re); if (m) res.suspect.push(`${tag} :: ${why}: ${hay.slice(Math.max(0, m.index - 30), m.index + 50).split(NL).join(' ')}`);
  }
}
await setAngle('deg');
document.title = `audit done: ${res.n} cases, angle ${res.angle.length}, suspect ${res.suspect.length}, variant ${res.variant.length}, errors ${res.errors.length}`;
document.getElementById('out').textContent = document.title;

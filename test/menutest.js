// Runs every menu leaf (its test expression `t`, or the template with | removed) through Giac.
import { evaluate, clearVars } from '../src/engine.js';
import { PROFILES, leaves } from '../src/menutree.js';

const seen = new Set(), rows = [];
let bad = 0, n = 0;
for (const [pid, p] of Object.entries(PROFILES)) {
  for (const root of [p.calc]) {
    for (const lf of leaves(root.items)) {
      const expr = lf.t || lf.i.replace('|', '');
      const key = pid + '|' + expr;
      if (seen.has(key)) continue;
      seen.add(key); n++;
      try {
        await clearVars();
        const r = await evaluate(expr);
        const txt = String(r.text);
        const sus = /undef|GIAC_ERROR|error/i.test(txt) || txt === '' ;
        if (sus) { bad++; rows.push(`BAD  [${pid}] ${lf.path}\n       ${expr}  =>  ${txt}`); }
      } catch (e) { bad++; rows.push(`FAIL [${pid}] ${lf.path}\n       ${expr}  =>  ${e.message}`); }
    }
  }
}
rows.push(`\n${n} expressions, ${bad} problems`);
document.getElementById('out').textContent = rows.join('\n');
window.__menutest = { bad, n, rows };

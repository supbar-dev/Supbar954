// Checks a student's answer to a lesson exercise with the CAS. `ans` is Giac text (already converted from what was typed).
// Returns { ok, msg, tex? }: msg is a short plain sentence, tex (optional) a LaTeX line to show under it.
import { norm, texOf, numOf, inRadians } from '../wiz/common.js';

const bad = (s) => /error|undef|inf/i.test(String(s));

export async function checkAnswer(ex, ans) {
  const a = String(ans || '').trim();
  if (!a) return { ok: false, msg: 'Type your answer first.' };
  return inRadians(async () => {
    try {
      if (ex.kind === 'antiderivative') {
        // an antiderivative is right when its derivative is the integrand (any constant is fine)
        const d = await norm(`simplify(diff(${a},x)-(${ex.f}))`);
        if (bad(d)) return { ok: false, msg: 'I could not read that as an expression in x. Check the brackets.' };
        if (d === '0') return { ok: true, msg: 'Correct: differentiating your answer gives back the integrand.' + (/(^|[^A-Za-z_])C([^A-Za-z_]|$)/.test(a) ? '' : ' (In an exam, remember + C.)') };
        const yours = await texOf(await norm(`diff(${a},x)`));
        return { ok: false, msg: 'Not yet. A correct answer differentiates back to the integrand. Yours differentiates to:', tex: yours };
      }
      // a value or an expression: equal to the expected one exactly, or numerically
      const d = await norm(`simplify((${a})-(${ex.value}))`);
      if (bad(d)) return { ok: false, msg: 'I could not read that. Use e for the number e and write fractions with /.' };
      if (d === '0') return { ok: true, msg: 'Correct.' };
      const diff = await numOf(`abs((${a})-(${ex.value}))`);
      if (Number.isFinite(diff) && diff < 1e-9) return { ok: true, msg: 'Correct.' };
      const approx = await numOf(a);
      return { ok: false, msg: `Not quite${Number.isFinite(approx) ? `: your answer is about ${Math.round(approx * 1e4) / 1e4}` : ''}. Check the limits and the signs.` };
    } catch (e) {
      return { ok: false, msg: 'I could not read that: ' + String(e.message || e).slice(0, 80) };
    }
  });
}

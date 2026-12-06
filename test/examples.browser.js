// Runs every numbered example of every wizard through the real entry form: fill the boxes with the example, press Start,
// show all the steps, and look for an error message or a failed check.
// On the dev server, in the app page (/), which has the styles:   const t = await import('/test/examples.browser.js'); await t.runExamples();
import 'mathlive';
import { STEP_WIZARDS } from '../src/stepwizards.js';
import { createStepWiz } from '../src/stepwiz.js';
import { latexToGiac } from '../src/latex.js';
import { isUserFunction } from '../src/engine.js';
import { norm, E } from '../src/wiz/common.js';

/** the parts of a typed value, split at commas and relation signs outside brackets */
function parts(str) {
  const out = ['']; let d = 0;
  for (const c of String(str).replace(/\s/g, '')) {
    if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--;
    if (d === 0 && ',=<>'.includes(c)) out.push(''); else out[out.length - 1] += c;
  }
  return out.filter(Boolean);
}
/** does every box read back as the same mathematics the example says? */
async function misread(box, ex) {
  const bad = [];
  for (const m of box.querySelectorAll('math-field[data-key]')) {
    const want = ex[m.dataset.key] || '';
    if (!want) continue;
    const got = latexToGiac(m.getValue('latex-expanded').trim(), { isFunc: isUserFunction });
    const a = parts(want), b = parts(got);
    let same = a.length === b.length;
    for (let i = 0; same && i < a.length; i++) {
      const w = a[i].replace(/'/g, '_p'), g = b[i].replace(/'/g, '_p');
      if (w === g) continue;
      try { same = (await norm(`simplify((${E(w)})-(${E(g)}))`)) === '0'; } catch { same = false; }
    }
    if (!same) bad.push(`box ${m.dataset.key} reads "${got}" for "${want}"`);
  }
  return bad.join('; ');
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// KaTeX draws NaN with mathematical italic letters, so both spellings are looked for
const BAD = /did not agree|check failed|NaN|\u{1D441}\s*\u{1D44E}\s*\u{1D441}|(?<!or |is )undefined|Unable to|ParseError/u;

export async function runExamples({ only = null, from = 0, count = Infinity } = {}) {
  const box = document.createElement('div');
  box.id = 'rowops';
  document.body.append(box);
  const errors = [];
  const onErr = (e) => { const m = String(e.message || e.reason?.message || e.reason); if (!/^ResizeObserver loop/.test(m)) errors.push(m); };   // that one is a harmless browser warning
  addEventListener('error', onErr); addEventListener('unhandledrejection', onErr);
  const wiz = createStepWiz(box, { onDone() {} });
  const out = { run: 0, wizards: 0, failed: [], misread: [] };
  const ids = (only || Object.keys(STEP_WIZARDS)).slice(from, from + count);
  for (const id of ids) {
    const spec = STEP_WIZARDS[id];
    const list = spec.examples || [];
    out.wizards++;
    if (list.length < 10) out.failed.push(`${id}: only ${list.length} examples`);
    for (let i = 0; i < list.length; i++) {
      errors.length = 0;
      let why = '';
      try {
        wiz.open(spec);
        const pick = box.querySelector('.wexsel');            // the example picker at the top of the form
        pick.value = String(i); pick.dispatchEvent(new Event('change', { bubbles: true }));
        const wrong = await misread(box, list[i]);
        if (wrong) out.misread.push(`${id} #${i + 1}: ${wrong}`);
        wiz.key('SW:start');
        for (let t = 0; t < 600 && box.querySelector('.rmsg')?.textContent.startsWith('Working'); t++) await wait(25);
        const msg = box.querySelector('.eform .rmsg')?.textContent;
        if (box.querySelector('.eform')) why = msg || 'did not start';
        else {
          wiz.key('SW:all');
          await wait(20);
          const text = box.innerText.replace(/\u00a0/g, ' ');   // KaTeX writes the spaces in words as no-break spaces
          const hit = text.match(BAD);
          if (hit) why = `${hit[0]}: ${text.slice(Math.max(0, hit.index - 80), hit.index + 40).replace(/\s+/g, ' ')}`;
          if (box.querySelector('.katex-error')) why = why || 'a formula did not render';
        }
      } catch (e) { why = String(e.message || e); }
      if (!why && errors.length) why = errors[0];
      out.run++;
      if (why) out.failed.push(`${id} #${i + 1} (${list[i].about}): ${why.slice(0, 200)}`);
    }
    window.__progress = `${out.wizards}/${ids.length} ${id}`;
  }
  wiz.close();
  removeEventListener('error', onErr); removeEventListener('unhandledrejection', onErr);
  box.remove();
  return out;
}

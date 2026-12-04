// CAS engine: Giac (the engine behind Xcas / KhiCAS on TI-Nspire and NumWorks)
// compiled to WebAssembly, running in a Web Worker. The UI only talks to the
// functions exported here.
//
// NOTE: no backslashes are written literally in this file (LaTeX comes from
// Giac itself); BS is used where one is needed.
import { toFunction } from './tofn.js';

const BS = String.fromCharCode(92);
const TIMEOUT_MS = 20000;
const APPROX_DIGITS = 12;

// ---- worker client ---------------------------------------------------------
let worker = null, ready = null, nextId = 1;
const pending = new Map();
const session = [];            // successful definitions, replayed after a restart
const userNames = new Set();   // names defined by the user (vars and functions)
const userFuncs = new Set();   // ...of which function definitions f(x):=...
export const isUserFunction = (n) => userFuncs.has(n);

// Helper functions the menus rely on (Giac has no built-in for them). They are
// loaded after every engine start and after "clear variables".
const PRELUDE = [
  'implicitd(F):=-diff(F,x)/diff(F,y)',
  'ranks(L):=map(L,t->count_inf(t,L)+(count_eq(t,L)+1)/2)',
];
let angleRad = false; // false = degrees (Giac: angle_radian(0))
const loadPrelude = async () => {
  for (const c of PRELUDE) await postNow(c, TIMEOUT_MS).catch(() => {});
  await postNow(`angle_radian(${angleRad ? 1 : 0})`, TIMEOUT_MS).catch(() => {});
};
/** Switch the angle unit for trig functions: 'deg' | 'rad'. */
const CALCULUS_RE = /(^|[^A-Za-z_])(limit|taylor|series|integrate|int|diff|derive|desolve|implicitd|extrema|fMax|fMin|newton|trapezoid|simpson|arclen|ibpdv|rsolve)\s*[(]/;

export const angleIsRad = () => angleRad;
export async function setAngle(unit) {
  angleRad = unit === 'rad';
  await raw(`angle_radian(${angleRad ? 1 : 0})`);
}

function spawn() {
  worker = new Worker(new URL('./giac.worker.js', import.meta.url), { type: 'module' });
  const started = new Promise((resolve, reject) => {
    worker.onmessage = (ev) => {
      const m = ev.data;
      if (m.ready) return resolve();
      if (m.fatal) return reject(new Error('Could not start CAS engine: ' + m.fatal));
      const p = pending.get(m.id);
      if (!p) return;
      pending.delete(m.id);
      clearTimeout(p.timer);
      if (m.err) p.reject(new Error(m.err)); else p.resolve(m.out);
    };
    worker.onerror = (e) => reject(new Error('CAS engine crashed: ' + (e.message || 'unknown')));
  });
  ready = started.then(loadPrelude);
  return ready;
}

export function initEngine() {
  if (!ready) spawn();
  return ready;
}

let restoring = Promise.resolve(); // commands wait here while a restarted worker is being restored

function restart() {
  worker.terminate();
  for (const p of pending.values()) { clearTimeout(p.timer); p.reject(new Error('Calculation cancelled')); }
  pending.clear();
  spawn();
  restoring = (async () => {
    await ready;
    for (const code of session) await rawNow(code, TIMEOUT_MS).catch(() => {});
  })();
  return restoring;
}

function postNow(code, timeout) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error('Timed out: the calculation took too long'));
      restart();
    }, timeout);
    pending.set(id, { resolve, reject, timer });
    worker.postMessage({ id, code });
  });
}
const rawNow = (code, timeout) => initEngine().then(() => postNow(code, timeout));

const raw = (code, timeout = TIMEOUT_MS) => restoring.then(() => rawNow(code, timeout));

/** Abort whatever is running (used by a Stop button). */
export function cancel() { if (worker) restart(); }

/** Raw Giac access, for tests and debugging. */
export const giac = (code) => raw(code);

// ---- input translation -----------------------------------------------------
// Turn calculator-style input into Giac syntax.
export function preprocess(src) {
  let s = src.trim();
  s = s
    .split('≔').join(':=').split('π').join('pi')
    .split('∞').join('inf')
    .split('−').join('-').split('–').join('-')
    .split('×').join('*').split('·').join('*')
    .split('÷').join('/')
    .split('≤').join('<=').split('≥').join('>=')
    .split('{').join('[').split('}').join(']');
  s = s.replace(/(^|[^A-Za-z_0-9])log[(]/g, '$1log10(');   // plain log( is base 10; Giac's log is natural
  s = s.replace(/√([A-Za-z0-9.]+)/g, 'sqrt($1)').split('√').join('sqrt');
  s = s
    .replace(/nCr[(]/g, 'comb(')
    .replace(/nPr[(]/g, 'perm(')
    .replace(/trans[(]/g, 'tran(')
    .replace(/deSolve[(]/g, 'desolve(');
  return s;
}

function checkBalanced(s) {
  if (/[-+*/^=,]$/.test(s.trim())) throw new Error('Syntax error: incomplete expression');
  const stack = [], pairs = { ')': '(', ']': '[' };
  for (const ch of s) {
    if (ch === '(' || ch === '[') stack.push(ch);
    else if (ch === ')' || ch === ']') { if (stack.pop() !== pairs[ch]) throw new Error('Syntax error: unbalanced brackets'); }
  }
  if (stack.length) throw new Error('Syntax error: missing closing bracket');
}

// split on commas at nesting depth 0
function splitTop(str) {
  const out = [];
  let depth = 0, cur = '';
  for (const ch of str) {
    if ('([{'.includes(ch)) depth++;
    if (')]}'.includes(ch)) depth--;
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

// ---- output translation ----------------------------------------------------
const KNOWN = ['sqrt', 'exp', 'pi', 'ln', 'log', 'sin', 'cos', 'tan', 'atan', 'asin', 'acos', 'abs', 'inf', 'i', 'e'];

// Giac prints numbers as "exact=approx" (e.g. "2*sqrt(2)=2.82842712475"). Split that.
function splitApprox(out) {
  const k = out.lastIndexOf('=');
  if (k <= 0) return { exact: out, approx: null };
  const lhs = out.slice(0, k), rhs = out.slice(k + 1);
  if (!/^-?[0-9]*[.]?[0-9]+(e[+-]?[0-9]+)?$/.test(rhs) || lhs.includes('=')) return { exact: out, approx: null };
  let rest = lhs;
  for (const w of KNOWN) rest = rest.split(w).join('');
  if (/[A-Za-z_]/.test(rest)) return { exact: out, approx: null }; // an equation like y=2.5
  return { exact: lhs, approx: rhs };
}

// KhiCAS prints lists as list[..] and matrices as matrix[[..]]; both are plain lists in Giac syntax.
const unKhi = (s) => s.replace(/list[[]/g, '[').replace(/matrix[[]/g, '[');
const stripQuotes = (s) => (s.length > 1 && s[0] === '"' && s[s.length - 1] === '"' ? s.slice(1, -1) : s);

async function toTex(text) {
  try {
    const t = stripQuotes((await raw('latex(quote(' + unKhi(text) + '))', 5000)).trim());
    return !t || /error/i.test(t) ? null : t;
  } catch { return null; }
}

const ERROR_RE = /^(giac_error|error|erreur|syntax|unable|invalid|bad |wrong|undefined variable|[*][*][*])/i;
const looksLikeError = (s) => ERROR_RE.test(s.trim()) || /(syntax error|bad argument|invalid dimension|parse error|too many arguments)/i.test(s);

/**
 * Evaluate one line of user input.
 * Returns { text, tex, assigned? }; throws Error with a readable message.
 * opts.mode: 'exact' | 'approx'
 */
export async function evaluate(input, { mode = 'exact', ans = null } = {}) {
  const line = input.trim();
  if (!line) throw new Error('Empty input');
  let expr = preprocess(line);
  checkBalanced(expr);

  // "5→a" / "5->a" store syntax -> a:=5
  let m = expr.match(/^(.+?)\s*(?:→|->)\s*([A-Za-z][A-Za-z0-9_]*)$/);
  if (m) expr = `${m[2]}:=${m[1]}`;
  if (ans != null) expr = expr.replace(/(^|[^A-Za-z_])ans([^A-Za-z_(]|$)/g, (s, a, b) => `${a}(${ans})${b}`);

  // function definition f(x):=...
  m = expr.match(/^([A-Za-z][A-Za-z0-9_]*)[(]([A-Za-z0-9_, ]*)[)]\s*:=/);
  if (m) {
    const out = await raw(expr);
    if (looksLikeError(out)) throw new Error(out.trim());
    session.push(expr); userNames.add(m[1]); userFuncs.add(m[1]);
    return { text: 'Done', tex: BS + 'text{Done}', assigned: m[1] };
  }
  // variable assignment a:=...
  const asg = expr.match(/^([A-Za-z][A-Za-z0-9_]*)\s*:=/);

  let code = expr;
  // an indefinite integral: tidy the antiderivative (6*x^2/2 -> 3x^2) and add the constant of integration
  const im = expr.match(/^integrate[(](.*)[)]$/);
  const indef = !!im && splitTop(im[1]).length === 2;
  if (indef) code = `normal(${expr})`;
  if (mode === 'approx' && !asg && !/^ifactor[(]/.test(expr)) code = `approx(${expr},${APPROX_DIGITS})`;
  // Calculus runs in radians (Giac refuses limit/taylor/series in degree mode, and
  // integrate/diff would pick up 180/pi factors); the user's angle unit is restored after.
  let out;
  if (!angleRad && CALCULUS_RE.test(code)) {
    await raw('angle_radian(1)');
    try { out = (await raw(code)).trim(); }
    finally { await raw('angle_radian(0)').catch(() => {}); }
  } else out = (await raw(code)).trim();
  if (!out) throw new Error('No result');
  if (looksLikeError(out)) throw new Error(out);

  if (asg) { session.push(expr); userNames.add(asg[1]); }
  const parts = splitApprox(out);
  out = mode === 'approx' && parts.approx && !/^ifactor[(]/.test(expr) ? parts.approx : parts.exact;

  // solve(...) results -> "x=1 or x=2" / "x=2 and y=1"
  const solved = formatSolutions(expr, out);
  if (solved) return { ...solved, tex: await prettySolutions(solved), assigned: asg && asg[1] };

  const text = unKhi(out);
  const tex = (await toTex(out)) || text;
  if (indef && !/^(undef|\+?infinity)/.test(out)) return { text: `${text}+C`, tex: `${tex} + C`, assigned: asg && asg[1] };
  return { text, tex, assigned: asg && asg[1] };
}

function formatSolutions(expr, out) {
  const m = expr.match(/^c?solve[(](.*)[)]$/);
  if (!m || !/^(list)?[[]/.test(out)) return null;
  const args = splitTop(m[1]);
  const body = out.slice(out.indexOf('[') + 1, -1); // inside list[ ... ]
  const items = body.trim() ? splitTop(body) : [];
  // with no second argument Giac solves for x
  const second = args[1] ?? 'x';
  const vars = second.startsWith('[') ? splitTop(second.slice(1, -1)) : [second];
  if (!items.length) {
    // solve works over the reals (csolve over the complex numbers); a system or an inequality is not about 'roots'
    const none = !expr.startsWith('csolve') && vars.length === 1 && !/[<>]/.test(args[0]) ? 'no real roots' : 'no solution';
    return { text: none, tex: `${BS}text{${none}}` };
  }
  if (args.length < 2 && !/(^|[^A-Za-z_])x([^A-Za-z_(]|$)/.test(args[0])) return null;   // solved for some other letter: show as Giac wrote it
  if (vars.length === 1) {
    const v = vars[0];
    return { text: items.map((i) => `${v}=${i}`).join(' or '), tex: '', raw: items.map((val) => ({ v, val })) };
  }
  // systems: [[2,1],[...]] -> x=2 and y=1
  const sols = items.map((it) => splitTop(it.trim().slice(1, -1)));
  const text = sols.map((s) => s.map((val, k) => `${vars[k]}=${val}`).join(' and ')).join('  or  ');
  return { text, tex: '', raw: sols.map((s) => s.map((val, k) => ({ v: vars[k], val }))) };
}

/** Typeset solve results with Giac's latex (best effort, falls back to plain text). */
async function prettySolutions(res) {
  if (!res.raw) return res.tex;
  const or = BS + 'quad' + BS + 'text{ or }' + BS + 'quad ';
  const and = BS + 'text{ and }';
  try {
    const one = async (r) => `${r.v}=${(await toTex(r.val)) || r.val}`;
    if (!Array.isArray(res.raw[0])) return (await Promise.all(res.raw.map(one))).join(or);
    const groups = await Promise.all(res.raw.map(async (g) => (await Promise.all(g.map(one))).join(' ' + and + ' ')));
    return groups.join(or);
  } catch { return res.text; }
}


export async function clearVars() {
  session.length = 0; userNames.clear(); userFuncs.clear();
  await raw('restart');
  await loadPrelude();
}

// ---- plotting --------------------------------------------------------------
/**
 * Compile an expression in x to a JS function. If it uses names the user
 * defined (f(x):=..., a:=..), Giac expands them first.
 */
export async function compileFn(src, v = 'x') {
  let text = preprocess(src).replace(/^\s*y\s*=/, '');
  const uses = [...userNames].some((n) => new RegExp('(^|[^A-Za-z_])' + n + '([^A-Za-z_]|$)').test(text));
  if (uses) {
    const out = splitApprox((await raw(text)).trim()).exact;
    if (looksLikeError(out)) throw new Error(out);
    text = unKhi(out);
  }
  return toFunction(text, v);
}

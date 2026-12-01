// Press feedback: a pressed look on every button (works on touch, mouse and pen, also where :active is suppressed),
// a small highlight of the entry line when something is inserted, light vibration where the device has it,
// and an optional key sound (off by default; the "Sound" chip in the top bar switches it on and off).
// The sound depends on the kind of key: digits are soft notes of a gentle scale (each digit its own pitch), arithmetic keys are
// lower, delete falls, enter / start / next rise in two tones, functions are a bright tick, tiles and tabs a soft blip.
const PRESSABLE = 'button, .tk, .wk, .tact, .ttopic, .tterm, .ttile, .advbtn, .pbtn, .xb, .chip';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let ctx = null, soundOn = false;
try { soundOn = localStorage.getItem('cas-sound') === 'on'; } catch { /* no storage */ }

function audio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
/** one short note: from f0 to f1 Hz, `dur` seconds, at `vol`, starting `at` seconds from now */
function tone(f0, f1, dur, vol, type = 'sine', at = 0) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
// C major pentatonic across two octaves: 0 1 2 3 4 5 6 7 8 9
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];

/** the sound for a pressed button */
function playFor(b) {
  const c = b.classList, label = (b.textContent || '').trim();
  if (/^[0-9]$/.test(label)) return tone(SCALE[Number(label)], SCALE[Number(label)] * 0.9, 0.07, 0.09);
  if (label === '.' || label === ',') return tone(440, 400, 0.05, 0.08, 'triangle');
  if (c.contains('enter') || c.contains('enterk') || c.contains('wok') || /^(Enter|Start|Next)/.test(label)) { tone(523, 523, 0.07, 0.1); return tone(784, 784, 0.09, 0.1, 'sine', 0.065); }
  if (c.contains('del') || label === '⌫') return tone(720, 300, 0.09, 0.1, 'triangle');
  if (c.contains('op') || c.contains('opk')) return tone(330, 280, 0.08, 0.11, 'triangle');
  if (c.contains('fn') || c.contains('var') || c.contains('cst')) return tone(1250, 1100, 0.045, 0.07, 'triangle');
  if (c.contains('ttile') || c.contains('tterm') || c.contains('ttopic') || c.contains('advbtn')) return tone(440, 660, 0.11, 0.08);
  if (c.contains('chip')) return tone(900, 900, 0.04, 0.06);
  return tone(800, 700, 0.05, 0.07, 'triangle');
}

export function initFeedback({ soundChip, entry }) {
  // the pressed look
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest && e.target.closest(PRESSABLE);
    if (!b || b.disabled) return;
    b.classList.add('pressed');
    setTimeout(() => b.classList.remove('pressed'), 160);
    if (soundOn && b !== soundChip) playFor(b);
    if (!reduced() && navigator.vibrate) { try { navigator.vibrate(6); } catch { /* not allowed */ } }
  }, true);

  // the entry line glows briefly when something is inserted into it
  if (entry) {
    entry.addEventListener('input', () => {
      if (reduced()) return;
      entry.classList.remove('flash'); void entry.offsetWidth; entry.classList.add('flash');
    });
    entry.addEventListener('animationend', () => entry.classList.remove('flash'));
  }

  // the sound switch
  if (soundChip) {
    const show = () => { soundChip.textContent = `Sound: ${soundOn ? 'on' : 'off'}`; soundChip.classList.toggle('on', soundOn); };
    soundChip.addEventListener('click', () => {
      soundOn = !soundOn;
      try { localStorage.setItem('cas-sound', soundOn ? 'on' : 'off'); } catch { /* no storage */ }
      show();
      if (soundOn) { tone(523, 523, 0.07, 0.1); tone(784, 784, 0.09, 0.1, 'sine', 0.065); }
    });
    show();
  }
}

// Press feedback: a pressed look on every button (works on touch, mouse and pen, also where :active is suppressed),
// a small highlight of the entry line when something is inserted, light vibration where the device has it,
// and an optional click sound (off by default; the "Sound" chip in the top bar switches it on and off).
const PRESSABLE = 'button, .tk, .wk, .tact, .ttopic, .tterm, .ttile, .advbtn, .pbtn, .xb, .chip';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let ctx = null, soundOn = false;
try { soundOn = localStorage.getItem('cas-sound') === 'on'; } catch { /* no storage */ }

function audio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
/** a short, soft key click; the main action (enter / start / next) is a little lower */
function click(strong) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const o = a.createOscillator(), g = a.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(strong ? 520 : 980, t);
  o.frequency.exponentialRampToValueAtTime(strong ? 260 : 600, t + 0.05);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(strong ? 0.16 : 0.1, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  o.connect(g).connect(a.destination);
  o.start(t); o.stop(t + 0.08);
}

export function initFeedback({ soundChip, entry }) {
  // the pressed look
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest && e.target.closest(PRESSABLE);
    if (!b || b.disabled) return;
    b.classList.add('pressed');
    const off = () => { b.classList.remove('pressed'); };
    setTimeout(off, 160);
    if (soundOn) click(b.classList.contains('enter') || b.classList.contains('enterk') || b.classList.contains('wok'));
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
      if (soundOn) click(false);
    });
    show();
  }
}

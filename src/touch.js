// The calculator has its own keypad, so the iPad's on-screen keyboards must stay away:
//   - plain text boxes: inputmode=none, and read-only on touch devices (the keypad still writes to them;
//     a read-only box never raises the iPadOS keyboard)
//   - MathLive boxes: explicit "no keyboard" flags on MathLive's hidden typing element, and MathLive's own
//     math keyboard is hidden again whenever it tries to appear
export const COARSE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

export function noKeyboard(inp) {
  inp.setAttribute('inputmode', 'none');
  inp.setAttribute('enterkeyhint', 'done');
  if (COARSE) inp.readOnly = true;
  return inp;
}

/** call once the math-field is in the page */
export function guardMathfield(mf) {
  const apply = () => {
    const sink = mf.shadowRoot && mf.shadowRoot.querySelector('.ML__keyboard-sink');
    if (sink) { sink.setAttribute('inputmode', 'none'); sink.setAttribute('virtualkeyboardpolicy', 'manual'); sink.setAttribute('enterkeyhint', 'done'); }
  };
  apply();
  requestAnimationFrame(apply);
}

export function installKeyboardGuard() {
  const vk = window.mathVirtualKeyboard;
  if (!vk) return;
  const hide = () => { try { if (vk.visible) vk.hide({ animate: false }); } catch { /* ignore */ } };
  try { vk.addEventListener('virtual-keyboard-toggle', hide); } catch { /* ignore */ }
  document.addEventListener('focusin', () => { setTimeout(hide, 350); setTimeout(hide, 800); });
}

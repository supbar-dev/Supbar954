// Installed copies (iPad, phone) keep running the old screens until they are told otherwise. The new version is
// downloaded in the background by the service worker and then waits; a button in the top bar switches to it.
export function watchForUpdate(button) {
  const sw = navigator.serviceWorker;
  if (!sw) return;
  const offer = (worker) => {
    button.hidden = false;
    button.onclick = () => {
      button.disabled = true;
      sw.addEventListener('controllerchange', () => location.reload(), { once: true });
      worker.postMessage({ type: 'SKIP_WAITING' });
    };
  };
  // never resolves where there is no service worker (Windows app, dev server)
  sw.ready.then((reg) => {
    const watch = (w) => w?.addEventListener('statechange', () => { if (w.state === 'installed' && sw.controller) offer(w); });
    if (reg.waiting && sw.controller) offer(reg.waiting);
    watch(reg.installing);
    reg.addEventListener('updatefound', () => watch(reg.installing));
    // an installed app is rarely reloaded, so ask again when it comes back to the front, and every half hour
    const check = () => reg.update().catch(() => {});   // offline: try again later
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    setInterval(check, 30 * 60 * 1000);
    check();
  });
}

// Runs Giac (KhiCAS build) off the main thread so a runaway computation can be
// killed by terminating this worker. Protocol: {id, code} -> {id, out} | {id, err}
self.window = self; // the Emscripten glue reads window.innerWidth

let caseval = null;
let alerts = []; // Giac reports some errors through alert()
self.alert = (msg) => { alerts.push(String(msg)); };
const boot = (async () => {
  const { default: Module } = await import('@basthon/xcas-wasm');
  await new Promise((res) => { if (Module.calledRun) res(); else Module.onRuntimeInitialized = res; });
  caseval = Module.cwrap('caseval', 'string', ['string']);
})();

boot.then(
  () => self.postMessage({ id: 0, ready: true }),
  (e) => self.postMessage({ id: 0, fatal: String(e) }),
);

self.onmessage = async (ev) => {
  const { id, code } = ev.data;
  try {
    await boot;
    alerts = [];
    let out;
    try { out = caseval(code); } catch (e) { if (alerts.length) throw new Error(alerts.join(' ')); throw e; }
    if (alerts.length && !out) throw new Error(alerts.join(' '));
    self.postMessage({ id, out });
  } catch (e) {
    self.postMessage({ id, err: String(e && e.message ? e.message : e) });
  }
};

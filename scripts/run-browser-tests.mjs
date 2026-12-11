// Runs the browser test pages without anyone watching: npm run test:browser
// Starts the Vite dev server, opens /tests.html (engine) and /wizards.html (every wizard) in headless Chromium,
// waits for each page to finish, prints the result and exits with 1 if anything failed.
// Needs Playwright, which is not a project dependency: `npm install --no-save playwright`, then
// `npx playwright install chromium` once. The pages still work by hand on `npm run dev` as before.
//
// Run one page only: npm run test:browser -- engine   (or wizards)
//
// Options (environment variables):
//   TEST_BASE_URL  use a server that is already running (e.g. http://localhost:5173) instead of starting one
//   CHROME_PATH    use this Chrome/Chromium instead of the one Playwright downloaded
//   TEST_TIMEOUT   minutes to wait for one page (default 20)

const TIMEOUT = Number(process.env.TEST_TIMEOUT || 20) * 60_000;

const ALL_PAGES = [
  {
    key: 'engine',
    path: '/tests.html',
    name: 'Engine tests',
    done: () => window.__tests !== undefined,
    read: () => ({ fail: window.__tests.fail, text: document.getElementById('out').textContent }),
    summary: (r) => (r.fail ? `${r.fail} FAILED` : 'ALL PASSED'),
    failLines: (r) => r.text.split('\n').filter((l) => l.startsWith('FAIL')),
  },
  {
    key: 'wizards',
    path: '/wizards.html',
    name: 'Wizard tests',
    done: () => /^\d+ ok, \d+ failed$/.test(document.title),
    read: () => {
      const m = document.title.match(/^(\d+) ok, (\d+) failed$/);
      return { ok: +m[1], fail: +m[2], text: document.getElementById('out').textContent };
    },
    summary: (r) => `${r.ok} ok, ${r.fail} failed`,
    failLines: (r) => r.text.split('\n').filter((l) => l.startsWith('FAIL')),
  },
];

const want = process.argv.slice(2);
const PAGES = want.length ? ALL_PAGES.filter((p) => want.includes(p.key)) : ALL_PAGES;
if (!PAGES.length) { console.error(`Unknown page: ${want.join(' ')} (use ${ALL_PAGES.map((p) => p.key).join(' or ')})`); process.exit(2); }

let playwright;
try { playwright = await import('playwright'); } catch {
  console.error('Playwright is not installed. Run: npm install --no-save playwright && npx playwright install chromium');
  process.exit(2);
}

let server, base = process.env.TEST_BASE_URL;
if (!base) {
  const { createServer } = await import('vite');
  server = await createServer({ server: { port: 0, host: '127.0.0.1' }, logLevel: 'warn' });
  await server.listen();
  base = server.resolvedUrls.local[0].replace(/\/$/, '');
}

const browser = await playwright.chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
let failed = 0;
try {
  for (const p of PAGES) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message || e)));
    const t0 = Date.now();
    console.log(`\n${p.name}: ${base}${p.path}`);
    let r;
    try {
      await page.goto(base + p.path);
      await page.waitForFunction(p.done, null, { timeout: TIMEOUT, polling: 1000 });
      r = await page.evaluate(p.read);
    } catch (e) {
      console.log(`  did not finish: ${String(e.message || e).split('\n')[0]}`);
      for (const err of errors.slice(0, 10)) console.log(`  page error: ${err}`);
      failed++;
      await page.close();
      continue;
    }
    console.log(`  ${p.summary(r)}  (${Math.round((Date.now() - t0) / 1000)} s)`);
    if (r.fail) {
      failed++;
      for (const l of p.failLines(r).slice(0, 50)) console.log(`  ${l}`);
    }
    await page.close();
  }
} finally {
  await browser.close();
  if (server) await server.close();
}

console.log(failed ? `\n${failed} test page(s) failed` : '\nAll browser tests passed');
process.exit(failed ? 1 : 0);

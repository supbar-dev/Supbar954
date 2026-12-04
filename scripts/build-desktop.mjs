// npm run desktop  ->  release/Supbar954-win32-x64/Supbar954.exe
// Builds the web app, puts it next to the Electron shell in release/app, and packages that folder.
import { build } from 'vite';
import { packager } from '@electron/packager';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const at = (...p) => path.join(root, ...p);
const json = async (f) => JSON.parse(await readFile(f, 'utf-8'));
const pkg = await json(at('package.json'));
const staging = at('release', 'app');

await rm(staging, { recursive: true, force: true });
await mkdir(staging, { recursive: true });
await build({ root, mode: 'desktop', build: { outDir: path.join(staging, 'web'), emptyOutDir: true } });
await cp(at('desktop'), staging, { recursive: true });
await writeFile(path.join(staging, 'package.json'), JSON.stringify({ name: pkg.name, productName: 'Supbar954', version: pkg.version, main: 'main.cjs', license: pkg.license }, null, 2));
await cp(at('LICENSE'), path.join(staging, 'LICENSE'));

// the licence notices of every library that is shipped inside the app, with their dependencies
const seen = new Map();
async function collect(name) {
  if (seen.has(name)) return;
  const dir = at('node_modules', ...name.split('/'));
  const p = await json(path.join(dir, 'package.json'));
  const files = (await readdir(dir)).filter((f) => /^(licen[cs]e|copying|notice)/i.test(f));
  const texts = await Promise.all(files.map((f) => readFile(path.join(dir, f), 'utf-8')));
  seen.set(name, `${p.name} ${p.version} (${p.license})\n\n${texts.join('\n\n') || 'See the GNU GPL in the file LICENSE.'}`);
  for (const d of Object.keys(p.dependencies || {})) await collect(d);
}
for (const d of Object.keys(pkg.dependencies)) await collect(d);
await writeFile(path.join(staging, 'THIRD-PARTY-NOTICES.txt'), [...seen.values()].join(`\n\n${'-'.repeat(80)}\n\n`));

const [out] = await packager({
  dir: staging, out: at('release'), name: 'Supbar954', platform: 'win32', arch: 'x64',
  electronVersion: pkg.devDependencies.electron, icon: at('desktop', 'icon.ico'), appVersion: pkg.version, appCopyright: 'GPL-3.0-or-later',
  asar: true, overwrite: true, prune: false,
});
for (const f of ['THIRD-PARTY-NOTICES.txt']) await cp(path.join(staging, f), path.join(out, f));
await cp(at('LICENSE'), path.join(out, 'LICENSE-Supbar954.txt'));
console.log(`\nSupbar954 ${pkg.version} is ready:\n${path.join(out, 'Supbar954.exe')}`);

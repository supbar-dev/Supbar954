// npm run installer  ->  release/installer/Supbar954-Setup-<version>.exe
// Wraps the packaged app (release/Supbar954-win32-x64, made by build-desktop.mjs) in a Windows setup wizard (NSIS).
import { build, Platform } from 'electron-builder';
import { copyFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const at = (...p) => path.join(root, ...p);
const pkg = JSON.parse(await readFile(at('package.json'), 'utf-8'));
const packaged = at('release', 'Supbar954-win32-x64');
const built = JSON.parse(await readFile(at('release', 'app', 'package.json'), 'utf-8')).version;
if (built !== pkg.version) throw new Error(`The packaged app is ${built}, not ${pkg.version}: run  npm run desktop  first.`);

const out = at('release', 'installer');
await mkdir(out, { recursive: true });
const licence = path.join(out, 'licence.txt');          // the wizard shows it on its first page
await copyFile(at('LICENSE'), licence);
const icon = at('desktop', 'icon.ico');

await build({
  targets: Platform.WINDOWS.createTarget('nsis'),
  prepackaged: packaged,
  publish: 'never',
  config: {
    appId: 'com.supbar.supbar954',                    // keep: it is how a newer setup recognises an older install
    productName: 'Supbar954',
    copyright: 'GPL-3.0-or-later',
    electronVersion: pkg.devDependencies.electron,
    directories: { output: out },
    win: { icon },
    nsis: {
      oneClick: false,                                // a wizard with Next buttons
      perMachine: false,                              // installs for the current user: no administrator password
      allowToChangeInstallationDirectory: true,
      createDesktopShortcut: true,
      createStartMenuShortcut: true,
      shortcutName: 'Supbar954',
      license: licence,
      installerIcon: icon,
      uninstallerIcon: icon,
      artifactName: 'Supbar954-Setup-${version}.exe',
    },
  },
});
console.log(`\nInstaller ready:\n${path.join(out, `Supbar954-Setup-${pkg.version}.exe`)}`);

// npm run release -- 0.52.0
// Gives the entries under [Unreleased] in CHANGELOG.md that version number and today's date, writes the number into
// package.json, commits those files and adds the git tag v0.52.0. Nothing is pushed.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const version = process.argv[2];
const fail = (why) => { console.error(why); process.exit(1); };
const git = (...args) => execFileSync('git', args, { encoding: 'utf-8' }).trim();
if (!/^\d+\.\d+\.\d+$/.test(version || '')) fail('Give a version number, for example:  npm run release -- 0.52.0');
if (git('tag', '--list', `v${version}`)) fail(`v${version} already exists.`);
if (git('status', '--porcelain', '--untracked-files=no', '--', '.', ':!graphify-out')) fail('Commit your changes first.');

const log = readFileSync('CHANGELOG.md', 'utf-8');
const nl = log.includes('\r\n') ? '\r\n' : '\n';
const body = log.split(/^## \[Unreleased\]\s*$/m)[1]?.split(/^## \[/m)[0];
if (!body || !/^- /m.test(body)) fail('There is nothing under [Unreleased] in CHANGELOG.md.');
const now = new Date();
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
writeFileSync('CHANGELOG.md', log.replace(/^## \[Unreleased\][ \t]*(?=\r?$)/m, `## [Unreleased]${nl}${nl}## [${version}] - ${date}`));

for (const file of ['package.json', 'package-lock.json']) {
  const data = JSON.parse(readFileSync(file, 'utf-8'));
  data.version = version;
  if (data.packages?.['']) data.packages[''].version = version;
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}
git('add', 'CHANGELOG.md', 'package.json', 'package-lock.json');
git('commit', '-m', `Release v${version}`);
git('tag', '-a', `v${version}`, '-m', `Supbar954 ${version}`);
console.log(`v${version} committed and tagged. Build it with  npm run desktop`);

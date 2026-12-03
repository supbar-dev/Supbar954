// The credits page, opened from the "Credits" chip in the top bar. It uses the changelog dialog's styles.
import { VERSION } from './changelog.js';

const SOURCE = 'https://github.com/supbar-dev/Supbar954';
const PARTS = [
  ['Giac / Xcas', 'The computer algebra system that does the mathematics. Bernard Parisse and contributors, Institut Fourier, Université Grenoble Alpes.', 'GPL-3.0-or-later', 'https://www-fourier.univ-grenoble-alpes.fr/~parisse/giac.html'],
  ['xcas-wasm', 'Giac compiled to run inside the app. Romain Casati (Basthon).', 'GPL-3.0-or-later', 'https://www.npmjs.com/package/@basthon/xcas-wasm'],
  ['MathLive', 'Typing mathematics. Arno Gourdol.', 'MIT', 'https://cortexjs.io/mathlive/'],
  ['KaTeX', 'Displaying mathematics. Khan Academy and contributors; fonts under the SIL Open Font Licence.', 'MIT', 'https://katex.org'],
  ['Electron', 'The Windows app, with Chromium and Node.js. OpenJS Foundation and contributors.', 'MIT', 'https://www.electronjs.org'],
  ['Vite and vite-plugin-pwa', 'Building the app. Evan You, Anthony Fu and contributors.', 'MIT', 'https://vite.dev'],
];

const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const link = (href, text) => { const a = el('a', '', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };

export function openCredits() {
  document.getElementById('clog')?.remove();
  const box = el('div'); box.id = 'clog'; box.setAttribute('role', 'dialog');
  const card = el('div', 'clogcard'), head = el('div', 'cloghead'), body = el('div', 'clogbody');
  const x = el('button', 'clogx', '✕ Close'); x.type = 'button';
  head.append(el('span', '', 'Credits'), el('span', 'clogver', `version ${VERSION}`), x);

  body.append(el('h3', '', 'Supbar954'),
    el('p', '', 'A step-by-step calculator for STPM 954 Mathematics (T).'),
    el('p', '', 'Created by Supbar. Written with the help of Claude (Anthropic).'),
    el('h3', '', 'Built with'));
  const list = el('ul');
  for (const [name, what, licence, url] of PARTS) {
    const li = el('li');
    li.append(el('b', '', name), ` (${licence}). ${what} `, link(url, 'Website'));
    list.append(li);
  }
  const source = el('p');
  source.append('Supbar954 is free software under the GNU General Public License, version 3 or later, and comes with no warranty. Source code: ', link(SOURCE, SOURCE.replace('https://', '')), '.');
  body.append(list, el('h3', '', 'Licence'), source,
    el('p', '', 'Supbar954 is an independent project. It is not affiliated with or endorsed by the Malaysian Examinations Council (MPM) or any calculator maker.'));

  card.append(head, body); box.append(card);
  const close = () => { document.removeEventListener('keydown', onKey, true); box.classList.add('leaving'); setTimeout(() => box.remove(), 170); };
  const onKey = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); } };
  x.addEventListener('pointerdown', (ev) => { ev.preventDefault(); close(); });
  box.addEventListener('pointerdown', (ev) => { if (ev.target === box) close(); });
  document.addEventListener('keydown', onKey, true);
  document.body.append(box);
}

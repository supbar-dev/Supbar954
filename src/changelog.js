// App version (from package.json at build time) and the changelog dialog (CHANGELOG.md is the single source).
import md from '../CHANGELOG.md?raw';

export const VERSION = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : 'dev';

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>');

/** CHANGELOG.md -> [{ version, date, sections: [{ name, items: [html] }] }], newest first as written */
export function parseChangelog(src) {
  const entries = [];
  let cur = null, sec = null, item = null;
  for (const line of src.split(/\r?\n/)) {
    let m;
    if ((m = line.match(/^## \[(.+?)\](?:\s*-\s*(.+))?\s*$/))) { cur = { version: m[1], date: m[2] || '', sections: [] }; entries.push(cur); sec = null; item = null; continue; }
    if (!cur) continue;
    if ((m = line.match(/^### (.+)$/))) { sec = { name: m[1], items: [] }; cur.sections.push(sec); item = null; continue; }
    if ((m = line.match(/^- (.+)$/))) { if (!sec) { sec = { name: '', items: [] }; cur.sections.push(sec); } item = m[1]; sec.items.push(item); continue; }
    if (item !== null && /^\s{2,}\S/.test(line) && sec) { sec.items[sec.items.length - 1] += ` ${line.trim()}`; }
  }
  return entries
    .map((e) => ({ ...e, sections: e.sections.map((s) => ({ ...s, items: s.items.filter((i) => !/^\(nothing yet\)$/.test(i)).map(inline) })).filter((s) => s.items.length) }))
    .filter((e) => e.sections.length);
}

export function openChangelog() {
  document.getElementById('clog')?.remove();
  const box = document.createElement('div');
  box.id = 'clog';
  box.setAttribute('role', 'dialog');
  const card = document.createElement('div'); card.className = 'clogcard';
  const head = document.createElement('div'); head.className = 'cloghead';
  head.innerHTML = `<span>What’s new in Supbar954</span><span class="clogver">version ${esc(VERSION)}</span>`;
  const x = document.createElement('button'); x.type = 'button'; x.className = 'clogx'; x.textContent = '✕ Close';
  head.append(x);
  const body = document.createElement('div'); body.className = 'clogbody';
  for (const e of parseChangelog(md)) {
    const h = document.createElement('h3');
    h.innerHTML = `${esc(e.version)}${e.date ? `<small>${esc(e.date)}</small>` : ''}${e.version === VERSION ? '<em>this version</em>' : ''}`;
    body.append(h);
    for (const s of e.sections) {
      if (s.name) { const sh = document.createElement('h4'); sh.textContent = s.name; body.append(sh); }
      const ul = document.createElement('ul');
      for (const it of s.items) { const li = document.createElement('li'); li.innerHTML = it; ul.append(li); }
      body.append(ul);
    }
  }
  card.append(head, body); box.append(card);
  const close = () => { document.removeEventListener('keydown', onKey, true); box.classList.add('leaving'); setTimeout(() => box.remove(), 170); };
  const onKey = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); } };
  x.addEventListener('pointerdown', (ev) => { ev.preventDefault(); close(); });
  box.addEventListener('pointerdown', (ev) => { if (ev.target === box) close(); });
  document.addEventListener('keydown', onKey, true);
  document.body.append(box);
}

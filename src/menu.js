// Nspire-style numbered, nested menu. Open it with the Menu key, then press a
// digit (or letter) to jump straight to an item, or use arrows + Enter.
//
//   createMenu(box, { onLeaf })   box = the element the menu draws into
//   menu.open(root)  menu.close()  menu.isOpen()
//   menu.key(token)  -> true when the key was consumed by the menu
//
// Tokens: 'UP' 'DOWN' 'LEFT' 'RIGHT' 'ENTER' 'ESC' 'BACK' or a single character.

const LABELS = '123456789abcdefghijklmnopqrstuvwxyz';

export function createMenu(box, { onLeaf }) {
  let stack = [];   // [{ node, sel }]
  box.hidden = true;

  const top = () => stack[stack.length - 1];
  const selectable = (node) => node.items.filter((it) => !it.h);
  const isOpen = () => stack.length > 0;

  function open(root) { stack = [{ node: root, sel: 0 }]; draw(); }
  function openPath(nodes) { stack = nodes.map((node) => ({ node, sel: 0 })); draw(); }
  function close() { stack = []; box.hidden = true; box.innerHTML = ''; }

  function choose(it) {
    if (it.items) { stack.push({ node: it, sel: 0 }); draw(); }
    else { close(); onLeaf(it); }
  }

  function draw() {
    box.hidden = false;
    box.innerHTML = '';
    const { node, sel } = top();
    const head = document.createElement('div');
    head.className = 'mtitle';
    head.textContent = stack.map((s) => s.node.l).join('  ›  ');
    box.append(head);
    const list = document.createElement('div');
    list.className = 'mlist';
    let n = 0;
    for (const it of node.items) {
      if (it.h) { const hd = document.createElement('div'); hd.className = 'mhead'; hd.textContent = it.h; list.append(hd); continue; }
      const idx = n++;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mitem' + (idx === sel ? ' sel' : '');
      const k = document.createElement('span'); k.className = 'mk'; k.textContent = (LABELS[idx] || '').toUpperCase();
      const l = document.createElement('span'); l.className = 'ml'; l.textContent = it.l;
      b.append(k, l);
      if (it.items) { const a = document.createElement('span'); a.className = 'ma'; a.textContent = '▸'; b.append(a); }
      else if (it.i) { const s = document.createElement('span'); s.className = 'ms'; s.textContent = it.i.replace('|', ''); b.append(s); }
      b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); choose(it); });
      list.append(b);
    }
    box.append(list);
    list.querySelector('.sel')?.scrollIntoView({ block: 'nearest' });
  }

  function key(tok) {
    if (!isOpen()) return false;
    const t = top();
    const items = selectable(t.node);
    if (!items.length && !['LEFT', 'BACK', 'ESC'].includes(tok)) return true;   // header-only menu: only going back works
    switch (tok) {
      case 'UP': t.sel = (t.sel + items.length - 1) % items.length; draw(); return true;
      case 'DOWN': t.sel = (t.sel + 1) % items.length; draw(); return true;
      case 'ENTER': case 'RIGHT': choose(items[t.sel]); return true;
      case 'LEFT': case 'BACK': case 'ESC':
        if (stack.length > 1) { stack.pop(); draw(); } else close();
        return true;
    }
    if (tok.length === 1) {
      const idx = LABELS.indexOf(tok.toLowerCase());
      if (idx >= 0 && idx < items.length) choose(items[idx]);
    }
    return true; // while a menu is open, other keys do nothing
  }

  return { open, openPath, close, isOpen, key };
}

// Windows desktop shell for Supbar954: one window showing the built web app, with no server and no internet.
// The files are served on a private app:// address, because the maths engine (a module worker that loads
// a wasm file) does not work from file://.
const { app, BrowserWindow, protocol, shell, ipcMain, dialog } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, 'web');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
  '.json': 'application/json', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
};

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

async function serve(request) {
  const name = decodeURIComponent(new URL(request.url).pathname);
  const file = path.join(ROOT, name === '/' ? 'index.html' : name);
  if (!file.startsWith(ROOT + path.sep)) return new Response('Not found', { status: 404 });
  try {
    const data = await fs.promises.readFile(file);
    return new Response(data, { headers: { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}

const outside = (url) => { if (/^https:\/\//i.test(url)) shell.openExternal(url); };

function createWindow() {
  const win = new BrowserWindow({
    width: 1366, height: 860, minWidth: 1000, minHeight: 640, backgroundColor: '#1b1d22', autoHideMenuBar: true, show: false,
    title: `Supbar954 ${app.getVersion()}`,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  // web links (credits page) open in the normal browser; the app window never leaves the app
  win.webContents.setWindowOpenHandler(({ url }) => { outside(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (ev, url) => { if (!url.startsWith('app://')) { ev.preventDefault(); outside(url); } });
  win.loadURL('app://supbar954/index.html');
}

ipcMain.handle('save-pdf', async (ev, title) => {
  const win = BrowserWindow.fromWebContents(ev.sender);
  const name = String(title || 'Supbar954').replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'Supbar954';
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: 'Save as PDF', defaultPath: path.join(app.getPath('documents'), `${name}.pdf`), filters: [{ name: 'PDF', extensions: ['pdf'] }],
  });
  if (canceled || !filePath) return;
  try {
    let pdf;
    win.setBackgroundColor('#ffffff');          // otherwise the dark window colour fills the page margins
    try { pdf = await ev.sender.printToPDF({ printBackground: true, preferCSSPageSize: true }); } finally { win.setBackgroundColor('#1b1d22'); }
    await fs.promises.writeFile(filePath, pdf);
    shell.openPath(filePath);
  } catch (e) {
    dialog.showErrorBox('The PDF was not saved', `${e.message}\n\nIf the file is open in a PDF reader, close it and try again.`);
  }
});

app.whenReady().then(() => { protocol.handle('app', serve); createWindow(); });
app.on('window-all-closed', () => app.quit());

// The only thing the page may ask of the desktop shell.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', { savePdf: (title) => ipcRenderer.invoke('save-pdf', title) });

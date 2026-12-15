const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('timerAPI', {
  overlay: new URLSearchParams(location.search).get('mode') === 'overlay',
  sendState: s => ipcRenderer.send('state', s),
  onState: f => ipcRenderer.on('state', (e, s) => f(s)),
  cmd: c => ipcRenderer.send('cmd', c),
  onCmd: f => ipcRenderer.on('cmd', (e, c) => f(c)),
  setOverlay: c => ipcRenderer.send('overlay', c),
  displays: () => ipcRenderer.invoke('displays'),
  onDisplays: f => ipcRenderer.on('displays', (e, l) => f(l))
});

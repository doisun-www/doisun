const { app, BrowserWindow, Menu, ipcMain, screen, globalShortcut } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) { app.quit(); }

const preload = path.join(__dirname, 'preload.js');
let win = null, ov = null, ovReady = false, topTimer = null, lastState = null;
let cfg = { show: false, size: 220, pos: 'tr', display: '', opacity: 1, minimize: true };

function createMain() {
  win = new BrowserWindow({
    width: 940, height: 1000, minWidth: 380, minHeight: 500,
    title: '발표 타이머', backgroundColor: '#7fa8c9', autoHideMenuBar: true,
    webPreferences: { preload, contextIsolation: true, backgroundThrottling: false }
  });
  Menu.setApplicationMenu(null);
  win.loadFile('index.html');
  win.on('closed', () => { win = null; app.quit(); });
}

function createOverlay() {
  ovReady = false;
  ov = new BrowserWindow({
    width: cfg.size, height: cfg.size, show: false,
    frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false,
    resizable: false, movable: false, minimizable: false, maximizable: false, fullscreenable: false,
    skipTaskbar: true, focusable: false, alwaysOnTop: true,
    webPreferences: { preload, contextIsolation: true, backgroundThrottling: false }
  });
  ov.setAlwaysOnTop(true, 'screen-saver');
  ov.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  ov.loadFile('index.html', { query: { mode: 'overlay' } });
  ov.once('ready-to-show', () => { ovReady = true; applyCfg(); });
  ov.on('closed', () => { ov = null; ovReady = false; });
}

function targetDisplay() {
  return screen.getAllDisplays().find(d => String(d.id) === String(cfg.display)) || screen.getPrimaryDisplay();
}

function place() {
  const b = targetDisplay().bounds, s = Math.round(cfg.size), m = 16;
  const x = cfg.pos.includes('l') ? b.x + m : b.x + b.width - s - m;
  const y = cfg.pos.includes('t') ? b.y + m : b.y + b.height - s - m;
  ov.setBounds({ x, y, width: s, height: s });
}

function applyCfg() {
  if (!cfg.show) {
    clearInterval(topTimer);
    if (ov && ov.isVisible()) ov.hide();
    return;
  }
  if (!ov) { createOverlay(); return; }
  if (!ovReady) return;
  place();
  ov.setOpacity(cfg.opacity);
  if (!ov.isVisible()) ov.showInactive();
  ov.setAlwaysOnTop(true, 'screen-saver');
  if (lastState) ov.webContents.send('state', lastState);
  clearInterval(topTimer);
  // 슬라이드쇼가 시작되며 맨 앞을 차지해도 다시 위로 올림
  topTimer = setInterval(() => {
    if (ov && ov.isVisible()) { ov.setAlwaysOnTop(true, 'screen-saver'); ov.moveTop(); }
  }, 1500);
}

function displayList() {
  const primary = screen.getPrimaryDisplay().id;
  return screen.getAllDisplays().map((d, i) => ({
    id: d.id,
    label: `모니터 ${i + 1} (${d.size.width}×${d.size.height})${d.id === primary ? ' · 주' : ''}`
  }));
}

ipcMain.on('state', (e, s) => { lastState = s; if (ov && ovReady) ov.webContents.send('state', s); });
ipcMain.on('cmd', (e, c) => { if (win) win.webContents.send('cmd', c); });
ipcMain.on('overlay', (e, c) => {
  const was = cfg.show;
  cfg = { ...cfg, ...c };
  if (cfg.show && !was && cfg.minimize && win) win.minimize();
  applyCfg();
});
ipcMain.handle('displays', () => displayList());

app.whenReady().then(() => {
  createMain();
  const onDisplays = () => {
    if (win) win.webContents.send('displays', displayList());
    if (cfg.show && ov && ovReady) place();
  };
  screen.on('display-added', onDisplays);
  screen.on('display-removed', onDisplays);
  screen.on('display-metrics-changed', onDisplays);

  const keys = {
    'CommandOrControl+Alt+S': 'toggle',
    'CommandOrControl+Alt+X': 'stop',
    'CommandOrControl+Alt+T': 'overlay',
    'CommandOrControl+Alt+Up': 'bigger',
    'CommandOrControl+Alt+Down': 'smaller'
  };
  for (const [k, c] of Object.entries(keys)) {
    try { globalShortcut.register(k, () => { if (win) win.webContents.send('cmd', c); }); } catch (e) {}
  }
});

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => app.quit());

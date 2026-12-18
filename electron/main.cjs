const { app, BrowserWindow, ipcMain, globalShortcut, dialog, clipboard, shell } = require('electron');
const path = require('path');
const fs = require('fs');

let native = null;
let nativeError = null;
try {
  native = require('./native.cjs');
} catch (e) {
  nativeError = String(e && e.message ? e.message : e);
}

let win = null;
const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');

// ---------------------------------------------------------------- Janela
function createWindow() {
  win = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#0b0d12',
    title: 'Calibra',
    icon: path.join(__dirname, '..', 'assets', 'icon.ico'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false, // as teclas de atalho precisam funcionar com o jogo em foco
    },
  });
  win.removeMenu();
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  if (process.env.VITE_DEV_SERVER_URL) win.loadURL(process.env.VITE_DEV_SERVER_URL);
  else win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));

  win.hookWindowMessage(0x00ff /* WM_INPUT */, (_wParam, lParam) => onRawInput(lParam));
  if (process.env.SNAP_DIR) require('./dev-snapshots.cjs')(win, process.env.SNAP_DIR);
  win.on('closed', () => {
    win = null;
  });
}

function send(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

// ---------------------------------------------------------------- Configurações
ipcMain.handle('store:get', () => {
  try {
    return JSON.parse(fs.readFileSync(settingsFile(), 'utf8'));
  } catch {
    return null;
  }
});
ipcMain.handle('store:set', (_e, data) => {
  fs.mkdirSync(path.dirname(settingsFile()), { recursive: true });
  fs.writeFileSync(settingsFile(), JSON.stringify(data, null, 2), 'utf8');
  return true;
});
ipcMain.handle('app:info', () => ({
  version: app.getVersion(),
  nativeOk: !!native,
  nativeError,
  settingsPath: settingsFile(),
}));

// ---------------------------------------------------------------- Atalhos globais
const SAFE_ACTIONS = ['toggleRec'];
const REPEATER_ACTIONS = ['turnOnce', 'turnMany', 'stop', 'lessTurn', 'moreTurn', 'clearMem', 'jogRight', 'jogLeft'];
let autoInputEnabled = false;

ipcMain.handle('hotkeys:apply', (_e, { hotkeys, autoInput }) => {
  globalShortcut.unregisterAll();
  autoInputEnabled = !!autoInput && !!native;
  if (!autoInputEnabled) haltRepeater();
  const actions = autoInputEnabled ? [...SAFE_ACTIONS, ...REPEATER_ACTIONS] : SAFE_ACTIONS;
  const failed = [];
  for (const action of actions) {
    const accel = hotkeys && hotkeys[action];
    if (!accel) continue;
    let ok = false;
    try {
      ok = globalShortcut.register(accel, () => {
        if (action === 'stop') haltRepeater();
        send('hotkey', action);
      });
    } catch {
      ok = false;
    }
    if (!ok) failed.push({ action, accel });
  }
  return { failed, autoInput: autoInputEnabled };
});

// ---------------------------------------------------------------- Giro automático (repetidor)
// Mesma lógica do Sensitivity Matcher: o "resto" de ângulo que não cabe em contagens inteiras
// é guardado entre as voltas, então o erro não se acumula.
const rep = { busy: false, halted: false, residual: 0, lastIncrement: null };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function haltRepeater() {
  if (rep.busy) rep.halted = true;
  rep.residual = 0;
  send('repeater:state', { running: false, residual: 0 });
}

ipcMain.handle('repeater:turn', async (_e, { cycles, increment, partition, delayMs }) => {
  if (!autoInputEnabled) return { ok: false, reason: 'disabled' };
  if (rep.busy) return { ok: false, reason: 'busy' };
  if (!(increment > 0) || !(partition >= 1) || !(cycles >= 1)) return { ok: false, reason: 'invalid' };
  rep.busy = true;
  rep.halted = false;
  if (rep.lastIncrement !== increment) rep.residual = 0;
  rep.lastIncrement = increment;
  const part = Math.max(1, Math.round(partition));
  const delay = Math.max(1, delayMs);
  const grandTotal = (cycles * 360 + rep.residual) / increment;
  send('repeater:state', { running: true, cycle: 0, cycles });
  try {
    for (let c = 0; c < cycles && !rep.halted; c++) {
      let total = Math.round((360 + rep.residual) / increment);
      rep.residual = 360 + rep.residual - increment * total;
      while (total > part && !rep.halted) {
        native.moveMouseRelative(part, 0);
        total -= part;
        await sleep(delay);
      }
      if (rep.halted) break;
      native.moveMouseRelative(total, 0);
      await sleep(delay);
      send('repeater:state', { running: true, cycle: c + 1, cycles });
    }
    if (!rep.halted) rep.residual = increment * (grandTotal - Math.round(grandTotal));
    else rep.residual = 0;
  } finally {
    rep.busy = false;
    send('repeater:state', { running: false, residual: rep.residual });
  }
  return { ok: true, halted: rep.halted };
});

ipcMain.handle('repeater:stop', () => {
  haltRepeater();
  return true;
});

ipcMain.handle('repeater:jog', (_e, dir) => {
  if (!autoInputEnabled || rep.busy) return false;
  native.moveMouseRelative(dir > 0 ? 1 : -1, 0);
  return true;
});

// ---------------------------------------------------------------- Leitura do mouse (Raw Input, só leitura)
const raw = { mode: null, x: 0, y: 0, lastEmit: 0 };

function onRawInput(lParam) {
  if (!raw.mode || !native) return;
  const m = native.readRawMouse(lParam);
  if (!m || m.synthetic) return;
  raw.x += m.dx;
  raw.y += m.dy;
  const now = Date.now();
  if (now - raw.lastEmit > 33) {
    raw.lastEmit = now;
    send('raw:update', { mode: raw.mode, x: raw.x, y: raw.y });
  }
}

ipcMain.handle('raw:start', (_e, mode) => {
  if (!native || !win) return { ok: false, reason: nativeError || 'no-window' };
  raw.mode = mode;
  raw.x = 0;
  raw.y = 0;
  const hwndBuf = win.getNativeWindowHandle();
  const hwnd = hwndBuf.length >= 8 ? hwndBuf.readBigUInt64LE(0) : BigInt(hwndBuf.readUInt32LE(0));
  const ok = native.registerRawMouse(hwnd);
  if (!ok) raw.mode = null;
  return { ok };
});

ipcMain.handle('raw:stop', () => {
  const result = { mode: raw.mode, x: raw.x, y: raw.y };
  raw.mode = null;
  if (native) native.unregisterRawMouse();
  return result;
});

// ---------------------------------------------------------------- Utilidades
ipcMain.handle('clipboard:write', (_e, text) => {
  clipboard.writeText(String(text));
  return true;
});

ipcMain.handle('file:saveText', async (_e, { content, defaultName }) => {
  const res = await dialog.showSaveDialog(win, {
    defaultPath: defaultName,
    filters: [{ name: 'CSV', extensions: ['csv'] }],
  });
  if (res.canceled || !res.filePath) return false;
  fs.writeFileSync(res.filePath, content, 'utf8');
  return res.filePath;
});

ipcMain.handle('shell:openExternal', (_e, url) => {
  if (/^https:\/\//.test(url)) shell.openExternal(url);
  return true;
});

// ---------------------------------------------------------------- Ciclo de vida
if (process.env.SNAP_DIR) app.setPath('userData', path.join(process.env.SNAP_DIR, 'profile'));
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
  app.whenReady().then(createWindow);
  app.on('will-quit', () => {
    globalShortcut.unregisterAll();
    rep.halted = true;
    if (native && raw.mode) native.unregisterRawMouse();
  });
  app.on('window-all-closed', () => app.quit());
}

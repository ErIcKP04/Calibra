const { contextBridge, ipcRenderer } = require('electron');

function on(channel) {
  return (cb) => {
    const handler = (_e, payload) => cb(payload);
    ipcRenderer.on(channel, handler);
    return () => ipcRenderer.removeListener(channel, handler);
  };
}

contextBridge.exposeInMainWorld('api', {
  info: () => ipcRenderer.invoke('app:info'),
  loadSettings: () => ipcRenderer.invoke('store:get'),
  saveSettings: (data) => ipcRenderer.invoke('store:set', data),
  applyHotkeys: (hotkeys, autoInput) => ipcRenderer.invoke('hotkeys:apply', { hotkeys, autoInput }),
  turn: (opts) => ipcRenderer.invoke('repeater:turn', opts),
  stop: () => ipcRenderer.invoke('repeater:stop'),
  jog: (dir) => ipcRenderer.invoke('repeater:jog', dir),
  rawStart: (mode) => ipcRenderer.invoke('raw:start', mode),
  rawStop: () => ipcRenderer.invoke('raw:stop'),
  copy: (text) => ipcRenderer.invoke('clipboard:write', text),
  saveText: (content, defaultName) => ipcRenderer.invoke('file:saveText', { content, defaultName }),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  onHotkey: on('hotkey'),
  onRepeaterState: on('repeater:state'),
  onRawUpdate: on('raw:update'),
});

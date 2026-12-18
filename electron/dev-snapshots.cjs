// Só para desenvolvimento: abre cada página, salva capturas de tela e fecha.
// Uso: defina a variável de ambiente SNAP_DIR=<pasta> e rode o app.
const { app } = require('electron');
const fs = require('fs');
const path = require('path');

module.exports = async function runSnapshots(win, dir) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  win.webContents.on('console-message', (e) => console.log('[renderer]', e.level, e.message));
  await new Promise((r) => win.webContents.once('did-finish-load', r));
  await wait(1200);
  const shot = async (name) => {
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(dir, name + '.png'), img.toPNG());
  };
  const js = (code) => win.webContents.executeJavaScript(code).catch((e) => console.error(e));
  await shot('0-welcome');
  await js(`[...document.querySelectorAll('.modal footer .btn.primary')].forEach(b=>b.click())`);
  const pages = ['Converter', 'Medir', 'Giro automático', 'Guia', 'Ajustes'];
  for (let i = 0; i < pages.length; i++) {
    await js(`[...document.querySelectorAll('.nav-item')].find(b=>b.textContent.includes(${JSON.stringify(pages[i])})).click()`);
    await wait(700);
    await shot(`${i + 1}-${pages[i].replace(/\W+/g, '_')}`);
  }
  const rawTest = await js(`(async()=>{const a=await window.api.rawStart('record'); await new Promise(r=>setTimeout(r,300)); const b=await window.api.rawStop(); return {a,b};})()`);
  console.log('RAW_TEST', JSON.stringify(rawTest));
  const errors = await js(`window.__errors || []`);
  console.log('SNAP_DONE', JSON.stringify(errors));
  app.quit();
};

// 第七天补充验证：设置无效瓦片地址，验证地图降级提示与页面不崩溃
const { app, BrowserWindow, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { db } = require('../src/main/db/connection');
const { initSampleData } = require('../src/providers/sampleDataProvider');
const { registerIpcHandlers } = require('../src/main/ipc');

const outDir = path.join(__dirname, '..', 'shots');
const logFile = path.join(outDir, 'day7-tileerror.log');
const indexHtml = path.join(__dirname, '..', 'src', 'renderer', 'dist', 'index.html');
const preloadPath = path.join(__dirname, '..', 'src', 'preload', 'preload.js');
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function log(...args) {
  const line = args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
  console.log(line);
  fs.mkdirSync(outDir, { recursive: true });
  fs.appendFileSync(logFile, line + '\n');
}

async function main() {
  await app.whenReady();
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(permission !== 'geolocation');
  });
  initSampleData(db);
  registerIpcHandlers();

  // 无效瓦片地址 → 触发 tileerror
  process.env.MAP_TILE_URL = 'https://invalid.example.invalid/{z}/{x}/{y}.png';

  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    show: true,
    webPreferences: { preload: preloadPath, contextIsolation: true, nodeIntegration: false },
  });

  await win.loadURL('file://' + indexHtml + '#/');
  await delay(6000);

  const fallback = await win.webContents.executeJavaScript(
    `(function(){ var el = document.querySelector('.map-fallback'); return el ? el.textContent : null; })()`
  );
  const hasList = await win.webContents.executeJavaScript(
    `(function(){ return document.querySelectorAll('.list-item').length; })()`
  );
  log('地图降级提示:', fallback);
  log('页面列表条目数:', hasList);

  const img = await win.webContents.capturePage();
  fs.writeFileSync(path.join(outDir, '13-map-fallback.png'), img.toPNG());
  log('saved 13-map-fallback.png');

  app.quit();
}

main().catch((e) => {
  log('ERROR:', e && e.message ? e.message : e);
  app.quit();
});

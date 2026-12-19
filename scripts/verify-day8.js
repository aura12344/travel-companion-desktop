// 第八天验证脚本：抓取六页截图，确认视觉规范统一后渲染正常
const { app, BrowserWindow, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { db } = require('../src/main/db/connection');
const { initSampleData } = require('../src/providers/sampleDataProvider');
const { registerIpcHandlers } = require('../src/main/ipc');

const outDir = path.join(__dirname, '..', 'shots');
const logFile = path.join(outDir, 'day8-verify.log');
const indexHtml = path.join(__dirname, '..', 'src', 'renderer', 'dist', 'index.html');
const preloadPath = path.join(__dirname, '..', 'src', 'preload', 'preload.js');
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function log(...args) {
  const line = args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
  console.log(line);
  fs.mkdirSync(outDir, { recursive: true });
  fs.appendFileSync(logFile, line + '\n');
}

async function capture(win, name) {
  const img = await win.webContents.capturePage();
  const file = path.join(outDir, `${name}.png`);
  fs.writeFileSync(file, img.toPNG());
  log('saved:', file);
}

async function main() {
  await app.whenReady();
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(permission !== 'geolocation');
  });
  initSampleData(db);
  registerIpcHandlers();
  fs.mkdirSync(outDir, { recursive: true });

  const win = new BrowserWindow({
    width: 1100,
    height: 800,
    show: true,
    webPreferences: { preload: preloadPath, contextIsolation: true, nodeIntegration: false },
  });
  win.webContents.on('render-process-gone', (_e, d) => log('RENDER GONE:', d.reason));

  const base = 'file://' + indexHtml;
  const pages = [
    ['#/', '20-home'],
    ['#/destination/1', '21-destination'],
    ['#/attraction/1', '22-attraction'],
    ['#/itinerary?destinationId=1', '23-itinerary'],
    ['#/favorites', '24-favorites'],
    ['#/review?targetType=attraction&targetId=1', '25-review'],
  ];
  for (const [hash, name] of pages) {
    log('---', hash, '---');
    await win.loadURL(base + hash);
    await delay(2500);
    await capture(win, name);
  }

  log('DONE');
  app.quit();
}

main().catch((e) => {
  log('ERROR:', e && e.message ? e.message : e, e && e.stack ? e.stack : '');
  app.quit();
});

// 临时验证脚本：启动 Electron 加载构建产物，抓取三个页面截图（仅用于联调验证）
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const { db } = require('../src/main/db/connection');
const { initSampleData } = require('../src/providers/sampleDataProvider');
const { registerIpcHandlers } = require('../src/main/ipc');

const outDir = path.join(__dirname, '..', 'shots');
const indexHtml = path.join(__dirname, '..', 'src', 'renderer', 'dist', 'index.html');
const preloadPath = path.join(__dirname, '..', 'src', 'preload', 'preload.js');

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function capture(win, name) {
  const img = await win.webContents.capturePage();
  const file = path.join(outDir, `${name}.png`);
  fs.writeFileSync(file, img.toPNG());
  console.log('saved:', file);
}

async function main() {
  await app.whenReady();
  initSampleData(db);
  registerIpcHandlers();
  fs.mkdirSync(outDir, { recursive: true });

  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    show: true,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const base = 'file://' + indexHtml;

  await win.loadURL(base + '#/');
  await delay(12000);
  await capture(win, '1-home');

  await win.webContents.executeJavaScript('window.location.hash = "#/destination/1"');
  await delay(2000);
  await capture(win, '2-destination');

  await win.webContents.executeJavaScript('window.scrollTo(0, document.body.scrollHeight)');
  await delay(800);
  await capture(win, '2b-destination-scrolled');

  await win.webContents.executeJavaScript('window.location.hash = "#/attraction/1"');
  await delay(2000);
  await capture(win, '3-attraction');

  app.quit();
}

main().catch((e) => {
  console.error('ERROR:', e && e.message ? e.message : e);
  app.quit();
});

// 第七天验证脚本：验证导航 URI 拼接，并抓取地图相关页面截图
const { app, BrowserWindow, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { db } = require('../src/main/db/connection');
const { initSampleData } = require('../src/providers/sampleDataProvider');
const { registerIpcHandlers } = require('../src/main/ipc');

const outDir = path.join(__dirname, '..', 'shots');
const logFile = path.join(outDir, 'day7-verify.log');
const indexHtml = path.join(__dirname, '..', 'src', 'renderer', 'dist', 'index.html');
const preloadPath = path.join(__dirname, '..', 'src', 'preload', 'preload.js');
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function log(...args) {
  const line = args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
  console.log(line);
  fs.mkdirSync(outDir, { recursive: true });
  fs.appendFileSync(logFile, line + '\n');
}

function loadNav(provider) {
  if (provider) process.env.NAVIGATION_PROVIDER = provider;
  delete require.cache[require.resolve('../src/providers/navigationProvider')];
  return require('../src/providers/navigationProvider');
}

async function capture(win, name) {
  const img = await win.webContents.capturePage();
  const file = path.join(outDir, `${name}.png`);
  fs.writeFileSync(file, img.toPNG());
  log('saved:', file);
}

async function main() {
  await app.whenReady();
  // 桌面演示用权限策略：拒绝定位，快速触发降级到默认城市（便于离线/无定位验证）
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(permission !== 'geolocation');
  });
  initSampleData(db);
  registerIpcHandlers();
  fs.mkdirSync(outDir, { recursive: true });

  log('=== 导航 URI 拼接 ===');
  const origin = { lng: 114.3055, lat: 30.5928, name: '当前位置' };
  const target = { lng: 114.3031, lat: 30.5489, name: '黄鹤楼' };
  log('amap:', loadNav('amap').buildNavigationUrl(origin, target, 'driving'));
  log('baidu:', loadNav('baidu').buildNavigationUrl(origin, target, 'walking'));
  log('qq:', loadNav('qq').buildNavigationUrl(origin, target, 'transit'));
  const amap = loadNav('amap');
  try { amap.buildNavigationUrl(null, target, 'driving'); } catch (e) { log('缺起点 =>', e.code, e.message); }
  try { amap.buildNavigationUrl(origin, { name: '黄鹤楼' }, 'driving'); } catch (e) { log('缺终点坐标 =>', e.code, e.message); }

  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    show: true,
    webPreferences: { preload: preloadPath, contextIsolation: true, nodeIntegration: false },
  });
  win.webContents.on('render-process-gone', (_e, details) => log('RENDER GONE:', details.reason));
  win.webContents.on('console-message', (_e, level, message) => {
    if (level >= 2) log('CONSOLE:', message);
  });

  const base = 'file://' + indexHtml;

  log('--- 首页 ---');
  await win.loadURL(base + '#/');
  await delay(3000);
  await capture(win, '10-home-map');

  log('--- 目的地详情 ---');
  await win.loadURL(base + '#/destination/1');
  await delay(3000);
  await capture(win, '11-destination-map');

  log('--- 景点详情 ---');
  await win.loadURL(base + '#/attraction/1');
  await delay(3000);
  await capture(win, '12-attraction-map');

  log('DONE');
  app.quit();
}

main().catch((e) => {
  log('ERROR:', e && e.message ? e.message : e, e && e.stack ? e.stack : '');
  app.quit();
});

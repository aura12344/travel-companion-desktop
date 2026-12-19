// 第九天验证脚本：验证行程 items 坐标回填 + 攻略页路线地图渲染
const { app, BrowserWindow, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { db } = require('../src/main/db/connection');
const { initSampleData } = require('../src/providers/sampleDataProvider');
const { registerIpcHandlers } = require('../src/main/ipc');
const itineraryService = require('../src/services/itineraryService');

const outDir = path.join(__dirname, '..', 'shots');
const logFile = path.join(outDir, 'day9-verify.log');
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
  fs.mkdirSync(outDir, { recursive: true });

  // 后端：生成 2 天行程，验证 items 已回填坐标
  const res = await itineraryService.generateItinerary({
    destinationId: 1,
    date: '2026-12-20',
    days: 2,
    budgetTier: '中',
    preference: ['自然风光', '人文历史'],
  });
  log('生成 code:', res.code, 'source:', res.data && res.data.source);
  const days = res.data && res.data.content && res.data.content.days;
  if (days) {
    days.forEach((d) => {
      (d.items || []).forEach((it) => {
        log('  节点:', it.name, '| id:', it.id, '| lng:', it.lng, '| lat:', it.lat);
      });
    });
  }

  const win = new BrowserWindow({
    width: 1100,
    height: 900,
    show: true,
    webPreferences: { preload: preloadPath, contextIsolation: true, nodeIntegration: false },
  });
  win.webContents.on('render-process-gone', (_e, d) => log('RENDER GONE:', d.reason));

  await win.loadURL('file://' + indexHtml + '#/itinerary?destinationId=1');
  await delay(2500);

  // 驱动表单：设置日期 + 天数，点击生成
  await win.webContents.executeJavaScript(`
    (function () {
      function setNative(el, value) {
        const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
        const desc = Object.getOwnPropertyDescriptor(proto, 'value');
        desc.set.call(el, value);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const dateInput = document.querySelector('input[type="date"]');
      setNative(dateInput, '2026-12-21');
      const selects = document.querySelectorAll('select');
      setNative(selects[2], '2'); // 行程天数
      document.querySelector('button[type="submit"]').click();
    })()
  `);
  await delay(3500);

  // 检查路线节点与连线是否渲染
  const routeInfo = await win.webContents.executeJavaScript(`
    (function () {
      const nodes = document.querySelectorAll('.map-route-node');
      const line = document.querySelectorAll('.leaflet-overlay-pane path');
      return { nodes: nodes.length, linePaths: line.length };
    })()
  `);
  log('地图路线节点数:', routeInfo.nodes, '连线路径数:', routeInfo.linePaths);

  const img = await win.webContents.capturePage();
  fs.writeFileSync(path.join(outDir, '30-itinerary-route.png'), img.toPNG());
  log('saved 30-itinerary-route.png');

  app.quit();
}

main().catch((e) => {
  log('ERROR:', e && e.message ? e.message : e, e && e.stack ? e.stack : '');
  app.quit();
});

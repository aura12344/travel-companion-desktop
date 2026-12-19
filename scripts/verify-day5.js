// 第五天验证脚本：验证 AI 未配置→本地模板兜底路径、校验分支、攻略入库/列表/删除，并抓取行程页截图
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const { db } = require('../src/main/db/connection');
const { initSampleData } = require('../src/providers/sampleDataProvider');
const { registerIpcHandlers } = require('../src/main/ipc');
const itineraryService = require('../src/services/itineraryService');
const aiProvider = require('../src/providers/aiProvider');

const outDir = path.join(__dirname, '..', 'shots');
const logFile = path.join(outDir, 'day5-verify.log');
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
  initSampleData(db);
  registerIpcHandlers();
  fs.mkdirSync(outDir, { recursive: true });

  log('=== AI 适配层状态 ===');
  log('isAvailable:', aiProvider.isAvailable());

  log('=== generateItinerary（AI 未配置，应走本地模板兜底）===');
  const res = await itineraryService.generateItinerary({
    destinationId: 1,
    date: '2026-12-10',
    days: 2,
    budgetTier: '中',
    preference: ['自然风光', '人文历史'],
  });
  log('code:', res.code);
  log('source:', res.data && res.data.source);
  log('fallbackNotice:', res.data && res.data.fallbackNotice);
  log('destinationName:', res.data && res.data.destinationName);
  log('days(内容天数):', res.data && res.data.content && res.data.content.days && res.data.content.days.length);
  log('第1天标题:', res.data && res.data.content && res.data.content.days && res.data.content.days[0] && res.data.content.days[0].title);

  log('=== 校验分支 ===');
  const noDest = await itineraryService.generateItinerary({ date: '2026-12-10', days: 2 });
  log('无目的地 =>', noDest.code, noDest.message);
  const noDate = await itineraryService.generateItinerary({ destinationId: 1, days: 2 });
  log('无日期 =>', noDate.code, noDate.message);
  const badDays = await itineraryService.generateItinerary({ destinationId: 1, date: '2026-12-10', days: 6 });
  log('天数越界 =>', badDays.code, badDays.message);
  const noDestExist = await itineraryService.generateItinerary({ destinationId: 9999, date: '2026-12-10', days: 2 });
  log('目的地不存在 =>', noDestExist.code, noDestExist.message);

  log('=== 列表 / 删除 ===');
  const list = await itineraryService.getMyItineraries();
  log('当前攻略条数:', list.data.list.length);
  const tmp = await itineraryService.generateItinerary({ destinationId: 2, date: '2026-12-13', days: 1 });
  const rm = await itineraryService.removeItinerary(tmp.data.id);
  log('删除临时攻略 =>', JSON.stringify(rm.data));
  const list2 = await itineraryService.getMyItineraries();
  log('删除后条数:', list2.data.list.length);

  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    show: true,
    webPreferences: { preload: preloadPath, contextIsolation: true, nodeIntegration: false },
  });

  await win.loadURL('file://' + indexHtml + '#/itinerary?destinationId=1');
  await delay(2500);
  await capture(win, '4-itinerary');

  await win.webContents.executeJavaScript('window.scrollTo(0, document.body.scrollHeight)');
  await delay(800);
  await capture(win, '5-itinerary-list');

  console.log('=== 前端 IPC 生成（触发 UI 兜底路径）===');
  log('=== 前端 IPC 生成（触发 UI 兜底路径）===');
  const ipcRes = await win.webContents.executeJavaScript(
    `(async () => {
       const r = await window.electronAPI.createItinerary({ destinationId: '1', date: '2026-12-15', days: 2, budgetTier: '高', preference: ['美食街区'] });
       return { code: r.code, source: r.data && r.data.source, fallback: r.data && r.data.fallbackNotice, days: r.data && r.data.content && r.data.content.days && r.data.content.days.length };
     })()`
  );
  log('IPC createItinerary:', JSON.stringify(ipcRes));

  app.quit();
}

main().catch((e) => {
  log('ERROR:', e && e.message ? e.message : e);
  app.quit();
});

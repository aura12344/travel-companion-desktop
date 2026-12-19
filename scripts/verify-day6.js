// 第六天验证脚本：验证评价提交/校验、口碑归纳（不足/降级）、收藏增删查/去重，并抓取相关页面截图
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const { db } = require('../src/main/db/connection');
const { initSampleData } = require('../src/providers/sampleDataProvider');
const { registerIpcHandlers } = require('../src/main/ipc');
const reviewService = require('../src/services/reviewService');
const favoriteService = require('../src/services/favoriteService');
const aiProvider = require('../src/providers/aiProvider');

const outDir = path.join(__dirname, '..', 'shots');
const logFile = path.join(outDir, 'day6-verify.log');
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

  log('=== AI 适配层 ===');
  log('isAvailable:', aiProvider.isAvailable());

  log('=== createReview 校验分支 ===');
  const badType = await reviewService.createReview({ targetType: 'xxx', targetId: 1, rating: 5, content: '不错不错，值得去' });
  log('非法 targetType =>', badType.code, badType.message);
  const noTarget = await reviewService.createReview({ targetType: 'attraction', targetId: 9999, rating: 5, content: '不错不错，值得去' });
  log('目标不存在 =>', noTarget.code, noTarget.message);
  const badRating = await reviewService.createReview({ targetType: 'attraction', targetId: 1, rating: 6, content: '不错不错，值得去' });
  log('评分越界 =>', badRating.code, badRating.message);
  const emptyContent = await reviewService.createReview({ targetType: 'attraction', targetId: 1, rating: 5, content: '' });
  log('内容为空 =>', emptyContent.code, emptyContent.message);
  const shortContent = await reviewService.createReview({ targetType: 'attraction', targetId: 1, rating: 5, content: '好' });
  log('内容过短 =>', shortContent.code, shortContent.message);

  log('=== getReviewSummary（评价不足 3 条）===');
  const sumBefore = await reviewService.getReviewSummary('destination', 1);
  log('averageRating:', sumBefore.data.averageRating, 'notice:', sumBefore.data.summaryNotice, 'goodTags:', JSON.stringify(sumBefore.data.goodTags));

  log('=== createReview 正常提交（destination 1，凑满 3 条）===');
  const created = await reviewService.createReview({
    targetType: 'destination',
    targetId: 1,
    rating: 5,
    content: '风景优美，行程安排合理，值得再来一次',
    travelDate: '2026-12-06',
    periodTag: '旺季',
  });
  log('提交结果 code:', created.code, 'source:', created.data && created.data.source, 'id:', created.data && created.data.id);

  log('=== getReviewSummary（≥3 条但 AI 不可用）===');
  const sumAfter = await reviewService.getReviewSummary('destination', 1);
  log('averageRating:', sumAfter.data.averageRating, 'notice:', sumAfter.data.summaryNotice, 'goodTags:', JSON.stringify(sumAfter.data.goodTags));

  log('=== 收藏增删查 / 去重 ===');
  const fav1 = await favoriteService.addFavorite({ targetType: 'destination', targetId: 1 });
  log('收藏目的地1 =>', fav1.code, 'id:', fav1.data && fav1.data.id);
  const fav1dup = await favoriteService.addFavorite({ targetType: 'destination', targetId: 1 });
  log('重复收藏 =>', fav1dup.code, 'id:', fav1dup.data && fav1dup.data.id, '（应与上一条相同）');
  const fav2 = await favoriteService.addFavorite({ targetType: 'attraction', targetId: 1 });
  log('收藏景点1 =>', fav2.code, 'id:', fav2.data && fav2.data.id);
  const favBad = await favoriteService.addFavorite({ targetType: 'destination', targetId: 9999 });
  log('收藏不存在目标 =>', favBad.code, favBad.message);

  const favList = await favoriteService.getMyFavorites(114.3055, 30.5928);
  log('收藏列表条数:', favList.data.list.length);
  log('列表样例:', JSON.stringify(favList.data.list.map((f) => ({ name: f.name, type: f.targetType, distanceKm: f.distanceKm }))));

  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    show: true,
    webPreferences: { preload: preloadPath, contextIsolation: true, nodeIntegration: false },
  });
  await win.loadURL('file://' + indexHtml + '#/destination/1');
  await delay(2500);
  await capture(win, '6-destination');

  await win.webContents.executeJavaScript('window.location.hash = "#/attraction/1"');
  await delay(2500);
  await capture(win, '7-attraction');

  await win.webContents.executeJavaScript('window.location.hash = "#/review?targetType=attraction&targetId=1"');
  await delay(2000);
  await capture(win, '8-review-submit');

  await win.webContents.executeJavaScript('window.location.hash = "#/favorites"');
  await delay(2000);
  await capture(win, '9-favorites');

  log('=== 取消收藏（清理测试收藏）===');
  const favList2 = await favoriteService.getMyFavorites();
  for (const f of favList2.data.list) {
    const r = await favoriteService.removeFavorite(f.id);
    log('移除收藏 id', f.id, '=>', JSON.stringify(r.data));
  }
  log('清理后收藏条数:', (await favoriteService.getMyFavorites()).data.list.length);

  log('=== 清理测试 UGC 评价 ===');
  if (created.data && created.data.id) {
    db.prepare('DELETE FROM reviews WHERE id = ?').run(created.data.id);
    log('已删除测试评价 id', created.data.id);
  }

  app.quit();
}

main().catch((e) => {
  log('ERROR:', e && e.message ? e.message : e);
  app.quit();
});

// 验证脚本：初始化数据库 → 写入种子数据 → 打印统计与附近目的地
// 运行方式：node scripts/check-data.js（在项目根目录执行）
const { db, close } = require('../src/main/db/connection');
const { initSampleData } = require('../src/providers/sampleDataProvider');
const destinationRepo = require('../src/repositories/destinationRepository');

function count(table) {
  return db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c;
}

// 初始化并写入种子数据（幂等）
initSampleData(db);

console.log('=== 数据统计 ===');
console.log('目的地数量:', count('destinations'));
console.log('景点数量:', count('attractions'));
console.log('出行建议数量:', count('best_time_tips'));
console.log('评价数量:', count('reviews'));

console.log('\n=== 武汉 100km 内附近目的地 ===');
const nearby = destinationRepo.findNearby(114.3055, 30.5928, 100);
for (const d of nearby) {
  console.log(`- ${d.name}（${d.region}）距离 ${d.distanceKm} km`);
}

close();

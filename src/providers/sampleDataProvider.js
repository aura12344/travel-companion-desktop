// 示例数据提供层（sampleDataProvider）
// 注意：以下内置数据均为课程演示用途的演示数据，非真实用户反馈。
// initSampleData 仅当 destinations 表为空时写入；对已存在数据执行空缺字段补齐，保证幂等。
// 种子数据只由主进程数据库初始化时写入，不写进前端代码。

module.exports = { initSampleData };

const destinations = [
  {
    name: '武汉',
    region: '湖北',
    description: '江城武汉，两江交汇，人文与自然兼备的周边游首选。',
    suggestedDays: 2,
    bestSeason: '春秋',
    longitude: 114.3055,
    latitude: 30.5928,
    attractions: [
      { name: '东湖', category: '自然风光', description: '城中大湖，环湖绿道适合骑行散步。', suggestedDuration: '3 小时', rating: 4.7, longitude: 114.4156, latitude: 30.5535, ticketInfo: '免费', openHours: '全天开放', bestSeason: '春秋' },
      { name: '黄鹤楼', category: '人文历史', description: '江南名楼，登楼可眺望长江。', suggestedDuration: '1.5 小时', rating: 4.5, longitude: 114.3031, latitude: 30.5489, ticketInfo: '70 元', openHours: '08:00-18:00', bestSeason: '春秋' },
      { name: '湖北省博物馆', category: '人文历史', description: '越王勾践剑与曾侯乙编钟所在地。', suggestedDuration: '2.5 小时', rating: 4.8, longitude: 114.374, latitude: 30.563, ticketInfo: '免费（需预约）', openHours: '09:00-17:00（周一闭馆）', bestSeason: '四季皆宜' },
      { name: '户部巷', category: '美食街区', description: '老字号小吃聚集地。', suggestedDuration: '1 小时', rating: 4.2, longitude: 114.3045, latitude: 30.546, ticketInfo: '免费', openHours: '全天开放', bestSeason: '四季皆宜' },
    ],
    tips: [
      { seasonOrMonth: '春秋', climate: '气候温和，适合户外活动', crowdLevel: '中', riskTip: '春季多雨，注意天气变化', avoidTip: '避开五一、十一高峰出行' },
      { seasonOrMonth: '夏季', climate: '炎热多雨，体感闷热', crowdLevel: '高', riskTip: '注意防暑降温补水', avoidTip: '避免正午长时间户外暴晒' },
    ],
    destinationReviews: [
      { userNickname: '山间旅人', rating: 5, content: '武汉两日游很充实，东湖骑行加黄鹤楼看夜景，安排得刚刚好。', travelDate: '2026-10-03', periodTag: '节假日', likeCount: 12 },
      { userNickname: '小城闲逛', rating: 4, content: '秋天来的，天气舒服，就是户部巷人有点多。', travelDate: '2026-10-15', periodTag: '旺季', likeCount: 5 },
    ],
    attractionReviews: {
      东湖: [
        { userNickname: '骑行爱好者', rating: 5, content: '环湖绿道很赞，租个车慢慢骑，一下午就过去了。', travelDate: '2026-10-03', periodTag: '节假日', likeCount: 15 },
        { userNickname: '湖边散步', rating: 4, content: '风景很美，就是周末人比较多，建议工作日去。', travelDate: '2026-09-20', periodTag: '旺季', likeCount: 6 },
      ],
      黄鹤楼: [
        { userNickname: '登高望远', rating: 4, content: '楼上看长江视野很好，门票略贵，但值得打卡。', travelDate: '2026-10-04', periodTag: '节假日', likeCount: 10 },
        { userNickname: '文艺青年', rating: 5, content: '夕阳下特别出片，诗词意境拉满。', travelDate: '2026-05-18', periodTag: '旺季', likeCount: 7 },
      ],
    },
  },
  {
    name: '宜昌',
    region: '湖北',
    description: '三峡门户，山水壮美，适合观坝与画廊游览。',
    suggestedDays: 2,
    bestSeason: '春夏',
    longitude: 111.2865,
    latitude: 30.6916,
    attractions: [
      { name: '三峡大坝', category: '人文历史', description: '世界级水利工程，可近距离观坝。', suggestedDuration: '2 小时', rating: 4.6, longitude: 111.015, latitude: 30.825, ticketInfo: '免费（观景区需预约）', openHours: '08:00-17:30', bestSeason: '春秋' },
      { name: '清江画廊', category: '自然风光', description: '清江山水如画，适合游船观景。', suggestedDuration: '3 小时', rating: 4.7, longitude: 111.3, latitude: 30.45, ticketInfo: '130 元', openHours: '08:00-16:30', bestSeason: '春夏' },
      { name: '滨江公园', category: '休闲娱乐', description: '江边休闲步道，适合散步。', suggestedDuration: '1 小时', rating: 4.0, longitude: 111.29, latitude: 30.7, ticketInfo: '免费', openHours: '全天开放', bestSeason: '四季皆宜' },
    ],
    tips: [
      { seasonOrMonth: '春夏', climate: '湿润多雨，山色青翠', crowdLevel: '中', riskTip: '山区注意防滑', avoidTip: '雨季注意三峡周边道路状况' },
      { seasonOrMonth: '秋冬', climate: '凉爽干燥', crowdLevel: '低', riskTip: '早晚温差大', avoidTip: '避开寒潮天气出行' },
    ],
    destinationReviews: [
      { userNickname: '峡谷风', rating: 5, content: '三峡大坝很震撼，清江画廊景色绝了，两天刚好。', travelDate: '2026-08-20', periodTag: '旺季', likeCount: 9 },
      { userNickname: '慢游者', rating: 4, content: '夏天山里凉快，就是路程有点赶，建议早点出发。', travelDate: '2026-07-12', periodTag: '旺季', likeCount: 3 },
    ],
    attractionReviews: {
      三峡大坝: [
        { userNickname: '工程迷', rating: 5, content: '亲眼看到大坝很震撼，讲解也清楚，科普感十足。', travelDate: '2026-08-21', periodTag: '旺季', likeCount: 11 },
        { userNickname: '带娃出行', rating: 4, content: '适合带孩子来涨知识，就是夏天户外有点晒。', travelDate: '2026-07-30', periodTag: '旺季', likeCount: 5 },
      ],
    },
  },
  {
    name: '咸宁',
    region: '湖北',
    description: '温泉与山林之城，秋冬泡汤、夏季避暑皆宜。',
    suggestedDays: 2,
    bestSeason: '秋冬',
    longitude: 114.322,
    latitude: 29.841,
    attractions: [
      { name: '九宫山', category: '自然风光', description: '避暑胜地，山间空气清新。', suggestedDuration: '3 小时', rating: 4.4, longitude: 114.65, latitude: 29.42, ticketInfo: '70 元', openHours: '08:00-17:00', bestSeason: '夏季' },
      { name: '咸宁温泉', category: '休闲娱乐', description: '温泉度假，秋冬泡汤热门。', suggestedDuration: '2 小时', rating: 4.3, longitude: 114.35, latitude: 29.85, ticketInfo: '128 元', openHours: '10:00-22:00', bestSeason: '秋冬' },
      { name: '隐水洞', category: '自然风光', description: '喀斯特溶洞，冬暖夏凉。', suggestedDuration: '1.5 小时', rating: 4.5, longitude: 114.55, latitude: 29.7, ticketInfo: '90 元', openHours: '08:30-17:00', bestSeason: '四季皆宜' },
    ],
    tips: [
      { seasonOrMonth: '秋冬', climate: '温润，适合泡温泉', crowdLevel: '中', riskTip: '泡温泉注意自身身体状况', avoidTip: '节假日温泉人多需提前预约' },
      { seasonOrMonth: '夏季', climate: '凉爽宜人，适合避暑', crowdLevel: '中', riskTip: '山区注意防蚊虫', avoidTip: '暴雨天气避免进山' },
    ],
    destinationReviews: [
      { userNickname: '泡汤达人', rating: 5, content: '冬天泡温泉太舒服了，隐水洞也值得一去。', travelDate: '2026-12-01', periodTag: '旺季', likeCount: 8 },
      { userNickname: '周末出发', rating: 4, content: '九宫山避暑不错，就是山路弯多，自驾要小心。', travelDate: '2026-08-08', periodTag: '旺季', likeCount: 4 },
    ],
    attractionReviews: {
      咸宁温泉: [
        { userNickname: '养生达人', rating: 5, content: '水质很好，泡完浑身轻松，冬天首选。', travelDate: '2026-12-02', periodTag: '旺季', likeCount: 9 },
        { userNickname: '说走就走', rating: 4, content: '环境不错，就是节假日人太多，最好提前预约。', travelDate: '2026-01-15', periodTag: '节假日', likeCount: 3 },
      ],
    },
  },
];

function initSampleData(db) {
  const count = db.prepare('SELECT COUNT(*) AS c FROM destinations').get().c;
  if (count === 0) {
    insertAll(db);
  }
  // 幂等：对已存在数据补齐空缺的示例字段
  backfillAttractionFields(db);
}

function insertAll(db) {
  const insertDestination = db.prepare(`
    INSERT INTO destinations
      (name, region, description, suggested_days, best_season, longitude, latitude, created_at)
    VALUES
      (@name, @region, @description, @suggestedDays, @bestSeason, @longitude, @latitude, @createdAt)
  `);
  const insertAttraction = db.prepare(`
    INSERT INTO attractions
      (destination_id, name, category, description, suggested_duration, best_season, ticket_info, open_hours, rating, sort_weight, longitude, latitude)
    VALUES
      (@destinationId, @name, @category, @description, @suggestedDuration, @bestSeason, @ticketInfo, @openHours, @rating, @sortWeight, @longitude, @latitude)
  `);
  const insertTip = db.prepare(`
    INSERT INTO best_time_tips
      (destination_id, season_or_month, climate, crowd_level, risk_tip, avoid_tip)
    VALUES
      (@destinationId, @seasonOrMonth, @climate, @crowdLevel, @riskTip, @avoidTip)
  `);
  const insertReview = db.prepare(`
    INSERT INTO reviews
      (target_type, target_id, user_nickname, rating, content, travel_date, period_tag, images, like_count, source, created_at)
    VALUES
      (@targetType, @targetId, @userNickname, @rating, @content, @travelDate, @periodTag, @images, @likeCount, @source, @createdAt)
  `);

  const writeReview = (targetType, targetId, r) => {
    insertReview.run({
      targetType,
      targetId,
      userNickname: r.userNickname,
      rating: r.rating,
      content: r.content,
      travelDate: r.travelDate,
      periodTag: r.periodTag,
      images: '[]',
      likeCount: r.likeCount,
      source: '示例',
      createdAt: new Date().toISOString(),
    });
  };

  const tx = db.transaction(() => {
    for (const d of destinations) {
      const destId = Number(
        insertDestination.run({
          name: d.name,
          region: d.region,
          description: d.description,
          suggestedDays: d.suggestedDays,
          bestSeason: d.bestSeason,
          longitude: d.longitude,
          latitude: d.latitude,
          createdAt: new Date().toISOString(),
        }).lastInsertRowid
      );

      d.attractions.forEach((a, i) => {
        insertAttraction.run({
          destinationId: destId,
          name: a.name,
          category: a.category,
          description: a.description,
          suggestedDuration: a.suggestedDuration,
          bestSeason: a.bestSeason,
          ticketInfo: a.ticketInfo,
          openHours: a.openHours,
          rating: a.rating,
          sortWeight: i + 1,
          longitude: a.longitude,
          latitude: a.latitude,
        });
      });

      d.tips.forEach((t) => {
        insertTip.run({
          destinationId: destId,
          seasonOrMonth: t.seasonOrMonth,
          climate: t.climate,
          crowdLevel: t.crowdLevel,
          riskTip: t.riskTip,
          avoidTip: t.avoidTip,
        });
      });

      d.destinationReviews.forEach((r) => writeReview('destination', destId, r));

      for (const [attractionName, reviews] of Object.entries(d.attractionReviews || {})) {
        const attractionId = Number(
          db
            .prepare('SELECT id FROM attractions WHERE name = ? AND destination_id = ?')
            .get(attractionName, destId).id
        );
        reviews.forEach((r) => writeReview('attraction', attractionId, r));
      }
    }
  });

  tx();
}

// 补齐已存在景点的空缺示例字段（ticket_info / open_hours / best_season），仅更新空值，保证幂等
function backfillAttractionFields(db) {
  const update = db.prepare(`
    UPDATE attractions
    SET ticket_info = @ticketInfo,
        open_hours = @openHours,
        best_season = @bestSeason
    WHERE name = @name
      AND destination_id = @destinationId
      AND (ticket_info IS NULL OR ticket_info = ''
           OR open_hours IS NULL OR open_hours = ''
           OR best_season IS NULL OR best_season = '')
  `);

  for (const d of destinations) {
    const dest = db.prepare('SELECT id FROM destinations WHERE name = ?').get(d.name);
    if (!dest) continue;
    for (const a of d.attractions) {
      update.run({
        ticketInfo: a.ticketInfo,
        openHours: a.openHours,
        bestSeason: a.bestSeason,
        name: a.name,
        destinationId: dest.id,
      });
    }
  }
}

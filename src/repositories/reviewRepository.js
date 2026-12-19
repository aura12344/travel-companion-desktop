// 评价数据访问层（reviewRepository）
const { db } = require('../main/db/connection');
const { toCamelCase } = require('./util');

class ReviewRepository {
  // 新增评价，返回新建评价完整对象
  create(payload) {
    const stmt = db.prepare(`
      INSERT INTO reviews
        (target_type, target_id, user_nickname, rating, content, travel_date, period_tag, images, like_count, source, created_at)
      VALUES
        (@targetType, @targetId, @userNickname, @rating, @content, @travelDate, @periodTag, @images, @likeCount, @source, @createdAt)
    `);
    const info = stmt.run({
      targetType: payload.targetType,
      targetId: payload.targetId,
      userNickname: payload.userNickname ?? null,
      rating: payload.rating ?? null,
      content: payload.content ?? null,
      travelDate: payload.travelDate ?? null,
      periodTag: payload.periodTag ?? null,
      images: payload.images ?? '[]',
      likeCount: payload.likeCount ?? 0,
      source: payload.source ?? '示例',
      createdAt: payload.createdAt ?? new Date().toISOString(),
    });
    return toCamelCase(
      db.prepare('SELECT * FROM reviews WHERE id = ?').get(info.lastInsertRowid)
    );
  }

  // 按 target_type + target_id 查询；sort=latest 按时间倒序，sort=rating 按评分倒序；period 可选过滤时段标签
  findByTarget(targetType, targetId, sort, period) {
    let sql = 'SELECT * FROM reviews WHERE target_type = ? AND target_id = ?';
    const params = [targetType, targetId];
    if (period) {
      sql += ' AND period_tag = ?';
      params.push(period);
    }
    if (sort === 'rating') {
      sql += ' ORDER BY rating DESC, created_at DESC';
    } else {
      sql += ' ORDER BY created_at DESC'; // latest 或默认
    }
    const rows = db.prepare(sql).all(...params);
    return rows.map(toCamelCase);
  }

  // 统计 averageRating（保留 1 位）、ratingDistribution（1–5 分各几条）、goodTags、badTips
  findSummary(targetType, targetId) {
    const rows = db
      .prepare('SELECT rating FROM reviews WHERE target_type = ? AND target_id = ?')
      .all(targetType, targetId);
    const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    if (rows.length === 0) {
      return { averageRating: 0, ratingDistribution, goodTags: [], badTips: [] };
    }
    let sum = 0;
    for (const r of rows) {
      const v = Number(r.rating);
      if (v >= 1 && v <= 5) ratingDistribution[v] += 1;
      sum += v;
    }
    const averageRating = Math.round((sum / rows.length) * 10) / 10;
    // goodTags / badTips 关键词归纳第三天接 AI，先留空
    return { averageRating, ratingDistribution, goodTags: [], badTips: [] };
  }
}

module.exports = new ReviewRepository();

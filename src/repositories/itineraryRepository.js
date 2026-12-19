// 攻略数据访问层（itineraryRepository）
const { db } = require('../main/db/connection');
const { toCamelCase } = require('./util');

// 读取行并把 content 从 JSON 文本解析回对象
function parseContent(row) {
  const item = toCamelCase(row);
  if (item && typeof item.content === 'string' && item.content) {
    try {
      item.content = JSON.parse(item.content);
    } catch (e) {
      // 解析失败保持原始字符串
    }
  }
  return item;
}

class ItineraryRepository {
  // 写入攻略，content 存 JSON 文本，source 记 AI/本地模板，返回新 id
  create(payload) {
    const content =
      typeof payload.content === 'string'
        ? payload.content
        : JSON.stringify(payload.content ?? null);
    const stmt = db.prepare(`
      INSERT INTO itineraries
        (destination_id, origin_lng, origin_lat, travel_date, holiday_tag, days, content, budget_tier, source, created_at)
      VALUES
        (@destinationId, @originLng, @originLat, @travelDate, @holidayTag, @days, @content, @budgetTier, @source, @createdAt)
    `);
    const info = stmt.run({
      destinationId: payload.destinationId,
      originLng: payload.originLng ?? null,
      originLat: payload.originLat ?? null,
      travelDate: payload.travelDate ?? null,
      holidayTag: payload.holidayTag ?? null,
      days: payload.days ?? null,
      content,
      budgetTier: payload.budgetTier ?? null,
      source: payload.source ?? '本地模板',
      createdAt: payload.createdAt ?? new Date().toISOString(),
    });
    return Number(info.lastInsertRowid);
  }

  // 按 id 读取并把 content 解析回对象（附带目的地名称）
  findById(id) {
    const row = db
      .prepare(
        `SELECT i.*, d.name AS destination_name
         FROM itineraries i
         LEFT JOIN destinations d ON d.id = i.destination_id
         WHERE i.id = ?`
      )
      .get(id);
    return parseContent(row);
  }

  // 按 created_at 倒序返回全部攻略（附带目的地名称）
  findAll() {
    const rows = db
      .prepare(
        `SELECT i.*, d.name AS destination_name
         FROM itineraries i
         LEFT JOIN destinations d ON d.id = i.destination_id
         ORDER BY i.created_at DESC`
      )
      .all();
    return rows.map(parseContent);
  }

  // 按 id 删除
  remove(id) {
    return db.prepare('DELETE FROM itineraries WHERE id = ?').run(id).changes;
  }
}

module.exports = new ItineraryRepository();

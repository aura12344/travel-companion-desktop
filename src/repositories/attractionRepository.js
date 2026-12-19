// 景点数据访问层（attractionRepository）
const { db } = require('../main/db/connection');
const { toCamelCase } = require('./util');
const { filterNearby } = require('../services/geo');

class AttractionRepository {
  // 新增景点，返回新 id
  create(payload) {
    const stmt = db.prepare(`
      INSERT INTO attractions
        (destination_id, name, category, description, suggested_duration, best_season, ticket_info, open_hours, rating, sort_weight, longitude, latitude)
      VALUES
        (@destinationId, @name, @category, @description, @suggestedDuration, @bestSeason, @ticketInfo, @openHours, @rating, @sortWeight, @longitude, @latitude)
    `);
    const info = stmt.run({
      destinationId: payload.destinationId,
      name: payload.name,
      category: payload.category ?? null,
      description: payload.description ?? null,
      suggestedDuration: payload.suggestedDuration ?? null,
      bestSeason: payload.bestSeason ?? null,
      ticketInfo: payload.ticketInfo ?? null,
      openHours: payload.openHours ?? null,
      rating: payload.rating ?? null,
      sortWeight: payload.sortWeight ?? null,
      longitude: payload.longitude ?? null,
      latitude: payload.latitude ?? null,
    });
    return Number(info.lastInsertRowid);
  }

  // 按 id 查景点（附带所属目的地名称），找不到返回 null
  findById(id) {
    const row = db
      .prepare(
        `SELECT a.*, d.name AS destination_name
         FROM attractions a
         LEFT JOIN destinations d ON d.id = a.destination_id
         WHERE a.id = ?`
      )
      .get(id);
    return toCamelCase(row);
  }

  // 按目的地查询景点，按 sort_weight 升序
  findByDestinationId(destinationId) {
    const rows = db
      .prepare('SELECT * FROM attractions WHERE destination_id = ? ORDER BY sort_weight ASC')
      .all(destinationId);
    return rows.map(toCamelCase);
  }

  // 附近景点，带 distanceKm 并按距离升序
  findNearby(lng, lat, radius) {
    const rows = db.prepare('SELECT * FROM attractions').all();
    return filterNearby(rows.map(toCamelCase), lng, lat, radius);
  }
}

module.exports = new AttractionRepository();

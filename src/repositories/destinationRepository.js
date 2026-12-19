// 目的地数据访问层（destinationRepository）
const { db } = require('../main/db/connection');
const { toCamelCase } = require('./util');
const { getDistanceKm, filterNearby } = require('../services/geo');

class DestinationRepository {
  // 新增目的地，返回新 id
  create(payload) {
    const stmt = db.prepare(`
      INSERT INTO destinations
        (name, region, description, suggested_days, best_season, peak_tip, climate_warning, longitude, latitude, created_at)
      VALUES
        (@name, @region, @description, @suggestedDays, @bestSeason, @peakTip, @climateWarning, @longitude, @latitude, @createdAt)
    `);
    const info = stmt.run({
      name: payload.name,
      region: payload.region ?? null,
      description: payload.description ?? null,
      suggestedDays: payload.suggestedDays ?? null,
      bestSeason: payload.bestSeason ?? null,
      peakTip: payload.peakTip ?? null,
      climateWarning: payload.climateWarning ?? null,
      longitude: payload.longitude ?? null,
      latitude: payload.latitude ?? null,
      createdAt: payload.createdAt ?? new Date().toISOString(),
    });
    return Number(info.lastInsertRowid);
  }

  // 按 id 查目的地，找不到返回 null
  findById(id) {
    const row = db.prepare('SELECT * FROM destinations WHERE id = ?').get(id);
    return toCamelCase(row);
  }

  // 按名称/地区模糊匹配；传入坐标时附带 distanceKm，否则不带
  search(keyword, lng, lat) {
    const rows = db
      .prepare('SELECT * FROM destinations WHERE name LIKE ? OR region LIKE ?')
      .all(`%${keyword}%`, `%${keyword}%`);
    const list = rows.map(toCamelCase);
    if (lng != null && lat != null) {
      return list.map((d) => ({
        ...d,
        distanceKm: getDistanceKm(lng, lat, d.longitude, d.latitude),
      }));
    }
    return list;
  }

  // 按半径过滤目的地，按距离升序，返回带 distanceKm
  findNearby(lng, lat, radius) {
    const rows = db.prepare('SELECT * FROM destinations').all();
    return filterNearby(rows.map(toCamelCase), lng, lat, radius);
  }
}

module.exports = new DestinationRepository();

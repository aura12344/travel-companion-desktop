// 收藏数据访问层（favoriteRepository）
const { db } = require('../main/db/connection');
const { toCamelCase } = require('./util');

class FavoriteRepository {
  // 新增收藏，避免同 target 重复收藏，返回收藏记录完整对象
  add(payload) {
    const existing = db
      .prepare('SELECT * FROM favorites WHERE target_type = ? AND target_id = ?')
      .get(payload.targetType, payload.targetId);
    if (existing) return toCamelCase(existing);
    const info = db
      .prepare('INSERT INTO favorites (target_type, target_id, created_at) VALUES (?, ?, ?)')
      .run(payload.targetType, payload.targetId, new Date().toISOString());
    return toCamelCase(
      db.prepare('SELECT * FROM favorites WHERE id = ?').get(info.lastInsertRowid)
    );
  }

  // 按收藏记录 id 删除，返回受影响行数
  remove(id) {
    return db.prepare('DELETE FROM favorites WHERE id = ?').run(id).changes;
  }

  // 返回当前全部收藏（用户标识第三天再接，先全局）
  findAll() {
    const rows = db.prepare('SELECT * FROM favorites ORDER BY created_at DESC').all();
    return rows.map(toCamelCase);
  }
}

module.exports = new FavoriteRepository();

// 出行时间建议数据访问层（bestTimeTipRepository）
const { db } = require('../main/db/connection');
const { toCamelCase } = require('./util');

class BestTimeTipRepository {
  // 按目的地查询全部出行时间建议
  findByDestinationId(destinationId) {
    const rows = db
      .prepare('SELECT * FROM best_time_tips WHERE destination_id = ?')
      .all(destinationId);
    return rows.map(toCamelCase);
  }
}

module.exports = new BestTimeTipRepository();

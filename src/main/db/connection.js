// 数据库连接与初始化模块
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

// 1. 解析数据库目录：
//    - 优先使用 DB_PATH 环境变量（可覆盖默认路径）
//    - 主进程运行时默认落在用户数据目录（app.getPath('userData')），避免写入只读安装目录
//    - 非 Electron 环境（如 node 直接跑脚本）回退到项目 data 目录
function resolveDbDir() {
  try {
    const electron = require('electron');
    if (electron && electron.app && typeof electron.app.getPath === 'function') {
      return electron.app.getPath('userData');
    }
  } catch (e) {
    // 忽略，走回退路径
  }
  return path.join(process.cwd(), 'data');
}

const dbPath = path.resolve(process.env.DB_PATH || path.join(resolveDbDir(), 'travel.db'));

// 确保数据库目录存在（目录不存在时自动创建）
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

// 2. 建立 better-sqlite3 单例连接
const db = new Database(dbPath);

// 连接建立后立即开启外键约束
db.pragma('foreign_keys = ON');

// 3. 读取并执行建表语句（CREATE TABLE IF NOT EXISTS，可重复执行）
const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schemaSql);

// 4. 导出 db 单例，并提供关闭连接的方法
module.exports = {
  db,
  close() {
    db.close();
  },
};

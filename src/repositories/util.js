// snake_case → camelCase 字段转换工具
function toCamel(str) {
  return str.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
}

// 将数据库行对象的所有 key 从 snake_case 转为 camelCase
function toCamelCase(row) {
  if (!row) return null;
  const out = {};
  for (const [key, value] of Object.entries(row)) {
    out[toCamel(key)] = value;
  }
  return out;
}

module.exports = { toCamelCase };

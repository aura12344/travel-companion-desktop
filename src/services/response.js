// 统一响应格式工具
function ok(data) {
  return { code: 0, message: 'ok', data };
}

function fail(err) {
  const message = err && err.message ? err.message : String(err);
  return { code: 1, message, data: null };
}

module.exports = { ok, fail };

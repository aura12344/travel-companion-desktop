// 收藏服务
// addFavorite / removeFavorite / getMyFavorites：收藏增删查，目标存在性校验与去重
const { ok, fail } = require('./response');
const favoriteRepo = require('../repositories/favoriteRepository');
const destinationRepo = require('../repositories/destinationRepository');
const attractionRepo = require('../repositories/attractionRepository');
const { getDistanceKm } = require('./geo');

const VALID_TARGET_TYPES = ['destination', 'attraction'];

function reject(message) {
  return { code: 1, message, data: null };
}

// 按类型与 id 解析目标；目标已删除返回 null
function resolveTarget(targetType, targetId) {
  if (targetType === 'destination') return destinationRepo.findById(targetId);
  if (targetType === 'attraction') return attractionRepo.findById(targetId);
  return null;
}

module.exports = {
  addFavorite(payload) {
    try {
      const p = payload || {};
      const targetType = p.targetType;
      const targetId = p.targetId;
      if (!VALID_TARGET_TYPES.includes(targetType)) return reject('收藏目标类型不合法');
      if (!targetId) return reject('收藏目标不存在');
      if (!resolveTarget(targetType, targetId)) return reject('收藏目标不存在');
      // 重复收藏由 repository 去重，返回已有记录
      return ok(favoriteRepo.add({ targetType, targetId }));
    } catch (e) {
      return fail(e);
    }
  },

  removeFavorite(id) {
    try {
      const removed = favoriteRepo.remove(id);
      return ok({ removed: removed > 0 });
    } catch (e) {
      return fail(e);
    }
  },

  getMyFavorites(lng, lat) {
    try {
      const rows = favoriteRepo.findAll();
      const list = [];
      for (const f of rows) {
        const target = resolveTarget(f.targetType, f.targetId);
        if (!target) continue; // 目标已被删除，过滤脏数据
        const item = {
          id: f.id,
          targetType: f.targetType,
          targetId: f.targetId,
          name: target.name,
          description: target.description ?? null,
          createdAt: f.createdAt,
        };
        if (f.targetType === 'destination') {
          item.region = target.region ?? null;
        } else {
          item.category = target.category ?? null;
        }
        if (lng != null && lat != null && target.longitude != null && target.latitude != null) {
          item.distanceKm = getDistanceKm(lng, lat, target.longitude, target.latitude);
        }
        list.push(item);
      }
      return ok({ list });
    } catch (e) {
      return fail(e);
    }
  },
};

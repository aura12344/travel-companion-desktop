// 评价服务
// getReviews：评价列表；getReviewSummary：本地统计 + AI 口碑归纳；createReview：评价提交
const { ok, fail } = require('./response');
const reviewRepo = require('../repositories/reviewRepository');
const destinationRepo = require('../repositories/destinationRepository');
const attractionRepo = require('../repositories/attractionRepository');
const aiProvider = require('../providers/aiProvider');

const VALID_TARGET_TYPES = ['destination', 'attraction'];
const MIN_REVIEWS_FOR_SUMMARY = 3;
const CONTENT_MIN = 5;
const CONTENT_MAX = 500;

function reject(message) {
  return { code: 1, message, data: null };
}

// 取目标名称（评价/收藏共用校验目标是否存在）
function getTargetName(targetType, targetId) {
  if (targetType === 'destination') {
    const d = destinationRepo.findById(targetId);
    return d ? d.name : null;
  }
  if (targetType === 'attraction') {
    const a = attractionRepo.findById(targetId);
    return a ? a.name : null;
  }
  return null;
}

module.exports = {
  getReviews(targetType, targetId, sort, period) {
    try {
      return ok({ list: reviewRepo.findByTarget(targetType, targetId, sort, period) });
    } catch (e) {
      return fail(e);
    }
  },

  async getReviewSummary(targetType, targetId) {
    try {
      // 平均分与评分分布由本地数据库统计
      const summary = reviewRepo.findSummary(targetType, targetId);
      const targetName = getTargetName(targetType, targetId);
      const reviews = reviewRepo.findByTarget(targetType, targetId);

      let summaryNotice = null;
      if (reviews.length < MIN_REVIEWS_FOR_SUMMARY) {
        summaryNotice = '评价不足，暂无法生成口碑归纳';
      } else {
        try {
          const ai = await aiProvider.summarizeReviews({
            targetName,
            reviews: reviews.map((r) => ({
              rating: r.rating,
              content: r.content,
              travelDate: r.travelDate,
              periodTag: r.periodTag,
            })),
          });
          summary.goodTags = ai.goodTags || [];
          summary.badTips = ai.badTips || [];
        } catch (e) {
          // 归纳失败不影响评分统计展示
          summaryNotice = '口碑归纳暂不可用，仅展示评分统计';
        }
      }

      return ok({ ...summary, summaryNotice });
    } catch (e) {
      return fail(e);
    }
  },

  createReview(payload) {
    try {
      const p = payload || {};
      const targetType = p.targetType;
      const targetId = p.targetId;
      const rating = Number(p.rating);

      if (!VALID_TARGET_TYPES.includes(targetType)) return reject('评价目标类型不合法');
      if (!targetId) return reject('评价目标不存在');
      if (!getTargetName(targetType, targetId)) return reject('评价目标不存在');
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) return reject('评分需在 1–5 分之间');

      const content = typeof p.content === 'string' ? p.content.trim() : '';
      if (!content) return reject('评价内容不能为空');
      if (content.length < CONTENT_MIN) return reject(`评价内容至少 ${CONTENT_MIN} 个字`);
      if (content.length > CONTENT_MAX) return reject(`评价内容不能超过 ${CONTENT_MAX} 字`);

      const created = reviewRepo.create({
        targetType,
        targetId,
        userNickname: p.userNickname || '匿名游客',
        rating,
        content,
        travelDate: p.travelDate ?? null,
        periodTag: p.periodTag ?? null,
        images: p.images ?? '[]',
        likeCount: 0,
        source: 'UGC',
      });
      return ok(created);
    } catch (e) {
      return fail(e);
    }
  },
};

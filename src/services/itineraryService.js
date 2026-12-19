// 行程生成服务（itineraryService）
// generateItinerary：校验 → 取目的地与景点 → 组装 context → AI → 兜底模板 → 入库 → 返回完整对象
// getMyItineraries / removeItinerary：本地攻略的列表与删除
const { ok, fail } = require('./response');
const destinationRepo = require('../repositories/destinationRepository');
const attractionRepo = require('../repositories/attractionRepository');
const itineraryRepo = require('../repositories/itineraryRepository');
const aiProvider = require('../providers/aiProvider');
const { planByTemplate } = require('./templatePlanner');

const FALLBACK_NOTICE = 'AI 服务暂不可用，已为你生成基础版行程';

// 校验失败时的统一返回
function reject(message) {
  return { code: 1, message, data: null };
}

async function generateItinerary(payload) {
  try {
    const p = payload || {};
    const destinationId = p.destinationId;
    const date = p.date;
    const dayCount = Number(p.days);

    // 校验
    if (!destinationId) return reject('请选择目的地');
    if (!date) return reject('请选择出行日期');
    if (!Number.isInteger(dayCount) || dayCount < 1 || dayCount > 5) {
      return reject('行程天数需在 1–5 天之间');
    }

    // 取目的地信息与景点清单
    const destination = destinationRepo.findById(destinationId);
    if (!destination) return reject('目的地不存在');
    const attractions = attractionRepo.findByDestinationId(destinationId);
    if (!attractions || attractions.length === 0) {
      return reject('暂无足够景点生成行程');
    }

    // 组装 AI 生成所需的 context
    const context = {
      destinationName: destination.name,
      date,
      holidayTag: p.holiday || null,
      days: dayCount,
      budgetTier: p.budgetTier || '中',
      preference: Array.isArray(p.preference) ? p.preference : [],
      attractions: attractions.map((a) => ({
        name: a.name,
        category: a.category,
        suggestedDuration: a.suggestedDuration,
        ticketInfo: a.ticketInfo,
        bestSeason: a.bestSeason,
      })),
    };

    // 先尝试 AI 生成，失败则退回本地模板兜底
    let content;
    let source = 'AI';
    let fallbackNotice = null;
    try {
      content = await aiProvider.generateItinerary(context);
    } catch (e) {
      content = planByTemplate(context);
      source = '本地模板';
      fallbackNotice = FALLBACK_NOTICE;
    }

    // 补齐行程 items 的景点坐标（模板与 AI 两条路径统一在此回填），供地图轨迹使用
    const coordMap = {};
    attractions.forEach((a) => {
      coordMap[a.name] = { id: a.id, lng: a.longitude, lat: a.latitude };
    });
    if (content && Array.isArray(content.days)) {
      content.days.forEach((day) => {
        (day.items || []).forEach((item) => {
          const c = coordMap[item.name];
          if (c) {
            item.id = c.id;
            item.lng = c.lng;
            item.lat = c.lat;
          }
        });
      });
    }

    // 入库（content 存 JSON 文本），返回新攻略完整对象
    const id = itineraryRepo.create({
      destinationId,
      originLng: p.originLng ?? null,
      originLat: p.originLat ?? null,
      travelDate: date,
      holidayTag: p.holiday || null,
      days: dayCount,
      content,
      budgetTier: p.budgetTier || '中',
      source,
    });

    const saved = itineraryRepo.findById(id);
    return ok({ ...saved, fallbackNotice });
  } catch (e) {
    return fail(e);
  }
}

function getMyItineraries() {
  try {
    return ok({ list: itineraryRepo.findAll() });
  } catch (e) {
    return fail(e);
  }
}

function removeItinerary(id) {
  try {
    const removed = itineraryRepo.remove(id);
    return ok({ removed: removed > 0 });
  } catch (e) {
    return fail(e);
  }
}

module.exports = { generateItinerary, getMyItineraries, removeItinerary };

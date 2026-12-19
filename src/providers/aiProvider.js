// AI 能力适配层（aiProvider）
// 从环境变量读取 AI_API_BASE / AI_API_KEY / AI_MODEL；未配置密钥时标记为不可用，不报错。
// 封装 generateItinerary(context)：按天行程生成；
// 封装 summarizeReviews(context)：评价口碑归纳（goodTags / badTips）。
// 超时 15 秒；接口失败、超时、返回无法解析时抛出明确错误，供上层兜底。
// 不把密钥写进前端代码，不在日志里打印密钥。

const AI_API_BASE = process.env.AI_API_BASE || '';
const AI_API_KEY = process.env.AI_API_KEY || '';
const AI_MODEL = process.env.AI_MODEL || 'gpt-3.5-turbo';
const TIMEOUT_MS = 15000;

// 是否已配置 AI 服务（密钥与地址都存在才算可用）
function isAvailable() {
  return Boolean(AI_API_BASE && AI_API_KEY);
}

// 从模型返回文本中剥离可能存在的 markdown 代码块围栏
function stripFence(text) {
  let s = String(text || '').trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1].trim();
  return s;
}

function parseError(message) {
  const err = new Error(message);
  err.code = 'AI_PARSE_ERROR';
  return err;
}

function structureError(message) {
  const err = new Error(message);
  err.code = 'AI_INVALID_STRUCTURE';
  return err;
}

// 统一调用 OpenAI 兼容 chat/completions，返回模型文本；失败抛出带 code 的错误
async function requestCompletion(systemPrompt, userPrompt) {
  if (!isAvailable()) {
    const err = new Error('AI 服务未配置');
    err.code = 'AI_UNAVAILABLE';
    throw err;
  }

  const url = AI_API_BASE.replace(/\/+$/, '') + '/chat/completions';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        temperature: 0.7,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const err = new Error(`AI 接口返回异常（HTTP ${res.status}）`);
      err.code = 'AI_HTTP_ERROR';
      throw err;
    }

    const data = await res.json();
    const text =
      data && data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content
        : '';
    if (!text) {
      const err = new Error('AI 接口未返回内容');
      err.code = 'AI_EMPTY_RESPONSE';
      throw err;
    }
    return text;
  } catch (e) {
    if (e && e.name === 'AbortError') {
      const err = new Error('AI 生成超时');
      err.code = 'AI_TIMEOUT';
      throw err;
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// ===== 行程生成 =====

// 组装行程生成提示词，要求模型只输出固定 JSON
function buildItineraryPrompt(context) {
  const { destinationName, date, holidayTag, days, budgetTier, preference } = context;
  const attractionsText = (context.attractions || [])
    .map(
      (a) =>
        `- ${a.name}（${a.category ?? '景点'}，建议游玩 ${a.suggestedDuration ?? '约 2 小时'}，门票：${a.ticketInfo ?? '未知'}，最佳季节：${a.bestSeason ?? '四季皆宜'}）`
    )
    .join('\n');

  return [
    `请为一次周边游生成按天行程。`,
    `目的地：${destinationName}`,
    `出行日期：${date}${holidayTag ? `（节假日：${holidayTag}）` : ''}`,
    `行程天数：${days} 天`,
    `预算档次：${budgetTier ?? '中'}`,
    `偏好标签：${Array.isArray(preference) && preference.length ? preference.join('、') : '无特别偏好'}`,
    `可安排景点清单：`,
    attractionsText || '（无）',
    ``,
    `请严格按照以下 JSON 结构输出（不要输出 JSON 以外的任何解释文字，不要使用代码块围栏）：`,
    `{`,
    `  "days": [`,
    `    {`,
    `      "day": 1,`,
    `      "title": "当天主题标题",`,
    `      "items": [ { "name": "景点名", "type": "attraction", "note": "该景点安排说明" } ],`,
    `      "meal": "当天用餐安排",`,
    `      "rest": "当天休息/住宿建议",`,
    `      "tip": "当天出行提示"`,
    `    }`,
    `  ]`,
    `}`,
    ``,
    `要求：每天合理分配景点（不要超出给定景点清单），items 顺序即游览顺序；meal/rest/tip 均需填写文案。`,
  ].join('\n');
}

// 解析行程 JSON
function parseItinerary(text) {
  let obj;
  try {
    obj = JSON.parse(stripFence(text));
  } catch (e) {
    throw parseError('AI 返回内容无法解析为 JSON');
  }
  if (!obj || !Array.isArray(obj.days)) {
    throw structureError('AI 返回结构不符合预期');
  }
  return obj;
}

// 生成按天行程：成功返回 { days: [...] } 对象；失败抛出带 code 的错误
async function generateItinerary(context) {
  const text = await requestCompletion(
    '你是专业的周边游行程规划助手，只输出 JSON，不输出多余解释。',
    buildItineraryPrompt(context)
  );
  return parseItinerary(text);
}

// ===== 评价口碑归纳 =====

// 组装口碑归纳提示词
function buildSummaryPrompt(context) {
  const targetName = context.targetName || '该目标';
  const reviewsText = (context.reviews || [])
    .map((r, i) => `${i + 1}. 评分 ${r.rating}/5（${r.periodTag || '时段未知'}）：${r.content}`)
    .join('\n');

  return [
    `请根据以下关于「${targetName}」的游客评价，归纳好评关键词与避坑要点。`,
    `评价列表：`,
    reviewsText || '（无）',
    ``,
    `请严格按照以下 JSON 结构输出（不要输出 JSON 以外的任何解释文字，不要使用代码块围栏）：`,
    `{`,
    `  "goodTags": ["好评关键词"],`,
    `  "badTips": ["避坑要点"]`,
    `}`,
    ``,
    `要求：goodTags 与 badTips 各 2–4 条，关键词简短精炼（2–6 字）；若某类内容不足，可只返回 1 条或空数组。`,
  ].join('\n');
}

// 解析口碑归纳 JSON
function parseSummary(text) {
  let obj;
  try {
    obj = JSON.parse(stripFence(text));
  } catch (e) {
    throw parseError('AI 返回内容无法解析为 JSON');
  }
  if (!obj || !Array.isArray(obj.goodTags) || !Array.isArray(obj.badTips)) {
    throw structureError('AI 返回结构不符合预期');
  }
  return { goodTags: obj.goodTags, badTips: obj.badTips };
}

// 评价口碑归纳：成功返回 { goodTags, badTips }；失败抛出带 code 的错误
async function summarizeReviews(context) {
  const text = await requestCompletion(
    '你是专业的旅游口碑分析助手，只输出 JSON，不输出多余解释。',
    buildSummaryPrompt(context)
  );
  return parseSummary(text);
}

module.exports = { isAvailable, generateItinerary, summarizeReviews };

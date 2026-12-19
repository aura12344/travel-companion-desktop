// 本地模板兜底编排器（templatePlanner）
// planByTemplate(context)：不调用任何外部服务，按景点清单顺序均分到所选天数，
// 生成与 AI 输出相同结构的按天行程；预算与偏好仅作为文案参考，不做复杂推荐。

const DEFAULT_MEAL = '午餐在目的地周边特色餐厅用餐，晚餐品尝当地风味小吃';
const DEFAULT_REST = '晚间入住当地舒适酒店，充分休息';

function buildTip(day, budgetTier, preference) {
  const budgetText = { 低: '经济实惠', 中: '性价比适中', 高: '品质舒适' }[budgetTier] || '合理预算';
  const prefs = Array.isArray(preference) && preference.length ? preference.join('、') : '轻松漫游';
  return `第 ${day} 天建议按${budgetText}出行，偏好 ${prefs}；提前确认景点开放时间与门票信息，错峰前往。`;
}

function planByTemplate(context) {
  const dayCount = Math.max(1, Math.min(Number(context.days) || 1, 5));
  const attractions = Array.isArray(context.attractions) ? context.attractions : [];
  const destinationName = context.destinationName || '目的地';

  // 按景点清单顺序均分到每天：先每人均分 base 个，余数依次多分 1 个
  const base = Math.floor(attractions.length / dayCount);
  const remainder = attractions.length % dayCount;
  const groups = [];
  let idx = 0;
  for (let d = 0; d < dayCount; d++) {
    const count = base + (d < remainder ? 1 : 0);
    groups.push(attractions.slice(idx, idx + count));
    idx += count;
  }

  const days = groups.map((items, i) => ({
    day: i + 1,
    title: `${destinationName} · 第 ${i + 1} 天`,
    items: items.map((a) => ({
      name: a.name,
      type: 'attraction',
      note: `${a.category || '景点'}，建议游玩 ${a.suggestedDuration || '约 2 小时'}${a.ticketInfo ? `，门票 ${a.ticketInfo}` : ''}`,
    })),
    meal: DEFAULT_MEAL,
    rest: DEFAULT_REST,
    tip: buildTip(i + 1, context.budgetTier, context.preference),
  }));

  return { days };
}

module.exports = { planByTemplate };

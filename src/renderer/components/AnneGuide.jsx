import Anne from './Anne';

// 用 Anne 的热情口吻，基于本地数据生成导览语（不依赖 AI 密钥）
function destinationIntro(d) {
  const seg = [`嗨，我是 Anne～ 接下来带你去「${d.name}」逛逛！`];
  if (d.region) seg.push(`它在${d.region}。`);
  if (d.description) seg.push(d.description);
  if (d.bestSeason) seg.push(`我最推荐 ${d.bestSeason} 去，天气刚刚好～`);
  if (d.suggestedDays) seg.push(`建议安排 ${d.suggestedDays} 天，慢慢逛不赶路。`);
  seg.push('跟着我，一起发现好玩的地方吧！');
  return seg.join(' ');
}

function attractionIntro(a) {
  const seg = [`「${a.name}」可是个宝藏地点，我飞过好多次啦～`];
  if (a.category) seg.push(`它是${a.category}类的好去处。`);
  if (a.description) seg.push(a.description);
  if (a.rating != null) seg.push(`去过的小伙伴都打到了 ${a.rating} 分，口碑很稳！`);
  if (a.suggestedDuration) seg.push(`建议玩 ${a.suggestedDuration}。`);
  if (a.ticketInfo) seg.push(a.ticketInfo.includes('免费') ? '而且免费哦～' : `门票 ${a.ticketInfo}。`);
  if (a.bestSeason) seg.push(`${a.bestSeason} 去最合适。`);
  return seg.join(' ');
}

export default function AnneGuide({ type, data, text }) {
  const content = text || (type === 'destination' ? destinationIntro(data) : attractionIntro(data));
  return (
    <div
      style={{
        display: 'flex',
        gap: 12,
        alignItems: 'flex-start',
        background: '#F4F8FD',
        border: '1px solid #E5EEF6',
        borderRadius: 12,
        padding: 14,
        margin: '12px 0',
      }}
    >
      <Anne size={52} />
      <div>
        <div style={{ fontWeight: 700, color: '#0F3D7A', marginBottom: 4 }}>Anne · 你的旅行向导</div>
        <div style={{ color: '#1F2937', lineHeight: 1.6, fontSize: 14 }}>{content}</div>
      </div>
    </div>
  );
}

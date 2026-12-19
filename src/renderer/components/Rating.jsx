// 评分展示：★ + 保留 1 位小数的分值
export default function Rating({ value }) {
  const v = typeof value === 'number' && !Number.isNaN(value) ? value : 0;
  return <span className="rating">★ {v.toFixed(1)}</span>;
}

// 空状态提示
export default function Empty({ text = '暂无数据' }) {
  return <div className="empty">{text}</div>;
}

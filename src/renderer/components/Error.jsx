// 错误提示
export default function Error({ text = '暂时无法加载，请稍后重试' }) {
  return <div className="error">{text}</div>;
}

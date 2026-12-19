import { useEffect, useState } from 'react';
import * as api from '../api';

// 收藏按钮：进入时判断当前目标是否已收藏，点击切换收藏状态
export default function FavoriteButton({ targetType, targetId }) {
  const [favorited, setFavorited] = useState(false);
  const [favoriteId, setFavoriteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let alive = true;
    api
      .getMyFavorites()
      .then((d) => {
        if (!alive) return;
        const hit = (d.list || []).find(
          (f) => String(f.targetType) === String(targetType) && String(f.targetId) === String(targetId)
        );
        setFavorited(Boolean(hit));
        setFavoriteId(hit ? hit.id : null);
      })
      .catch(() => {
        // 判断收藏态失败不阻塞页面，仅隐藏按钮态
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [targetType, targetId]);

  async function toggle() {
    setBusy(true);
    setMessage('');
    try {
      if (favorited) {
        await api.removeFavorite(favoriteId);
        setFavorited(false);
        setFavoriteId(null);
        setMessage('已取消收藏');
      } else {
        const data = await api.addFavorite({ targetType, targetId });
        setFavorited(true);
        setFavoriteId(data.id);
        setMessage('已收藏');
      }
    } catch (e) {
      setMessage(e.message || '操作失败，请稍后重试');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <button className="favorite" disabled>收藏...</button>;

  return (
    <span className="favorite-wrap">
      <button className="favorite" onClick={toggle} disabled={busy}>
        {busy ? '处理中...' : favorited ? '已收藏' : '收藏'}
      </button>
      {message && <span className="muted">　{message}</span>}
    </span>
  );
}

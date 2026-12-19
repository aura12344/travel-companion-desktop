import { useState } from 'react';
import * as api from '../api';
import { useGeolocation, DEFAULT_CITY } from '../stores/geolocation';

// 导航按钮：起点取当前定位，无定位时用默认城市坐标；终点为传入目标坐标
export default function NavigateButton({ target }) {
  const { coords, status } = useGeolocation();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const hasTarget = target && target.lng != null && target.lat != null;

  async function onClick() {
    setBusy(true);
    setNotice('');
    const useDefault = !(status === 'success' && coords);
    const origin = useDefault
      ? { lng: DEFAULT_CITY.lng, lat: DEFAULT_CITY.lat, name: '默认位置' }
      : { lng: coords.lng, lat: coords.lat, name: '当前位置' };
    try {
      await api.openNavigation(
        origin,
        { lng: target.lng, lat: target.lat, name: target.name || '目的地' },
        'driving'
      );
      setNotice(useDefault ? '已打开导航（以默认位置为起点）' : '已打开导航');
    } catch (e) {
      setNotice(e.message || '导航打开失败');
    } finally {
      setBusy(false);
    }
  }

  if (!hasTarget) {
    return (
      <span className="favorite-wrap">
        <button className="nav-btn" disabled>导航</button>
        <span className="muted">该地点暂无坐标，无法导航</span>
      </span>
    );
  }

  return (
    <span className="favorite-wrap">
      <button className="nav-btn" onClick={onClick} disabled={busy}>
        {busy ? '打开中...' : '导航'}
      </button>
      {notice && <span className="muted">　{notice}</span>}
    </span>
  );
}

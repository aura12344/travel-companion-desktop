import { createContext, useCallback, useContext, useState } from 'react';

// 默认城市坐标（武汉），定位失败时降级使用
export const DEFAULT_CITY = { lng: 114.3055, lat: 30.5928 };
const TIMEOUT_MS = 10000;

const GeolocationContext = createContext(null);

export function GeolocationProvider({ children }) {
  const [coords, setCoords] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | loading | success | denied | timeout | unavailable
  const [message, setMessage] = useState('');

  const relocate = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setCoords(DEFAULT_CITY);
      setStatus('unavailable');
      setMessage('定位不可用，已按默认城市展示，可手动搜索目的地');
      return;
    }
    setCoords(null);
    setStatus('loading');
    setMessage('正在定位...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lng: pos.coords.longitude, lat: pos.coords.latitude });
        setStatus('success');
        setMessage('已获取当前位置');
      },
      (err) => {
        setCoords(DEFAULT_CITY);
        if (err && err.code === 1) {
          setStatus('denied');
          setMessage('定位未开启，已按默认城市展示，可手动搜索目的地');
        } else if (err && err.code === 3) {
          setStatus('timeout');
          setMessage('定位超时，已按默认城市展示，可手动搜索目的地');
        } else {
          setStatus('unavailable');
          setMessage('定位不可用，已按默认城市展示，可手动搜索目的地');
        }
      },
      { timeout: TIMEOUT_MS, maximumAge: 60000, enableHighAccuracy: false }
    );
  }, []);

  return (
    <GeolocationContext.Provider value={{ coords, status, message, relocate }}>
      {children}
    </GeolocationContext.Provider>
  );
}

export function useGeolocation() {
  const ctx = useContext(GeolocationContext);
  if (!ctx) throw new Error('useGeolocation 必须在 GeolocationProvider 内使用');
  return ctx;
}

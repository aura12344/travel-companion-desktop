import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../api';
import { useGeolocation } from '../stores/geolocation';
import Loading from '../components/Loading';
import Empty from '../components/Empty';
import Error from '../components/Error';
import MapView from '../components/MapView';
import AnneGuide from '../components/AnneGuide';

// 附近检索半径（公里）：缺省 50，此处按 100km 演示，保证能覆盖周边城市
const DEFAULT_RADIUS_KM = 100;

export default function HomePage() {
  const { coords, status, message, relocate } = useGeolocation();

  const [keyword, setKeyword] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const [nearbyDest, setNearbyDest] = useState([]);
  const [nearbyAttr, setNearbyAttr] = useState([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState('');

  const [all, setAll] = useState([]);
  const [initLoading, setInitLoading] = useState(true);
  const [initError, setInitError] = useState('');

  const [selectedId, setSelectedId] = useState(null);
  const mapRef = useRef(null);

  // 首次进入自动定位
  useEffect(() => {
    relocate();
  }, [relocate]);

  // 热门目的地（全部），独立于定位
  useEffect(() => {
    let alive = true;
    api
      .searchDestinations('')
      .then((d) => {
        if (alive) setAll(d.list || []);
      })
      .catch((e) => {
        if (alive) setInitError(e.message);
      })
      .finally(() => {
        if (alive) setInitLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  // 坐标就绪后（真实或降级默认城市），加载附近目的地与景点
  useEffect(() => {
    if (!coords) return;
    let alive = true;
    setNearbyLoading(true);
    setNearbyError('');
    Promise.all([
      api.getNearbyDestinations(coords.lng, coords.lat, DEFAULT_RADIUS_KM),
      api.getNearbyAttractions(coords.lng, coords.lat, DEFAULT_RADIUS_KM),
    ])
      .then(([d, a]) => {
        if (!alive) return;
        setNearbyDest(d.list || []);
        setNearbyAttr(a.list || []);
      })
      .catch((e) => {
        if (alive) setNearbyError(e.message);
      })
      .finally(() => {
        if (alive) setNearbyLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [coords]);

  function onSearch(e) {
    e.preventDefault();
    const kw = keyword.trim();
    setSubmitted(kw);
    if (!kw) {
      setResults(null);
      setSearchError('');
      return;
    }
    setSearching(true);
    setSearchError('');
    const hasLoc = status === 'success' && coords;
    api
      .searchDestinations(kw, hasLoc ? coords.lng : undefined, hasLoc ? coords.lat : undefined)
      .then((d) => setResults(d.list || []))
      .catch((err) => setSearchError(err.message))
      .finally(() => setSearching(false));
  }

  const hasSearched = submitted !== '';
  const isLocating = status === 'idle' || status === 'loading';

  // 地图标记：附近目的地 + 附近景点；当前位置仅在定位成功时打点
  const destMarkers = nearbyDest.map((d) => ({
    id: `dest-${d.id}`,
    name: d.name,
    lng: d.longitude,
    lat: d.latitude,
    type: 'destination',
  }));
  const attrMarkers = nearbyAttr.map((a) => ({
    id: `attr-${a.id}`,
    name: a.name,
    lng: a.longitude,
    lat: a.latitude,
    type: 'attraction',
  }));
  const mapMarkers = [...destMarkers, ...attrMarkers];
  const mapCurrent = status === 'success' && coords ? coords : null;

  function scrollToItem(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function onMarkerClick(id) {
    setSelectedId(id);
    scrollToItem(id);
  }

  function onItemFocus(id) {
    setSelectedId(id);
    if (mapRef.current) mapRef.current.focusMarker(id);
  }

  return (
    <div className="page">
      <h1>周边游行程助手</h1>
      <nav style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
        <Link to="/favorites" style={{ color: '#1668DC', textDecoration: 'none' }}>我的收藏</Link>
        <Link to="/itinerary" style={{ color: '#1668DC', textDecoration: 'none' }}>我的攻略</Link>
      </nav>
      <AnneGuide text="嗨，我是 Anne～ 想去哪儿玩？搜索目的地，或者看看下面的附近推荐吧！" />
      <form className="search-bar" onSubmit={onSearch}>
        <input
          type="text"
          placeholder="搜索目的地，如：武汉 / 宜昌 / 咸宁"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <button type="submit">搜索</button>
      </form>

      {hasSearched ? (
        <div>
          <h2>搜索结果</h2>
          {searching && <Loading text="正在搜索..." />}
          {!searching && searchError && <Error text={searchError} />}
          {!searching && !searchError && results && results.length === 0 && (
            <Empty text="没有找到相关内容，换个关键词试试" />
          )}
          {!searching && !searchError && results && results.length > 0 && (
            <ul className="list">
              {results.map((d) => (
                <li key={d.id} className="list-item">
                  <Link to={`/destination/${d.id}`}>
                    <h3>{d.name}</h3>
                  </Link>
                  <div className="meta">{d.region}</div>
                  {d.description && <div className="muted">{d.description}</div>}
                  {typeof d.distanceKm === 'number' && (
                    <div className="meta">距离 {d.distanceKm} km</div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div>
          <div className="locate-bar">
            <button onClick={relocate} disabled={status === 'loading'}>
              {status === 'loading' ? '定位中...' : '重新定位'}
            </button>
            {message && <span className="muted">{message}</span>}
          </div>

          <h2>附近推荐</h2>
          {isLocating && <Loading text="正在定位并加载附近推荐..." />}
          {!isLocating && (
            <MapView
              ref={mapRef}
              markers={mapMarkers}
              currentPosition={mapCurrent}
              selectedId={selectedId}
              onMarkerClick={onMarkerClick}
            />
          )}
          {!isLocating && nearbyError && <Error text={nearbyError} />}
          {!isLocating && !nearbyError && nearbyLoading && <Loading />}
          {!isLocating && !nearbyError && !nearbyLoading && nearbyDest.length === 0 && nearbyAttr.length === 0 && (
            <Empty text="当前范围内暂无可推荐的目的地或景点，换个范围或关键词试试" />
          )}

          {!isLocating && !nearbyError && !nearbyLoading && nearbyDest.length > 0 && (
            <>
              <h3>附近目的地</h3>
              <ul className="list">
                {nearbyDest.map((d) => {
                  const mid = `dest-${d.id}`;
                  return (
                    <li
                      key={d.id}
                      id={mid}
                      className={`list-item${selectedId === mid ? ' selected' : ''}`}
                      onClick={() => onItemFocus(mid)}
                    >
                      <Link to={`/destination/${d.id}`}>
                        <strong>{d.name}</strong>
                      </Link>
                      <div className="meta">{d.region}</div>
                      {d.description && <div className="muted">{d.description}</div>}
                      <div className="meta">距离 {d.distanceKm} km</div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {!isLocating && !nearbyError && !nearbyLoading && nearbyAttr.length > 0 && (
            <>
              <h3>附近景点</h3>
              <ul className="list">
                {nearbyAttr.map((a) => {
                  const aid = `attr-${a.id}`;
                  return (
                    <li
                      key={a.id}
                      id={aid}
                      className={`list-item${selectedId === aid ? ' selected' : ''}`}
                      onClick={() => onItemFocus(aid)}
                    >
                      <Link to={`/attraction/${a.id}`}>
                        <strong>{a.name}</strong>
                      </Link>
                      <div className="meta">{a.category}</div>
                      <div className="meta">距离 {a.distanceKm} km</div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          <h2>热门目的地</h2>
          {initLoading && <Loading />}
          {!initLoading && initError && <Error text={initError} />}
          {!initLoading && !initError && all.length === 0 && <Empty text="暂无目的地数据" />}
          {!initLoading && !initError && all.length > 0 && (
            <ul className="list">
              {all.map((d) => (
                <li key={d.id} className="list-item">
                  <Link to={`/destination/${d.id}`}>
                    <strong>{d.name}</strong>
                  </Link>
                  <div className="meta">{d.region}</div>
                  {d.description && <div className="muted">{d.description}</div>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

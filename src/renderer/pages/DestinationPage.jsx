import { useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import useAsync from '../components/useAsync';
import * as api from '../api';
import Loading from '../components/Loading';
import Empty from '../components/Empty';
import Error from '../components/Error';
import Rating from '../components/Rating';
import FavoriteButton from '../components/FavoriteButton';
import NavigateButton from '../components/NavigateButton';
import MapView from '../components/MapView';
import AnneGuide from '../components/AnneGuide';
import { useGeolocation } from '../stores/geolocation';
import { getDistanceKm } from '../utils/geo';

function renderDistribution(dist) {
  if (!dist) return '—';
  const parts = [];
  for (let i = 1; i <= 5; i++) {
    parts.push(`${i} 分 ${dist[i] ?? 0}`);
  }
  return parts.join('，');
}

export default function DestinationPage() {
  const { id } = useParams();
  const { coords, status } = useGeolocation();

  const dest = useAsync(() => api.getDestinationById(id), [id]);
  const tips = useAsync(() => api.getBestTimeTips(id), [id]);
  const attractions = useAsync(() => api.getAttractionsByDestination(id), [id]);
  const summary = useAsync(() => api.getReviewSummary('destination', id), [id]);

  const [selectedId, setSelectedId] = useState(null);
  const mapRef = useRef(null);

  if (dest.loading) return <Loading text="正在加载目的地..." />;
  if (dest.error) return <Error text={dest.error} />;
  if (!dest.data) return <Empty text="未找到该目的地" />;

  const d = dest.data;

  const mapMarkers = [
    { id: `dest-${d.id}`, name: d.name, lng: d.longitude, lat: d.latitude, type: 'destination' },
    ...(attractions.data?.list || []).map((a) => ({
      id: `attr-${a.id}`,
      name: a.name,
      lng: a.longitude,
      lat: a.latitude,
      type: 'attraction',
    })),
  ];
  const mapCurrent = status === 'success' && coords ? coords : null;

  function scrollToItem(mid) {
    const el = document.getElementById(mid);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function onMarkerClick(mid) {
    setSelectedId(mid);
    scrollToItem(mid);
  }
  function onItemFocus(mid) {
    setSelectedId(mid);
    if (mapRef.current) mapRef.current.focusMarker(mid);
  }

  return (
    <div className="page">
      <h1>{d.name}</h1>
      <div className="meta">{d.region}</div>
      <AnneGuide type="destination" data={d} />
      <div>
        <Link to={`/itinerary?destinationId=${d.id}`}>生成我的行程 →</Link>
      </div>
      <div className="locate-bar" style={{ marginTop: 8 }}>
        <FavoriteButton targetType="destination" targetId={d.id} />
        <NavigateButton target={{ lng: d.longitude, lat: d.latitude, name: d.name }} />
      </div>
      {status === 'success' && coords && d.longitude != null && d.latitude != null && (
        <div className="meta">
          距离当前位置 {getDistanceKm(coords.lng, coords.lat, d.longitude, d.latitude)} km
        </div>
      )}
      {d.description && <p>{d.description}</p>}

      <div className="split">
        <div className="card">
          <h2>目的地信息</h2>
          <p>建议游玩天数：{d.suggestedDays ?? '—'}</p>
          <p>最佳季节：{d.bestSeason ?? '—'}</p>
          {d.peakTip && <p>淡旺季说明：{d.peakTip}</p>}
          {d.climateWarning && <p>气候提醒：{d.climateWarning}</p>}
        </div>

        <MapView
          ref={mapRef}
          markers={mapMarkers}
          currentPosition={mapCurrent}
          selectedId={selectedId}
          onMarkerClick={onMarkerClick}
        />
      </div>

      <h2>出行时间建议</h2>
      {tips.loading && <Loading />}
      {tips.error && <Error text={tips.error} />}
      {!tips.loading && !tips.error && (!tips.data || tips.data.list.length === 0) && (
        <Empty text="暂无出行时间建议" />
      )}
      {!tips.loading && !tips.error && tips.data && tips.data.list.length > 0 && (
        <div>
          {tips.data.list.map((t, i) => (
            <div className="card" key={i}>
              <h3>{t.seasonOrMonth}</h3>
              <p>气候：{t.climate ?? '—'}</p>
              <p>人流等级：{t.crowdLevel ?? '—'}</p>
              {t.riskTip && <p>风险提示：{t.riskTip}</p>}
              {t.avoidTip && <p>避坑建议：{t.avoidTip}</p>}
            </div>
          ))}
        </div>
      )}

      <h2>景点列表</h2>
      {attractions.loading && <Loading />}
      {attractions.error && <Error text={attractions.error} />}
      {!attractions.loading && !attractions.error && (!attractions.data || attractions.data.list.length === 0) && (
        <Empty text="暂无景点信息" />
      )}
      {!attractions.loading && !attractions.error && attractions.data && attractions.data.list.length > 0 && (
        <ul className="list">
          {attractions.data.list.map((a) => {
            const aid = `attr-${a.id}`;
            return (
              <li
                key={a.id}
                id={aid}
                className={`list-item${selectedId === aid ? ' selected' : ''}`}
                onClick={() => onItemFocus(aid)}
              >
                <Link to={`/attraction/${a.id}`}>
                  <h3>{a.name}</h3>
                </Link>
                <div className="meta">{a.category}</div>
                {a.description && <div className="muted">{a.description}</div>}
                <div className="meta">建议时长：{a.suggestedDuration ?? '—'}</div>
                <div className="meta">门票：{a.ticketInfo ?? '—'}</div>
                <div className="meta">开放时间：{a.openHours ?? '—'}</div>
                <Rating value={a.rating} />
              </li>
            );
          })}
        </ul>
      )}

      <h2>评价汇总</h2>
      <div style={{ marginBottom: 8 }}>
        <Link to={`/review?targetType=destination&targetId=${d.id}`}>写评价 →</Link>
      </div>
      {summary.loading && <Loading />}
      {summary.error && <Error text={summary.error} />}
      {!summary.loading && !summary.error && summary.data && (
        <div className="card">
          <p>
            平均评分：<Rating value={summary.data.averageRating} />
          </p>
          <p>评分分布：{renderDistribution(summary.data.ratingDistribution)}</p>
          {summary.data.summaryNotice && (
            <p className="muted">{summary.data.summaryNotice}</p>
          )}
          {Array.isArray(summary.data.goodTags) && summary.data.goodTags.length > 0 && (
            <div className="tag-row">
              <span className="meta">好评标签：</span>
              {summary.data.goodTags.map((t, i) => (
                <span key={i} className="tag">
                  {t}
                </span>
              ))}
            </div>
          )}
          {Array.isArray(summary.data.badTips) && summary.data.badTips.length > 0 && (
            <div>
              <div className="meta">避坑要点：</div>
              <ul className="tip-list">
                {summary.data.badTips.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

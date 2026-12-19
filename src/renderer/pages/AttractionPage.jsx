import { useState } from 'react';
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

export default function AttractionPage() {
  const { id } = useParams();
  const { coords, status } = useGeolocation();
  const [sort, setSort] = useState('latest');

  const attraction = useAsync(() => api.getAttractionById(id), [id]);
  const reviews = useAsync(() => api.getReviews('attraction', id, sort), [id, sort]);
  const summary = useAsync(() => api.getReviewSummary('attraction', id), [id]);

  if (attraction.loading) return <Loading text="正在加载景点..." />;
  if (attraction.error) return <Error text={attraction.error} />;
  if (!attraction.data) return <Empty text="未找到该景点" />;

  const a = attraction.data;

  return (
    <div className="page">
      <h1>{a.name}</h1>
      <div className="meta">{a.category}</div>
      <AnneGuide type="attraction" data={a} />
      {a.destinationId != null && (
        <div className="meta">
          所属目的地：
          <Link to={`/destination/${a.destinationId}`}>
            {a.destinationName || `目的地 #${a.destinationId}`}
          </Link>
        </div>
      )}
      {a.description && <p>{a.description}</p>}
      <div className="locate-bar">
        <FavoriteButton targetType="attraction" targetId={a.id} />
        <NavigateButton target={{ lng: a.longitude, lat: a.latitude, name: a.name }} />
      </div>

      <div className="split">
        <div className="card">
          <h2>景点信息</h2>
          {status === 'success' && coords && a.longitude != null && a.latitude != null && (
            <p>
              距离当前位置 {getDistanceKm(coords.lng, coords.lat, a.longitude, a.latitude)} km
            </p>
          )}
          <p>建议时长：{a.suggestedDuration ?? '—'}</p>
          <p>最佳季节：{a.bestSeason ?? '—'}</p>
          <p>门票：{a.ticketInfo ?? '—'}</p>
          <p>开放时间：{a.openHours ?? '—'}</p>
          <p>
            评分：<Rating value={a.rating} />
          </p>
        </div>

        <MapView
          markers={[{ id: `attr-${a.id}`, name: a.name, lng: a.longitude, lat: a.latitude, type: 'attraction' }]}
          currentPosition={status === 'success' && coords ? coords : null}
        />
      </div>

      <h2>评价汇总</h2>
      <div style={{ marginBottom: 8 }}>
        <Link to={`/review?targetType=attraction&targetId=${a.id}`}>写评价 →</Link>
      </div>
      {summary.loading && <Loading />}
      {summary.error && <Error text={summary.error} />}
      {!summary.loading && !summary.error && summary.data && (
        <div className="card">
          <p>
            平均评分：<Rating value={summary.data.averageRating} />
          </p>
          <p>
            评分分布：
            {(() => {
              const dist = summary.data.ratingDistribution || {};
              const parts = [];
              for (let i = 1; i <= 5; i++) parts.push(`${i} 分 ${dist[i] ?? 0}`);
              return parts.join('，');
            })()}
          </p>
          {summary.data.summaryNotice && <p className="muted">{summary.data.summaryNotice}</p>}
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

      <h2>评价列表</h2>
      <div className="sort-bar">
        <button className={sort === 'latest' ? 'active' : ''} onClick={() => setSort('latest')}>
          最新
        </button>
        <button className={sort === 'rating' ? 'active' : ''} onClick={() => setSort('rating')}>
          评分
        </button>
      </div>
      {reviews.loading && <Loading />}
      {reviews.error && <Error text={reviews.error} />}
      {!reviews.loading && !reviews.error && (!reviews.data || reviews.data.list.length === 0) && (
        <Empty text="还没有评价，玩过后来留一条吧" />
      )}
      {!reviews.loading && !reviews.error && reviews.data && reviews.data.list.length > 0 && (
        <ul className="list">
          {reviews.data.list.map((r) => (
            <li key={r.id} className="list-item">
              <div>
                <strong>{r.userNickname}</strong> <Rating value={r.rating} />
              </div>
              <div className="muted">{r.content}</div>
              <div className="meta">
                出行日期：{r.travelDate ?? '—'} · {r.periodTag ?? ''} · 点赞 {r.likeCount ?? 0}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

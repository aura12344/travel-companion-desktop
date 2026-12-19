import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../api';
import Loading from '../components/Loading';
import Empty from '../components/Empty';
import Error from '../components/Error';
import { useGeolocation } from '../stores/geolocation';

export default function MyFavoritesPage() {
  const { coords } = useGeolocation();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState(null);

  const load = () => {
    setLoading(true);
    setError('');
    api
      .getMyFavorites(coords ? coords.lng : undefined, coords ? coords.lat : undefined)
      .then((d) => setList(d.list || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coords]);

  async function onRemove(id) {
    if (!window.confirm('确定取消收藏吗？')) return;
    setRemovingId(id);
    try {
      await api.removeFavorite(id);
      load();
    } catch (e) {
      window.alert(e.message || '取消失败，请稍后重试');
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="page">
      <h1>我的收藏</h1>
      {loading && <Loading />}
      {!loading && error && <Error text={error} />}
      {!loading && !error && list.length === 0 && (
        <Empty text="还没有收藏，在详情页点收藏按钮添加吧" />
      )}
      {!loading && !error && list.length > 0 && (
        <ul className="list">
          {list.map((f) => (
            <li key={f.id} className="list-item">
              <div className="itinerary-row">
                <div>
                  <Link
                    to={
                      f.targetType === 'destination'
                        ? `/destination/${f.targetId}`
                        : `/attraction/${f.targetId}`
                    }
                  >
                    <strong>{f.name}</strong>
                  </Link>
                  <div className="meta">
                    {f.targetType === 'destination' ? '目的地' : '景点'}
                    {f.region ? ` · ${f.region}` : ''}
                    {f.category ? ` · ${f.category}` : ''}
                  </div>
                  {f.description && <div className="muted">{f.description}</div>}
                  {typeof f.distanceKm === 'number' && (
                    <div className="meta">距离当前位置 {f.distanceKm} km</div>
                  )}
                </div>
                <button
                  className="danger"
                  disabled={removingId === f.id}
                  onClick={() => onRemove(f.id)}
                >
                  {removingId === f.id ? '取消中...' : '取消收藏'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

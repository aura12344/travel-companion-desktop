import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as api from '../api';
import Loading from '../components/Loading';
import Empty from '../components/Empty';
import Error from '../components/Error';
import MapView from '../components/MapView';
import { useGeolocation, DEFAULT_CITY } from '../stores/geolocation';

const HOLIDAYS = ['无', '春节', '清明', '五一', '端午', '国庆', '中秋', '寒暑假'];
const BUDGETS = ['低', '中', '高'];
const PREFERENCES = ['自然风光', '人文历史', '美食街区', '亲子', '休闲娱乐'];
const DAY_OPTIONS = [1, 2, 3, 4, 5];

function formatTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function ItineraryPage() {
  const [searchParams] = useSearchParams();
  const presetDestinationId = searchParams.get('destinationId');

  const [destinations, setDestinations] = useState([]);
  const [destLoading, setDestLoading] = useState(true);
  const [destError, setDestError] = useState('');

  const [form, setForm] = useState({
    destinationId: '',
    date: '',
    holiday: '无',
    days: 1,
    budgetTier: '中',
    preference: [],
  });
  const [errors, setErrors] = useState({});
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState('');
  const [result, setResult] = useState(null);

  const [itineraries, setItineraries] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const { coords } = useGeolocation();
  const [selectedId, setSelectedId] = useState(null);
  const mapRef = useRef(null);

  // 加载目的地下拉列表，并预选从详情页带入的 destinationId
  useEffect(() => {
    let alive = true;
    api
      .searchDestinations('')
      .then((d) => {
        if (!alive) return;
        setDestinations(d.list || []);
        if (presetDestinationId) {
          setForm((f) => ({ ...f, destinationId: presetDestinationId }));
        }
      })
      .catch((e) => {
        if (alive) setDestError(e.message);
      })
      .finally(() => {
        if (alive) setDestLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [presetDestinationId]);

  const loadItineraries = () => {
    setListLoading(true);
    setListError('');
    api
      .getMyItineraries()
      .then((d) => setItineraries(d.list || []))
      .catch((e) => setListError(e.message))
      .finally(() => setListLoading(false));
  };

  useEffect(() => {
    loadItineraries();
  }, []);

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  }

  function togglePreference(p) {
    setForm((f) => {
      const has = f.preference.includes(p);
      return {
        ...f,
        preference: has ? f.preference.filter((x) => x !== p) : [...f.preference, p],
      };
    });
  }

  function validate() {
    const e = {};
    if (!form.destinationId) e.destinationId = '请选择目的地';
    if (!form.date) e.date = '请选择出行日期';
    if (!form.days) e.days = '请选择行程天数';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setGenerateError('');
    setResult(null);
    if (!validate()) return;

    setGenerating(true);
    try {
      const data = await api.createItinerary({
        destinationId: form.destinationId,
        date: form.date,
        holiday: form.holiday === '无' ? null : form.holiday,
        days: Number(form.days),
        budgetTier: form.budgetTier,
        preference: form.preference,
      });
      setResult(data);
      loadItineraries();
    } catch (err) {
      setGenerateError(err.message || '生成失败，请稍后重试');
    } finally {
      setGenerating(false);
    }
  }

  async function onDelete(id) {
    if (!window.confirm('确定删除这条攻略吗？删除后无法恢复。')) return;
    setDeletingId(id);
    try {
      await api.removeItinerary(id);
      loadItineraries();
    } catch (err) {
      window.alert(err.message || '删除失败，请稍后重试');
    } finally {
      setDeletingId(null);
    }
  }

  const contentOk = result && result.content && Array.isArray(result.content.days);
  const dayList = contentOk ? result.content.days : [];

  // 计算行程节点全局序号与地图路线节点（缺坐标的节点跳过）
  const routeNodes = [];
  let seq = 0;
  dayList.forEach((day) => {
    (day.items || []).forEach((it) => {
      seq += 1;
      it._seq = seq;
      if (it.lng != null && it.lat != null) {
        routeNodes.push({ id: `node-${seq}`, name: it.name, lng: it.lng, lat: it.lat, seq });
      }
    });
  });
  const mapCurrent = coords && coords.lng != null ? coords : DEFAULT_CITY;

  function scrollToItem(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function onNodeClick(id) {
    setSelectedId(id);
    scrollToItem(id);
  }
  function onItemFocus(id) {
    setSelectedId(id);
    if (mapRef.current) mapRef.current.focusMarker(id);
  }

  return (
    <div className="page">
      <h1>生成行程</h1>

      <form className="itinerary-form" onSubmit={onSubmit}>
        <div className="form-field">
          <label>目的地</label>
          <select
            value={form.destinationId}
            onChange={(e) => setField('destinationId', e.target.value)}
            disabled={destLoading}
          >
            <option value="">{destLoading ? '加载中...' : '请选择目的地'}</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          {destError && <span className="field-error">{destError}</span>}
          {errors.destinationId && <span className="field-error">{errors.destinationId}</span>}
        </div>

        <div className="form-field">
          <label>出行日期</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setField('date', e.target.value)}
          />
          {errors.date && <span className="field-error">{errors.date}</span>}
        </div>

        <div className="form-field">
          <label>节假日标签</label>
          <select
            value={form.holiday}
            onChange={(e) => setField('holiday', e.target.value)}
          >
            {HOLIDAYS.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>行程天数</label>
          <select value={form.days} onChange={(e) => setField('days', e.target.value)}>
            {DAY_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d} 天
              </option>
            ))}
          </select>
          {errors.days && <span className="field-error">{errors.days}</span>}
        </div>

        <div className="form-field">
          <label>预算档次</label>
          <select
            value={form.budgetTier}
            onChange={(e) => setField('budgetTier', e.target.value)}
          >
            {BUDGETS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>偏好标签（可多选，选填）</label>
          <div className="checkbox-group">
            {PREFERENCES.map((p) => (
              <label key={p} className="checkbox">
                <input
                  type="checkbox"
                  checked={form.preference.includes(p)}
                  onChange={() => togglePreference(p)}
                />
                {p}
              </label>
            ))}
          </div>
        </div>

        <button type="submit" className="primary" disabled={generating}>
          {generating ? '正在生成行程...' : '生成行程'}
        </button>
      </form>

      {generating && <Loading text="正在生成行程..." />}
      {!generating && generateError && <Error text={generateError} />}

      {!generating && result && !contentOk && (
        <div className="notice">行程内容暂无法解析</div>
      )}

      {!generating && result && contentOk && (
        <div>
          <div className="notice">
            已自动保存到「我的攻略」
            {result.source === 'AI' ? '（AI 生成）' : '（本地模板）'}
          </div>
          {result.fallbackNotice && <div className="notice warn">{result.fallbackNotice}</div>}

          {routeNodes.length > 0 && (
            <MapView
              ref={mapRef}
              route={{ nodes: routeNodes }}
              currentPosition={mapCurrent}
              selectedId={selectedId}
              onMarkerClick={onNodeClick}
            />
          )}

          <div className="timeline">
            {dayList.map((day) => (
              <div className="card timeline-item" key={day.day}>
                <h3>
                  第 {day.day} 天{day.title ? ` · ${day.title}` : ''}
                </h3>
                <ol className="day-items">
                  {(day.items || []).map((it, i) => {
                    const nid = `node-${it._seq}`;
                    const noCoord = it.lng == null || it.lat == null;
                    return (
                      <li
                        key={i}
                        id={nid}
                        className={selectedId === nid ? 'selected' : ''}
                        onClick={() => onItemFocus(nid)}
                      >
                        <strong>{it.name}</strong>
                        {noCoord && <span className="muted">（该地点暂无坐标）</span>}
                        {it.note ? <span className="muted">　{it.note}</span> : null}
                      </li>
                    );
                  })}
                </ol>
                {day.meal ? <p>用餐：{day.meal}</p> : null}
                {day.rest ? <p>休息：{day.rest}</p> : null}
                {day.tip ? <p className="muted">提示：{day.tip}</p> : null}
              </div>
            ))}
          </div>
        </div>
      )}

      <h2>我的攻略</h2>
      {listLoading && <Loading />}
      {!listLoading && listError && <Error text={listError} />}
      {!listLoading && !listError && itineraries.length === 0 && (
        <Empty text="还没有保存的攻略，去生成一条吧" />
      )}
      {!listLoading && !listError && itineraries.length > 0 && (
        <ul className="list">
          {itineraries.map((it) => (
            <li key={it.id} className="list-item">
              <div className="itinerary-row">
                <div>
                  <strong>{it.destinationName || '（目标已失效）'}</strong>
                  <div className="meta">
                    出行日期 {it.travelDate || '—'} · {it.days} 天 · 来源 {it.source || '—'}
                  </div>
                  <div className="meta">生成时间 {formatTime(it.createdAt)}</div>
                </div>
                <button
                  className="danger"
                  disabled={deletingId === it.id}
                  onClick={() => onDelete(it.id)}
                >
                  {deletingId === it.id ? '删除中...' : '删除'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

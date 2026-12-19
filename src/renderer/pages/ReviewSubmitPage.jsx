import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import * as api from '../api';
import Loading from '../components/Loading';
import Empty from '../components/Empty';

const PERIODS = ['旺季', '淡季', '节假日'];
const RATINGS = [5, 4, 3, 2, 1];

export default function ReviewSubmitPage() {
  const [searchParams] = useSearchParams();
  const targetType = searchParams.get('targetType');
  const targetId = searchParams.get('targetId');

  const [targetName, setTargetName] = useState('');
  const [targetLoading, setTargetLoading] = useState(true);

  const [form, setForm] = useState({
    rating: '',
    content: '',
    travelDate: '',
    periodTag: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const hasTarget = targetType && targetId;

  useEffect(() => {
    if (!hasTarget) {
      setTargetLoading(false);
      return;
    }
    let alive = true;
    setTargetLoading(true);
    const fetchName =
      targetType === 'destination'
        ? api.getDestinationById(targetId)
        : api.getAttractionById(targetId);
    fetchName
      .then((d) => {
        if (alive) setTargetName(d && d.name ? d.name : '');
      })
      .catch(() => {
        if (alive) setTargetName('');
      })
      .finally(() => {
        if (alive) setTargetLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [targetType, targetId, hasTarget]);

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  }

  function validate() {
    const e = {};
    if (!form.rating) e.rating = '请选择评分';
    const content = form.content.trim();
    if (!content) e.content = '请填写评价内容';
    else if (content.length < 5) e.content = '评价内容至少 5 个字';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.createReview({
        targetType,
        targetId,
        rating: Number(form.rating),
        content: form.content.trim(),
        travelDate: form.travelDate || null,
        periodTag: form.periodTag || null,
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err.message || '提交失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  }

  const detailLink = hasTarget
    ? targetType === 'destination'
      ? `/destination/${targetId}`
      : `/attraction/${targetId}`
    : null;

  if (!hasTarget) {
    return (
      <div className="page">
        <h1>发表评价</h1>
        <Empty text="请从目的地或景点详情页进入以发表评价" />
      </div>
    );
  }

  if (targetLoading) {
    return (
      <div className="page">
        <h1>发表评价</h1>
        <Loading text="正在加载评价目标..." />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="page">
        <h1>发表评价</h1>
        <div className="notice">评价已提交</div>
        {detailLink && <Link to={detailLink}>返回详情页查看评价 →</Link>}
      </div>
    );
  }

  return (
    <div className="page">
      <h1>发表评价</h1>
      <p className="meta">正在评价：{targetName || `目标 #${targetId}`}</p>

      <form className="itinerary-form" onSubmit={onSubmit}>
        <div className="form-field">
          <label>评分</label>
          <select value={form.rating} onChange={(e) => setField('rating', e.target.value)}>
            <option value="">请选择评分</option>
            {RATINGS.map((r) => (
              <option key={r} value={r}>
                {r} 分
              </option>
            ))}
          </select>
          {errors.rating && <span className="field-error">{errors.rating}</span>}
        </div>

        <div className="form-field">
          <label>评价文字（至少 5 个字）</label>
          <textarea
            rows={4}
            value={form.content}
            onChange={(e) => setField('content', e.target.value)}
            placeholder="说说你的真实体验..."
          />
          {errors.content && <span className="field-error">{errors.content}</span>}
        </div>

        <div className="form-field">
          <label>出行日期</label>
          <input
            type="date"
            value={form.travelDate}
            onChange={(e) => setField('travelDate', e.target.value)}
          />
        </div>

        <div className="form-field">
          <label>时段标签</label>
          <select value={form.periodTag} onChange={(e) => setField('periodTag', e.target.value)}>
            <option value="">请选择</option>
            {PERIODS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>图片（占位，本轮不上传）</label>
          <input type="text" disabled placeholder="图片上传后续版本开放" />
        </div>

        <button type="submit" className="primary" disabled={submitting}>
          {submitting ? '提交中...' : '提交评价'}
        </button>
        {submitError && <div className="field-error" style={{ marginTop: 10 }}>{submitError}</div>}
      </form>
    </div>
  );
}

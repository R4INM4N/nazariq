import React, { useMemo, useState } from 'react';
import { MessageSquareHeart, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { formatDate, SECTORS, todayISO } from '../lib/formatters';
import type { CustomerFeedback, Sector, Sentiment } from '../types';

const emptyFeedback: Omit<CustomerFeedback, 'id'> = {
  segment: 'Apparel & Textiles',
  theme: '',
  sentiment: 'Neutral',
  quote: '',
  source_channel: 'Owner Interview',
  consent_verified: true,
  observed_date: todayISO(),
  actionable_note: '',
};

const SENTIMENT_COLORS: Record<Sentiment, string> = {
  Positive: '#0d7c66',
  Neutral: '#64748b',
  Negative: '#b42318',
};

export const CustomerInsightsPage: React.FC = () => {
  const { data, addFeedback, deleteFeedback } = useApp();
  const [sentimentFilter, setSentimentFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Omit<CustomerFeedback, 'id'>>(emptyFeedback);

  const filtered = useMemo(() => {
    return data.feedback.filter((f) => sentimentFilter === 'All' || f.sentiment === sentimentFilter);
  }, [data.feedback, sentimentFilter]);

  const sentimentData = useMemo(() => {
    const counts: Record<Sentiment, number> = { Positive: 0, Neutral: 0, Negative: 0 };
    data.feedback.forEach((f) => {
      counts[f.sentiment] += 1;
    });
    return (['Positive', 'Neutral', 'Negative'] as Sentiment[]).map((name) => ({
      name,
      value: counts[name],
    }));
  }, [data.feedback]);

  const themeData = useMemo(() => {
    const map = new Map<string, number>();
    data.feedback.forEach((f) => {
      map.set(f.theme, (map.get(f.theme) ?? 0) + 1);
    });
    return Array.from(map.entries()).map(([theme, count]) => ({
      theme: theme.length > 20 ? `${theme.slice(0, 20)}…` : theme,
      count,
    }));
  }, [data.feedback]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.theme.trim() || !form.quote.trim()) return;
    await addFeedback(form);
    setModalOpen(false);
    setForm({ ...emptyFeedback, observed_date: todayISO() });
  };

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <div className="page-eyebrow">Customer Insights</div>
          <h1 className="page-title">Authorized Feedback & Theme Signals</h1>
          <p className="page-desc">
            Organize voluntarily supplied customer feedback and owner interview notes without collecting unnecessary personal data.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)} id="add-feedback-btn">
          <Plus size={14} /> Add Feedback Entry
        </button>
      </div>

      {/* Charts */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Sentiment Breakdown</div>
            <div className="card-subtitle">{data.feedback.length} entries</div>
          </div>
          <div className="card-pad" style={{ height: 220, display: 'flex', alignItems: 'center' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sentimentData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={3}>
                  {sentimentData.map((entry) => (
                    <Cell key={entry.name} fill={SENTIMENT_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="stack-md" style={{ minWidth: 120, gap: 8 }}>
              {sentimentData.map((s) => (
                <div key={s.name} className="row-between" style={{ fontSize: 13 }}>
                  <span className="row-gap" style={{ gap: 6 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 99, background: SENTIMENT_COLORS[s.name] }} />
                    {s.name}
                  </span>
                  <strong>{s.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Recurring Feedback Themes</div>
            <div className="card-subtitle">Frequency of cited customer topics</div>
          </div>
          <div className="card-pad" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={themeData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6ecf2" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11.5, fill: '#5c6d7e' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="theme" width={130} tick={{ fontSize: 11.5, fill: '#1c2f44' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#0c1a2a" radius={[0, 6, 6, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="row-gap">
        {['All', 'Positive', 'Neutral', 'Negative'].map((s) => (
          <button
            key={s}
            type="button"
            className={`btn btn-sm ${sentimentFilter === s ? 'btn-dark' : 'btn-outline'}`}
            onClick={() => setSentimentFilter(s)}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Feedback Cards */}
      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon"><MessageSquareHeart size={20} /></div>
          <div style={{ fontWeight: 600, color: 'var(--ink)' }}>No feedback entries</div>
          <div>Capture authorized feedback notes to uncover actionable customer themes.</div>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((fb) => (
            <div key={fb.id} className="card card-pad stack-md" style={{ gap: 10 }}>
              <div className="row-between">
                <div className="row-gap">
                  <span
                    className={`badge ${
                      fb.sentiment === 'Positive'
                        ? 'badge-success'
                        : fb.sentiment === 'Negative'
                        ? 'badge-danger'
                        : 'badge-neutral'
                    }`}
                  >
                    {fb.sentiment}
                  </span>
                  <span className="badge badge-neutral">{fb.segment}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ color: 'var(--danger)' }}
                  aria-label="Delete feedback"
                  onClick={() => deleteFeedback(fb.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--ink)' }}>{fb.theme}</div>
              <blockquote
                style={{
                  margin: 0,
                  paddingLeft: 12,
                  borderLeft: '3px solid var(--border-strong)',
                  fontStyle: 'italic',
                  color: 'var(--ink-2)',
                  fontSize: 13.5,
                }}
              >
                “{fb.quote}”
              </blockquote>
              {fb.actionable_note && (
                <div style={{ fontSize: 12.5, background: 'var(--accent-soft)', color: 'var(--accent-hover)', padding: '8px 10px', borderRadius: 6 }}>
                  <strong>Follow-up idea:</strong> {fb.actionable_note}
                </div>
              )}
              <div className="row-between" style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 'auto' }}>
                <span className="row-gap" style={{ gap: 4 }}>
                  <ShieldCheck size={13} color="var(--accent)" />
                  {fb.consent_verified ? 'Authorized' : 'Pending consent'} · {fb.source_channel}
                </span>
                <span>{formatDate(fb.observed_date)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title="Add Authorized Feedback Entry"
        subtitle="Avoid storing personal names or phone numbers; keep notes focused on product and service themes."
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="feedback-form" className="btn btn-primary">Save Feedback</button>
          </>
        }
      >
        <form id="feedback-form" onSubmit={handleSave} className="form-grid">
          <div className="field">
            <label htmlFor="fb-theme">Theme *</label>
            <input id="fb-theme" className="input" required value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })} placeholder="e.g., Sizing & Fit Consistency" />
          </div>
          <div className="field">
            <label htmlFor="fb-sent">Sentiment</label>
            <select id="fb-sent" className="select" value={form.sentiment} onChange={(e) => setForm({ ...form, sentiment: e.target.value as Sentiment })}>
              <option value="Positive">Positive</option>
              <option value="Neutral">Neutral</option>
              <option value="Negative">Negative</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="fb-seg">Segment</label>
            <select id="fb-seg" className="select" value={form.segment} onChange={(e) => setForm({ ...form, segment: e.target.value as Sector })}>
              {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="fb-channel">Source Channel</label>
            <input id="fb-channel" className="input" value={form.source_channel} onChange={(e) => setForm({ ...form, source_channel: e.target.value })} />
          </div>
          <div className="field form-full">
            <label htmlFor="fb-quote">Feedback Quote / Summary *</label>
            <textarea id="fb-quote" className="textarea" required value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} />
          </div>
          <div className="field form-full">
            <label htmlFor="fb-note">Actionable Follow-up Note</label>
            <input id="fb-note" className="input" value={form.actionable_note} onChange={(e) => setForm({ ...form, actionable_note: e.target.value })} />
          </div>
          <div className="field form-full" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <input id="fb-consent" type="checkbox" checked={form.consent_verified} onChange={(e) => setForm({ ...form, consent_verified: e.target.checked })} />
            <label htmlFor="fb-consent" style={{ fontWeight: 500 }}>Confirmed voluntary / authorized feedback with personal identifiers minimized</label>
          </div>
        </form>
      </Modal>
    </div>
  );
};

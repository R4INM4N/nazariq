import React, { useMemo, useState } from 'react';
import { Activity, Plus, Search, Trash2, Calendar, Link2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { formatDate, SECTORS, todayISO } from '../lib/formatters';
import type { ImpactLevel, MarketSignal, Sector, SignalDirection, SignalType } from '../types';

const SIGNAL_TYPES: SignalType[] = ['Pricing', 'Customer', 'Assortment', 'Local Demand', 'Channel'];

const emptySignal: Omit<MarketSignal, 'id'> = {
  title: '',
  signal_type: 'Pricing',
  sector: 'Apparel & Textiles',
  summary: '',
  impact_level: 'Medium',
  direction: 'Opportunity',
  source_name: '',
  source_url: '',
  observed_date: todayISO(),
  confidence: 'Medium',
  is_estimate: false,
};

export const MarketPulsePage: React.FC = () => {
  const { data, addSignal, deleteSignal } = useApp();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Omit<MarketSignal, 'id'>>(emptySignal);

  const filtered = useMemo(() => {
    return data.signals.filter((s) => {
      const q = search.trim().toLowerCase();
      return (
        (typeFilter === 'All' || s.signal_type === typeFilter) &&
        (sectorFilter === 'All' || s.sector === sectorFilter) &&
        (!q || s.title.toLowerCase().includes(q) || s.summary.toLowerCase().includes(q) || s.source_name.toLowerCase().includes(q))
      );
    });
  }, [data.signals, search, sectorFilter, typeFilter]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.source_name.trim()) return;
    await addSignal(form);
    setModalOpen(false);
    setForm({ ...emptySignal, observed_date: todayISO() });
  };

  const dirBadge = (d: SignalDirection) =>
    d === 'Opportunity' ? 'badge-success' : d === 'Risk' ? 'badge-danger' : 'badge-neutral';

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <div className="page-eyebrow">Market Research</div>
          <h1 className="page-title">Market Pulse & Evidence Log</h1>
          <p className="page-desc">
            Track pricing shifts, assortment changes, channel behaviors, and local demand with source dates and confidence labels.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)} id="add-signal-btn">
          <Plus size={14} /> Log Market Signal
        </button>
      </div>

      {/* Filters */}
      <div className="toolbar" style={{ marginBottom: 0 }}>
        <div className="search-box">
          <Search size={15} />
          <input
            className="input"
            placeholder="Search signals or sources..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="select" style={{ width: 'auto', minWidth: 150 }} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="All">All Types</option>
          {SIGNAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="select" style={{ width: 'auto', minWidth: 175 }} value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)}>
          <option value="All">All Sectors</option>
          {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon"><Activity size={20} /></div>
          <div style={{ fontWeight: 600, color: 'var(--ink)' }}>No market signals found</div>
          <div>Log your first dated observation to build your sector evidence base.</div>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((sig) => (
            <article key={sig.id} className="card card-pad stack-md" style={{ gap: 10 }}>
              <div className="row-between">
                <div className="row-gap">
                  <span className={`badge ${dirBadge(sig.direction)}`}>{sig.direction}</span>
                  <span className="badge badge-neutral">{sig.signal_type}</span>
                  {sig.is_estimate && <span className="badge badge-warn">Estimate</span>}
                  {sig.is_sample && <span className="badge badge-info">Illustrative</span>}
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ color: 'var(--danger)' }}
                  aria-label="Delete signal"
                  onClick={() => deleteSignal(sig.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <h3 style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.35 }}>{sig.title}</h3>
              <p style={{ fontSize: 13.5, color: 'var(--muted)' }}>{sig.summary}</p>

              <div
                style={{
                  borderTop: '1px solid var(--border)',
                  paddingTop: 10,
                  marginTop: 'auto',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 12,
                  fontSize: 12,
                  color: 'var(--muted)',
                }}
              >
                <span className="row-gap" style={{ gap: 4 }}>
                  <Calendar size={13} /> {formatDate(sig.observed_date)}
                </span>
                <span className="row-gap" style={{ gap: 4 }}>
                  <Link2 size={13} /> {sig.source_name}
                </span>
                <span style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--ink-2)' }}>
                  Confidence: {sig.confidence} · {sig.sector}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title="Log Market Research Signal"
        subtitle="Document what changed, where you observed it, and how confident you are in the source."
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="signal-form" className="btn btn-primary">Save Signal</button>
          </>
        }
      >
        <form id="signal-form" onSubmit={handleAdd} className="form-grid">
          <div className="field form-full">
            <label htmlFor="sig-title">Signal Headline *</label>
            <input id="sig-title" className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g., Local competitors introducing festive combo pricing" />
          </div>
          <div className="field">
            <label htmlFor="sig-type">Signal Type</label>
            <select id="sig-type" className="select" value={form.signal_type} onChange={(e) => setForm({ ...form, signal_type: e.target.value as SignalType })}>
              {SIGNAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="sig-sector">Sector</label>
            <select id="sig-sector" className="select" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value as Sector })}>
              {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="sig-dir">Direction</label>
            <select id="sig-dir" className="select" value={form.direction} onChange={(e) => setForm({ ...form, direction: e.target.value as SignalDirection })}>
              <option value="Opportunity">Opportunity</option>
              <option value="Risk">Risk</option>
              <option value="Neutral">Neutral</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="sig-conf">Confidence</label>
            <select id="sig-conf" className="select" value={form.confidence} onChange={(e) => setForm({ ...form, confidence: e.target.value as ImpactLevel })}>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="sig-source">Source Name *</label>
            <input id="sig-source" className="input" required value={form.source_name} onChange={(e) => setForm({ ...form, source_name: e.target.value })} placeholder="e.g., Public Instagram catalogue" />
          </div>
          <div className="field">
            <label htmlFor="sig-date">Observed Date *</label>
            <input id="sig-date" type="date" className="input" required value={form.observed_date} onChange={(e) => setForm({ ...form, observed_date: e.target.value })} />
          </div>
          <div className="field form-full">
            <label htmlFor="sig-summary">Evidence Summary *</label>
            <textarea id="sig-summary" className="textarea" required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          </div>
          <div className="field form-full" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <input id="sig-est" type="checkbox" checked={form.is_estimate} onChange={(e) => setForm({ ...form, is_estimate: e.target.checked })} />
            <label htmlFor="sig-est" style={{ fontWeight: 500 }}>Label this observation as an estimate rather than direct verified fact</label>
          </div>
        </form>
      </Modal>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Download, Pencil, Plus, Search, Target, Trash2 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { downloadCSV, formatDate, formatINR, SECTORS, todayISO } from '../lib/formatters';
import type { Competitor, Sector, ThreatLevel, VerificationStatus } from '../types';

const emptyForm: Omit<Competitor, 'id'> = {
  name: '',
  sector: 'Apparel & Textiles',
  location: 'Ahmedabad',
  positioning: '',
  avg_price_inr: 1500,
  price_band: '',
  primary_channel: 'In-Store + WhatsApp',
  strengths: '',
  gaps: '',
  source_name: 'Public storefront observation',
  observed_date: todayISO(),
  verification_status: 'Verified',
  threat_level: 'Medium',
  website_url: '',
};

export const CompetitorsPage: React.FC = () => {
  const { data, addCompetitor, updateCompetitor, deleteCompetitor } = useApp();
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Competitor, 'id'>>(emptyForm);

  const filtered = useMemo(() => {
    return data.competitors.filter((c) => {
      const matchesSector = sectorFilter === 'All' || c.sector === sectorFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.positioning.toLowerCase().includes(q);
      return matchesSector && matchesSearch;
    });
  }, [data.competitors, search, sectorFilter]);

  const chartData = useMemo(
    () =>
      filtered.slice(0, 8).map((c) => ({
        name: c.name.length > 18 ? `${c.name.slice(0, 18)}…` : c.name,
        avgPrice: Number(c.avg_price_inr),
      })),
    [filtered]
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm, observed_date: todayISO() });
    setModalOpen(true);
  };

  const openEdit = (comp: Competitor) => {
    setEditingId(comp.id);
    const { id: _unused, ...rest } = comp;
    setForm(rest);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      await updateCompetitor(editingId, form);
    } else {
      await addCompetitor(form);
    }
    setModalOpen(false);
  };

  const exportCsv = () => {
    downloadCSV(
      'nazariq-competitors.csv',
      ['Name', 'Sector', 'Location', 'Positioning', 'Avg Price (INR)', 'Price Band', 'Channel', 'Source', 'Observed Date', 'Status', 'Threat'],
      filtered.map((c) => [
        c.name,
        c.sector,
        c.location,
        c.positioning,
        c.avg_price_inr,
        c.price_band,
        c.primary_channel,
        c.source_name,
        c.observed_date,
        c.verification_status,
        c.threat_level,
      ])
    );
  };

  const badgeForStatus = (status: VerificationStatus) => {
    if (status === 'Verified') return 'badge-success';
    if (status === 'Estimate') return 'badge-warn';
    return 'badge-info';
  };

  const badgeForThreat = (level: ThreatLevel) => {
    if (level === 'High') return 'badge-danger';
    if (level === 'Medium') return 'badge-warn';
    return 'badge-neutral';
  };

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <div className="page-eyebrow">Competitor Tracking</div>
          <h1 className="page-title">Local Competitor Matrix</h1>
          <p className="page-desc">
            Compare pricing bands, channels, strengths, and gaps using source-dated observations.
          </p>
        </div>
        <div className="row-gap">
          <button type="button" className="btn btn-outline btn-sm" onClick={exportCsv}>
            <Download size={14} /> Export CSV
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={openAdd} id="add-competitor-btn">
            <Plus size={14} /> Add Competitor
          </button>
        </div>
      </div>

      {/* Price Benchmark Chart */}
      {chartData.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Average Observed Price Benchmark (INR)</div>
              <div className="card-subtitle">Comparing filtered competitors by midpoint observed price</div>
            </div>
          </div>
          <div className="card-pad" style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6ecf2" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11.5, fill: '#5c6d7e' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11.5, fill: '#5c6d7e' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  formatter={(v) => formatINR(Number(v ?? 0))}
                  contentStyle={{ borderRadius: 8, border: '1px solid #dde4eb', fontSize: 12.5 }}
                />
                <Bar dataKey="avgPrice" name="Avg Price" fill="#0d7c66" radius={[6, 6, 0, 0]} maxBarSize={54} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="card">
        <div className="card-header">
          <div className="toolbar" style={{ marginBottom: 0, width: '100%' }}>
            <div className="search-box">
              <Search size={15} />
              <input
                className="input"
                placeholder="Search competitor, area, positioning..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                id="competitor-search-input"
              />
            </div>
            <select
              className="select"
              style={{ width: 'auto', minWidth: 180 }}
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              aria-label="Filter by sector"
            >
              <option value="All">All Sectors</option>
              {SECTORS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <span style={{ marginLeft: 'auto', fontSize: 12.5, color: 'var(--muted)' }}>
              {filtered.length} competitor{filtered.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Target size={20} /></div>
            <div style={{ fontWeight: 600, color: 'var(--ink)' }}>No matching competitors</div>
            <div>Try clearing filters or log your first local competitor observation.</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Competitor</th>
                  <th>Positioning & Channel</th>
                  <th>Observed Pricing</th>
                  <th>Evidence & Date</th>
                  <th>Threat</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((comp) => (
                  <tr key={comp.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{comp.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{comp.location} · {comp.sector}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{comp.positioning || '—'}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{comp.primary_channel}</div>
                      {comp.gaps && (
                        <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 4 }}>
                          Gap: {comp.gaps}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{formatINR(comp.avg_price_inr)}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{comp.price_band || 'Midpoint estimate'}</div>
                    </td>
                    <td>
                      <span className={`badge ${badgeForStatus(comp.verification_status)}`}>
                        {comp.verification_status}
                      </span>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                        {formatDate(comp.observed_date)}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted-light)' }}>{comp.source_name}</div>
                    </td>
                    <td>
                      <span className={`badge ${badgeForThreat(comp.threat_level)}`}>{comp.threat_level}</span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        aria-label={`Edit ${comp.name}`}
                        onClick={() => openEdit(comp)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        aria-label={`Delete ${comp.name}`}
                        onClick={() => deleteCompetitor(comp.id)}
                        style={{ color: 'var(--danger)' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Competitor Observation' : 'Add Competitor Observation'}
        subtitle="Record dated public observations and flag whether figures are verified or estimates."
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="competitor-form" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Add Competitor'}
            </button>
          </>
        }
      >
        <form id="competitor-form" onSubmit={handleSave} className="form-grid">
          <div className="field form-full">
            <label htmlFor="comp-name">Competitor Name *</label>
            <input
              id="comp-name"
              className="input"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., CG Road Cotton Studio"
            />
          </div>
          <div className="field">
            <label htmlFor="comp-sector">Sector</label>
            <select
              id="comp-sector"
              className="select"
              value={form.sector}
              onChange={(e) => setForm({ ...form, sector: e.target.value as Sector })}
            >
              {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="comp-location">Location / Area</label>
            <input
              id="comp-location"
              className="input"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="comp-price">Average Observed Price (INR)</label>
            <input
              id="comp-price"
              type="number"
              min={0}
              className="input"
              value={form.avg_price_inr}
              onChange={(e) => setForm({ ...form, avg_price_inr: Number(e.target.value) })}
            />
          </div>
          <div className="field">
            <label htmlFor="comp-band">Price Band</label>
            <input
              id="comp-band"
              className="input"
              value={form.price_band}
              onChange={(e) => setForm({ ...form, price_band: e.target.value })}
              placeholder="e.g., ₹950 – ₹2,400"
            />
          </div>
          <div className="field">
            <label htmlFor="comp-pos">Positioning</label>
            <input
              id="comp-pos"
              className="input"
              value={form.positioning}
              onChange={(e) => setForm({ ...form, positioning: e.target.value })}
              placeholder="e.g., Premium Everyday Ethnic"
            />
          </div>
          <div className="field">
            <label htmlFor="comp-channel">Primary Channel</label>
            <input
              id="comp-channel"
              className="input"
              value={form.primary_channel}
              onChange={(e) => setForm({ ...form, primary_channel: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="comp-status">Verification Status</label>
            <select
              id="comp-status"
              className="select"
              value={form.verification_status}
              onChange={(e) => setForm({ ...form, verification_status: e.target.value as VerificationStatus })}
            >
              <option value="Verified">Verified</option>
              <option value="Estimate">Estimate</option>
              <option value="Illustrative">Illustrative</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="comp-threat">Threat Level</label>
            <select
              id="comp-threat"
              className="select"
              value={form.threat_level}
              onChange={(e) => setForm({ ...form, threat_level: e.target.value as ThreatLevel })}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="comp-source">Source Name *</label>
            <input
              id="comp-source"
              className="input"
              required
              value={form.source_name}
              onChange={(e) => setForm({ ...form, source_name: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="comp-date">Observation Date *</label>
            <input
              id="comp-date"
              type="date"
              className="input"
              required
              value={form.observed_date}
              onChange={(e) => setForm({ ...form, observed_date: e.target.value })}
            />
          </div>
          <div className="field form-full">
            <label htmlFor="comp-strengths">Observed Strengths</label>
            <textarea
              id="comp-strengths"
              className="textarea"
              value={form.strengths}
              onChange={(e) => setForm({ ...form, strengths: e.target.value })}
            />
          </div>
          <div className="field form-full">
            <label htmlFor="comp-gaps">Identified Gaps / Opportunities</label>
            <textarea
              id="comp-gaps"
              className="textarea"
              value={form.gaps}
              onChange={(e) => setForm({ ...form, gaps: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

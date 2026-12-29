import React, { useMemo, useState } from 'react';
import { CheckCircle2, Lightbulb, PlayCircle, Plus, ShieldAlert, Trash2, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { formatDate } from '../lib/formatters';
import type { ImpactLevel, Recommendation, RecommendationCategory, RecommendationStatus } from '../types';

const CATEGORIES: RecommendationCategory[] = ['Pricing', 'Assortment', 'Retention', 'Positioning', 'Operations', 'Reporting'];
const STATUS_FILTERS: Array<'All' | RecommendationStatus> = ['All', 'Needs Review', 'Approved', 'Applied', 'Measured', 'Draft', 'Rejected'];

const emptyRec: Omit<Recommendation, 'id'> = {
  title: '',
  category: 'Pricing',
  priority: 'High',
  status: 'Needs Review',
  plain_language_action: '',
  evidence_summary: '',
  assumptions: '',
  expected_impact: '',
  measurement_metric: '',
};

export const RecommendationsPage: React.FC = () => {
  const { data, profile, addRecommendation, updateRecommendation, deleteRecommendation } = useApp();
  const [statusFilter, setStatusFilter] = useState<'All' | RecommendationStatus>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Omit<Recommendation, 'id'>>(emptyRec);

  const filtered = useMemo(() => {
    return data.recommendations.filter((r) => statusFilter === 'All' || r.status === statusFilter);
  }, [data.recommendations, statusFilter]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.plain_language_action.trim()) return;
    await addRecommendation(form);
    setModalOpen(false);
    setForm(emptyRec);
  };

  const setStatus = async (rec: Recommendation, status: RecommendationStatus) => {
    await updateRecommendation(rec.id, {
      status,
      reviewed_by: profile?.full_name || 'Workspace Owner',
      reviewed_at: new Date().toISOString(),
    });
  };

  const statusBadge = (status: RecommendationStatus) => {
    if (status === 'Approved' || status === 'Measured') return 'badge-success';
    if (status === 'Applied') return 'badge-info';
    if (status === 'Needs Review') return 'badge-warn';
    if (status === 'Rejected') return 'badge-danger';
    return 'badge-neutral';
  };

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <div className="page-eyebrow">Business Recommendations</div>
          <h1 className="page-title">Evidence-Backed Action Queue</h1>
          <p className="page-desc">
            Every recommendation documents its evidence, assumptions, and measurement metric — and requires human approval before execution or client delivery.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)} id="add-rec-btn">
          <Plus size={14} /> New Recommendation
        </button>
      </div>

      {/* Safeguard Notice */}
      <div
        className="card card-pad"
        style={{
          background: '#f7faf9',
          borderColor: 'var(--accent-border)',
          display: 'flex',
          gap: 12,
          alignItems: 'flex-start',
        }}
      >
        <ShieldAlert size={18} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
        <div style={{ fontSize: 13, color: 'var(--ink-2)' }}>
          <strong>Human Review Gate:</strong> Items marked <em>Needs Review</em> must be verified by an owner or analyst against dated evidence before being applied or shared in a client report.
        </div>
      </div>

      {/* Filter Pills */}
      <div className="row-gap">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            className={`btn btn-sm ${statusFilter === st ? 'btn-dark' : 'btn-outline'}`}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon"><Lightbulb size={20} /></div>
          <div style={{ fontWeight: 600, color: 'var(--ink)' }}>No recommendations in this status</div>
          <div>Add a plain-language action linked to your market research and feedback.</div>
        </div>
      ) : (
        <div className="stack-md">
          {filtered.map((rec) => (
            <article key={rec.id} className="card card-pad stack-md">
              <div className="row-between">
                <div className="row-gap">
                  <span className={`badge ${statusBadge(rec.status)}`}>{rec.status}</span>
                  <span className="badge badge-neutral">{rec.category}</span>
                  <span className={`badge ${rec.priority === 'High' ? 'badge-danger' : 'badge-neutral'}`}>
                    {rec.priority} Priority
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ color: 'var(--danger)' }}
                  aria-label="Delete recommendation"
                  onClick={() => deleteRecommendation(rec.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>{rec.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--ink-2)' }}>{rec.plain_language_action}</p>
              </div>

              <div className="grid-3" style={{ gap: 12 }}>
                <div style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 4 }}>Supporting Evidence</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>{rec.evidence_summary}</div>
                </div>
                <div style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 4 }}>Key Assumptions</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>{rec.assumptions}</div>
                </div>
                <div style={{ background: 'var(--accent-soft)', border: '1px solid var(--accent-border)', borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-hover)', marginBottom: 4 }}>Expected Impact & Metric</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink)' }}>{rec.expected_impact}</div>
                  {rec.measurement_metric && (
                    <div style={{ fontSize: 11.5, color: 'var(--accent-hover)', marginTop: 4 }}>
                      Track: <strong>{rec.measurement_metric}</strong>
                    </div>
                  )}
                </div>
              </div>

              <div className="row-between" style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {rec.reviewed_by ? (
                    <>Reviewed by <strong>{rec.reviewed_by}</strong> on {formatDate(rec.reviewed_at)}</>
                  ) : (
                    'Awaiting human sign-off'
                  )}
                  {rec.outcome_notes && <span> · Outcome: {rec.outcome_notes}</span>}
                </div>
                <div className="row-gap">
                  {rec.status !== 'Approved' && rec.status !== 'Applied' && rec.status !== 'Measured' && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setStatus(rec, 'Approved')}>
                      <CheckCircle2 size={14} /> Approve
                    </button>
                  )}
                  {rec.status === 'Approved' && (
                    <button type="button" className="btn btn-dark btn-sm" onClick={() => setStatus(rec, 'Applied')}>
                      <PlayCircle size={14} /> Mark Applied
                    </button>
                  )}
                  {rec.status === 'Applied' && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setStatus(rec, 'Measured')}>
                      <CheckCircle2 size={14} /> Mark Measured
                    </button>
                  )}
                  {rec.status === 'Needs Review' && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatus(rec, 'Rejected')}>
                      <XCircle size={14} /> Defer / Reject
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title="Create Business Recommendation"
        subtitle="New recommendations enter 'Needs Review' until approved by a human decision-maker."
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="rec-form" className="btn btn-primary">Queue for Review</button>
          </>
        }
      >
        <form id="rec-form" onSubmit={handleSave} className="form-grid">
          <div className="field form-full">
            <label htmlFor="rec-title">Recommendation Title *</label>
            <input id="rec-title" className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="rec-cat">Category</label>
            <select id="rec-cat" className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as RecommendationCategory })}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="rec-prio">Priority</label>
            <select id="rec-prio" className="select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as ImpactLevel })}>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div className="field form-full">
            <label htmlFor="rec-action">Plain-Language Action *</label>
            <textarea id="rec-action" className="textarea" required value={form.plain_language_action} onChange={(e) => setForm({ ...form, plain_language_action: e.target.value })} />
          </div>
          <div className="field form-full">
            <label htmlFor="rec-ev">Evidence Summary *</label>
            <textarea id="rec-ev" className="textarea" required value={form.evidence_summary} onChange={(e) => setForm({ ...form, evidence_summary: e.target.value })} />
          </div>
          <div className="field form-full">
            <label htmlFor="rec-ass">Assumptions *</label>
            <textarea id="rec-ass" className="textarea" required value={form.assumptions} onChange={(e) => setForm({ ...form, assumptions: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="rec-imp">Expected Impact *</label>
            <input id="rec-imp" className="input" required value={form.expected_impact} onChange={(e) => setForm({ ...form, expected_impact: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="rec-metric">Measurement Metric</label>
            <input id="rec-metric" className="input" value={form.measurement_metric} onChange={(e) => setForm({ ...form, measurement_metric: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
};

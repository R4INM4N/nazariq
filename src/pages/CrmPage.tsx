import React, { useMemo, useState } from 'react';
import { Calendar, LayoutGrid, List, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { CRM_STAGES, formatDate, formatINR, PRICING_OFFERS, SECTORS, todayISO } from '../lib/formatters';
import type { CrmClient, CrmStage, OfferTier, Sector } from '../types';

const emptyClient: Omit<CrmClient, 'id'> = {
  business_name: '',
  contact_name: '',
  contact_email: '',
  contact_phone: '',
  sector: 'Apparel & Textiles',
  city: 'Ahmedabad',
  stage: 'Discover',
  offer_tier: 'Market Snapshot',
  deal_value_inr: 1499,
  next_action: '',
  follow_up_date: todayISO(),
  notes: '',
};

export const CrmPage: React.FC = () => {
  const { data, addClient, updateClient, deleteClient } = useApp();
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Omit<CrmClient, 'id'>>(emptyClient);

  const totalPipeline = useMemo(
    () => data.clients.reduce((sum, c) => sum + Number(c.deal_value_inr || 0), 0),
    [data.clients]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.business_name.trim() || !form.contact_name.trim()) return;
    await addClient(form);
    setModalOpen(false);
    setForm({ ...emptyClient, follow_up_date: todayISO() });
  };

  const handleTierChange = (tier: OfferTier) => {
    const match = PRICING_OFFERS.find((o) => o.tier === tier);
    setForm({
      ...form,
      offer_tier: tier,
      deal_value_inr: match && match.numericValue > 0 ? match.numericValue : form.deal_value_inr,
    });
  };

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <div className="page-eyebrow">CRM & Client Workspace</div>
          <h1 className="page-title">Acquisition & Delivery Pipeline</h1>
          <p className="page-desc">
            Move prospects across NazarIQ&apos;s operating cadence: Discover → Demonstrate → Pilot → Deliver → Retain.
          </p>
        </div>
        <div className="row-gap">
          <div className="row-gap" style={{ background: '#e9eef3', padding: 3, borderRadius: 8, gap: 2 }}>
            <button
              type="button"
              className={`btn btn-sm ${viewMode === 'board' ? 'btn-dark' : 'btn-ghost'}`}
              onClick={() => setViewMode('board')}
            >
              <LayoutGrid size={14} /> Board
            </button>
            <button
              type="button"
              className={`btn btn-sm ${viewMode === 'table' ? 'btn-dark' : 'btn-ghost'}`}
              onClick={() => setViewMode('table')}
            >
              <List size={14} /> Table
            </button>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)} id="add-client-btn">
            <Plus size={14} /> Add Client
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid-3">
        <div className="kpi-card">
          <span className="kpi-label">Total Pipeline Value</span>
          <div className="kpi-value">{formatINR(totalPipeline)}</div>
          <div className="kpi-meta">{data.clients.length} total accounts</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Active Pilots</span>
          <div className="kpi-value">{data.clients.filter((c) => c.stage === 'Pilot').length}</div>
          <div className="kpi-meta">Scoped validation engagements</div>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Retained Subscribers</span>
          <div className="kpi-value">{data.clients.filter((c) => c.stage === 'Retain').length}</div>
          <div className="kpi-meta">Recurring monthly intelligence briefs</div>
        </div>
      </div>

      {viewMode === 'board' ? (
        <div className="kanban-board">
          {CRM_STAGES.map((stage) => {
            const stageClients = data.clients.filter((c) => c.stage === stage);
            return (
              <div key={stage} className="kanban-col">
                <div className="kanban-col-header">
                  <span>{stage}</span>
                  <span className="badge badge-neutral">{stageClients.length}</span>
                </div>
                {stageClients.length === 0 ? (
                  <div style={{ fontSize: 12, color: 'var(--muted-light)', textAlign: 'center', padding: '18px 8px' }}>
                    No accounts
                  </div>
                ) : (
                  stageClients.map((client) => (
                    <div key={client.id} className="kanban-card">
                      <div className="row-between" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', gap: 8 }}>
                        <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--ink)', minWidth: 0, flex: 1 }}>{client.business_name}</div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon"
                          style={{ width: 24, height: 24, color: 'var(--danger)', flexShrink: 0 }}
                          aria-label={`Remove ${client.business_name}`}
                          onClick={() => deleteClient(client.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                        {client.contact_name} · {client.city}
                      </div>
                      <div className="row-between">
                        <span className="badge badge-info">{client.offer_tier}</span>
                        <strong style={{ fontSize: 12.5, color: 'var(--ink)' }}>{formatINR(client.deal_value_inr)}</strong>
                      </div>
                      {client.next_action && (
                        <div style={{ fontSize: 11.5, color: 'var(--ink-2)', background: 'var(--surface-subtle)', padding: '6px 8px', borderRadius: 6 }}>
                          {client.next_action}
                        </div>
                      )}
                      <div className="row-between" style={{ fontSize: 11, color: 'var(--muted)' }}>
                        <span className="row-gap" style={{ gap: 4 }}>
                          <Calendar size={12} /> {formatDate(client.follow_up_date)}
                        </span>
                      </div>
                      <select
                        className="select"
                        style={{ padding: '5px 8px', fontSize: 12 }}
                        value={client.stage}
                        aria-label={`Move ${client.business_name} stage`}
                        onChange={(e) => updateClient(client.id, { stage: e.target.value as CrmStage })}
                      >
                        {CRM_STAGES.map((st) => <option key={st} value={st}>Stage: {st}</option>)}
                      </select>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Business & Contact</th>
                  <th>Sector</th>
                  <th>Offer & Value</th>
                  <th>Stage</th>
                  <th>Next Action</th>
                  <th>Follow-up</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.clients.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{c.business_name}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{c.contact_name} · {c.city}</div>
                    </td>
                    <td>{c.sector}</td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{formatINR(c.deal_value_inr)}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{c.offer_tier}</div>
                    </td>
                    <td>
                      <select
                        className="select"
                        style={{ width: 'auto', padding: '5px 8px', fontSize: 12 }}
                        value={c.stage}
                        onChange={(e) => updateClient(c.id, { stage: e.target.value as CrmStage })}
                      >
                        {CRM_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </td>
                    <td style={{ maxWidth: 230 }}>{c.next_action || '—'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDate(c.follow_up_date)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ color: 'var(--danger)' }}
                        aria-label="Delete client"
                        onClick={() => deleteClient(c.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        title="Add CRM Client or Prospect"
        subtitle="Track discovery calls, pilot agreements, and monthly retainer conversions."
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="crm-form" className="btn btn-primary">Save Client</button>
          </>
        }
      >
        <form id="crm-form" onSubmit={handleSave} className="form-grid">
          <div className="field">
            <label htmlFor="cli-biz">Business Name *</label>
            <input id="cli-biz" className="input" required value={form.business_name} onChange={(e) => setForm({ ...form, business_name: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="cli-contact">Contact Name *</label>
            <input id="cli-contact" className="input" required value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="cli-email">Email</label>
            <input id="cli-email" type="email" className="input" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="cli-phone">Phone / WhatsApp</label>
            <input id="cli-phone" className="input" value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="cli-sector">Sector</label>
            <select id="cli-sector" className="select" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value as Sector })}>
              {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="cli-stage">Pipeline Stage</label>
            <select id="cli-stage" className="select" value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as CrmStage })}>
              {CRM_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="cli-offer">Offer Tier</label>
            <select id="cli-offer" className="select" value={form.offer_tier} onChange={(e) => handleTierChange(e.target.value as OfferTier)}>
              {PRICING_OFFERS.map((o) => <option key={o.tier} value={o.tier}>{o.tier} ({o.price})</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="cli-val">Deal Value (INR)</label>
            <input id="cli-val" type="number" min={0} className="input" value={form.deal_value_inr} onChange={(e) => setForm({ ...form, deal_value_inr: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label htmlFor="cli-city">City / Area</label>
            <input id="cli-city" className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="cli-date">Follow-up Date</label>
            <input id="cli-date" type="date" className="input" value={form.follow_up_date} onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })} />
          </div>
          <div className="field form-full">
            <label htmlFor="cli-action">Next Action</label>
            <input id="cli-action" className="input" value={form.next_action} onChange={(e) => setForm({ ...form, next_action: e.target.value })} placeholder="e.g., Present sample competitor snapshot" />
          </div>
          <div className="field form-full">
            <label htmlFor="cli-notes">Notes</label>
            <textarea id="cli-notes" className="textarea" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
};

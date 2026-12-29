import React, { useState } from 'react';
import { Database, Save, ShieldCheck, RefreshCw, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDate, PRICING_OFFERS, SECTORS } from '../lib/formatters';
import { getSupabaseUrlHost } from '../lib/supabase';
import type { OfferTier, Sector } from '../types';

export const SettingsPage: React.FC = () => {
  const { profile, data, supabaseReady, isDemoMode, updateProfile, loadSampleData, clearSampleData } = useApp();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [companyName, setCompanyName] = useState(profile?.company_name || '');
  const [role, setRole] = useState(profile?.role || '');
  const [marketCity, setMarketCity] = useState(profile?.market_city || 'Ahmedabad, Gujarat');
  const [primarySector, setPrimarySector] = useState<Sector>(profile?.primary_sector || 'Apparel & Textiles');
  const [planTier, setPlanTier] = useState<OfferTier>(profile?.plan_tier || 'Monthly Essentials');
  const [retentionDays, setRetentionDays] = useState(profile?.data_retention_days || 365);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      full_name: fullName,
      company_name: companyName,
      role,
      market_city: marketCity,
      primary_sector: primarySector,
      plan_tier: planTier,
      data_retention_days: retentionDays,
    });
  };

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <div className="page-eyebrow">Governance & Accounts</div>
          <h1 className="page-title">Settings, Privacy & Security</h1>
          <p className="page-desc">
            Manage workspace identity, retention controls, Supabase connection status, and your chronological audit log.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Profile Form */}
        <form onSubmit={handleSave} className="card">
          <div className="card-header">
            <div className="card-title">Workspace Profile & Preferences</div>
          </div>
          <div className="card-pad stack-md">
            <div className="form-grid">
              <div className="field">
                <label htmlFor="set-name">Full Name</label>
                <input id="set-name" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="set-role">Role</label>
                <input id="set-role" className="input" value={role} onChange={(e) => setRole(e.target.value)} />
              </div>
              <div className="field form-full">
                <label htmlFor="set-company">Business / Workspace Name</label>
                <input id="set-company" className="input" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="set-city">Initial Market City</label>
                <input id="set-city" className="input" value={marketCity} onChange={(e) => setMarketCity(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="set-sector">Primary Sector</label>
                <select id="set-sector" className="select" value={primarySector} onChange={(e) => setPrimarySector(e.target.value as Sector)}>
                  {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="set-plan">Target Service Tier</label>
                <select id="set-plan" className="select" value={planTier} onChange={(e) => setPlanTier(e.target.value as OfferTier)}>
                  {PRICING_OFFERS.map((o) => <option key={o.tier} value={o.tier}>{o.tier} ({o.price})</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="set-ret">Data Retention Policy (Days)</label>
                <select id="set-ret" className="select" value={retentionDays} onChange={(e) => setRetentionDays(Number(e.target.value))}>
                  <option value={90}>90 days</option>
                  <option value={180}>180 days</option>
                  <option value={365}>365 days</option>
                  <option value={730}>730 days</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary btn-sm" id="save-settings-btn">
                <Save size={14} /> Save Preferences
              </button>
            </div>
          </div>
        </form>

        {/* Backend & Data Controls */}
        <div className="stack-md">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Supabase Security & Connection</div>
              {supabaseReady && !isDemoMode ? (
                <span className="badge badge-success"><ShieldCheck size={12} /> Connected</span>
              ) : (
                <span className="badge badge-info"><Database size={12} /> Preview Mode</span>
              )}
            </div>
            <div className="card-pad stack-md" style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>
              <div className="row-between">
                <span style={{ color: 'var(--muted)' }}>Supabase Host</span>
                <code style={{ fontSize: 12 }}>{getSupabaseUrlHost()}</code>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--muted)' }}>Account Email</span>
                <strong>{profile?.email || '—'}</strong>
              </div>
              <div className="row-between">
                <span style={{ color: 'var(--muted)' }}>Row-Level Security (RLS)</span>
                <span className="badge badge-success">Schema Enforced</span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                {supabaseReady && !isDemoMode
                  ? 'All records are persisted inside your Supabase Postgres database and isolated strictly by auth.uid().'
                  : 'Currently running in browser preview mode. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and run supabase/migrations/001_initial_schema.sql to activate live cloud auth and storage.'}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">Sample Dataset Controls</div>
            </div>
            <div className="card-pad row-gap">
              <button type="button" className="btn btn-outline btn-sm" onClick={loadSampleData}>
                <RefreshCw size={14} /> Load Sample Data
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={clearSampleData}>
                <Trash2 size={14} /> Clear Sample Rows
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Audit History */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Workspace Audit Log</div>
            <div className="card-subtitle">Traceable history of changes, approvals, and generated reports</div>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Module</th>
                <th>Record</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {data.auditLogs.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--muted)' }}>No audit entries logged yet.</td></tr>
              ) : (
                data.auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontWeight: 600, color: 'var(--ink)' }}>{log.action}</td>
                    <td><span className="badge badge-neutral">{log.entity_type}</span></td>
                    <td>{log.entity_label}</td>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--muted)' }}>{formatDate(log.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

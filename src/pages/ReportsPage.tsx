import React, { useMemo, useState } from 'react';
import { Download, FileBarChart2, Plus, Printer, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadCSV, downloadJSON, formatDate, formatINR, SECTORS } from '../lib/formatters';
import type { ReportType, Sector } from '../types';

export const ReportsPage: React.FC = () => {
  const { data, profile, addReport, deleteReport } = useApp();
  const [sector, setSector] = useState<Sector>(profile?.primary_sector || 'Apparel & Textiles');
  const [reportType, setReportType] = useState<ReportType>('Market Snapshot');
  const [clientName, setClientName] = useState(profile?.company_name || 'NAZARIQ Client');
  const [title, setTitle] = useState('');

  const scopedCompetitors = useMemo(
    () => data.competitors.filter((c) => c.sector === sector),
    [data.competitors, sector]
  );
  const scopedSignals = useMemo(
    () => data.signals.filter((s) => s.sector === sector),
    [data.signals, sector]
  );
  const scopedFeedback = useMemo(
    () => data.feedback.filter((f) => f.segment === sector),
    [data.feedback, sector]
  );
  const approvedRecs = useMemo(
    () => data.recommendations.filter((r) => r.status === 'Approved' || r.status === 'Applied' || r.status === 'Measured'),
    [data.recommendations]
  );
  const totalRevenue = useMemo(
    () => data.sales.reduce((sum, s) => sum + Number(s.revenue_inr || 0), 0),
    [data.sales]
  );
  const sources = useMemo(() => {
    const s = new Set<string>();
    scopedCompetitors.forEach((c) => s.add(`${c.source_name} (${formatDate(c.observed_date)})`));
    scopedSignals.forEach((sig) => s.add(`${sig.source_name} (${formatDate(sig.observed_date)})`));
    return Array.from(s);
  }, [scopedCompetitors, scopedSignals]);

  const hasSample =
    scopedCompetitors.some((c) => c.is_sample) || scopedSignals.some((s) => s.is_sample);
  const dataMode: 'Verified' | 'Mixed' | 'Illustrative' = hasSample ? 'Illustrative' : 'Verified';

  const generatedTitle = title.trim() || `${sector} — ${reportType}`;

  const handleSaveSnapshot = async () => {
    await addReport({
      title: generatedTitle,
      report_type: reportType,
      sector,
      client_name: clientName,
      executive_summary: `Prepared for ${clientName}. Synthesizes ${scopedCompetitors.length} competitors, ${scopedSignals.length} market signals, ${scopedFeedback.length} authorized feedback entries, and ${approvedRecs.length} human-approved recommendations.`,
      limitations_note: hasSample
        ? 'Contains fictional illustrative sample data for demonstration. Verify all material claims with dated public sources before commercial decisions.'
        : 'Compiled from logged workspace observations and authorized client feedback as of generation date.',
      data_mode: dataMode,
      snapshot_payload: {
        competitor_count: scopedCompetitors.length,
        signal_count: scopedSignals.length,
        feedback_count: scopedFeedback.length,
        approved_recommendations: approvedRecs.length,
        total_revenue_inr: totalRevenue,
        sources,
      },
    });
  };

  const handleExportCsv = () => {
    downloadCSV(
      `nazariq-${sector.toLowerCase().replace(/\s+/g, '-')}-snapshot.csv`,
      ['Competitor', 'Location', 'Avg Price (INR)', 'Price Band', 'Source', 'Observed Date', 'Status', 'Gap'],
      scopedCompetitors.map((c) => [c.name, c.location, c.avg_price_inr, c.price_band, c.source_name, c.observed_date, c.verification_status, c.gaps])
    );
  };

  const handleExportJson = () => {
    downloadJSON(`nazariq-${sector.toLowerCase().replace(/\s+/g, '-')}-report.json`, {
      title: generatedTitle,
      report_type: reportType,
      client: clientName,
      sector,
      generated_at: new Date().toISOString(),
      data_mode: dataMode,
      kpis: { total_revenue_inr: totalRevenue, competitors: scopedCompetitors.length, signals: scopedSignals.length, feedback: scopedFeedback.length },
      competitors: scopedCompetitors,
      signals: scopedSignals,
      feedback: scopedFeedback,
      approved_recommendations: approvedRecs,
      sources,
    });
  };

  return (
    <div className="stack-lg">
      <div className="page-header no-print" style={{ marginBottom: 0 }}>
        <div>
          <div className="page-eyebrow">Reporting & Exports</div>
          <h1 className="page-title">Intelligence Snapshot Builder</h1>
          <p className="page-desc">
            Generate print-ready PDF snapshots with source evidence logs and explicit limitations notices.
          </p>
        </div>
        <div className="row-gap">
          <button type="button" className="btn btn-outline btn-sm" onClick={handleExportCsv}>
            <Download size={14} /> CSV
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleExportJson}>
            <Download size={14} /> JSON
          </button>
          <button type="button" className="btn btn-dark btn-sm" onClick={() => window.print()} id="print-report-btn">
            <Printer size={14} /> Print / PDF
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveSnapshot} id="archive-report-btn">
            <Plus size={14} /> Save Snapshot
          </button>
        </div>
      </div>

      {/* Builder Controls */}
      <div className="card card-pad no-print">
        <div className="grid-4">
          <div className="field">
            <label htmlFor="rep-type">Report Type</label>
            <select id="rep-type" className="select" value={reportType} onChange={(e) => setReportType(e.target.value as ReportType)}>
              <option value="Market Snapshot">Market Snapshot</option>
              <option value="Detailed Intelligence Report">Detailed Intelligence Report</option>
              <option value="Monthly Intelligence Brief">Monthly Intelligence Brief</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="rep-sector">Target Sector</label>
            <select id="rep-sector" className="select" value={sector} onChange={(e) => setSector(e.target.value as Sector)}>
              {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="rep-client">Prepared For</label>
            <input id="rep-client" className="input" value={clientName} onChange={(e) => setClientName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="rep-title">Custom Title (Optional)</label>
            <input id="rep-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Auto-generated if blank" />
          </div>
        </div>
      </div>

      {/* Live Printable Report Preview */}
      <section className="report-paper" aria-label="Printable report preview">
        <div style={{ borderBottom: '3px solid var(--accent)', paddingBottom: 18, marginBottom: 24 }}>
          <div className="row-between" style={{ alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13, letterSpacing: '0.1em', color: 'var(--accent)', marginBottom: 6 }}>
                NAZARIQ · {reportType.toUpperCase()}
              </div>
              <h2 style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.15 }}>{generatedTitle}</h2>
              <p style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 6 }}>
                Prepared for <strong>{clientName}</strong> · Market: {profile?.market_city || 'Ahmedabad, Gujarat'} · Date: {formatDate(new Date().toISOString())}
              </p>
            </div>
            <span className={`badge ${dataMode === 'Verified' ? 'badge-success' : 'badge-info'}`}>
              {dataMode} Data
            </span>
          </div>
        </div>

        {/* Snapshot KPIs */}
        <div className="kpi-grid" style={{ marginBottom: 24 }}>
          <div style={{ background: 'var(--canvas)', padding: 14, borderRadius: 10 }}>
            <div className="kpi-label">Competitors</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginTop: 4 }}>{scopedCompetitors.length}</div>
          </div>
          <div style={{ background: 'var(--canvas)', padding: 14, borderRadius: 10 }}>
            <div className="kpi-label">Market Signals</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginTop: 4 }}>{scopedSignals.length}</div>
          </div>
          <div style={{ background: 'var(--canvas)', padding: 14, borderRadius: 10 }}>
            <div className="kpi-label">Feedback Themes</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginTop: 4 }}>{scopedFeedback.length}</div>
          </div>
          <div style={{ background: 'var(--canvas)', padding: 14, borderRadius: 10 }}>
            <div className="kpi-label">Tracked Revenue</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginTop: 4 }}>{formatINR(totalRevenue)}</div>
          </div>
        </div>

        {/* Competitor Table */}
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>1. Competitor Positioning Snapshot</h3>
        <div className="table-wrap" style={{ marginBottom: 24, border: '1px solid var(--border)', borderRadius: 8 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Competitor</th>
                <th>Positioning</th>
                <th>Avg Price</th>
                <th>Observed Gap</th>
                <th>Status & Date</th>
              </tr>
            </thead>
            <tbody>
              {scopedCompetitors.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)' }}>No competitors logged for {sector}.</td></tr>
              ) : (
                scopedCompetitors.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td>{c.positioning}</td>
                    <td style={{ fontWeight: 700 }}>{formatINR(c.avg_price_inr)}</td>
                    <td>{c.gaps || '—'}</td>
                    <td>{c.verification_status} · {formatDate(c.observed_date)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Approved Recommendations */}
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>2. Human-Reviewed Priority Actions</h3>
        <div className="stack-md" style={{ marginBottom: 24 }}>
          {approvedRecs.length === 0 ? (
            <p style={{ fontSize: 13.5, color: 'var(--muted)' }}>No approved recommendations yet. Approve items inside the Recommendations module to include them here.</p>
          ) : (
            approvedRecs.map((rec) => (
              <div key={rec.id} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 14 }}>
                <div className="row-between" style={{ marginBottom: 4 }}>
                  <strong style={{ fontSize: 14 }}>{rec.title}</strong>
                  <span className="badge badge-success">{rec.status}</span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--ink-2)' }}>{rec.plain_language_action}</p>
                <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 6 }}>
                  Evidence: {rec.evidence_summary} · Measure: {rec.measurement_metric || 'TBD'}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Sources & Limitations */}
        <div style={{ background: 'var(--canvas)', borderRadius: 10, padding: 16, fontSize: 12.5, color: 'var(--ink-2)' }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>3. Source Log & Limitations</div>
          <p style={{ marginBottom: 8 }}>
            {hasSample
              ? 'Important Notice: This snapshot includes fictional illustrative sample data prepared to demonstrate the NazarIQ workflow. Replace with verified, dated observations before making commercial commitments.'
              : 'All cited entries originate from logged workspace observations and authorized client feedback.'}
          </p>
          {sources.length > 0 && (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {sources.map((src) => <li key={src}>{src}</li>)}
            </ul>
          )}
        </div>
      </section>

      {/* Saved Archive */}
      <div className="card no-print">
        <div className="card-header">
          <div className="card-title">Saved Report Archive</div>
          <div className="card-subtitle">{data.reports.length} archived snapshots</div>
        </div>
        {data.reports.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><FileBarChart2 size={20} /></div>
            <div>No saved snapshots yet. Click “Save Snapshot” above to archive one.</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Sector</th>
                  <th>Data Mode</th>
                  <th>Created</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.reports.map((rep) => (
                  <tr key={rep.id}>
                    <td style={{ fontWeight: 600, color: 'var(--ink)' }}>{rep.title}</td>
                    <td>{rep.report_type}</td>
                    <td>{rep.sector}</td>
                    <td><span className={`badge ${rep.data_mode === 'Verified' ? 'badge-success' : 'badge-info'}`}>{rep.data_mode}</span></td>
                    <td>{formatDate(rep.created_at)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ color: 'var(--danger)' }}
                        aria-label="Delete archived report"
                        onClick={() => deleteReport(rep.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Target,
  TrendingUp,
  Lightbulb,
  Users,
  Plus,
  Minus,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { formatDate, formatINR } from '../lib/formatters';

export const OverviewPage: React.FC = () => {
  const { data, profile, updateSprintTask } = useApp();

  const salesSummary = useMemo(() => {
    const byPeriod = new Map<string, { period: string; revenue: number; profit: number }>();
    let totalRevenue = 0;
    let totalCost = 0;
    for (const row of data.sales) {
      totalRevenue += Number(row.revenue_inr);
      totalCost += Number(row.cost_inr);
      const curr = byPeriod.get(row.period_label) ?? { period: row.period_label, revenue: 0, profit: 0 };
      curr.revenue += Number(row.revenue_inr);
      curr.profit += Number(row.revenue_inr) - Number(row.cost_inr);
      byPeriod.set(row.period_label, curr);
    }
    return {
      totalRevenue,
      marginPct: totalRevenue > 0 ? Math.round(((totalRevenue - totalCost) / totalRevenue) * 100) : 0,
      trend: Array.from(byPeriod.values()),
    };
  }, [data.sales]);

  const pendingRecs = data.recommendations.filter((r) => r.status === 'Needs Review');
  const activePipeline = data.clients
    .filter((c) => c.stage !== 'Retain')
    .reduce((acc, c) => acc + Number(c.deal_value_inr || 0), 0);

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <div className="page-eyebrow">Executive Overview</div>
          <h1 className="page-title">Welcome, {profile?.full_name?.split(' ')[0] || 'Founder'}</h1>
          <p className="page-desc">
            Key market indicators, competitor watchlist, sales momentum, and 30-day validation progress for{' '}
            {profile?.market_city || 'Ahmedabad, Gujarat'}.
          </p>
        </div>
        <div className="row-gap">
          <Link to="/app/competitors" className="btn btn-outline btn-sm">
            <Target size={14} /> Log Competitor
          </Link>
          <Link to="/app/reports" className="btn btn-primary btn-sm">
            Generate Snapshot <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Tracked Revenue</span>
            <div className="kpi-icon"><TrendingUp size={16} /></div>
          </div>
          <div className="kpi-value">{formatINR(salesSummary.totalRevenue)}</div>
          <div className="kpi-meta">{salesSummary.marginPct}% blended gross margin</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Competitors Watched</span>
            <div className="kpi-icon"><Target size={16} /></div>
          </div>
          <div className="kpi-value">{data.competitors.length}</div>
          <div className="kpi-meta">
            {data.signals.length} dated market signals logged
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Pending Review</span>
            <div className="kpi-icon" style={{ background: 'var(--warn-bg)', color: 'var(--warn)' }}>
              <Lightbulb size={16} />
            </div>
          </div>
          <div className="kpi-value">{pendingRecs.length}</div>
          <div className="kpi-meta">
            {data.recommendations.filter((r) => r.status === 'Approved' || r.status === 'Applied').length} approved or active actions
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">CRM Pipeline</span>
            <div className="kpi-icon"><Users size={16} /></div>
          </div>
          <div className="kpi-value">{formatINR(activePipeline)}</div>
          <div className="kpi-meta">{data.clients.length} total client & pilot records</div>
        </div>
      </div>

      {/* Revenue Chart + Review Queue */}
      <div className="grid-split">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Revenue & Gross Profit Trend</div>
              <div className="card-subtitle">Combined channels across logged sales periods</div>
            </div>
            <Link to="/app/sales" className="btn btn-ghost btn-sm">
              Full Analytics <ArrowRight size={13} />
            </Link>
          </div>
          <div className="card-pad" style={{ height: 270 }}>
            {salesSummary.trend.length === 0 ? (
              <div className="empty-state">No sales records yet. Add entries in Sales Analytics.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesSummary.trend} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d7c66" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#0d7c66" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e6ecf2" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#5c6d7e' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11.5, fill: '#5c6d7e' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(val) => formatINR(Number(val ?? 0))}
                    contentStyle={{ borderRadius: 8, border: '1px solid #dde4eb', fontSize: 12.5 }}
                  />
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0d7c66" strokeWidth={2.5} fill="url(#revGrad)" />
                  <Area type="monotone" dataKey="profit" name="Gross Profit" stroke="#0c1a2a" strokeWidth={2} fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Human Review Queue</div>
              <div className="card-subtitle">Actions awaiting owner sign-off</div>
            </div>
            <Link to="/app/recommendations" className="btn btn-ghost btn-sm">
              Review All <ArrowRight size={13} />
            </Link>
          </div>
          <div className="card-pad stack-md">
            {pendingRecs.length === 0 ? (
              <div className="empty-state" style={{ padding: 28 }}>
                <CheckCircle2 size={24} color="var(--accent)" />
                <span>All recommendations have been reviewed.</span>
              </div>
            ) : (
              pendingRecs.slice(0, 3).map((rec) => (
                <div
                  key={rec.id}
                  style={{
                    padding: 14,
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--surface-subtle)',
                  }}
                >
                  <div className="row-between" style={{ marginBottom: 6 }}>
                    <span className="badge badge-warn">Needs Review</span>
                    <span style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 600 }}>{rec.category}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 4, color: 'var(--ink)' }}>{rec.title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{rec.expected_impact}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 30-Day Validation Sprint + Watchlist / Activity */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">First 30-Day Validation Sprint</div>
              <div className="card-subtitle">Learning targets before expanding software investment</div>
            </div>
          </div>
          <div className="card-pad stack-md">
            {data.sprint.length === 0 ? (
              <div className="empty-state" style={{ padding: 24 }}>
                No validation sprint milestones loaded yet.
              </div>
            ) : (
              data.sprint.map((task) => {
                const pct = Math.min(100, Math.round((task.current_count / Math.max(1, task.target_count)) * 100));
                return (
                  <div key={task.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
                    <div className="row-between" style={{ marginBottom: 4 }}>
                      <span className="badge badge-neutral">{task.period}</span>
                      <div className="row-gap" style={{ gap: 6 }}>
                        <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink)' }}>
                          {task.current_count} / {task.target_count}
                        </span>
                        <button
                          type="button"
                          className="btn btn-outline btn-icon"
                          style={{ width: 24, height: 24, padding: 0 }}
                          aria-label={`Decrease ${task.target_label}`}
                          onClick={() => updateSprintTask(task.id, { current_count: Math.max(0, task.current_count - 1) })}
                        >
                          <Minus size={12} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-icon"
                          style={{ width: 24, height: 24, padding: 0 }}
                          aria-label={`Increase ${task.target_label}`}
                          onClick={() => updateSprintTask(task.id, { current_count: task.current_count + 1 })}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 2 }}>{task.target_label}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>{task.milestone}</div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Recent Audit & Research Activity</div>
              <div className="card-subtitle">Chronological workspace evidence trail</div>
            </div>
            <Link to="/app/settings" className="btn btn-ghost btn-sm">
              Full Log <ArrowRight size={13} />
            </Link>
          </div>
          <div className="card-pad stack-md">
            {data.auditLogs.length === 0 ? (
              <div className="empty-state" style={{ padding: 24 }}>No recent activity logged.</div>
            ) : (
              data.auditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="row-between" style={{ alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <div style={{ marginTop: 2, color: 'var(--accent)' }}>
                      <Clock size={14} />
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{log.action}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                        {log.entity_type} · {log.entity_label}
                      </div>
                    </div>
                  </div>
                  <span style={{ fontSize: 11.5, color: 'var(--muted-light)', whiteSpace: 'nowrap' }}>
                    {formatDate(log.created_at)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

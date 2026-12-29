import React, { useMemo, useState } from 'react';
import { Download, Plus, Repeat, ShoppingBag, Trash2, TrendingUp, Wallet } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/Modal';
import { downloadCSV, formatINR, todayISO } from '../lib/formatters';
import type { SalesRecord } from '../types';

const emptySales: Omit<SalesRecord, 'id'> = {
  period_label: 'Dec 2026',
  record_date: todayISO(),
  category: 'Cotton Daily Wear',
  channel: 'Retail Store',
  revenue_inr: 150000,
  cost_inr: 88000,
  orders_count: 100,
  new_customers: 40,
  repeat_customers: 60,
};

export const SalesAnalyticsPage: React.FC = () => {
  const { data, addSalesRecord, deleteSalesRecord } = useApp();
  const [channelFilter, setChannelFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Omit<SalesRecord, 'id'>>(emptySales);

  const channels = useMemo(() => {
    const set = new Set(data.sales.map((s) => s.channel));
    return ['All', ...Array.from(set)];
  }, [data.sales]);

  const filtered = useMemo(() => {
    return data.sales.filter((s) => channelFilter === 'All' || s.channel === channelFilter);
  }, [data.sales, channelFilter]);

  const stats = useMemo(() => {
    let rev = 0;
    let cost = 0;
    let orders = 0;
    let newCust = 0;
    let repCust = 0;
    const byPeriod = new Map<string, { period: string; revenue: number; cost: number; profit: number }>();
    const byCategory = new Map<string, { category: string; revenue: number; profit: number }>();

    filtered.forEach((r) => {
      const rRev = Number(r.revenue_inr);
      const rCost = Number(r.cost_inr);
      rev += rRev;
      cost += rCost;
      orders += Number(r.orders_count);
      newCust += Number(r.new_customers);
      repCust += Number(r.repeat_customers);

      const p = byPeriod.get(r.period_label) ?? { period: r.period_label, revenue: 0, cost: 0, profit: 0 };
      p.revenue += rRev;
      p.cost += rCost;
      p.profit += rRev - rCost;
      byPeriod.set(r.period_label, p);

      const c = byCategory.get(r.category) ?? { category: r.category, revenue: 0, profit: 0 };
      c.revenue += rRev;
      c.profit += rRev - rCost;
      byCategory.set(r.category, c);
    });

    const totalCust = newCust + repCust;
    return {
      rev,
      profit: rev - cost,
      marginPct: rev > 0 ? ((rev - cost) / rev) * 100 : 0,
      orders,
      aov: orders > 0 ? rev / orders : 0,
      repeatPct: totalCust > 0 ? (repCust / totalCust) * 100 : 0,
      trend: Array.from(byPeriod.values()),
      categories: Array.from(byCategory.values()),
    };
  }, [filtered]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await addSalesRecord(form);
    setModalOpen(false);
    setForm({ ...emptySales, record_date: todayISO() });
  };

  const handleExport = () => {
    downloadCSV(
      'nazariq-sales-analytics.csv',
      ['Period', 'Date', 'Category', 'Channel', 'Revenue (INR)', 'Cost (INR)', 'Orders', 'New Customers', 'Repeat Customers'],
      filtered.map((s) => [s.period_label, s.record_date, s.category, s.channel, s.revenue_inr, s.cost_inr, s.orders_count, s.new_customers, s.repeat_customers])
    );
  };

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <div className="page-eyebrow">Sales Analytics</div>
          <h1 className="page-title">Revenue, Margin & Retention Trends</h1>
          <p className="page-desc">
            Track category performance, average order value, and repeat-buyer share across sales channels.
          </p>
        </div>
        <div className="row-gap">
          <select
            className="select"
            style={{ width: 'auto', minWidth: 155 }}
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            aria-label="Filter by channel"
          >
            {channels.map((ch) => <option key={ch} value={ch}>{ch === 'All' ? 'All Channels' : ch}</option>)}
          </select>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleExport}>
            <Download size={14} /> CSV
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)} id="add-sales-btn">
            <Plus size={14} /> Add Entry
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Revenue</span>
            <div className="kpi-icon"><TrendingUp size={16} /></div>
          </div>
          <div className="kpi-value">{formatINR(stats.rev)}</div>
          <div className="kpi-meta">{filtered.length} recorded period entries</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Gross Profit</span>
            <div className="kpi-icon"><Wallet size={16} /></div>
          </div>
          <div className="kpi-value">{formatINR(stats.profit)}</div>
          <div className="kpi-meta">{stats.marginPct.toFixed(1)}% blended margin</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Avg Order Value</span>
            <div className="kpi-icon"><ShoppingBag size={16} /></div>
          </div>
          <div className="kpi-value">{formatINR(stats.aov)}</div>
          <div className="kpi-meta">{stats.orders.toLocaleString('en-IN')} total orders</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Repeat Buyers</span>
            <div className="kpi-icon"><Repeat size={16} /></div>
          </div>
          <div className="kpi-value">{stats.repeatPct.toFixed(1)}%</div>
          <div className="kpi-meta">Share of orders from returning buyers</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Monthly Revenue vs. Gross Profit</div>
          </div>
          <div className="card-pad" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.trend} margin={{ top: 8, right: 14, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6ecf2" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#5c6d7e' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11.5, fill: '#5c6d7e' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(v) => formatINR(Number(v ?? 0))} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0d7c66" strokeWidth={2.5} fill="rgba(13,124,102,0.14)" />
                <Area type="monotone" dataKey="profit" name="Gross Profit" stroke="#0c1a2a" strokeWidth={2} fill="rgba(12,26,42,0.08)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Category Revenue Breakdown</div>
          </div>
          <div className="card-pad" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.categories} margin={{ top: 8, right: 14, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6ecf2" vertical={false} />
                <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#5c6d7e' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11.5, fill: '#5c6d7e' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(v) => formatINR(Number(v ?? 0))} />
                <Bar dataKey="revenue" name="Revenue" fill="#0c1a2a" radius={[6, 6, 0, 0]} maxBarSize={56} />
                <Bar dataKey="profit" name="Gross Profit" fill="#0d7c66" radius={[6, 6, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Records Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Sales Log</div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Category</th>
                <th>Channel</th>
                <th>Revenue</th>
                <th>Gross Margin</th>
                <th>Orders</th>
                <th>Repeat Share</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const margin = s.revenue_inr > 0 ? ((s.revenue_inr - s.cost_inr) / s.revenue_inr) * 100 : 0;
                const custTotal = s.new_customers + s.repeat_customers;
                const rep = custTotal > 0 ? (s.repeat_customers / custTotal) * 100 : 0;
                return (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600, color: 'var(--ink)' }}>{s.period_label}</td>
                    <td>{s.category}</td>
                    <td><span className="badge badge-neutral">{s.channel}</span></td>
                    <td style={{ fontWeight: 700 }}>{formatINR(s.revenue_inr)}</td>
                    <td>{margin.toFixed(1)}%</td>
                    <td>{s.orders_count}</td>
                    <td>{rep.toFixed(0)}%</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ color: 'var(--danger)' }}
                        aria-label="Delete sales record"
                        onClick={() => deleteSalesRecord(s.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        title="Add Sales Record"
        subtitle="Log revenue, COGS, order count, and customer mix for any period."
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="sales-form" className="btn btn-primary">Save Record</button>
          </>
        }
      >
        <form id="sales-form" onSubmit={handleSave} className="form-grid">
          <div className="field">
            <label htmlFor="sal-period">Period Label *</label>
            <input id="sal-period" className="input" required value={form.period_label} onChange={(e) => setForm({ ...form, period_label: e.target.value })} placeholder="e.g., Jan 2027" />
          </div>
          <div className="field">
            <label htmlFor="sal-date">Record Date</label>
            <input id="sal-date" type="date" className="input" value={form.record_date} onChange={(e) => setForm({ ...form, record_date: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="sal-cat">Category *</label>
            <input id="sal-cat" className="input" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="sal-chan">Channel</label>
            <input id="sal-chan" className="input" value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="sal-rev">Revenue (INR)</label>
            <input id="sal-rev" type="number" min={0} className="input" value={form.revenue_inr} onChange={(e) => setForm({ ...form, revenue_inr: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label htmlFor="sal-cost">Direct Cost (INR)</label>
            <input id="sal-cost" type="number" min={0} className="input" value={form.cost_inr} onChange={(e) => setForm({ ...form, cost_inr: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label htmlFor="sal-orders">Orders Count</label>
            <input id="sal-orders" type="number" min={0} className="input" value={form.orders_count} onChange={(e) => setForm({ ...form, orders_count: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label htmlFor="sal-new">New Customers</label>
            <input id="sal-new" type="number" min={0} className="input" value={form.new_customers} onChange={(e) => setForm({ ...form, new_customers: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label htmlFor="sal-rep">Repeat Customers</label>
            <input id="sal-rep" type="number" min={0} className="input" value={form.repeat_customers} onChange={(e) => setForm({ ...form, repeat_customers: Number(e.target.value) })} />
          </div>
        </form>
      </Modal>
    </div>
  );
};

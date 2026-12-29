import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Target,
  Activity,
  MessageSquareHeart,
  TrendingUp,
  Users,
  Lightbulb,
  FileBarChart2,
  Settings,
  Menu,
  X,
  LogOut,
  Database,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AppLayout: React.FC = () => {
  const { profile, data, isDemoMode, supabaseReady, signOut, loadSampleData, clearSampleData } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const pendingReviews = data.recommendations.filter((r) => r.status === 'Needs Review').length;
  const hasSampleRows =
    data.competitors.some((c) => c.is_sample) ||
    data.signals.some((s) => s.is_sample) ||
    data.sales.some((s) => s.is_sample);

  const initials = (profile?.full_name || profile?.email || 'NQ')
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const closeSidebar = () => setSidebarOpen(false);

  const navItems = [
    { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/app/competitors', label: 'Competitors', icon: Target },
    { to: '/app/market', label: 'Market Pulse', icon: Activity },
    { to: '/app/insights', label: 'Customer Insights', icon: MessageSquareHeart },
    { to: '/app/sales', label: 'Sales Analytics', icon: TrendingUp },
    { to: '/app/crm', label: 'CRM & Clients', icon: Users },
    { to: '/app/recommendations', label: 'Recommendations', icon: Lightbulb, badge: pendingReviews || undefined },
    { to: '/app/reports', label: 'Reports', icon: FileBarChart2 },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <div className={`mobile-backdrop ${sidebarOpen ? 'open' : ''}`} onClick={closeSidebar} />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <NavLink to="/app" className="brand-mark" onClick={closeSidebar}>
            <div className="brand-dot">N</div>
            <div>
              <div className="brand-wordmark">NAZARIQ</div>
              <div className="brand-tag">See the market differently.</div>
            </div>
          </NavLink>
          <button
            type="button"
            className="btn btn-ghost btn-icon mobile-menu-btn"
            onClick={closeSidebar}
            style={{ color: '#dbe4ed' }}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <div className="nav-section-label">Intelligence Workspace</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeSidebar}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {item.badge !== undefined && <span className="nav-count">{item.badge}</span>}
              </NavLink>
            );
          })}

          <div className="nav-section-label">Governance</div>
          <NavLink
            to="/app/settings"
            onClick={closeSidebar}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Settings size={17} />
            <span>Settings & Security</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="avatar-circle">{initials}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {profile?.full_name || 'Founder'}
              </div>
              <div style={{ fontSize: 11, color: '#8ea1b5', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {profile?.company_name || 'Ahmedabad Workspace'}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            style={{ background: 'rgba(255,255,255,0.08)', color: '#dbe4ed', width: '100%' }}
            onClick={handleSignOut}
            id="sidebar-signout-btn"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar no-print">
          <div className="row-gap" style={{ flexWrap: 'nowrap', minWidth: 0, flex: 1 }}>
            <button
              type="button"
              className="btn btn-outline btn-icon mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              id="mobile-menu-toggle"
              style={{ flexShrink: 0 }}
            >
              <Menu size={18} />
            </button>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {profile?.company_name || 'NAZARIQ Workspace'}
              </div>
              <div className="topbar-meta" style={{ fontSize: 11.5, color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {profile?.market_city || 'Ahmedabad, Gujarat'} · {profile?.primary_sector || 'Apparel & Textiles'}
              </div>
            </div>
          </div>

          <div className="row-gap" style={{ flexWrap: 'nowrap', flexShrink: 0 }}>
            {supabaseReady && !isDemoMode ? (
              <span className="badge badge-success topbar-badge">
                <ShieldCheck size={12} /> <span className="hide-mobile-text">Supabase Live</span>
              </span>
            ) : (
              <span className="badge badge-info topbar-badge">
                <Database size={12} /> <span className="hide-mobile-text">Preview</span>
              </span>
            )}
            <NavLink to="/app/reports" className="btn btn-outline btn-sm" id="topbar-reports-btn" aria-label="Reports Snapshot">
              <FileBarChart2 size={14} />
              <span className="hide-mobile-text">Snapshot</span>
            </NavLink>
          </div>
        </header>

        {(isDemoMode || hasSampleRows) && (
          <div className="demo-banner no-print">
            <span>
              <strong>Illustrative sample data active.</strong>{' '}
              {isDemoMode && !supabaseReady
                ? 'Changes are stored in this browser until Supabase environment keys are connected.'
                : 'Sample records are labeled clearly — verify sources and dates before client delivery.'}
            </span>
            <div className="row-gap">
              {hasSampleRows ? (
                <button type="button" className="btn btn-ghost btn-sm" onClick={clearSampleData}>
                  Clear Sample Rows
                </button>
              ) : (
                <button type="button" className="btn btn-ghost btn-sm" onClick={loadSampleData}>
                  Load Sample Dataset
                </button>
              )}
            </div>
          </div>
        )}

        <main className="app-content">
          <Outlet />
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav className="mobile-bottom-nav no-print" aria-label="Mobile quick navigation">
          <NavLink to="/app" end className={`mobile-tab ${location.pathname === '/app' ? 'active' : ''}`}>
            <LayoutDashboard size={18} />
            <span>Home</span>
          </NavLink>
          <NavLink to="/app/competitors" className={`mobile-tab ${location.pathname.includes('competitors') ? 'active' : ''}`}>
            <Target size={18} />
            <span>Rivals</span>
          </NavLink>
          <NavLink to="/app/sales" className={`mobile-tab ${location.pathname.includes('sales') ? 'active' : ''}`}>
            <TrendingUp size={18} />
            <span>Sales</span>
          </NavLink>
          <NavLink to="/app/crm" className={`mobile-tab ${location.pathname.includes('crm') ? 'active' : ''}`}>
            <Users size={18} />
            <span>CRM</span>
          </NavLink>
          <button
            type="button"
            className="mobile-tab"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={18} />
            <span>More</span>
          </button>
        </nav>
      </div>
    </div>
  );
};

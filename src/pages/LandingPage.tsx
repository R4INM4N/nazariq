import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  FileBarChart2,
  Lightbulb,
  MessageSquareHeart,
  ShieldCheck,
  Target,
  Users,
  Activity,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRICING_OFFERS } from '../lib/formatters';

export const LandingPage: React.FC = () => {
  const { enterDemoWorkspace, isAuthenticated } = useApp();
  const navigate = useNavigate();

  const handleDemo = () => {
    enterDemoWorkspace();
    navigate('/app');
  };

  return (
    <div style={{ background: '#ffffff', minHeight: '100vh' }}>
      {/* Top Navbar */}
      <header className="landing-nav">
        <div className="landing-container" style={{ height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <Link to="/" className="brand-mark">
            <div className="brand-dot">N</div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17, letterSpacing: '0.07em', color: 'var(--ink)' }}>
              NAZARIQ
            </span>
          </Link>

          <nav className="row-gap landing-links" style={{ gap: 22 }} aria-label="Landing sections">
            <a href="#problem" style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--muted)' }}>Why NazarIQ</a>
            <a href="#modules" style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--muted)' }}>Modules</a>
            <a href="#pricing" style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--muted)' }}>Pricing</a>
            <a href="#safeguards" style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--muted)' }}>Safeguards</a>
          </nav>

          <div className="row-gap" style={{ flexWrap: 'nowrap' }}>
            {isAuthenticated ? (
              <Link to="/app" className="btn btn-primary btn-sm" id="nav-open-app">
                Open Workspace <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm" id="nav-login-btn">Sign In</Link>
                <Link to="/signup" className="btn btn-dark btn-sm" id="nav-signup-btn">Get Started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-container">
          <div className="hero-grid">
            <div>
              <div className="section-label">Business Intelligence SaaS · Ahmedabad Initial Market</div>
              <h1 className="hero-title">See the market differently.</h1>
              <div className="hero-rule" />
              <p className="hero-subtitle">
                NazarIQ helps growing businesses compare local competitors, track pricing and market signals,
                organize customer feedback, monitor sales performance, manage client pipelines, and turn
                evidence into plain-language action.
              </p>

              <div className="row-gap" style={{ marginTop: 28, gap: 12 }}>
                <button type="button" className="btn btn-primary" onClick={handleDemo} id="hero-demo-btn">
                  Explore Live Workspace <ArrowRight size={16} />
                </button>
                <Link to="/signup" className="btn btn-outline" id="hero-signup-btn">
                  Create Free Account
                </Link>
              </div>

              <div className="row-gap" style={{ marginTop: 22, gap: 18, fontSize: 12.5, color: 'var(--muted)' }}>
                <span className="row-gap" style={{ gap: 6 }}><CheckCircle2 size={14} color="var(--accent)" /> Source-dated evidence</span>
                <span className="row-gap" style={{ gap: 6 }}><CheckCircle2 size={14} color="var(--accent)" /> Human review gate</span>
                <span className="row-gap" style={{ gap: 6 }}><CheckCircle2 size={14} color="var(--accent)" /> Supabase RLS ready</span>
              </div>
            </div>

            <div className="hero-media">
              <img src={`${import.meta.env.BASE_URL}hero-architecture.jpg`} alt="Architectural light lines symbolizing clarity and structured market insight" />
              <div className="hero-media-caption">
                <div>
                  <div style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#8ea1b5', marginBottom: 4 }}>Business Model</div>
                  <div style={{ fontWeight: 600, color: '#fff' }}>Research + Consulting + SaaS</div>
                </div>
                <div>
                  <div style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#8ea1b5', marginBottom: 4 }}>Initial Market</div>
                  <div style={{ fontWeight: 600, color: '#fff' }}>Ahmedabad, Gujarat</div>
                </div>
                <div>
                  <div style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#8ea1b5', marginBottom: 4 }}>Core Promise</div>
                  <div style={{ fontWeight: 600, color: '#fff' }}>Actionable Local Clarity</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Promise */}
      <section id="problem" className="landing-section" style={{ background: 'var(--canvas)', borderBottom: '1px solid var(--border)' }}>
        <div className="landing-container">
          <div className="section-label">1 · The Problem</div>
          <h2 className="section-heading">Bridging available information and useful decisions.</h2>
          <p style={{ fontSize: 15, color: 'var(--muted)', maxWidth: 680, marginBottom: 28 }}>
            Small and growing businesses know their products well, but rarely have the time or in-house team
            to monitor competitors, compare prices systematically, synthesize customer feedback, and measure outcomes.
          </p>

          <div className="card" style={{ overflow: 'hidden' }}>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr style={{ background: 'var(--ink)' }}>
                    <th style={{ background: 'var(--ink)', color: '#fff' }}>Business Challenge</th>
                    <th style={{ background: 'var(--ink)', color: '#fff' }}>NazarIQ Response</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--ink)' }}>Unclear competitor positioning</td>
                    <td>Structured competitor and price comparisons using dated public observations.</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--ink)' }}>Scattered customer feedback</td>
                    <td>Theme summaries from authorized, voluntarily supplied feedback & owner interviews.</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--ink)' }}>Decisions based on instinct alone</td>
                    <td>Plain-language analysis linked to clear assumptions, evidence logs, and human review.</td>
                  </tr>
                  <tr>
                    <td style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)' }}>Limited digital capacity</td>
                    <td>Built-in sales analytics, CRM pipeline, and printable snapshot reporting templates.</td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--ink)' }}>No time for ongoing research</td>
                    <td>A recurring monthly intelligence brief, watchlist, and 30-day validation tracker.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section id="modules" className="landing-section" style={{ background: '#ffffff', borderBottom: '1px solid var(--border)' }}>
        <div className="landing-container">
          <div className="section-label">2 · Platform Capabilities</div>
          <h2 className="section-heading">Eight integrated modules built for owner-led teams.</h2>
          <p style={{ fontSize: 15, color: 'var(--muted)', maxWidth: 660, marginBottom: 32 }}>
            Everything required to run disciplined competitor benchmarking, customer research, revenue analytics, and client delivery from desktop or mobile.
          </p>

          <div className="grid-3">
            {[
              { icon: Target, title: 'Competitor Tracking', text: 'Searchable matrix with price bands, positioning, channels, strengths, gaps, source dates, and verification badges.' },
              { icon: Activity, title: 'Market Pulse', text: 'Track pricing shifts, assortment changes, local demand, and channel signals tagged by confidence and sector.' },
              { icon: MessageSquareHeart, title: 'Customer Insights', text: 'Consent-verified feedback repository grouped by theme and sentiment to reveal friction points worth fixing.' },
              { icon: BarChart3, title: 'Sales Analytics', text: 'Monthly revenue, margin, order volume, and repeat-buyer trends across retail stores and WhatsApp channels.' },
              { icon: Users, title: 'CRM & Client Pipeline', text: 'Kanban and table pipeline matching Discover → Demonstrate → Pilot → Deliver → Retain with follow-up dates.' },
              { icon: Lightbulb, title: 'Reviewed Recommendations', text: 'Plain-language business actions tied to evidence and assumptions, protected by an explicit human approval gate.' },
              { icon: FileBarChart2, title: 'Reporting & Exports', text: 'Generate print-ready Market Snapshots and Detailed Intelligence Reports with source logs and limitations notices.' },
              { icon: ShieldCheck, title: 'Secure User Accounts', text: 'Supabase Auth, Postgres Row-Level Security, retention settings, and an audit history of workspace decisions.' },
            ].map((mod) => {
              const Icon = mod.icon;
              return (
                <div key={mod.title} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="kpi-icon" style={{ width: 38, height: 38 }}>
                    <Icon size={18} />
                  </div>
                  <h3 style={{ fontSize: 16, fontWeight: 700 }}>{mod.title}</h3>
                  <p style={{ fontSize: 13.5, color: 'var(--muted)' }}>{mod.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="landing-section" style={{ background: 'var(--canvas)', borderBottom: '1px solid var(--border)' }}>
        <div className="landing-container">
          <div className="section-label">3 · Indicative Pricing Hypotheses</div>
          <h2 className="section-heading">Start with a scoped report. Upgrade when recurring value is clear.</h2>
          <p style={{ fontSize: 14.5, color: 'var(--muted)', maxWidth: 680, marginBottom: 30 }}>
            Indicative starting tiers for validation in Ahmedabad — one-time research snapshots build trust before monthly subscriptions.
          </p>

          <div className="pricing-grid">
            {PRICING_OFFERS.slice(0, 4).map((offer) => (
              <div key={offer.tier} className={`pricing-card ${offer.highlighted ? 'featured' : ''}`}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: offer.highlighted ? '#59d2b5' : 'var(--accent)', marginBottom: 6 }}>
                    {offer.highlighted ? 'Most Popular Retainer' : offer.cadence === 'one-time' ? 'One-Time Entry' : 'Expanded Retainer'}
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 700 }}>{offer.tier}</h3>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <span className="price-amount">{offer.price}</span>
                  <span className="price-muted" style={{ fontSize: 13, color: offer.highlighted ? '#b4c3d3' : 'var(--muted)' }}>{offer.cadence}</span>
                </div>
                <p className="price-muted" style={{ fontSize: 13.5, color: offer.highlighted ? '#c9d6e3' : 'var(--muted)' }}>{offer.summary}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
                  {offer.features.map((f) => (
                    <div key={f} style={{ display: 'flex', gap: 8, fontSize: 13, alignItems: 'flex-start' }}>
                      <Check size={15} color={offer.highlighted ? '#59d2b5' : 'var(--accent)'} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                <Link
                  to="/signup"
                  className={`btn ${offer.highlighted ? 'btn-primary' : 'btn-outline'}`}
                  style={{ width: '100%' }}
                >
                  Start Workspace
                </Link>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 18 }}>
            Custom projects and digital implementation setups are quoted separately with scope, hours, and deliverables agreed in writing.
          </p>
        </div>
      </section>

      {/* Safeguards */}
      <section id="safeguards" className="landing-section" style={{ background: '#ffffff' }}>
        <div className="landing-container">
          <div className="grid-2" style={{ gap: 36, alignItems: 'start' }}>
            <div>
              <div className="section-label">4 · Trust & Safeguards</div>
              <h2 className="section-heading">Evidence first. Humans decide.</h2>
              <p style={{ fontSize: 14.5, color: 'var(--muted)', marginBottom: 20 }}>
                Automated outputs never go straight to client reports. Every recommendation inside NazarIQ records
                its source evidence, underlying assumptions, limitations, and human approval timestamp.
              </p>
              <button type="button" className="btn btn-dark" onClick={handleDemo}>
                Inspect Workflow Demo <ArrowRight size={15} />
              </button>
            </div>
            <div className="stack-md">
              {[
                { title: 'Dated Public Sources', desc: 'Every competitor observation & market signal flags whether it is Verified, an Estimate, or Illustrative.' },
                { title: 'Human Review Gate', desc: 'Recommendations remain in "Needs Review" until an owner or analyst approves them for execution.' },
                { title: 'Privacy & Consent Controls', desc: 'Collect authorized feedback only, configure retention periods, and isolate workspaces with Supabase RLS.' },
                { title: 'Audit Trail', desc: 'Track every pricing change, client stage move, report export, and approval chronologically.' },
              ].map((s) => (
                <div key={s.title} className="card card-pad" style={{ padding: 16 }}>
                  <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>{s.title}</div>
                  <div style={{ fontSize: 13.5, color: 'var(--muted)' }}>{s.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: 'var(--ink)', color: '#9eb0c2', padding: '36px 0' }}>
        <div className="landing-container row-between" style={{ gap: 20 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', letterSpacing: '0.07em', marginBottom: 4 }}>
              NAZARIQ
            </div>
            <div style={{ fontSize: 12.5 }}>
              Business intelligence, market research and practical digital solutions · Ahmedabad, Gujarat
            </div>
          </div>
          <div style={{ fontSize: 12, maxWidth: 480, textAlign: 'right' }}>
            “NazarIQ” is a provisional working name. Sample metrics displayed in demo workspaces are fictional illustrative data.
          </div>
        </div>
      </footer>
    </div>
  );
};

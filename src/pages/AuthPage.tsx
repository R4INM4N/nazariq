import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Database, ShieldCheck, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface AuthPageProps {
  mode: 'login' | 'signup';
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const { signIn, signUp, resetPassword, enterDemoWorkspace, supabaseReady } = useApp();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);

    if (mode === 'login') {
      const res = await signIn(email, password);
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
        return;
      }
      navigate('/app');
    } else {
      const res = await signUp(email, password, fullName, companyName);
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.needsConfirmation) {
        setInfo('Account created! Please check your email inbox to confirm your address before signing in.');
        return;
      }
      navigate('/app');
    }
  };

  const handleForgot = async () => {
    if (!email.trim()) {
      setError('Enter your email address first to receive a password reset link.');
      return;
    }
    setError('');
    const res = await resetPassword(email);
    if (res.error) setError(res.error);
    else setInfo('If an account exists for that email, a reset link has been sent.');
  };

  const handleDemo = () => {
    enterDemoWorkspace();
    navigate('/app');
  };

  return (
    <div className="auth-page">
      <div className="auth-side-visual">
        <div>
          <Link to="/" className="brand-mark">
            <div className="brand-dot">N</div>
            <span className="brand-wordmark">NAZARIQ</span>
          </Link>
        </div>

        <div style={{ maxWidth: 420 }}>
          <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#59d2b5', marginBottom: 14 }}>
            Executive Intelligence Workspace
          </div>
          <h1 style={{ color: '#fff', fontSize: 38, lineHeight: 1.12, fontWeight: 800, marginBottom: 16 }}>
            See the market differently.
          </h1>
          <p style={{ color: '#b7c6d6', fontSize: 15, lineHeight: 1.65 }}>
            Monitor competitors, synthesize authorized customer feedback, review evidence-backed recommendations, and export clean client snapshots — securely from one workspace.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5, color: '#8ea1b5' }}>
          <div className="row-gap" style={{ gap: 8 }}>
            <ShieldCheck size={15} color="#59d2b5" />
            <span>Isolated per-user Row-Level Security powered by Supabase</span>
          </div>
          <div className="row-gap" style={{ gap: 8 }}>
            <Database size={15} color="#59d2b5" />
            <span>Built-in audit trail, retention settings & human review workflow</span>
          </div>
        </div>
      </div>

      <div className="auth-form-wrap">
        <div className="auth-card">
          <div style={{ marginBottom: 22 }}>
            <h2 style={{ fontSize: 22, fontWeight: 800 }}>
              {mode === 'login' ? 'Sign in to NAZARIQ' : 'Create your workspace'}
            </h2>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 5 }}>
              {mode === 'login'
                ? 'Access your competitor watchlist, sales metrics, CRM, and reports.'
                : 'Start tracking local market intelligence in minutes.'}
            </p>
          </div>

          {!supabaseReady && (
            <div
              style={{
                background: 'var(--info-bg)',
                border: '1px solid var(--info-border)',
                color: 'var(--info)',
                borderRadius: 8,
                padding: '10px 12px',
                fontSize: 12.5,
                marginBottom: 16,
              }}
            >
              <strong>Preview environment:</strong> Supabase keys are not connected in this build yet. Sign-in creates a local browser workspace so you can test every feature immediately.
            </div>
          )}

          {error && (
            <div
              style={{
                background: 'var(--danger-bg)',
                border: '1px solid var(--danger-border)',
                color: 'var(--danger)',
                borderRadius: 8,
                padding: '10px 12px',
                fontSize: 13,
                display: 'flex',
                gap: 8,
                alignItems: 'flex-start',
                marginBottom: 16,
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div
              style={{
                background: 'var(--success-bg)',
                border: '1px solid var(--accent-border)',
                color: 'var(--success)',
                borderRadius: 8,
                padding: '10px 12px',
                fontSize: 13,
                marginBottom: 16,
              }}
            >
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="stack-md">
            {mode === 'signup' && (
              <>
                <div className="field">
                  <label htmlFor="auth-fullname">Full Name</label>
                  <input
                    id="auth-fullname"
                    className="input"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Aarav Patel"
                  />
                </div>
                <div className="field">
                  <label htmlFor="auth-company">Business / Workspace Name</label>
                  <input
                    id="auth-company"
                    className="input"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g., Sabarmati Looms"
                  />
                </div>
              </>
            )}

            <div className="field">
              <label htmlFor="auth-email">Work Email</label>
              <input
                id="auth-email"
                type="email"
                className="input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@business.in"
              />
            </div>

            <div className="field">
              <div className="row-between">
                <label htmlFor="auth-password">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={handleForgot}
                    style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                className="input"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%', marginTop: 4 }} id="auth-submit-btn">
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              <ArrowRight size={15} />
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '18px 0', color: 'var(--muted-light)', fontSize: 12 }}>
            <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            OR
            <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <button type="button" className="btn btn-outline" style={{ width: '100%' }} onClick={handleDemo} id="auth-demo-btn">
            Continue with Illustrative Demo Workspace
          </button>

          <p style={{ fontSize: 13, color: 'var(--muted)', textAlign: 'center', marginTop: 20 }}>
            {mode === 'login' ? (
              <>
                New to NAZARIQ?{' '}
                <Link to="/signup" style={{ color: 'var(--accent)', fontWeight: 600 }}>Create an account</Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

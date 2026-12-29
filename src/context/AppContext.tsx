import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AuditLog,
  Competitor,
  CrmClient,
  CustomerFeedback,
  MarketSignal,
  Recommendation,
  ReportRecord,
  SalesRecord,
  UserProfile,
  ValidationSprintTask,
  WorkspaceData,
} from '../types';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  clearSampleFromSupabase,
  fetchSupabaseWorkspace,
  hasLocalSession,
  loadLocalData,
  loadLocalProfile,
  saveLocalData,
  saveLocalProfile,
  seedSupabaseForUser,
  setLocalSession,
} from '../lib/dataService';
import { createEmptyWorkspaceData, createSampleWorkspaceData, DEMO_PROFILE } from '../lib/seedData';

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'error';
}

interface AppContextValue {
  authLoading: boolean;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  supabaseReady: boolean;
  profile: UserProfile | null;
  data: WorkspaceData;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (text: string, type?: ToastMessage['type']) => void;
  // Auth
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, fullName: string, companyName: string) => Promise<{ error?: string; needsConfirmation?: boolean }>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  enterDemoWorkspace: () => void;
  signOut: () => Promise<void>;
  // Profile
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  // Sample controls
  loadSampleData: () => Promise<void>;
  clearSampleData: () => Promise<void>;
  // Competitors
  addCompetitor: (item: Omit<Competitor, 'id'>) => Promise<void>;
  updateCompetitor: (id: string, patch: Partial<Competitor>) => Promise<void>;
  deleteCompetitor: (id: string) => Promise<void>;
  // Signals
  addSignal: (item: Omit<MarketSignal, 'id'>) => Promise<void>;
  deleteSignal: (id: string) => Promise<void>;
  // Feedback
  addFeedback: (item: Omit<CustomerFeedback, 'id'>) => Promise<void>;
  deleteFeedback: (id: string) => Promise<void>;
  // Sales
  addSalesRecord: (item: Omit<SalesRecord, 'id'>) => Promise<void>;
  deleteSalesRecord: (id: string) => Promise<void>;
  // CRM
  addClient: (item: Omit<CrmClient, 'id'>) => Promise<void>;
  updateClient: (id: string, patch: Partial<CrmClient>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  // Recommendations
  addRecommendation: (item: Omit<Recommendation, 'id'>) => Promise<void>;
  updateRecommendation: (id: string, patch: Partial<Recommendation>) => Promise<void>;
  deleteRecommendation: (id: string) => Promise<void>;
  // Reports
  addReport: (item: Omit<ReportRecord, 'id' | 'created_at'>) => Promise<void>;
  deleteReport: (id: string) => Promise<void>;
  // Sprint
  updateSprintTask: (id: string, patch: Partial<ValidationSprintTask>) => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authLoading, setAuthLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [data, setData] = useState<WorkspaceData>(createEmptyWorkspaceData);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = makeId('toast');
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const isAuthenticated = Boolean(userId) || isDemoMode;

  const logAction = useCallback(
    async (action: string, entity_type: string, entity_label: string) => {
      const entry: AuditLog = {
        id: makeId('aud'),
        action,
        entity_type,
        entity_label,
        created_at: new Date().toISOString(),
      };
      if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
        const { data: inserted } = await supabase
          .from('audit_logs')
          .insert({ user_id: userId, action, entity_type, entity_label })
          .select()
          .single();
        if (inserted) {
          setData((prev) => ({ ...prev, auditLogs: [inserted as AuditLog, ...prev.auditLogs].slice(0, 50) }));
          return;
        }
      }
      setData((prev) => {
        const next = { ...prev, auditLogs: [entry, ...prev.auditLogs].slice(0, 50) };
        if (isDemoMode) saveLocalData(next);
        return next;
      });
    },
    [isDemoMode, userId]
  );

  // Sync local storage when in demo mode
  const updateLocal = useCallback((updater: (prev: WorkspaceData) => WorkspaceData) => {
    setData((prev) => {
      const next = updater(prev);
      saveLocalData(next);
      return next;
    });
  }, []);

  // Bootstrap session
  useEffect(() => {
    let active = true;
    const init = async () => {
      if (isSupabaseConfigured && supabase) {
        const { data: sessionData } = await supabase.auth.getSession();
        const sessionUser = sessionData.session?.user;
        if (sessionUser && active) {
          setUserId(sessionUser.id);
          setIsDemoMode(false);
          const ws = await fetchSupabaseWorkspace(sessionUser.id);
          if (active) {
            setProfile(
              ws.profile ?? {
                ...DEMO_PROFILE,
                id: sessionUser.id,
                email: sessionUser.email ?? '',
                full_name: (sessionUser.user_metadata?.full_name as string) || 'Founder',
                company_name: (sessionUser.user_metadata?.company_name as string) || 'My Business',
                allow_sample_data: false,
              }
            );
            setData(ws.data);
          }
        } else if (hasLocalSession() && active) {
          setIsDemoMode(true);
          setProfile(loadLocalProfile());
          setData(loadLocalData());
        }
        if (active) setAuthLoading(false);
      } else {
        if (hasLocalSession() && active) {
          setIsDemoMode(true);
          setProfile(loadLocalProfile());
          setData(loadLocalData());
        }
        if (active) setAuthLoading(false);
      }
    };
    init();

    if (isSupabaseConfigured && supabase) {
      const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!active) return;
        const nextUser = session?.user;
        if (nextUser) {
          setLocalSession(false);
          setIsDemoMode(false);
          setUserId(nextUser.id);
          const ws = await fetchSupabaseWorkspace(nextUser.id);
          setProfile(
            ws.profile ?? {
              ...DEMO_PROFILE,
              id: nextUser.id,
              email: nextUser.email ?? '',
              full_name: (nextUser.user_metadata?.full_name as string) || 'Founder',
              company_name: (nextUser.user_metadata?.company_name as string) || 'My Business',
            }
          );
          setData(ws.data);
        } else if (!hasLocalSession()) {
          setUserId(null);
          setProfile(null);
          setData(createEmptyWorkspaceData());
        }
      });
      return () => {
        active = false;
        sub.subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, []);

  const enterDemoWorkspace = useCallback(() => {
    setLocalSession(true);
    setIsDemoMode(true);
    setUserId(null);
    setProfile(loadLocalProfile());
    setData(loadLocalData());
    notify('Entered illustrative demo workspace (saved locally in this browser).', 'info');
  }, [notify]);

  const signIn = async (email: string, password: string): Promise<{ error?: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      // Friendly local mode authentication check
      if (!email.trim() || password.length < 6) {
        return { error: 'Enter a valid email and password (minimum 6 characters).' };
      }
      const p: UserProfile = { ...loadLocalProfile(), email: email.trim() };
      saveLocalProfile(p);
      setLocalSession(true);
      setIsDemoMode(true);
      setProfile(p);
      setData(loadLocalData());
      notify('Signed into local preview workspace. Connect Supabase for live cloud accounts.', 'info');
      return {};
    }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { error: error.message };
    notify('Welcome back to NAZARIQ.');
    return {};
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    companyName: string
  ): Promise<{ error?: string; needsConfirmation?: boolean }> => {
    if (!isSupabaseConfigured || !supabase) {
      if (!email.trim() || password.length < 6 || !fullName.trim()) {
        return { error: 'Complete name, email, and a password of at least 6 characters.' };
      }
      const p: UserProfile = {
        ...DEMO_PROFILE,
        id: makeId('local'),
        email: email.trim(),
        full_name: fullName.trim(),
        company_name: companyName.trim() || 'My Business Workspace',
        created_at: new Date().toISOString(),
      };
      saveLocalProfile(p);
      const sample = createSampleWorkspaceData();
      saveLocalData(sample);
      setLocalSession(true);
      setIsDemoMode(true);
      setProfile(p);
      setData(sample);
      notify('Created local preview workspace. Connect Supabase for cloud-secured accounts.', 'info');
      return {};
    }

    const { data: res, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          company_name: companyName.trim(),
        },
      },
    });
    if (error) return { error: error.message };
    if (res.session?.user) {
      notify('Secure account created! You can load sample data or start entering live records.');
      return {};
    }
    return { needsConfirmation: true };
  };

  const resetPassword = async (email: string): Promise<{ error?: string }> => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Password reset emails require a connected Supabase project.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}login`,
    });
    if (error) return { error: error.message };
    notify('Password reset link sent to your email.');
    return {};
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase && userId) {
      await supabase.auth.signOut();
    }
    setLocalSession(false);
    setIsDemoMode(false);
    setUserId(null);
    setProfile(null);
    setData(createEmptyWorkspaceData());
    notify('Signed out securely.', 'info');
  };

  const updateProfile = async (patch: Partial<UserProfile>) => {
    if (!profile) return;
    const next = { ...profile, ...patch };
    setProfile(next);
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: next.full_name,
          company_name: next.company_name,
          role: next.role,
          market_city: next.market_city,
          primary_sector: next.primary_sector,
          plan_tier: next.plan_tier,
          data_retention_days: next.data_retention_days,
          allow_sample_data: next.allow_sample_data,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);
      if (error) {
        notify(error.message, 'error');
        return;
      }
    } else {
      saveLocalProfile(next);
    }
    await logAction('Updated workspace profile', 'Settings', next.company_name || next.email);
    notify('Profile & preferences saved.');
  };

  const loadSampleData = async () => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const fresh = await seedSupabaseForUser(userId);
      setData(fresh);
    } else {
      const sample = createSampleWorkspaceData();
      setData(sample);
      saveLocalData(sample);
    }
    notify('Illustrative Ahmedabad sample dataset loaded.');
  };

  const clearSampleData = async () => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      await clearSampleFromSupabase(userId);
      const fresh = await fetchSupabaseWorkspace(userId);
      setData(fresh.data);
    } else {
      updateLocal((prev) => ({
        ...prev,
        competitors: prev.competitors.filter((i) => !i.is_sample),
        signals: prev.signals.filter((i) => !i.is_sample),
        feedback: prev.feedback.filter((i) => !i.is_sample),
        sales: prev.sales.filter((i) => !i.is_sample),
        clients: prev.clients.filter((i) => !i.is_sample),
        recommendations: prev.recommendations.filter((i) => !i.is_sample),
        sprint: prev.sprint.filter((i) => !i.is_sample),
      }));
      await logAction('Cleared illustrative sample records', 'Workspace', 'Sample cleanup');
    }
    notify('Illustrative sample records removed.', 'info');
  };

  // Generic CRUD factory helper pattern kept explicit & typed
  const addCompetitor = async (item: Omit<Competitor, 'id'>) => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { data: created, error } = await supabase
        .from('competitors')
        .insert({ ...item, user_id: userId, is_sample: false })
        .select()
        .single();
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, competitors: [created as Competitor, ...prev.competitors] }));
    } else {
      const created: Competitor = { ...item, id: makeId('comp'), is_sample: false };
      updateLocal((prev) => ({ ...prev, competitors: [created, ...prev.competitors] }));
    }
    await logAction('Added competitor', 'Competitor', item.name);
    notify(`Added ${item.name} to competitor watchlist.`);
  };

  const updateCompetitor = async (id: string, patch: Partial<Competitor>) => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { error } = await supabase.from('competitors').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id);
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, competitors: prev.competitors.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
    } else {
      updateLocal((prev) => ({ ...prev, competitors: prev.competitors.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
    }
    await logAction('Updated competitor', 'Competitor', patch.name || id);
    notify('Competitor observation updated.');
  };

  const deleteCompetitor = async (id: string) => {
    const target = data.competitors.find((c) => c.id === id);
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { error } = await supabase.from('competitors').delete().eq('id', id);
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, competitors: prev.competitors.filter((c) => c.id !== id) }));
    } else {
      updateLocal((prev) => ({ ...prev, competitors: prev.competitors.filter((c) => c.id !== id) }));
    }
    await logAction('Removed competitor', 'Competitor', target?.name || id);
    notify('Competitor removed.', 'info');
  };

  const addSignal = async (item: Omit<MarketSignal, 'id'>) => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { data: created, error } = await supabase
        .from('market_signals')
        .insert({ ...item, user_id: userId, is_sample: false })
        .select()
        .single();
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, signals: [created as MarketSignal, ...prev.signals] }));
    } else {
      const created: MarketSignal = { ...item, id: makeId('sig'), is_sample: false };
      updateLocal((prev) => ({ ...prev, signals: [created, ...prev.signals] }));
    }
    await logAction('Logged market signal', 'Market Pulse', item.title);
    notify('Market signal added with source log.');
  };

  const deleteSignal = async (id: string) => {
    const target = data.signals.find((s) => s.id === id);
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { error } = await supabase.from('market_signals').delete().eq('id', id);
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, signals: prev.signals.filter((s) => s.id !== id) }));
    } else {
      updateLocal((prev) => ({ ...prev, signals: prev.signals.filter((s) => s.id !== id) }));
    }
    await logAction('Deleted market signal', 'Market Pulse', target?.title || id);
    notify('Market signal removed.', 'info');
  };

  const addFeedback = async (item: Omit<CustomerFeedback, 'id'>) => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { data: created, error } = await supabase
        .from('customer_feedback')
        .insert({ ...item, user_id: userId, is_sample: false })
        .select()
        .single();
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, feedback: [created as CustomerFeedback, ...prev.feedback] }));
    } else {
      const created: CustomerFeedback = { ...item, id: makeId('fb'), is_sample: false };
      updateLocal((prev) => ({ ...prev, feedback: [created, ...prev.feedback] }));
    }
    await logAction('Logged customer feedback', 'Feedback', item.theme);
    notify('Authorized feedback theme recorded.');
  };

  const deleteFeedback = async (id: string) => {
    const target = data.feedback.find((f) => f.id === id);
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { error } = await supabase.from('customer_feedback').delete().eq('id', id);
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, feedback: prev.feedback.filter((f) => f.id !== id) }));
    } else {
      updateLocal((prev) => ({ ...prev, feedback: prev.feedback.filter((f) => f.id !== id) }));
    }
    await logAction('Deleted feedback entry', 'Feedback', target?.theme || id);
    notify('Feedback entry removed.', 'info');
  };

  const addSalesRecord = async (item: Omit<SalesRecord, 'id'>) => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { data: created, error } = await supabase
        .from('sales_records')
        .insert({ ...item, user_id: userId, is_sample: false })
        .select()
        .single();
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, sales: [...prev.sales, created as SalesRecord] }));
    } else {
      const created: SalesRecord = { ...item, id: makeId('sal'), is_sample: false };
      updateLocal((prev) => ({ ...prev, sales: [...prev.sales, created] }));
    }
    await logAction('Added sales entry', 'Sales', `${item.period_label} — ${item.category}`);
    notify('Sales record saved.');
  };

  const deleteSalesRecord = async (id: string) => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { error } = await supabase.from('sales_records').delete().eq('id', id);
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, sales: prev.sales.filter((s) => s.id !== id) }));
    } else {
      updateLocal((prev) => ({ ...prev, sales: prev.sales.filter((s) => s.id !== id) }));
    }
    notify('Sales record deleted.', 'info');
  };

  const addClient = async (item: Omit<CrmClient, 'id'>) => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { data: created, error } = await supabase
        .from('crm_clients')
        .insert({ ...item, user_id: userId, is_sample: false })
        .select()
        .single();
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, clients: [created as CrmClient, ...prev.clients] }));
    } else {
      const created: CrmClient = { ...item, id: makeId('cli'), is_sample: false };
      updateLocal((prev) => ({ ...prev, clients: [created, ...prev.clients] }));
    }
    await logAction('Added CRM client', 'CRM', item.business_name);
    notify(`Added ${item.business_name} to CRM pipeline.`);
  };

  const updateClient = async (id: string, patch: Partial<CrmClient>) => {
    const target = data.clients.find((c) => c.id === id);
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { error } = await supabase.from('crm_clients').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id);
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, clients: prev.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
    } else {
      updateLocal((prev) => ({ ...prev, clients: prev.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
    }
    await logAction(
      patch.stage ? `Moved client to ${patch.stage}` : 'Updated CRM client',
      'CRM',
      target?.business_name || id
    );
    notify('Client record updated.');
  };

  const deleteClient = async (id: string) => {
    const target = data.clients.find((c) => c.id === id);
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { error } = await supabase.from('crm_clients').delete().eq('id', id);
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, clients: prev.clients.filter((c) => c.id !== id) }));
    } else {
      updateLocal((prev) => ({ ...prev, clients: prev.clients.filter((c) => c.id !== id) }));
    }
    await logAction('Removed CRM client', 'CRM', target?.business_name || id);
    notify('Client removed from pipeline.', 'info');
  };

  const addRecommendation = async (item: Omit<Recommendation, 'id'>) => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { data: created, error } = await supabase
        .from('recommendations')
        .insert({ ...item, user_id: userId, is_sample: false })
        .select()
        .single();
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, recommendations: [created as Recommendation, ...prev.recommendations] }));
    } else {
      const created: Recommendation = { ...item, id: makeId('rec'), is_sample: false };
      updateLocal((prev) => ({ ...prev, recommendations: [created, ...prev.recommendations] }));
    }
    await logAction('Created recommendation', 'Recommendation', item.title);
    notify('Recommendation queued for human review.');
  };

  const updateRecommendation = async (id: string, patch: Partial<Recommendation>) => {
    const target = data.recommendations.find((r) => r.id === id);
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { error } = await supabase
        .from('recommendations')
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) return notify(error.message, 'error');
      setData((prev) => ({
        ...prev,
        recommendations: prev.recommendations.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      }));
    } else {
      updateLocal((prev) => ({
        ...prev,
        recommendations: prev.recommendations.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      }));
    }
    await logAction(
      patch.status ? `Marked ${patch.status}` : 'Updated recommendation',
      'Recommendation',
      target?.title || id
    );
    notify(patch.status ? `Recommendation status set to ${patch.status}.` : 'Recommendation updated.');
  };

  const deleteRecommendation = async (id: string) => {
    const target = data.recommendations.find((r) => r.id === id);
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { error } = await supabase.from('recommendations').delete().eq('id', id);
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, recommendations: prev.recommendations.filter((r) => r.id !== id) }));
    } else {
      updateLocal((prev) => ({ ...prev, recommendations: prev.recommendations.filter((r) => r.id !== id) }));
    }
    await logAction('Deleted recommendation', 'Recommendation', target?.title || id);
    notify('Recommendation deleted.', 'info');
  };

  const addReport = async (item: Omit<ReportRecord, 'id' | 'created_at'>) => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { data: created, error } = await supabase
        .from('reports')
        .insert({ ...item, user_id: userId })
        .select()
        .single();
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, reports: [created as ReportRecord, ...prev.reports] }));
    } else {
      const created: ReportRecord = {
        ...item,
        id: makeId('rep'),
        created_at: new Date().toISOString(),
      };
      updateLocal((prev) => ({ ...prev, reports: [created, ...prev.reports] }));
    }
    await logAction('Generated report', 'Report', item.title);
    notify('Intelligence report generated & archived.');
  };

  const deleteReport = async (id: string) => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { error } = await supabase.from('reports').delete().eq('id', id);
      if (error) return notify(error.message, 'error');
      setData((prev) => ({ ...prev, reports: prev.reports.filter((r) => r.id !== id) }));
    } else {
      updateLocal((prev) => ({ ...prev, reports: prev.reports.filter((r) => r.id !== id) }));
    }
    notify('Report removed from archive.', 'info');
  };

  const updateSprintTask = async (id: string, patch: Partial<ValidationSprintTask>) => {
    if (isSupabaseConfigured && supabase && userId && !isDemoMode) {
      const { error } = await supabase.from('validation_sprint_tasks').update(patch).eq('id', id);
      if (error) return notify(error.message, 'error');
      setData((prev) => ({
        ...prev,
        sprint: prev.sprint.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }));
    } else {
      updateLocal((prev) => ({
        ...prev,
        sprint: prev.sprint.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }));
    }
    notify('Sprint progress updated.');
  };

  return (
    <AppContext.Provider
      value={{
        authLoading,
        isAuthenticated,
        isDemoMode,
        supabaseReady: isSupabaseConfigured,
        profile,
        data,
        toasts,
        dismissToast,
        notify,
        signIn,
        signUp,
        resetPassword,
        enterDemoWorkspace,
        signOut,
        updateProfile,
        loadSampleData,
        clearSampleData,
        addCompetitor,
        updateCompetitor,
        deleteCompetitor,
        addSignal,
        deleteSignal,
        addFeedback,
        deleteFeedback,
        addSalesRecord,
        deleteSalesRecord,
        addClient,
        updateClient,
        deleteClient,
        addRecommendation,
        updateRecommendation,
        deleteRecommendation,
        addReport,
        deleteReport,
        updateSprintTask,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};

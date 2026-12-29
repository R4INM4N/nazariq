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
import { isSupabaseConfigured, supabase } from './supabase';
import { createEmptyWorkspaceData, createSampleWorkspaceData, DEMO_PROFILE } from './seedData';

const STORAGE_KEY_DATA = 'nazariq_workspace_data_v1';
const STORAGE_KEY_PROFILE = 'nazariq_profile_v1';
const STORAGE_KEY_SESSION = 'nazariq_demo_session_v1';

export const loadLocalData = (): WorkspaceData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DATA);
    if (!raw) {
      const sample = createSampleWorkspaceData();
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(sample));
      return sample;
    }
    return JSON.parse(raw) as WorkspaceData;
  } catch {
    return createSampleWorkspaceData();
  }
};

export const saveLocalData = (data: WorkspaceData): void => {
  localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(data));
};

export const loadLocalProfile = (): UserProfile => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROFILE);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(DEMO_PROFILE));
      return DEMO_PROFILE;
    }
    return JSON.parse(raw) as UserProfile;
  } catch {
    return DEMO_PROFILE;
  }
};

export const saveLocalProfile = (profile: UserProfile): void => {
  localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
};

export const hasLocalSession = (): boolean => {
  return localStorage.getItem(STORAGE_KEY_SESSION) === 'active';
};

export const setLocalSession = (active: boolean): void => {
  if (active) localStorage.setItem(STORAGE_KEY_SESSION, 'active');
  else localStorage.removeItem(STORAGE_KEY_SESSION);
};

// Supabase CRUD Helpers (active when VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are configured)
export async function fetchSupabaseWorkspace(userId: string): Promise<{ profile: UserProfile | null; data: WorkspaceData }> {
  if (!isSupabaseConfigured || !supabase) {
    return { profile: null, data: createEmptyWorkspaceData() };
  }

  const [
    profileRes,
    competitorsRes,
    signalsRes,
    feedbackRes,
    salesRes,
    clientsRes,
    recsRes,
    reportsRes,
    sprintRes,
    auditRes,
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('competitors').select('*').eq('user_id', userId).order('observed_date', { ascending: false }),
    supabase.from('market_signals').select('*').eq('user_id', userId).order('observed_date', { ascending: false }),
    supabase.from('customer_feedback').select('*').eq('user_id', userId).order('observed_date', { ascending: false }),
    supabase.from('sales_records').select('*').eq('user_id', userId).order('record_date', { ascending: true }),
    supabase.from('crm_clients').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('recommendations').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('reports').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('validation_sprint_tasks').select('*').eq('user_id', userId).order('period', { ascending: true }),
    supabase.from('audit_logs').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
  ]);

  return {
    profile: (profileRes.data as UserProfile) ?? null,
    data: {
      competitors: (competitorsRes.data as Competitor[]) ?? [],
      signals: (signalsRes.data as MarketSignal[]) ?? [],
      feedback: (feedbackRes.data as CustomerFeedback[]) ?? [],
      sales: (salesRes.data as SalesRecord[]) ?? [],
      clients: (clientsRes.data as CrmClient[]) ?? [],
      recommendations: (recsRes.data as Recommendation[]) ?? [],
      reports: (reportsRes.data as ReportRecord[]) ?? [],
      sprint: (sprintRes.data as ValidationSprintTask[]) ?? [],
      auditLogs: (auditRes.data as AuditLog[]) ?? [],
    },
  };
}

export async function seedSupabaseForUser(userId: string): Promise<WorkspaceData> {
  if (!isSupabaseConfigured || !supabase) return createSampleWorkspaceData();
  const sample = createSampleWorkspaceData();

  const stripId = <T extends { id: string }>(arr: T[]) =>
    arr.map(({ id: _unused, ...rest }) => ({ ...rest, user_id: userId }));

  await Promise.all([
    supabase.from('competitors').insert(stripId(sample.competitors)),
    supabase.from('market_signals').insert(stripId(sample.signals)),
    supabase.from('customer_feedback').insert(stripId(sample.feedback)),
    supabase.from('sales_records').insert(stripId(sample.sales)),
    supabase.from('crm_clients').insert(stripId(sample.clients)),
    supabase.from('recommendations').insert(stripId(sample.recommendations)),
    supabase.from('reports').insert(stripId(sample.reports)),
    supabase.from('validation_sprint_tasks').insert(stripId(sample.sprint)),
    supabase.from('audit_logs').insert({
      user_id: userId,
      action: 'Loaded illustrative sample dataset',
      entity_type: 'Workspace',
      entity_label: 'Ahmedabad sample records',
    }),
  ]);

  const fresh = await fetchSupabaseWorkspace(userId);
  return fresh.data;
}

export async function clearSampleFromSupabase(userId: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await Promise.all([
    supabase.from('competitors').delete().eq('user_id', userId).eq('is_sample', true),
    supabase.from('market_signals').delete().eq('user_id', userId).eq('is_sample', true),
    supabase.from('customer_feedback').delete().eq('user_id', userId).eq('is_sample', true),
    supabase.from('sales_records').delete().eq('user_id', userId).eq('is_sample', true),
    supabase.from('crm_clients').delete().eq('user_id', userId).eq('is_sample', true),
    supabase.from('recommendations').delete().eq('user_id', userId).eq('is_sample', true),
    supabase.from('validation_sprint_tasks').delete().eq('user_id', userId).eq('is_sample', true),
    supabase.from('audit_logs').insert({
      user_id: userId,
      action: 'Cleared illustrative sample records',
      entity_type: 'Workspace',
      entity_label: 'Sample cleanup',
    }),
  ]);
}

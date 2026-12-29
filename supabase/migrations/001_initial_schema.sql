-- NAZARIQ Business Intelligence SaaS Schema
-- Run in Supabase SQL Editor or via Supabase CLI migrations.
-- All tables enforce Row-Level Security (RLS) scoped to auth.uid().

create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  company_name text not null default '',
  role text not null default 'Business Owner',
  market_city text not null default 'Ahmedabad, Gujarat',
  primary_sector text not null default 'Apparel & Textiles',
  plan_tier text not null default 'Monthly Essentials',
  data_retention_days integer not null default 365,
  allow_sample_data boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Trigger to create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, company_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'company_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Competitors
create table if not exists public.competitors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  sector text not null,
  location text not null default 'Ahmedabad',
  positioning text not null default 'Mid-Market',
  avg_price_inr numeric(12, 2) not null default 0,
  price_band text not null default '',
  primary_channel text not null default 'In-Store + WhatsApp',
  strengths text not null default '',
  gaps text not null default '',
  source_name text not null default 'Public observation',
  observed_date date not null default current_date,
  verification_status text not null default 'Illustrative' check (verification_status in ('Verified', 'Estimate', 'Illustrative')),
  threat_level text not null default 'Medium' check (threat_level in ('Low', 'Medium', 'High')),
  website_url text default '',
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_competitors_user on public.competitors (user_id);
alter table public.competitors enable row level security;

create policy "competitors_own_all" on public.competitors
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 3. Market Research Signals (Market Pulse)
create table if not exists public.market_signals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  signal_type text not null check (signal_type in ('Pricing', 'Customer', 'Assortment', 'Local Demand', 'Channel')),
  sector text not null,
  summary text not null,
  impact_level text not null default 'Medium' check (impact_level in ('Low', 'Medium', 'High')),
  direction text not null default 'Neutral' check (direction in ('Opportunity', 'Risk', 'Neutral')),
  source_name text not null,
  source_url text default '',
  observed_date date not null default current_date,
  confidence text not null default 'Medium' check (confidence in ('Low', 'Medium', 'High')),
  is_estimate boolean not null default false,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_market_signals_user on public.market_signals (user_id);
alter table public.market_signals enable row level security;

create policy "market_signals_own_all" on public.market_signals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4. Customer Insights / Authorized Feedback
create table if not exists public.customer_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  segment text not null,
  theme text not null,
  sentiment text not null check (sentiment in ('Positive', 'Neutral', 'Negative')),
  quote text not null,
  source_channel text not null default 'Owner Interview',
  consent_verified boolean not null default true,
  observed_date date not null default current_date,
  actionable_note text default '',
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_customer_feedback_user on public.customer_feedback (user_id);
alter table public.customer_feedback enable row level security;

create policy "customer_feedback_own_all" on public.customer_feedback
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 5. Sales Analytics Records
create table if not exists public.sales_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  period_label text not null,
  record_date date not null default current_date,
  category text not null,
  channel text not null default 'Retail Store',
  revenue_inr numeric(14, 2) not null default 0,
  cost_inr numeric(14, 2) not null default 0,
  orders_count integer not null default 0,
  new_customers integer not null default 0,
  repeat_customers integer not null default 0,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_sales_records_user on public.sales_records (user_id);
alter table public.sales_records enable row level security;

create policy "sales_records_own_all" on public.sales_records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 6. CRM Clients & Leads
create table if not exists public.crm_clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  business_name text not null,
  contact_name text not null,
  contact_email text default '',
  contact_phone text default '',
  sector text not null,
  city text not null default 'Ahmedabad',
  stage text not null check (stage in ('Discover', 'Demonstrate', 'Pilot', 'Deliver', 'Retain')),
  offer_tier text not null default 'Market Snapshot',
  deal_value_inr numeric(12, 2) not null default 0,
  next_action text not null default '',
  follow_up_date date,
  notes text default '',
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_crm_clients_user on public.crm_clients (user_id);
alter table public.crm_clients enable row level security;

create policy "crm_clients_own_all" on public.crm_clients
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 7. Business Recommendations (with Human Review Gate)
create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  category text not null check (category in ('Pricing', 'Assortment', 'Retention', 'Positioning', 'Operations', 'Reporting')),
  priority text not null default 'High' check (priority in ('Low', 'Medium', 'High')),
  status text not null default 'Needs Review' check (status in ('Draft', 'Needs Review', 'Approved', 'Applied', 'Measured', 'Rejected')),
  plain_language_action text not null,
  evidence_summary text not null,
  assumptions text not null,
  expected_impact text not null,
  measurement_metric text not null default '',
  reviewed_by text default '',
  reviewed_at timestamptz,
  outcome_notes text default '',
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_recommendations_user on public.recommendations (user_id);
alter table public.recommendations enable row level security;

create policy "recommendations_own_all" on public.recommendations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 8. Reports Archive
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  report_type text not null check (report_type in ('Market Snapshot', 'Detailed Intelligence Report', 'Monthly Intelligence Brief', 'Custom Export')),
  sector text not null,
  client_name text default '',
  executive_summary text not null,
  limitations_note text not null,
  data_mode text not null default 'Illustrative',
  snapshot_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_reports_user on public.reports (user_id);
alter table public.reports enable row level security;

create policy "reports_own_all" on public.reports
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 9. 30-Day Validation Sprint Tracker
create table if not exists public.validation_sprint_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  period text not null,
  milestone text not null,
  target_label text not null,
  current_count integer not null default 0,
  target_count integer not null default 1,
  evidence_note text default '',
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_sprint_user on public.validation_sprint_tasks (user_id);
alter table public.validation_sprint_tasks enable row level security;

create policy "sprint_own_all" on public.validation_sprint_tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 10. Audit Logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  action text not null,
  entity_type text not null,
  entity_label text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_user on public.audit_logs (user_id);
alter table public.audit_logs enable row level security;

create policy "audit_logs_select_own" on public.audit_logs
  for select using (auth.uid() = user_id);
create policy "audit_logs_insert_own" on public.audit_logs
  for insert with check (auth.uid() = user_id);

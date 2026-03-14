create extension if not exists "pgcrypto";

create type application_status as enum (
  'Submitted',
  'In Review',
  'Pending Documents',
  'Approved',
  'Rejected',
  'Auto Approved'
);

create type risk_category as enum ('Low', 'Medium', 'High');
create type queue_category as enum ('High Risk', 'Medium Risk', 'Low Risk', 'Auto Approved');
create type decision_outcome as enum ('approve', 'reject', 'request_more_info');
create type alert_severity as enum ('info', 'warning', 'critical', 'success');
create type integration_status as enum ('active', 'paused');
create type rule_status as enum ('active', 'draft');

create table if not exists teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  focus text,
  created_at timestamptz not null default now()
);

create table if not exists underwriters (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid references auth.users(id),
  team_id uuid references teams(id),
  name text not null,
  email text unique not null,
  title text,
  specialty text,
  approval_rate numeric(5,2) default 0,
  avg_turnaround_hours numeric(8,2) default 0,
  productivity_score numeric(5,2) default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  broker_name text,
  industry text,
  geography text,
  revenue numeric(14,2),
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  line_of_business text not null,
  appetite text,
  auto_approval_threshold integer default 28,
  default_premium numeric(14,2) default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  product_id uuid not null references products(id),
  assigned_underwriter_id uuid references underwriters(id),
  business_name text not null,
  broker_name text,
  industry text,
  property_address text,
  state text,
  revenue numeric(14,2),
  employee_count integer,
  coverage_requested numeric(14,2),
  claims_count integer default 0,
  claims_amount numeric(14,2) default 0,
  risk_factors text[] default '{}',
  geographic_risk text,
  financial_health text,
  status application_status not null default 'Submitted',
  queue_category queue_category not null default 'Medium Risk',
  source_channel text,
  notes text,
  requested_documents text[] default '{}',
  fraud_flags text[] default '{}',
  auto_approval_eligible boolean not null default false,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists claims (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  loss_date date,
  claim_type text,
  paid_amount numeric(14,2) default 0,
  status text,
  created_at timestamptz not null default now()
);

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  document_type text not null,
  file_name text not null,
  storage_path text,
  extracted_fields jsonb not null default '{}'::jsonb,
  summary text,
  confidence numeric(5,2),
  anomalies jsonb not null default '[]'::jsonb,
  uploaded_at timestamptz not null default now()
);

create table if not exists models (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  version text not null,
  description text,
  accuracy numeric(5,2),
  drift_status text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists scores (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  model_id uuid references models(id),
  overall_score integer not null,
  risk_category risk_category not null,
  claim_probability numeric(5,2),
  fraud_score integer,
  confidence numeric(5,2),
  explanation jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists risks (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  model_id uuid references models(id),
  geographic_score integer,
  property_score integer,
  claims_score integer,
  financial_score integer,
  key_drivers text[] default '{}',
  created_at timestamptz not null default now()
);

create table if not exists rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  status rule_status not null default 'draft',
  action text not null,
  priority integer not null default 1,
  conditions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists workflows (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  owner_id uuid references underwriters(id),
  stage text not null,
  priority text,
  sla_hours integer,
  updated_at timestamptz not null default now()
);

create table if not exists decisions (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  actor_id uuid references underwriters(id),
  outcome decision_outcome not null,
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists policies (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications(id) on delete cascade,
  customer_id uuid not null references customers(id),
  product_id uuid not null references products(id),
  premium numeric(14,2),
  status text,
  inception_date date,
  expiration_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists audits (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid,
  action text not null,
  actor_id uuid,
  actor_name text,
  details text,
  before_state jsonb,
  after_state jsonb,
  created_at timestamptz not null default now()
);

create table if not exists alerts (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references applications(id) on delete set null,
  title text not null,
  description text,
  severity alert_severity not null default 'info',
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  period text,
  status text,
  highlights jsonb not null default '[]'::jsonb,
  generated_at timestamptz not null default now()
);

create table if not exists performance_metrics (
  id uuid primary key default gen_random_uuid(),
  underwriter_id uuid references underwriters(id) on delete cascade,
  metric text not null,
  unit text,
  value numeric(14,2) not null default 0,
  captured_at timestamptz not null default now()
);

create table if not exists integrations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  endpoint text not null,
  event_types text[] not null default '{}',
  status integration_status not null default 'active',
  last_delivery_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_applications_status on applications(status);
create index if not exists idx_applications_queue on applications(queue_category);
create index if not exists idx_applications_underwriter on applications(assigned_underwriter_id);
create index if not exists idx_scores_application on scores(application_id);
create index if not exists idx_documents_application on documents(application_id);
create index if not exists idx_decisions_application on decisions(application_id);
create index if not exists idx_alerts_status on alerts(status);
create index if not exists idx_audits_entity on audits(entity_type, entity_id);

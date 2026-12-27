-- =====================================================================
-- I SEE YOU TECH — SUPABASE POSTGRESQL SCHEMA (Postgres 17 + RLS)
-- Applied to project: ebahztgwdfslovdqcrbm (eu-central-1)
-- =====================================================================

create extension if not exists "pgcrypto";

-- 1. Company Settings (single row id = 1)
create table if not exists public.company_settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Dynamic TARIF Products Catalog
create table if not exists public.products (
  id text primary key,
  ref text not null,
  category text not null,
  sub_type text not null default '',
  sort_order integer not null default 0,
  designation text not null,
  specs text default '',
  brand text default '',
  unit text default 'u',
  buy_price numeric(12,2) not null default 0 check (buy_price >= 0),
  sell_price numeric(12,2) not null default 0 check (sell_price >= 0),
  market_min numeric(12,2) not null default 0 check (market_min >= 0),
  market_max numeric(12,2) not null default 0 check (market_max >= 0),
  stock integer not null default 0 check (stock >= 0),
  min_stock integer not null default 2 check (min_stock >= 0),
  image_url text default '',
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_ref on public.products (ref);
create index if not exists idx_products_active on public.products (active) where active = true;

-- 3. Clients & Suppliers CRM
create table if not exists public.clients (
  id text primary key,
  type text not null default 'particulier' check (type in ('particulier','entreprise','ferme','fournisseur')),
  name text not null,
  phone text default '',
  email text default '',
  city text default 'Agadir',
  address text default '',
  ice text default '',
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Commercial Documents (Devis, Facture, BL, Intervention)
create table if not exists public.documents (
  id text primary key,
  doc_type text not null check (doc_type in ('devis','facture','bl','intervention')),
  doc_number text not null unique,
  client_id text references public.clients(id) on delete set null,
  client_snapshot jsonb not null default '{}'::jsonb,
  issue_date date not null default current_date,
  due_date date,
  validity_days integer default 30,
  status text not null default 'brouillon',
  items jsonb not null default '[]'::jsonb,
  discount numeric(12,2) not null default 0,
  tva_rate numeric(5,2) not null default 20,
  subtotal_ht numeric(12,2) not null default 0,
  tva_amount numeric(12,2) not null default 0,
  total_ttc numeric(12,2) not null default 0,
  paid_amount numeric(12,2) not null default 0,
  payment_method text default 'Espèces / Virement',
  source_doc_id text,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_documents_type on public.documents (doc_type);
create index if not exists idx_documents_status on public.documents (status);
create index if not exists idx_documents_client_id on public.documents (client_id);

-- 5. Active Projects / Chantiers
create table if not exists public.projects (
  id text primary key,
  title text not null,
  client_id text references public.clients(id) on delete set null,
  client_name text default '',
  city text default 'Agadir',
  category text default 'cameras',
  status text not null default 'planifie' check (status in ('planifie','en_cours','termine','pause')),
  start_date date default current_date,
  end_date date,
  budget numeric(12,2) not null default 0,
  progress integer not null default 0 check (progress between 0 and 100),
  technician text default 'Ayoub',
  notes text default '',
  updated_at timestamptz not null default now()
);
create index if not exists idx_projects_client_id on public.projects (client_id);
create index if not exists idx_projects_status on public.projects (status);

-- 6. Expenses / Dépenses
create table if not exists public.expenses (
  id text primary key,
  date date not null default current_date,
  category text not null default 'materiel',
  label text not null,
  amount numeric(12,2) not null default 0 check (amount >= 0),
  project_id text references public.projects(id) on delete set null,
  payment_method text default 'Espèces',
  notes text default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_expenses_project_id on public.expenses (project_id);
create index if not exists idx_expenses_date on public.expenses (date desc);

-- 7. Public Devis Requests / Leads
create table if not exists public.leads (
  id text primary key,
  name text not null,
  phone text not null,
  city text default 'Agadir',
  service text default 'Vidéosurveillance',
  place_type text default 'Commerce',
  message text default '',
  status text not null default 'nouveau' check (status in ('nouveau','contacte','converti','archive')),
  created_at timestamptz not null default now()
);
create index if not exists idx_leads_status on public.leads (status);

-- Auto-update updated_at trigger function (hardened search_path, SECURITY INVOKER)
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_settings_upd on public.company_settings;
create trigger trg_settings_upd before update on public.company_settings for each row execute function public.handle_updated_at();
drop trigger if exists trg_products_upd on public.products;
create trigger trg_products_upd before update on public.products for each row execute function public.handle_updated_at();
drop trigger if exists trg_clients_upd on public.clients;
create trigger trg_clients_upd before update on public.clients for each row execute function public.handle_updated_at();
drop trigger if exists trg_documents_upd on public.documents;
create trigger trg_documents_upd before update on public.documents for each row execute function public.handle_updated_at();
drop trigger if exists trg_projects_upd on public.projects;
create trigger trg_projects_upd before update on public.projects for each row execute function public.handle_updated_at();

-- Explicit Data API role grants (defense-in-depth with RLS below)
grant select on table public.products to anon;
grant select on table public.company_settings to anon;
grant insert on table public.leads to anon;

grant select, insert, update, delete on table public.company_settings to authenticated;
grant select, insert, update, delete on table public.products to authenticated;
grant select, insert, update, delete on table public.clients to authenticated;
grant select, insert, update, delete on table public.documents to authenticated;
grant select, insert, update, delete on table public.projects to authenticated;
grant select, insert, update, delete on table public.expenses to authenticated;
grant select, insert, update, delete on table public.leads to authenticated;

-- Enable Row Level Security on every exposed table
alter table public.company_settings enable row level security;
alter table public.products enable row level security;
alter table public.clients enable row level security;
alter table public.documents enable row level security;
alter table public.projects enable row level security;
alter table public.expenses enable row level security;
alter table public.leads enable row level security;

-- Public Showcase Policies (anon + authenticated read active catalog & settings; validated lead insert)
drop policy if exists "public_read_products" on public.products;
create policy "public_read_products" on public.products
  for select to anon
  using (active = true);

drop policy if exists "public_read_settings" on public.company_settings;
create policy "public_read_settings" on public.company_settings
  for select to anon, authenticated
  using (true);

drop policy if exists "public_insert_leads" on public.leads;
create policy "public_insert_leads" on public.leads
  for insert to anon, authenticated
  with check (length(trim(name)) > 0 and length(trim(phone)) >= 6 and status = 'nouveau');

-- Authenticated Admin Policies (single-tenant back-office; disable public signups in Auth settings!)
drop policy if exists "auth_all_settings" on public.company_settings;
create policy "auth_manage_settings" on public.company_settings for insert to authenticated with check (id = 1);
create policy "auth_update_settings" on public.company_settings for update to authenticated using (id = 1) with check (id = 1);
create policy "auth_delete_settings" on public.company_settings for delete to authenticated using (id = 1);

drop policy if exists "auth_all_products" on public.products;
create policy "auth_read_all_products" on public.products for select to authenticated using (true);
create policy "auth_insert_products" on public.products for insert to authenticated with check (length(trim(ref)) > 0);
create policy "auth_update_products" on public.products for update to authenticated using (true) with check (length(trim(ref)) > 0);
create policy "auth_delete_products" on public.products for delete to authenticated using (true);

drop policy if exists "auth_all_clients" on public.clients;
create policy "auth_select_clients" on public.clients for select to authenticated using (true);
create policy "auth_insert_clients" on public.clients for insert to authenticated with check (length(trim(name)) > 0);
create policy "auth_update_clients" on public.clients for update to authenticated using (true) with check (length(trim(name)) > 0);
create policy "auth_delete_clients" on public.clients for delete to authenticated using (true);

drop policy if exists "auth_all_documents" on public.documents;
create policy "auth_select_documents" on public.documents for select to authenticated using (true);
create policy "auth_insert_documents" on public.documents for insert to authenticated with check (length(trim(doc_number)) > 0);
create policy "auth_update_documents" on public.documents for update to authenticated using (true) with check (length(trim(doc_number)) > 0);
create policy "auth_delete_documents" on public.documents for delete to authenticated using (true);

drop policy if exists "auth_all_projects" on public.projects;
create policy "auth_select_projects" on public.projects for select to authenticated using (true);
create policy "auth_insert_projects" on public.projects for insert to authenticated with check (length(trim(title)) > 0);
create policy "auth_update_projects" on public.projects for update to authenticated using (true) with check (length(trim(title)) > 0);
create policy "auth_delete_projects" on public.projects for delete to authenticated using (true);

drop policy if exists "auth_all_expenses" on public.expenses;
create policy "auth_select_expenses" on public.expenses for select to authenticated using (true);
create policy "auth_insert_expenses" on public.expenses for insert to authenticated with check (amount >= 0);
create policy "auth_update_expenses" on public.expenses for update to authenticated using (true) with check (amount >= 0);
create policy "auth_delete_expenses" on public.expenses for delete to authenticated using (true);

drop policy if exists "auth_all_leads" on public.leads;
create policy "auth_select_leads" on public.leads for select to authenticated using (true);
create policy "auth_update_leads" on public.leads for update to authenticated using (true) with check (true);
create policy "auth_delete_leads" on public.leads for delete to authenticated using (true);

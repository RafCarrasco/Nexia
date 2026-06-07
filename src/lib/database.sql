-- ============================================================
-- NEXIA · Schema SQL para Supabase
-- Execute no SQL Editor do Supabase Dashboard
-- ============================================================

-- Habilitar extensões
create extension if not exists "uuid-ossp";

-- ─── Tenants (firmas tipo Lighthouse) ───────────────────────
create table tenants (
  id         uuid primary key default uuid_generate_v4(),
  name       text not null,
  slug       text not null unique,
  created_at timestamptz default now()
);

-- ─── Profiles (equipe interna de cada tenant) ───────────────
create table profiles (
  id         uuid primary key references auth.users on delete cascade,
  tenant_id  uuid references tenants on delete cascade,
  full_name  text,
  email      text not null,
  role       text default 'analyst' check (role in ('admin', 'analyst')),
  avatar_url text,
  created_at timestamptz default now()
);

-- ─── Clients (empresas estrangeiras atendidas) ──────────────
create table clients (
  id         uuid primary key default uuid_generate_v4(),
  tenant_id  uuid references tenants on delete cascade,
  name       text not null,
  email      text not null,
  company    text not null,
  country    text default 'US',
  created_at timestamptz default now()
);

-- ─── Approval Requests (pedidos de aprovação) ───────────────
create table approval_requests (
  id                    uuid primary key default uuid_generate_v4(),
  tenant_id             uuid references tenants on delete cascade,
  client_id             uuid references clients on delete restrict,
  title                 text not null,
  status                text default 'draft' check (status in (
    'draft','sent_for_approval','approved',
    'partially_approved','questioned','completed'
  )),
  magic_token           text unique,
  magic_token_expires_at timestamptz,
  sent_at               timestamptz,
  completed_at          timestamptz,
  created_by            uuid references profiles,
  created_at            timestamptz default now(),
  updated_at            timestamptz default now()
);

-- ─── Payment Items (itens individuais) ──────────────────────
create table payment_items (
  id              uuid primary key default uuid_generate_v4(),
  request_id      uuid references approval_requests on delete cascade,
  tenant_id       uuid references tenants on delete cascade,
  vendor          text not null,
  description     text not null,
  amount          numeric(15,2) not null,
  currency        text default 'BRL',
  due_date        date not null,
  status          text default 'draft' check (status in (
    'draft','awaiting_docs','pending_review','ready',
    'approved','scheduled','awaiting_bank','paid','cancelled','questioned'
  )),
  document_url    text,
  document_name   text,
  notes           text,
  assignee_id     uuid references profiles,
  client_comment  text,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- ─── RLS (Row Level Security) ────────────────────────────────
alter table tenants          enable row level security;
alter table profiles         enable row level security;
alter table clients          enable row level security;
alter table approval_requests enable row level security;
alter table payment_items    enable row level security;

-- Profiles: user só lê/edita o próprio registro (evita recursão na RLS).
-- A leitura cross-tenant de outros membros fica fora do escopo do MVP.
create policy "profiles: own row"
  on profiles for all
  using (id = auth.uid())
  with check (id = auth.uid());

-- Clients: tenant isolation
create policy "clients: tenant isolation"
  on clients for all
  using (tenant_id = (select tenant_id from profiles where id = auth.uid()));

-- Requests: tenant isolation
create policy "requests: tenant isolation"
  on approval_requests for all
  using (tenant_id = (select tenant_id from profiles where id = auth.uid()));

-- Items: tenant isolation
create policy "items: tenant isolation"
  on payment_items for all
  using (tenant_id = (select tenant_id from profiles where id = auth.uid()));

-- ─── Trigger: updated_at automático ─────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

create trigger trg_requests_updated_at
  before update on approval_requests
  for each row execute function update_updated_at();

create trigger trg_items_updated_at
  before update on payment_items
  for each row execute function update_updated_at();

-- ─── Função: validar magic token ────────────────────────────
create or replace function get_request_by_token(p_token text)
returns setof approval_requests as $$
  select * from approval_requests
  where magic_token = p_token
    and magic_token_expires_at > now()
    and status in ('sent_for_approval', 'questioned');
$$ language sql security definer;

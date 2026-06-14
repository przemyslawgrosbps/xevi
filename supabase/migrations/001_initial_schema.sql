-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ============================================================
-- COMPANIES
-- ============================================================
create table public.companies (
  id                   uuid primary key default gen_random_uuid(),
  owner_id             uuid not null references auth.users(id) on delete cascade,
  name                 text not null,
  industry             text,
  logo_url             text,
  address              text,
  phone                text,
  default_payment_terms text,
  created_at           timestamptz not null default now()
);

alter table public.companies enable row level security;

create policy "owner can manage own company"
  on public.companies
  for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- ============================================================
-- CLIENTS
-- ============================================================
create table public.clients (
  id         uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name       text not null,
  phone      text,
  email      text,
  address    text,
  created_at timestamptz not null default now()
);

alter table public.clients enable row level security;

create policy "owner can manage own clients"
  on public.clients
  for all
  using (
    company_id in (
      select id from public.companies where owner_id = auth.uid()
    )
  )
  with check (
    company_id in (
      select id from public.companies where owner_id = auth.uid()
    )
  );

-- ============================================================
-- QUOTES
-- ============================================================
create table public.quotes (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references public.companies(id) on delete cascade,
  client_id    uuid not null references public.clients(id) on delete restrict,
  status       text not null default 'draft'
                 check (status in ('draft', 'sent', 'accepted', 'rejected', 'expired')),
  public_token text unique not null default encode(gen_random_bytes(24), 'hex'),
  valid_until  date,
  notes        text,
  total_amount numeric not null default 0,
  created_at   timestamptz not null default now(),
  sent_at      timestamptz,
  responded_at timestamptz
);

alter table public.quotes enable row level security;

create policy "owner can manage own quotes"
  on public.quotes
  for all
  using (
    company_id in (
      select id from public.companies where owner_id = auth.uid()
    )
  )
  with check (
    company_id in (
      select id from public.companies where owner_id = auth.uid()
    )
  );

-- Public read for client view (no auth required)
create policy "public can read quote by token"
  on public.quotes
  for select
  using (true);

-- ============================================================
-- QUOTE ITEMS
-- ============================================================
create table public.quote_items (
  id           uuid primary key default gen_random_uuid(),
  quote_id     uuid not null references public.quotes(id) on delete cascade,
  description  text not null,
  quantity     numeric not null default 1,
  unit         text not null default 'szt',
  unit_price   numeric not null default 0,
  position     integer not null default 0
);

alter table public.quote_items enable row level security;

create policy "owner can manage own quote items"
  on public.quote_items
  for all
  using (
    quote_id in (
      select q.id from public.quotes q
      join public.companies c on c.id = q.company_id
      where c.owner_id = auth.uid()
    )
  )
  with check (
    quote_id in (
      select q.id from public.quotes q
      join public.companies c on c.id = q.company_id
      where c.owner_id = auth.uid()
    )
  );

-- Public read for client view
create policy "public can read quote items"
  on public.quote_items
  for select
  using (true);

-- ============================================================
-- SERVICE TEMPLATES
-- ============================================================
create table public.service_templates (
  id                uuid primary key default gen_random_uuid(),
  company_id        uuid not null references public.companies(id) on delete cascade,
  description       text not null,
  default_unit_price numeric not null default 0,
  unit              text not null default 'szt'
);

alter table public.service_templates enable row level security;

create policy "owner can manage own templates"
  on public.service_templates
  for all
  using (
    company_id in (
      select id from public.companies where owner_id = auth.uid()
    )
  )
  with check (
    company_id in (
      select id from public.companies where owner_id = auth.uid()
    )
  );

-- ============================================================
-- TRIGGER: auto-create company on user signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.companies (owner_id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'company_name', 'Moja firma'));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

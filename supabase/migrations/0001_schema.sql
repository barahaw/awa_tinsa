-- 0001_schema.sql - base schema for Awa Tensa
-- Creates core tables, views, and RPCs expected by src/adapters/supabase/storage.js

create extension if not exists pgcrypto;

-- ---------- tables ----------

create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mode text not null check (mode in ('grocery', 'feeds', 'sheep')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.shop_members (
  shop_id uuid not null references public.shops(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'staff')),
  created_at timestamptz not null default now(),
  primary key (shop_id, user_id)
);
create index if not exists shop_members_user_id_idx on public.shop_members(user_id);

create table if not exists public.shop_settings (
  shop_id uuid primary key references public.shops(id) on delete cascade,
  base_currency text not null default 'YER',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.persons (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null,
  name_key text not null,
  phone text,
  created_at timestamptz not null default now(),
  unique (shop_id, name_key)
);
create index if not exists persons_shop_id_idx on public.persons(shop_id);

create table if not exists public.transactions (
  id uuid primary key,
  shop_id uuid not null references public.shops(id) on delete cascade,
  type text not null check (type in (
    'cash_sale','credit_sale','receipt',
    'cash_purchase','credit_purchase','supplier_payment',
    'expense','opening_receivable','opening_payable'
  )),
  person_id uuid references public.persons(id) on delete set null,
  amount numeric(14,2) not null check (amount >= 0),
  paid_amount numeric(14,2) not null default 0 check (paid_amount >= 0),
  currency text not null default 'YER',
  fx_rate numeric(14,6),
  note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  voided_at timestamptz,
  void_reason text
);
create index if not exists transactions_shop_id_idx on public.transactions(shop_id, created_at desc);
create index if not exists transactions_person_id_idx on public.transactions(person_id, created_at desc);
create index if not exists transactions_shop_voided_idx on public.transactions(shop_id) where voided_at is null;

create table if not exists public.day_closes (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  day_date date not null,
  counted_cash numeric(14,2),
  expected_cash numeric(14,2),
  note text,
  closed_by uuid references auth.users(id) on delete set null,
  closed_at timestamptz not null default now(),
  reopened_at timestamptz,
  unique (shop_id, day_date)
);

create table if not exists public.fx_rates (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  base_currency text not null default 'YER',
  quote_currency text not null,
  rate numeric(14,6) not null check (rate > 0),
  effective_date date not null default current_date,
  created_at timestamptz not null default now(),
  unique (shop_id, base_currency, quote_currency, effective_date)
);

create table if not exists public.price_book (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  item_name text not null,
  unit text,
  price numeric(14,2) not null check (price >= 0),
  currency text not null default 'YER',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shopping_list (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  item_name text not null,
  qty numeric(14,2),
  note text,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.learned_words (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  token text not null,
  meaning text not null,
  created_at timestamptz not null default now(),
  unique (shop_id, token)
);

create table if not exists public.drafts (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  kind text not null,
  payload jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.parse_failures (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  raw_text text not null,
  reason text,
  created_at timestamptz not null default now()
);

-- ---------- views (read models) ----------

create or replace view public.ledger_effects as
select
  t.id,
  t.shop_id,
  t.person_id,
  t.type,
  t.amount,
  t.paid_amount,
  t.currency,
  t.created_at,
  t.voided_at,
  t.void_reason,
  case t.type
    when 'cash_sale' then t.amount
    when 'credit_sale' then t.paid_amount
    when 'receipt' then t.amount
    when 'cash_purchase' then -t.amount
    when 'credit_purchase' then -t.paid_amount
    when 'supplier_payment' then -t.amount
    when 'expense' then -t.amount
    when 'opening_receivable' then 0
    when 'opening_payable' then 0
    else 0
  end as box_delta,
  case t.type
    when 'cash_sale' then 0
    when 'credit_sale' then (t.amount - t.paid_amount)
    when 'receipt' then -t.amount
    when 'cash_purchase' then 0
    when 'credit_purchase' then -(t.amount - t.paid_amount)
    when 'supplier_payment' then t.amount
    when 'expense' then 0
    when 'opening_receivable' then t.amount
    when 'opening_payable' then -t.amount
    else 0
  end as person_delta
from public.transactions t;

create or replace view public.cash_balances as
select
  shop_id,
  currency,
  coalesce(sum(box_delta), 0)::numeric(14,2) as balance
from public.ledger_effects
where voided_at is null
group by shop_id, currency;

create or replace view public.person_balances as
select
  shop_id,
  person_id,
  currency,
  coalesce(sum(person_delta), 0)::numeric(14,2) as balance
from public.ledger_effects
where voided_at is null and person_id is not null
group by shop_id, person_id, currency;

create or replace view public.shop_totals as
select
  shop_id,
  currency,
  coalesce(sum(case when person_delta > 0 then person_delta else 0 end), 0)::numeric(14,2) as receivable,
  coalesce(sum(case when person_delta < 0 then abs(person_delta) else 0 end), 0)::numeric(14,2) as payable
from public.ledger_effects
where voided_at is null and person_id is not null
group by shop_id, currency;

-- ---------- RPCs ----------

create or replace function public.create_shop(p_name text, p_mode text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_shop_id uuid;
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;
  if p_mode not in ('grocery','feeds','sheep') then
    raise exception 'Invalid mode';
  end if;

  insert into public.shops (name, mode, created_by)
  values (trim(p_name), p_mode, v_uid)
  returning id into v_shop_id;

  insert into public.shop_members (shop_id, user_id, role)
  values (v_shop_id, v_uid, 'owner');

  insert into public.shop_settings (shop_id) values (v_shop_id);

  return v_shop_id;
end;
$$;

create or replace function public.void_transaction(p_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_shop_id uuid;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  select shop_id into v_shop_id from public.transactions where id = p_id;
  if v_shop_id is null then
    raise exception 'Transaction not found';
  end if;

  if not exists (
    select 1 from public.shop_members
    where shop_id = v_shop_id and user_id = v_uid
  ) then
    raise exception 'Not authorized';
  end if;

  update public.transactions
  set voided_at = now(), void_reason = nullif(trim(p_reason), '')
  where id = p_id and voided_at is null;
end;
$$;

create or replace function public.close_day(p_shop_id uuid, p_day_date date, p_counted_cash numeric, p_note text default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
  v_expected numeric(14,2);
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if not exists (select 1 from public.shop_members where shop_id = p_shop_id and user_id = v_uid) then
    raise exception 'Not authorized';
  end if;

  select coalesce(sum(box_delta),0)::numeric(14,2) into v_expected
  from public.ledger_effects
  where shop_id = p_shop_id and voided_at is null and created_at::date <= p_day_date;

  insert into public.day_closes (shop_id, day_date, counted_cash, expected_cash, note, closed_by)
  values (p_shop_id, p_day_date, p_counted_cash, v_expected, p_note, v_uid)
  on conflict (shop_id, day_date) do update
    set counted_cash = excluded.counted_cash,
        expected_cash = excluded.expected_cash,
        note = excluded.note,
        closed_by = excluded.closed_by,
        closed_at = now(),
        reopened_at = null
  returning id into v_id;

  return v_id;
end;
$$;

create or replace function public.reopen_day(p_shop_id uuid, p_day_date date)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if not exists (select 1 from public.shop_members where shop_id = p_shop_id and user_id = v_uid) then
    raise exception 'Not authorized';
  end if;

  update public.day_closes
  set reopened_at = now()
  where shop_id = p_shop_id and day_date = p_day_date;
end;
$$;

-- ---------- RLS ----------

alter table public.shops enable row level security;
alter table public.shop_members enable row level security;
alter table public.shop_settings enable row level security;
alter table public.persons enable row level security;
alter table public.transactions enable row level security;
alter table public.day_closes enable row level security;
alter table public.fx_rates enable row level security;
alter table public.price_book enable row level security;
alter table public.shopping_list enable row level security;
alter table public.learned_words enable row level security;
alter table public.drafts enable row level security;
alter table public.parse_failures enable row level security;

-- helper: membership check
create or replace function public.is_shop_member(p_shop_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.shop_members m
    where m.shop_id = p_shop_id and m.user_id = auth.uid()
  );
$$;

-- shops: members can read; insert via rpc (but allow owner read after insert)
drop policy if exists shops_select on public.shops;
create policy shops_select on public.shops
  for select using (public.is_shop_member(id));

drop policy if exists shops_update on public.shops;
create policy shops_update on public.shops
  for update using (public.is_shop_member(id));

-- shop_members: user can read their own memberships; rpc inserts
drop policy if exists shop_members_select on public.shop_members;
create policy shop_members_select on public.shop_members
  for select using (user_id = auth.uid() or public.is_shop_member(shop_id));

-- shop_settings
drop policy if exists shop_settings_all on public.shop_settings;
create policy shop_settings_all on public.shop_settings
  for all using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));

-- persons
drop policy if exists persons_all on public.persons;
create policy persons_all on public.persons
  for all using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));

-- transactions (no delete/update from client in normal flow; void via rpc)
drop policy if exists transactions_select on public.transactions;
create policy transactions_select on public.transactions
  for select using (public.is_shop_member(shop_id));

drop policy if exists transactions_insert on public.transactions;
create policy transactions_insert on public.transactions
  for insert with check (
    public.is_shop_member(shop_id)
    and (created_by is null or created_by = auth.uid())
  );

-- day_closes
drop policy if exists day_closes_all on public.day_closes;
create policy day_closes_all on public.day_closes
  for all using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));

-- fx_rates / price_book / shopping_list / learned_words / drafts / parse_failures
drop policy if exists fx_rates_all on public.fx_rates;
create policy fx_rates_all on public.fx_rates
  for all using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));

drop policy if exists price_book_all on public.price_book;
create policy price_book_all on public.price_book
  for all using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));

drop policy if exists shopping_list_all on public.shopping_list;
create policy shopping_list_all on public.shopping_list
  for all using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));

drop policy if exists learned_words_all on public.learned_words;
create policy learned_words_all on public.learned_words
  for all using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));

drop policy if exists drafts_all on public.drafts;
create policy drafts_all on public.drafts
  for all using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));

drop policy if exists parse_failures_all on public.parse_failures;
create policy parse_failures_all on public.parse_failures
  for all using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));

-- grants for views/functions
grant usage on schema public to anon, authenticated;
grant select, insert, update on all tables in schema public to authenticated;
grant select on public.ledger_effects, public.cash_balances, public.person_balances, public.shop_totals to authenticated;
grant execute on function public.create_shop(text,text) to authenticated;
grant execute on function public.void_transaction(uuid,text) to authenticated;
grant execute on function public.close_day(uuid,date,numeric,text) to authenticated;
grant execute on function public.reopen_day(uuid,date) to authenticated;

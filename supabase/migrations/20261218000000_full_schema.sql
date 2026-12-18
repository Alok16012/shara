-- SARA777: full schema. Safe to run more than once.
-- Supabase is the source of truth; the Node server loads everything from here on start
-- and writes every change back before answering the request.

create table if not exists public.players (
  id text primary key,
  mobile text unique not null,
  username text not null,
  mpin text not null,
  status text not null default 'ACTIVE',
  lang text not null default 'EN',
  bank jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.wallets (
  user_id text primary key references public.players(id) on delete cascade,
  main_balance numeric not null default 0,
  deposit_balance numeric not null default 0,
  version integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.wallet_ledger (
  id text primary key,
  user_id text not null references public.players(id) on delete cascade,
  type text not null,
  amount numeric not null,
  balance_after numeric not null,
  ref_id text,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists wallet_ledger_user_idx on public.wallet_ledger (user_id, created_at desc);

create table if not exists public.deposits (
  id text primary key,
  user_id text not null references public.players(id) on delete cascade,
  username text not null,
  amount numeric not null,
  method text not null,
  utr_number text unique,
  status text not null default 'PENDING',
  approved_by text,
  created_at timestamptz not null default now()
);

create table if not exists public.withdrawals (
  id text primary key,
  user_id text not null references public.players(id) on delete cascade,
  username text not null,
  amount numeric not null,
  method text not null,
  destination text,
  status text not null default 'PENDING',
  payout_utr text,
  processed_by text,
  created_at timestamptz not null default now()
);

create table if not exists public.markets (
  slug text primary key,
  name text not null,
  category text not null,
  open_time text not null,
  close_time text not null,
  open_panna text not null default '***',
  jodi text not null default '**',
  close_panna text not null default '***',
  status text not null default 'UPCOMING',
  window_state text not null default 'OPEN_RUNNING',
  highlight boolean not null default false
);
alter table public.markets add column if not exists cutoff_min integer not null default 5;
alter table public.markets add column if not exists sort_order integer not null default 0;

create table if not exists public.bets (
  id text primary key,
  user_id text not null references public.players(id) on delete cascade,
  username text not null,
  market_slug text not null,
  market_name text not null,
  session text not null,
  bet_type text not null,
  pick text not null,
  stake numeric not null,
  potential_win numeric not null,
  status text not null default 'PENDING',
  won_amount numeric not null default 0,
  settled_session text,
  created_at timestamptz not null default now()
);
create index if not exists bets_market_status_idx on public.bets (market_slug, status);

create table if not exists public.audit_log (
  id text primary key,
  actor text not null,
  action text not null,
  target text not null,
  details text,
  created_at timestamptz not null default now()
);

create table if not exists public.otp_codes (
  mobile text primary key,
  otp text not null,
  expires_at timestamptz not null,
  last_sent_at timestamptz not null,
  attempts integer not null default 0
);

-- App settings and game rates, one row per key.
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Only the server (service_role key) may touch these tables; the browser never talks to Supabase directly.
do $$
declare t text;
begin
  foreach t in array array['players','wallets','wallet_ledger','deposits','withdrawals','markets','bets','audit_log','otp_codes','app_settings']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant all on table public.%I to service_role', t);
    execute format('revoke all on table public.%I from anon, authenticated', t);
  end loop;
end $$;

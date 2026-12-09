-- SARA777 Matka Platform Schema for Supabase (PostgreSQL)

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

create table if not exists public.audit_log (
  id text primary key,
  actor text not null,
  action text not null,
  target text not null,
  details text,
  created_at timestamptz not null default now()
);

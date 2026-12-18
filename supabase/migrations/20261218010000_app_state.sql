-- The whole game state lives in one versioned row. Only the server (service_role) reads or writes it.
-- Every write must name the version it started from, so two writes can never overwrite each other.
create table if not exists public.app_state (
  id text primary key,
  state jsonb not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now()
);

-- Every previous version is kept, so any change can be looked at or rolled back.
create table if not exists public.app_state_history (
  id bigserial primary key,
  state_id text not null,
  version bigint not null,
  state jsonb not null,
  replaced_at timestamptz not null default now()
);

create or replace function public.app_state_keep_history() returns trigger language plpgsql as $$
begin
  insert into public.app_state_history (state_id, version, state) values (old.id, old.version, old.state);
  return new;
end $$;

drop trigger if exists app_state_history_trg on public.app_state;
create trigger app_state_history_trg before update on public.app_state
  for each row execute function public.app_state_keep_history();

alter table public.app_state enable row level security;
alter table public.app_state_history enable row level security;
grant all on table public.app_state, public.app_state_history to service_role;
grant usage, select on sequence public.app_state_history_id_seq to service_role;
revoke all on table public.app_state, public.app_state_history from anon, authenticated;

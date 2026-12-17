create table public.transactions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  title text not null,
  amount numeric(12,3) not null check (amount > 0), -- KWD has 3 decimal places
  type text not null check (type in ('income', 'expense')),
  category text,
  note text
);

-- No policies yet: blocks public API access until access rules are decided.
alter table public.transactions enable row level security;

-- Each user sees only their own transactions. Replaces the temporary "anyone" rules.

-- 1. Who owns each row. Deleting an account also deletes its transactions.
alter table public.transactions
  add column user_id uuid references auth.users (id) on delete cascade;

-- 2. Rows made before login belong to the first account that signed up.
update public.transactions
  set user_id = (select id from auth.users order by created_at limit 1)
  where user_id is null;

-- 3. From now on every row needs an owner, filled in with the logged-in user.
alter table public.transactions
  alter column user_id set default auth.uid(),
  alter column user_id set not null;

create index transactions_user_id_idx on public.transactions (user_id);

-- 4. Replace the open policies. "(select auth.uid())" is checked once per query, not once per row.
alter table public.transactions enable row level security;

drop policy "Anyone can read transactions" on public.transactions;
drop policy "Anyone can add transactions" on public.transactions;

create policy "Users can read their own transactions"
  on public.transactions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own transactions"
  on public.transactions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own transactions"
  on public.transactions
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 5. Visitors get no access at all; logged-in users get only what the policies cover.
revoke all on table public.transactions from anon, authenticated;
grant select, insert, delete on table public.transactions to authenticated;

-- 6. Only logged-in users can upload receipt photos.
drop policy "Anyone can upload receipts" on storage.objects;

create policy "Logged-in users can upload receipts"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'receipts');

-- Temporary, until logins are added: anyone can read and add rows.
-- There are no UPDATE or DELETE policies, so with RLS on those are blocked for everyone using the public key.

create policy "Anyone can read transactions"
  on public.transactions
  for select
  to anon, authenticated
  using (true);

create policy "Anyone can add transactions"
  on public.transactions
  for insert
  to anon, authenticated
  with check (true);

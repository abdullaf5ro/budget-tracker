-- The policies decide WHICH rows; these grants allow the action at all.
-- Only SELECT and INSERT are granted: no UPDATE or DELETE.
grant select, insert on table public.transactions to anon, authenticated;

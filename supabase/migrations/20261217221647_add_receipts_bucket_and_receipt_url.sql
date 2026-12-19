-- 1. Optional link to a receipt photo. Must point at this project's public receipts bucket.
alter table public.transactions
  add column receipt_url text
  constraint receipt_url_is_receipts_bucket check (
    receipt_url is null
    or receipt_url like 'https://fxdgvgumpruqkdcjswnp.supabase.co/storage/v1/object/public/receipts/%'
  );

-- 2. Public bucket: anyone with the link can view a file.
--    Storage itself refuses files over 5 MB or that are not one of these image types.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'receipts',
  'receipts',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
);

-- 3. Anyone can upload into the receipts bucket. Temporary, until logins are added.
--    No UPDATE or DELETE policy, so nobody can replace or remove files from the website.
create policy "Anyone can upload receipts"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'receipts');

# Database

The Budget Tracker stores its data in Supabase (a Postgres database). It has one table, `transactions`, and one storage bucket, `receipts`, for receipt photos.

## The `transactions` table

This table keeps a list of money coming in and money going out. Each row is one transaction, such as a salary or a lunch. All amounts are in Kuwaiti dinar (KWD).

| Column | Type | Required? | What it stores |
|---|---|---|---|
| `id` | bigint | Automatic | A unique number for each row. It is the primary key. |
| `created_at` | timestamptz | Automatic | The date and time the row was added. |
| `title` | text | Yes | A short name, such as "Lunch". |
| `amount` | numeric(12,3) | Yes | How much money, with 3 decimal places. Must be more than 0. |
| `type` | text | Yes | Either `income` or `expense`. Nothing else is allowed. |
| `category` | text | No | The group it belongs to, such as "Food", "Transport" or "Salary". |
| `note` | text | No | Any extra details. |
| `receipt_url` | text | No | The full public link to a receipt photo in the `receipts` bucket. Empty if there is no photo. |

The amount is always a positive number, even for an expense. The `type` column tells you if the money came in or went out.

`receipt_url` must be empty or a link that starts with this project's `receipts` bucket address. Links to any other website are refused, so the page only ever shows photos from your own bucket.

## The `receipts` bucket

A bucket is a folder in Supabase Storage for files. The `receipts` bucket holds receipt photos.

- **Public:** anyone with a photo's link can view it, without logging in. This is how the website shows the small pictures.
- **Images only:** JPG, PNG, WebP or GIF. Supabase refuses any other kind of file.
- **5 MB at most:** Supabase refuses bigger files.

The website checks the type and size too, so you get a friendly message before anything uploads. The bucket's own limits are a second check that still works if someone skips the website.

Each photo gets a random name, such as `2dc42fc6-....png`, so two photos never replace each other.

## Sample rows

These 3 rows are made-up examples. They were added by hand after the table was created, so they are not part of the migration.

| id | title | amount | type | category | note |
|---|---|---|---|---|---|
| 1 | Monthly salary | 1200.000 | income | Salary | December salary |
| 2 | Lunch | 3.750 | expense | Food | (empty) |
| 3 | Petrol | 5.500 | expense | Transport | Full tank |

## Security

Row Level Security (RLS) is **on**. RLS controls who can see or change each row.

The website uses the public (publishable) key. For that key to do anything, Supabase checks two things:

1. **A grant:** is this kind of action allowed on the table at all?
2. **A policy:** which rows can it do that action on?

Both must say yes. If either says no, Supabase refuses with "permission denied".

### Grants

The public roles (`anon` for visitors and `authenticated` for logged-in users) are allowed only two actions:

- **SELECT**: read rows
- **INSERT**: add new rows

They have no UPDATE or DELETE grant, so they cannot edit or remove rows.

### Policies

| Policy | Action | What it means |
|---|---|---|
| Anyone can read transactions | SELECT | Anyone using the website can see every row. |
| Anyone can add transactions | INSERT | Anyone using the website can add a new row. The table's own rules still apply: the amount must be more than 0, and the type must be `income` or `expense`. |

There is no policy for UPDATE or DELETE, so nobody can edit or delete rows through the website.

### Storage rules (receipts bucket)

Storage has its own rules, separate from the table's.

| Rule | Action | What it means |
|---|---|---|
| Anyone can upload receipts | Add a file | Anyone using the website can add a photo, but only into the `receipts` bucket. |
| *(bucket is public)* | View a file | Anyone with a photo's link can open it. No rule is needed for this. |

There is no rule for replacing or deleting files, so nobody can change or remove a photo through the website.

### What's open for now

| Thing | Read | Add | Edit | Delete |
|---|---|---|---|---|
| `transactions` rows | Anyone | Anyone | Nobody | Nobody |
| `receipts` photos | Anyone with the link | Anyone | Nobody | Nobody |

> **This is temporary.** Until logins are added, anyone who finds the website can read all rows, add new ones, and upload photos. Do not put the website online before then.

You can still see, edit and delete everything in the Supabase dashboard, because it does not use the public key. To remove a photo, go to **Storage → receipts** in the dashboard.

One side effect: if a photo uploads but saving the row then fails, the photo stays in the bucket with no row pointing to it. You can delete it from the dashboard.

## The `suggest-category` function

An Edge Function is a small program that runs on Supabase, not in the browser. This one uses AI to pick a category when you choose "Let AI choose" in the form.

- **It receives:** the title and the note. The amount and the receipt photo are not sent.
- **It returns:** exactly one of Food, Transport, Bills, Entertainment, Health, Shopping or Other. If the AI says anything else, it returns Other.
- **The AI:** the free model `nvidia/nemotron-3-ultra-550b-a55b:free`, through OpenRouter. The title and note leave Supabase and go to OpenRouter, so do not type private details in them.
- **If it fails or takes 10 seconds:** the form asks you to pick the category yourself and keeps everything you typed.

It never returns Salary, so pick Salary yourself when you add your salary.

### The secret

The function needs a secret called `OPENROUTER_API_KEY`. It is kept in Supabase under **Edge Functions → Secrets**. It must never be in the code, in `.env.local` or on GitHub.

### Who can use it

The function only answers requests that carry the website's public key. Visitors can find that key in the browser, so until logins are added, anyone who finds the website could use up your free AI requests.

The code is in `supabase/functions/suggest-category/index.ts`. The setting in `supabase/config.toml` turns off Supabase's own login check, because the public key is not a login token. The function checks the key itself instead.

## Migrations

A migration is a saved SQL file that records a change to the database. They are kept in `supabase/migrations/`.

- `20261217213444_create_transactions_table.sql` creates the `transactions` table and turns on RLS.
- `20261217220723_allow_public_read_and_insert_transactions.sql` adds the two policies: anyone can read, and anyone can add.
- `20261217220918_grant_read_and_insert_on_transactions.sql` gives the public roles the SELECT and INSERT grants.
- `20261217221647_add_receipts_bucket_and_receipt_url.sql` adds the `receipt_url` column, creates the `receipts` bucket, and adds the upload rule.

## My questions

These answers come from the 3 sample rows above. If you add more rows, run the SQL again to get new answers.

### 1. How much did I spend in total?

Add up the amount of every row where the type is `expense`. Income rows are left out.

```sql
select sum(amount) as total_spent
from public.transactions
where type = 'expense';
```

**Answer:** 9.250 KWD (Lunch 3.750 + Petrol 5.500).

### 2. What is my biggest expense?

Keep only the `expense` rows, sort them from the largest amount to the smallest, and take the first one.

```sql
select title, amount, category
from public.transactions
where type = 'expense'
order by amount desc
limit 1;
```

**Answer:** Petrol, 5.500 KWD (Transport).

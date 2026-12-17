# Database

The Budget Tracker stores its data in Supabase (a Postgres database). It has one table so far: `transactions`.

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

The amount is always a positive number, even for an expense. The `type` column tells you if the money came in or went out.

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

> **This is temporary.** Until logins are added, anyone who finds the website can read all rows and add new ones. Do not put the website online before then.

You can still see, edit and delete everything in the Supabase dashboard, because it does not use the public key.

## Migrations

A migration is a saved SQL file that records a change to the database. They are kept in `supabase/migrations/`.

- `20261217213444_create_transactions_table.sql` creates the `transactions` table and turns on RLS.
- `20261217220723_allow_public_read_and_insert_transactions.sql` adds the two policies: anyone can read, and anyone can add.
- `20261217220918_grant_read_and_insert_on_transactions.sql` gives the public roles the SELECT and INSERT grants.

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

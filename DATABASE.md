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

Row Level Security (RLS) is **on**, and there are **no policies yet**.

RLS controls who can see or change each row. With no policies, an app using the public key cannot read or change any rows. You can still see and edit the data in the Supabase dashboard.

Before a website can use this table, we need to add policies that say who is allowed to do what.

## Migrations

A migration is a saved SQL file that records a change to the database. They are kept in `supabase/migrations/`.

- `20261217213444_create_transactions_table.sql` creates the `transactions` table and turns on RLS.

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

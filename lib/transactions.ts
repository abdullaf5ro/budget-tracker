export const CATEGORIES = [
  "Food",
  "Transport",
  "Bills",
  "Entertainment",
  "Health",
  "Shopping",
  "Salary",
  "Other",
] as const;

export type TransactionType = "income" | "expense";

export type Transaction = {
  id: number;
  created_at: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string | null;
  note: string | null;
};

export type NewTransaction = Omit<Transaction, "id" | "created_at">;

const kwd = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

export function formatKwd(amount: number) {
  return `${kwd.format(amount)} KWD`;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Kuwait",
});

export function formatDate(iso: string) {
  return dateFormat.format(new Date(iso));
}

// Add up in fils (1 KWD = 1000 fils) so decimals don't drift.
export function totalSpent(transactions: Transaction[]) {
  const fils = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Math.round(Number(t.amount) * 1000), 0);
  return fils / 1000;
}

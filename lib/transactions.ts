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
  receipt_url: string | null;
};

export type NewTransaction = Omit<Transaction, "id" | "created_at">;

const kwd = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

export function formatKwd(amount: number) {
  return `${kwd.format(amount)} KWD`;
}

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kuwait",
});

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Kuwait",
});

export function formatDate(iso: string) {
  const d = new Date(iso);
  return { day: dayFormat.format(d), time: timeFormat.format(d) };
}

// Add up in fils (1 KWD = 1000 fils) so decimals don't drift.
export function totalSpent(transactions: Transaction[]) {
  const fils = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Math.round(Number(t.amount) * 1000), 0);
  return fils / 1000;
}

export const RECEIPT_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

// Returns a friendly message if the file can't be used, or null if it's fine.
export function checkReceipt(file: File): string | null {
  if (!RECEIPT_TYPES.includes(file.type))
    return "Sorry, receipts must be a photo (JPG, PNG, WebP or GIF).";
  if (file.size > RECEIPT_MAX_BYTES)
    return `Sorry, that photo is ${(file.size / 1024 / 1024).toFixed(1)} MB. Please choose one that is 5 MB or smaller.`;
  return null;
}

import { BudgetTracker } from "@/components/budget-tracker";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Budget Tracker</h1>
        <p className="text-sm text-muted-foreground">
          Your income and expenses in Kuwaiti dinar.
        </p>
      </header>
      <BudgetTracker />
    </main>
  );
}

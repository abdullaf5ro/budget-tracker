"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AddTransactionForm } from "@/components/add-transaction-form";
import { ReceiptThumb } from "@/components/receipt-thumb";
import { supabase } from "@/lib/supabase";
import {
  formatDate,
  formatKwd,
  totalSpent,
  type Transaction,
} from "@/lib/transactions";
import { cn } from "@/lib/utils";

export function BudgetTracker() {
  const [transactions, setTransactions] = useState<Transaction[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    const { data, error } = await supabase
      .from("transactions")
      .select("id, created_at, title, amount, type, category, note, receipt_url")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });

    if (error) setError(error.message);
    else setTransactions((data ?? []) as Transaction[]);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount
    load();
  }, [load]);

  const loading = transactions === null && !error;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total spent
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-9 w-44" />
            ) : error ? (
              <p className="text-3xl font-semibold text-muted-foreground">—</p>
            ) : (
              <p className="text-3xl font-semibold tabular-nums tracking-tight">
                {formatKwd(totalSpent(transactions ?? []))}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            {error ? (
              <div className="flex flex-col items-start gap-3 py-6">
                <p className="text-sm text-destructive">
                  Could not load transactions: {error}
                </p>
                <Button variant="outline" size="sm" onClick={load}>
                  Try again
                </Button>
              </div>
            ) : loading ? (
              <div className="flex flex-col gap-3" aria-label="Loading transactions">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : transactions!.length === 0 ? (
              <div className="py-10 text-center">
                <p className="font-medium">No transactions yet</p>
                <p className="text-sm text-muted-foreground">
                  Add your first one with the form.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12"><span className="sr-only">Receipt</span></TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions!.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="w-12">
                        <ReceiptThumb url={t.receipt_url} title={t.title} />
                      </TableCell>
                      <TableCell className="min-w-32 whitespace-normal">
                        <div className="font-medium">{t.title}</div>
                        {t.note && (
                          <div className="max-w-56 truncate text-xs text-muted-foreground">
                            {t.note}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={t.type === "income" ? "secondary" : "outline"} className="capitalize">
                          {t.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {t.category ?? "—"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        <div>{formatDate(t.created_at).day}</div>
                        <div className="text-xs">{formatDate(t.created_at).time}</div>
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right font-medium whitespace-nowrap tabular-nums",
                          t.type === "income" && "text-emerald-600 dark:text-emerald-400",
                        )}
                      >
                        {t.type === "income" ? "+" : "−"}
                        {formatKwd(Number(t.amount))}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add a transaction</CardTitle>
        </CardHeader>
        <CardContent>
          <AddTransactionForm onAdded={load} />
        </CardContent>
      </Card>
    </div>
  );
}

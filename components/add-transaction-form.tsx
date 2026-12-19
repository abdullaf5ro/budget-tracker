"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { suggestCategory } from "@/lib/suggest-category";
import { supabase } from "@/lib/supabase";
import {
  CATEGORIES,
  RECEIPT_TYPES,
  checkReceipt,
  type TransactionType,
} from "@/lib/transactions";
import { cn } from "@/lib/utils";

const LET_AI_CHOOSE = "Let AI choose";

const BUTTON_LABEL = {
  idle: "Add transaction",
  thinking: "Thinking...",
  uploading: "Uploading...",
  saving: "Saving…",
};

export function AddTransactionForm({ onAdded }: { onAdded: () => void }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState<string | null>(LET_AI_CHOOSE);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<
    "idle" | "thinking" | "uploading" | "saving"
  >("idle");
  const [error, setError] = useState<string | null>(null);
  const busy = status !== "idle";

  function clearReceipt() {
    setReceipt(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setReceiptError(null);
    if (!file) return setReceipt(null);

    const problem = checkReceipt(file);
    if (problem) {
      setReceiptError(problem);
      clearReceipt();
      return;
    }
    setReceipt(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setCategoryError(null);

    const value = Number(amount);
    if (!title.trim()) return setError("Please enter a title.");
    if (!Number.isFinite(value) || value <= 0)
      return setError("Amount must be more than 0.");
    if (!/^\d+(\.\d{1,3})?$/.test(amount.trim()))
      return setError("Amount can have at most 3 decimal places (fils).");
    if (!category) return setCategoryError("Please choose a category.");

    // Ask the AI before uploading, so a failure here leaves no stray receipt behind.
    let finalCategory = category;
    if (category === LET_AI_CHOOSE) {
      setStatus("thinking");
      const suggestion = await suggestCategory(title.trim(), note.trim());
      if (!suggestion) {
        setStatus("idle");
        setCategory(null);
        setCategoryError(
          "Sorry, the AI couldn't choose this time. Please pick a category yourself.",
        );
        return;
      }
      finalCategory = suggestion;
    }

    let receiptUrl: string | null = null;
    if (receipt) {
      const problem = checkReceipt(receipt);
      if (problem) {
        setStatus("idle");
        return setReceiptError(problem);
      }

      setStatus("uploading");
      const ext = receipt.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("receipts")
        .upload(path, receipt, { contentType: receipt.type, upsert: false });

      if (uploadError) {
        setStatus("idle");
        setError(`Could not upload the receipt: ${uploadError.message}`);
        return;
      }
      receiptUrl = supabase.storage.from("receipts").getPublicUrl(path).data.publicUrl;
    }

    setStatus("saving");
    const { error } = await supabase.from("transactions").insert({
      title: title.trim(),
      amount: value,
      type,
      category: finalCategory,
      note: note.trim() || null,
      receipt_url: receiptUrl,
    });
    setStatus("idle");

    if (error) {
      setError(`Could not save: ${error.message}`);
      return;
    }

    toast.success(`Added “${title.trim()}” to ${finalCategory}`);
    setTitle("");
    setAmount("");
    setCategory(LET_AI_CHOOSE);
    setNote("");
    clearReceipt();
    onAdded();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <fieldset disabled={busy} className="flex min-w-0 flex-col gap-4">
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1" role="radiogroup" aria-label="Type">
          {(["expense", "income"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={type === t}
              onClick={() => setType(t)}
              className={cn(
                "rounded-md py-1.5 text-sm font-medium capitalize transition-colors",
                type === t
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            placeholder="e.g. Lunch"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="amount">Amount (KWD)</Label>
          <Input
            id="amount"
            type="number"
            inputMode="decimal"
            min="0.001"
            step="0.001"
            placeholder="0.000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="category">Category</Label>
          <Select
            value={category}
            onValueChange={(v) => {
              setCategory(v as string | null);
              setCategoryError(null);
            }}
            disabled={busy}
          >
            <SelectTrigger
              id="category"
              className="w-full"
              aria-invalid={categoryError ? true : undefined}
              aria-describedby={categoryError ? "category-error" : undefined}
            >
              <SelectValue placeholder="Choose a category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={LET_AI_CHOOSE}>{LET_AI_CHOOSE}</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {categoryError && (
            <p id="category-error" className="text-sm text-destructive" role="alert">
              {categoryError}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="note">
            Note <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Textarea
            id="note"
            placeholder="Any extra details"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="receipt">
            Receipt photo <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="receipt"
            ref={fileInput}
            type="file"
            accept={RECEIPT_TYPES.join(",")}
            onChange={handleFileChange}
            disabled={busy}
            aria-describedby="receipt-help"
          />
          {receiptError ? (
            <p id="receipt-help" className="text-sm text-destructive" role="alert">
              {receiptError}
            </p>
          ) : (
            <p id="receipt-help" className="text-xs text-muted-foreground">
              JPG, PNG, WebP or GIF, up to 5 MB.
            </p>
          )}
        </div>

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <Button type="submit" disabled={busy}>
          {BUTTON_LABEL[status]}
        </Button>
      </fieldset>
    </form>
  );
}

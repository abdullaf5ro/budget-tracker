"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { AuthForm } from "@/components/auth-form";
import { BudgetTracker } from "@/components/budget-tracker";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/lib/supabase";

// Shows the login screen until someone is logged in, then the Budget Tracker.
export function AuthGate() {
  // undefined = still checking, null = logged out
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    // Fires once with the saved session, then on every log in and log out.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function logOut() {
    setLoggingOut(true);
    // "local" logs out this browser only, not the person's other devices.
    const { error } = await supabase.auth.signOut({ scope: "local" });
    setLoggingOut(false);
    if (error) toast.error("Could not log out. Please try again.");
  }

  return (
    <>
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Budget Tracker</h1>
          <p className="text-sm text-muted-foreground">
            Your income and expenses in Kuwaiti dinar.
          </p>
        </div>
        {user && (
          <div className="flex min-w-0 items-center gap-3">
            <span className="min-w-0 truncate text-sm text-muted-foreground" title={user.email}>
              {user.email}
            </span>
            <Button variant="outline" size="sm" onClick={logOut} disabled={loggingOut}>
              {loggingOut ? "Logging out…" : "Log out"}
            </Button>
          </div>
        )}
      </header>

      {user === undefined ? (
        <div role="status" aria-label="Loading">
          <Skeleton className="mx-auto h-72 w-full max-w-sm" />
        </div>
      ) : user ? (
        <BudgetTracker key={user.id} />
      ) : (
        <AuthForm />
      )}
    </>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PASSWORD_MIN_LENGTH, friendlyAuthError } from "@/lib/auth-errors";
import { supabase } from "@/lib/supabase";

type Mode = "login" | "signup";

const TEXT = {
  login: {
    title: "Log in",
    description: "Welcome back. Log in to see your transactions.",
    button: "Log in",
    busy: "Logging in…",
    question: "Don't have an account?",
    switchTo: "Sign up",
  },
  signup: {
    title: "Sign up",
    description: "Create an account with your email and a password.",
    button: "Sign up",
    busy: "Creating account…",
    question: "Already have an account?",
    switchTo: "Log in",
  },
};

// On success there is nothing to do here: AuthGate sees the new session and shows the main page.
export function AuthForm() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const text = TEXT[mode];

  function switchMode() {
    setMode(mode === "login" ? "signup" : "login");
    setPassword("");
    setError(null);
    setNotice(null);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setNotice(null);

    const credentials = { email: email.trim(), password };
    if (!/^\S+@\S+\.\S+$/.test(credentials.email))
      return setError("Please enter a valid email address.");
    if (!password) return setError("Please enter your password.");
    if (mode === "signup" && password.length < PASSWORD_MIN_LENGTH)
      return setError(
        `Password is too short. Use at least ${PASSWORD_MIN_LENGTH} characters.`,
      );

    setBusy(true);
    const { data, error } =
      mode === "login"
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp(credentials);
    setBusy(false);

    if (error) setError(friendlyAuthError(error));
    // Only happens if "Confirm email" is turned on in Supabase.
    else if (!data.session)
      setNotice("Almost done! Check your email for a link to confirm your account.");
  }

  return (
    <Card className="mx-auto w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          <h2>{text.title}</h2>
        </CardTitle>
        <CardDescription>{text.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <form onSubmit={handleSubmit} noValidate>
          <fieldset disabled={busy} className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-describedby={mode === "signup" ? "password-help" : undefined}
                required
              />
              {mode === "signup" && (
                <p id="password-help" className="text-xs text-muted-foreground">
                  At least {PASSWORD_MIN_LENGTH} characters.
                </p>
              )}
            </div>

            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="text-sm" role="status">
                {notice}
              </p>
            )}

            <Button type="submit" disabled={busy}>
              {busy ? text.busy : text.button}
            </Button>
          </fieldset>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          {text.question}{" "}
          <Button
            type="button"
            variant="link"
            className="h-auto p-0"
            onClick={switchMode}
            disabled={busy}
          >
            {text.switchTo}
          </Button>
        </p>
      </CardContent>
    </Card>
  );
}

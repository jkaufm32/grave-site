"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Account } from "@/lib/types";
import { send } from "@/ui/api";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="form"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setPending(true);
        setError("");
        void send<{ account: Account }>("/api/auth/login", "POST", {
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
        })
          .then((result) => {
            router.push(result.account.role === "caretaker" ? "/work" : "/account");
            router.refresh();
          })
          .catch((caught: unknown) => {
            setError(caught instanceof Error ? caught.message : "Sign-in did not complete.");
            setPending(false);
          });
      }}
    >
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      <label htmlFor="email">
        <span>Email</span>
        <input id="email" name="email" type="email" autoComplete="username" required maxLength={200} />
      </label>
      <label htmlFor="password">
        <span>Password</span>
        <input id="password" name="password" type="password" autoComplete="current-password" required minLength={8} maxLength={200} />
      </label>
      <button className="button" type="submit" disabled={pending}>
        Sign in
      </button>
      <p className="hint">
        New to Tend? <a href="/signup">Create an account</a>
      </p>
    </form>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { send } from "@/ui/api";

export function SignupForm() {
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
        void send("/api/auth/signup", "POST", {
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
          role: "family",
          name: String(form.get("name") ?? ""),
          phone: String(form.get("phone") ?? ""),
          connection: String(form.get("connection") ?? ""),
        })
          .then(() => {
            router.push("/account");
            router.refresh();
          })
          .catch((caught: unknown) => {
            setError(caught instanceof Error ? caught.message : "The account could not be created.");
            setPending(false);
          });
      }}
    >
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      <label htmlFor="name">
        <span>Your name</span>
        <input id="name" name="name" autoComplete="name" required maxLength={120} />
      </label>
      <label htmlFor="email">
        <span>Email</span>
        <input id="email" name="email" type="email" autoComplete="email" required maxLength={200} />
      </label>
      <label htmlFor="phone">
        <span>Phone</span>
        <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={40} />
      </label>
      <label htmlFor="connection">
        <span>How you are connected</span>
        <input id="connection" name="connection" maxLength={200} placeholder="Daughter, son, spouse, friend" />
        <p className="hint">To the person you will be remembering.</p>
      </label>
      <label htmlFor="password">
        <span>Password</span>
        <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={200} />
        <p className="hint">At least 8 characters.</p>
      </label>
      <button className="button" type="submit" disabled={pending}>
        Create the account
      </button>
    </form>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DEMO_CARETAKER, DEMO_FAMILY, DEMO_PASSWORD } from "@/lib/demo";
import { send } from "@/ui/api";

export function DemoSignIn() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");

  async function enter(email: string, next: string) {
    setError("");
    setPending(email);
    try {
      await send("/api/auth/login", "POST", { email, password: DEMO_PASSWORD });
      router.push(next);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sign-in did not complete.");
      setPending("");
    }
  }

  return (
    <div className="demo-actions">
      <button className="button" type="button" disabled={pending !== ""} onClick={() => void enter(DEMO_FAMILY.email, "/account")}>
        Try the demo
      </button>
      <button
        className="button secondary"
        type="button"
        disabled={pending !== ""}
        onClick={() => void enter(DEMO_CARETAKER.email, "/work")}
      >
        Sign in as the caretaker
      </button>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

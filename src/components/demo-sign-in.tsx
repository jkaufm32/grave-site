"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { send } from "@/ui/api";

export function DemoSignIn() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");

  async function enter(which: "family" | "caretaker", next: string) {
    setError("");
    setPending(which);
    try {
      await send("/api/auth/demo", "POST", { as: which });
      router.push(next);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sign-in did not complete.");
      setPending("");
    }
  }

  return (
    <div className="demo-actions">
      <button className="button" type="button" disabled={pending !== ""} onClick={() => void enter("family", "/account")}>
        Try the demo
      </button>
      <button
        className="button secondary"
        type="button"
        disabled={pending !== ""}
        onClick={() => void enter("caretaker", "/work")}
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

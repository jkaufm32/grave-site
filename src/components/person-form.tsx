"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Person } from "@/lib/types";
import { send } from "@/ui/api";

export function PersonForm({ person }: { person?: Person }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="form"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const body = {
          name: String(form.get("name") ?? ""),
          cemetery: String(form.get("cemetery") ?? ""),
          plotNotes: String(form.get("plotNotes") ?? ""),
          remembrance: String(form.get("remembrance") ?? ""),
        };
        setPending(true);
        setError("");
        const path = person ? `/api/people/${person.id}` : "/api/people";
        void send<{ person: Person }>(path, person ? "PATCH" : "POST", body)
          .then((result) => {
            router.push(`/account/people/${result.person.id}`);
            router.refresh();
          })
          .catch((caught: unknown) => {
            setError(caught instanceof Error ? caught.message : "That person could not be saved.");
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
        <span>Name</span>
        <input id="name" name="name" defaultValue={person?.name ?? ""} required maxLength={120} />
      </label>
      <label htmlFor="cemetery">
        <span>Cemetery</span>
        <input id="cemetery" name="cemetery" defaultValue={person?.cemetery ?? ""} maxLength={200} />
      </label>
      <label htmlFor="plotNotes">
        <span>Plot or section</span>
        <textarea id="plotNotes" name="plotNotes" defaultValue={person?.plotNotes ?? ""} maxLength={2000} rows={3} />
        <p className="hint">Section, lot, a tree, the lane. Whatever helps someone find the stone.</p>
      </label>
      <label htmlFor="remembrance">
        <span>A short remembrance</span>
        <textarea id="remembrance" name="remembrance" defaultValue={person?.remembrance ?? ""} maxLength={4000} rows={4} />
      </label>
      <button className="button" type="submit" disabled={pending}>
        {person ? "Save changes" : "Save this person"}
      </button>
    </form>
  );
}

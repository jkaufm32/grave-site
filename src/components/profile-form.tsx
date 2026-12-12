"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FamilyProfile } from "@/lib/types";
import { send } from "@/ui/api";

export function ProfileForm({ profile }: { profile: FamilyProfile }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  return (
    <form
      className="form"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setPending(true);
        setSaved(false);
        setError("");
        void send("/api/family", "PATCH", {
          name: String(form.get("name") ?? ""),
          phone: String(form.get("phone") ?? ""),
          email: String(form.get("email") ?? ""),
          connection: String(form.get("connection") ?? ""),
        })
          .then(() => {
            setSaved(true);
            setPending(false);
            router.refresh();
          })
          .catch((caught: unknown) => {
            setError(caught instanceof Error ? caught.message : "The profile could not be saved.");
            setPending(false);
          });
      }}
    >
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      {saved ? <p className="saved">Saved.</p> : null}
      <label htmlFor="name">
        <span>Name</span>
        <input id="name" name="name" defaultValue={profile.name} required maxLength={120} />
      </label>
      <label htmlFor="email">
        <span>Contact email</span>
        <input id="email" name="email" type="email" defaultValue={profile.email} required maxLength={200} />
      </label>
      <label htmlFor="phone">
        <span>Phone</span>
        <input id="phone" name="phone" type="tel" defaultValue={profile.phone} maxLength={40} />
      </label>
      <label htmlFor="connection">
        <span>How you are connected</span>
        <input id="connection" name="connection" defaultValue={profile.connection} maxLength={200} />
        <p className="hint">Daughter, son, spouse, friend, or whatever is true.</p>
      </label>
      <button className="button" type="submit" disabled={pending}>
        Save profile
      </button>
    </form>
  );
}

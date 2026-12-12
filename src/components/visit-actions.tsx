"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Visit } from "@/lib/types";
import { send } from "@/ui/api";
import { formatDay } from "@/ui/format";

export function VisitActions({ visit }: { visit: Visit }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");
  const [nextOn, setNextOn] = useState<string | null>(null);

  if (visit.status === "done") return null;

  return (
    <div className="split-forms">
      {visit.status === "requested" ? (
        <div className="panel">
          <h2>The day</h2>
          <p>{formatDay(visit.visitOn)} is the day the family asked for.</p>
          <button
            className="button secondary"
            type="button"
            disabled={pending !== ""}
            onClick={() => {
              setPending("schedule");
              setError("");
              void send(`/api/visits/${visit.id}`, "PATCH", { status: "scheduled" })
                .then(() => {
                  setPending("");
                  router.refresh();
                })
                .catch((caught: unknown) => {
                  setError(caught instanceof Error ? caught.message : "Could not schedule this visit.");
                  setPending("");
                });
            }}
          >
            Put this day on the schedule
          </button>
        </div>
      ) : null}
      <form
        className="panel form"
        onSubmit={(event) => {
          event.preventDefault();
          setPending("done");
          setError("");
          void send<{ nextVisit: Visit | null }>(`/api/visits/${visit.id}/done`, "POST", { note })
            .then((result) => {
              setNextOn(result.nextVisit?.visitOn ?? null);
              setPending("");
              router.refresh();
            })
            .catch((caught: unknown) => {
              setError(caught instanceof Error ? caught.message : "The visit could not be marked done.");
              setPending("");
            });
        }}
      >
        <h2>After the visit</h2>
        <label htmlFor="note">
          <span>Note for the family</span>
          <textarea
            id="note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            required
            maxLength={2000}
            placeholder="What you did, and how the stone looked."
          />
        </label>
        <button className="button" type="submit" disabled={pending !== ""}>
          Mark this visit done
        </button>
      </form>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      {nextOn ? <p className="saved">The next visit is on the list for {formatDay(nextOn)}.</p> : null}
    </div>
  );
}

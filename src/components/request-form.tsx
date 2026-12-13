"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Visit } from "@/lib/types";
import { send } from "@/ui/api";
import { todayISO } from "@/ui/format";

const OCCASIONS = ["Birthday", "Anniversary", "Holiday", "Memorial Day", "A date the family chooses"];

export function RequestForm({
  people,
  selectedId,
  ask = "",
}: {
  people: { id: string; name: string }[];
  selectedId: string;
  ask?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [cadence, setCadence] = useState("one_time");

  return (
    <form
      className="form"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const noteToLeave = String(form.get("noteToLeave") ?? "");
        const extraNotes = String(form.get("extraNotes") ?? "");
        const tasks = {
          cleanStone: form.get("cleanStone") === "on",
          flowers: form.get("flowers") === "on",
          flag: form.get("flag") === "on",
          photo: form.get("photo") === "on",
          noteToLeave,
          extraNotes,
        };
        if (!tasks.cleanStone && !tasks.flowers && !tasks.flag && !tasks.photo && noteToLeave.trim() === "" && extraNotes.trim() === "") {
          setError("Say what you want done.");
          return;
        }
        const body: Record<string, unknown> = {
          personId: String(form.get("personId") ?? ""),
          cadence,
          visitOn: String(form.get("visitOn") ?? ""),
          tasks,
        };
        if (cadence === "special_occasion") {
          body.occasion = String(form.get("occasion") ?? "");
          body.occasionDate = body.visitOn;
        }
        setPending(true);
        setError("");
        void send<{ visit: Visit }>("/api/visits", "POST", body)
          .then((result) => {
            router.push(`/account/visits/${result.visit.id}`);
            router.refresh();
          })
          .catch((caught: unknown) => {
            setError(caught instanceof Error ? caught.message : "The visit could not be requested.");
            setPending(false);
          });
      }}
    >
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      <label htmlFor="personId">
        <span>Who it is for</span>
        <select id="personId" name="personId" defaultValue={selectedId} required>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="choices">
        <legend>How often</legend>
        {[
          ["one_time", "One time"],
          ["weekly", "Weekly"],
          ["monthly", "Monthly"],
          ["special_occasion", "Special occasion"],
        ].map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name="cadence"
              value={value}
              checked={cadence === value}
              onChange={() => setCadence(value)}
              required
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <label htmlFor="visitOn">
        <span>Day of the visit</span>
        <input id="visitOn" name="visitOn" type="date" required min={todayISO()} />
        <p className="hint">For a weekly or monthly visit, this is the next day. The caretaker continues from there.</p>
      </label>
      {cadence === "special_occasion" ? (
        <label htmlFor="occasion">
          <span>What kind of day</span>
          <select id="occasion" name="occasion" defaultValue="Birthday" required>
            {OCCASIONS.map((occasion) => (
              <option key={occasion} value={occasion}>
                {occasion}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <fieldset className="checks">
        <legend>What should be done</legend>
        <label>
          <input type="checkbox" name="cleanStone" />
          <span>Clean the stone</span>
        </label>
        <label>
          <input type="checkbox" name="flowers" defaultChecked={ask === "flowers"} />
          <span>Flowers</span>
        </label>
        <label>
          <input type="checkbox" name="flag" />
          <span>A flag</span>
        </label>
        <label>
          <input type="checkbox" name="photo" defaultChecked={ask === "photo"} />
          <span>A photograph after the visit</span>
        </label>
      </fieldset>
      <label htmlFor="noteToLeave">
        <span>Note to leave</span>
        <textarea id="noteToLeave" name="noteToLeave" maxLength={2000} rows={3} />
      </label>
      <label htmlFor="extraNotes">
        <span>Anything else</span>
        <textarea
          id="extraNotes"
          name="extraNotes"
          maxLength={2000}
          rows={3}
          autoFocus={ask === "concern"}
          placeholder={ask === "concern" ? "What should the caretaker look at?" : undefined}
        />
      </label>
      <button className="button" type="submit" disabled={pending}>
        Request this visit
      </button>
    </form>
  );
}

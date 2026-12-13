import type { Cadence, Visit, VisitStatus } from "@/lib/types";

export function formatDay(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function todayISO(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function cadenceLabel(visit: { cadence: Cadence; occasion: string | null }): string {
  if (visit.cadence === "weekly") return "Weekly";
  if (visit.cadence === "monthly") return "Monthly";
  if (visit.cadence === "one_time") return "One time";
  return visit.occasion ? `Occasion · ${visit.occasion}` : "Occasion";
}

export function cadenceClass(cadence: Cadence): string {
  if (cadence === "special_occasion") return "occasion";
  if (cadence === "one_time") return "once";
  return cadence;
}

export function taskItems(visit: Visit): string[] {
  const items: string[] = [];
  if (visit.tasks.cleanStone) items.push("Clean the stone");
  if (visit.tasks.flowers) items.push("Flowers");
  if (visit.tasks.flag) items.push("A flag");
  if (visit.tasks.photo) items.push("A photograph after the visit");
  if (visit.tasks.noteToLeave) items.push("A note to leave");
  return items;
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function statusLabel(status: VisitStatus): string {
  if (status === "requested") return "Requested";
  if (status === "scheduled") return "Scheduled";
  return "Done";
}

function phrase(items: string[]): string {
  const words = items.map((item) => item.charAt(0).toLowerCase() + item.slice(1));
  if (words.length === 1) return words[0];
  if (words.length === 2) return `${words[0]} and ${words[1]}`;
  return `${words.slice(0, -1).join(", ")}, and ${words[words.length - 1]}`;
}

/** One sentence for a visit note: what it is, what was asked, and where it stands. */
export function visitSentence(visit: Visit, withFamily = false): string {
  const tasks = taskItems(visit);
  const family = withFamily ? ` for ${visit.family.name}` : "";
  const past = visit.status !== "done" && visit.visitOn < todayISO();
  const state = visit.status === "done" ? "finished" : visit.status === "scheduled" ? "on the schedule" : "not yet on the schedule";
  const when = past && visit.status !== "done" ? `${state}, past the day` : state;
  const head =
    visit.cadence === "weekly"
      ? `A weekly visit${family}`
      : visit.cadence === "monthly"
        ? `A monthly visit${family}`
        : visit.cadence === "one_time"
          ? `A single visit${family}`
          : `${visit.occasion?.trim() || "A particular day"}${family}`;
  return tasks.length === 0 ? `${head}, ${when}.` : `${head}: ${phrase(tasks)}, ${when}.`;
}

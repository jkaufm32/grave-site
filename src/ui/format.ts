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

export function formatDayParts(iso: string): { weekday: string; month: string; day: number; year: number } {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return {
    weekday: new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" }).format(date),
    month: new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" }).format(date),
    day,
    year,
  };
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

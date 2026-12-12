import { HttpError } from "./errors";
import type { Cadence, Role, VisitStatus, VisitTasks } from "./types";

const ROLES = ["family", "caretaker"] as const;
const CADENCES = ["one_time", "weekly", "monthly", "special_occasion"] as const;
const STATUSES = ["requested", "scheduled", "done"] as const;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type SignupInput = {
  email: string;
  password: string;
  role: Role;
  name: string;
  phone: string;
  connection: string;
};

export type VisitDraft = {
  personId: string;
  cadence: Cadence;
  occasion: string | null;
  occasionDate: string | null;
  visitOn: string;
  tasks: VisitTasks;
};

export type FamilyPatch = Partial<Pick<SignupInput, "name" | "phone" | "email" | "connection">>;

export type PersonDraft = {
  name: string;
  cemetery: string;
  plotNotes: string;
  remembrance: string;
};

export type PersonPatch = Partial<PersonDraft>;

export type VisitPatch = {
  personId?: string;
  cadence?: Cadence;
  occasion?: string | null;
  occasionDate?: string | null;
  visitOn?: string;
  tasks?: Partial<VisitTasks>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function record(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) throw new HttpError(400, "Expected a JSON object");
  return value;
}

function optionalString(value: unknown, field: string, max: number): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string") throw new HttpError(400, `${field} must be a string`);
  const trimmed = value.trim();
  if (trimmed.length > max) throw new HttpError(400, `${field} must be ${max} characters or fewer`);
  return trimmed;
}

function requiredString(value: unknown, field: string, max: number): string {
  const text = optionalString(value, field, max);
  if (!text) throw new HttpError(400, `${field} is required`);
  return text;
}

export function parseEmail(value: unknown, field = "email"): string {
  const text = requiredString(value, field, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) throw new HttpError(400, `${field} must be an email address`);
  return text;
}

function parsePassword(value: unknown): string {
  if (typeof value !== "string" || value.length < 8 || value.length > 200) {
    throw new HttpError(400, "password must be 8 to 200 characters");
  }
  return value;
}

export function parseUuid(value: unknown, field: string): string {
  if (typeof value !== "string" || !UUID.test(value)) throw new HttpError(400, `${field} must be an id`);
  return value.toLowerCase();
}

export function parseDate(value: unknown, field: string): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new HttpError(400, `${field} must be YYYY-MM-DD`);
  }
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    throw new HttpError(400, `${field} must be a real date`);
  }
  return value;
}

function parseBool(value: unknown, field: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "boolean") throw new HttpError(400, `${field} must be true or false`);
  return value;
}

function parseTasks(value: unknown, fill: boolean): Partial<VisitTasks> {
  if (value === undefined && !fill) return {};
  const tasks = value === undefined ? {} : record(value);
  const cleanStone = parseBool(tasks.cleanStone, "tasks.cleanStone");
  const flowers = parseBool(tasks.flowers, "tasks.flowers");
  const flag = parseBool(tasks.flag, "tasks.flag");
  const photo = parseBool(tasks.photo, "tasks.photo");
  const noteToLeave = optionalString(tasks.noteToLeave, "tasks.noteToLeave", 2000);
  const extraNotes = optionalString(tasks.extraNotes, "tasks.extraNotes", 2000);
  const partial: Partial<VisitTasks> = {};
  if (cleanStone !== undefined || fill) partial.cleanStone = cleanStone ?? false;
  if (flowers !== undefined || fill) partial.flowers = flowers ?? false;
  if (flag !== undefined || fill) partial.flag = flag ?? false;
  if (photo !== undefined || fill) partial.photo = photo ?? false;
  if (noteToLeave !== undefined || fill) partial.noteToLeave = noteToLeave ?? "";
  if (extraNotes !== undefined || fill) partial.extraNotes = extraNotes ?? "";
  return partial;
}

export function parseSignup(value: unknown): SignupInput {
  const body = record(value);
  const role = body.role;
  if (role !== "family" && role !== "caretaker") {
    throw new HttpError(400, "role must be family or caretaker");
  }
  return {
    email: parseEmail(body.email),
    password: parsePassword(body.password),
    role: role as (typeof ROLES)[number],
    name: requiredString(body.name, "name", 120),
    phone: optionalString(body.phone, "phone", 40) ?? "",
    connection: optionalString(body.connection, "connection", 200) ?? "",
  };
}

export function parseLogin(value: unknown): { email: string; password: string } {
  const body = record(value);
  return { email: parseEmail(body.email), password: parsePassword(body.password) };
}

export function parseFamilyPatch(value: unknown): FamilyPatch {
  const body = record(value);
  const patch: FamilyPatch = {};
  if (body.name !== undefined) patch.name = requiredString(body.name, "name", 120);
  if (body.phone !== undefined) patch.phone = optionalString(body.phone, "phone", 40) ?? "";
  if (body.email !== undefined) patch.email = parseEmail(body.email);
  if (body.connection !== undefined) patch.connection = optionalString(body.connection, "connection", 200) ?? "";
  if (Object.keys(patch).length === 0) throw new HttpError(400, "No profile fields to update");
  return patch;
}

export function parsePersonCreate(value: unknown): PersonDraft {
  const body = record(value);
  return {
    name: requiredString(body.name, "name", 120),
    cemetery: optionalString(body.cemetery, "cemetery", 200) ?? "",
    plotNotes: optionalString(body.plotNotes, "plotNotes", 2000) ?? "",
    remembrance: optionalString(body.remembrance, "remembrance", 4000) ?? "",
  };
}

export function parsePersonPatch(value: unknown): PersonPatch {
  const body = record(value);
  const patch: PersonPatch = {};
  if (body.name !== undefined) patch.name = requiredString(body.name, "name", 120);
  if (body.cemetery !== undefined) patch.cemetery = optionalString(body.cemetery, "cemetery", 200) ?? "";
  if (body.plotNotes !== undefined) patch.plotNotes = optionalString(body.plotNotes, "plotNotes", 2000) ?? "";
  if (body.remembrance !== undefined) patch.remembrance = optionalString(body.remembrance, "remembrance", 4000) ?? "";
  if (Object.keys(patch).length === 0) throw new HttpError(400, "No person fields to update");
  return patch;
}

export function parseVisitCreate(value: unknown): VisitDraft {
  const body = record(value);
  const cadence = parseCadence(body.cadence);
  const tasks = parseTasks(body.tasks, true) as VisitTasks;
  let occasion: string | null = null;
  let occasionDate: string | null = null;
  if (cadence === "special_occasion") {
    occasion = requiredString(body.occasion, "occasion", 120);
    occasionDate = parseDate(body.occasionDate, "occasionDate");
  } else if (body.occasion !== undefined || body.occasionDate !== undefined) {
    throw new HttpError(400, "occasion is only used when cadence is special_occasion");
  }
  const visitOn =
    body.visitOn === undefined
      ? occasionDate
      : parseDate(body.visitOn, "visitOn");
  if (!visitOn) throw new HttpError(400, "visitOn is required");
  return {
    personId: parseUuid(body.personId, "personId"),
    cadence,
    occasion,
    occasionDate,
    visitOn,
    tasks,
  };
}

export function parseVisitPatch(value: unknown): VisitPatch {
  const body = record(value);
  const patch: VisitPatch = {};
  if (body.personId !== undefined) patch.personId = parseUuid(body.personId, "personId");
  if (body.cadence !== undefined) patch.cadence = parseCadence(body.cadence);
  if (body.occasion !== undefined) {
    patch.occasion = body.occasion === null ? null : requiredString(body.occasion, "occasion", 120);
  }
  if (body.occasionDate !== undefined) {
    patch.occasionDate = body.occasionDate === null ? null : parseDate(body.occasionDate, "occasionDate");
  }
  if (body.visitOn !== undefined) patch.visitOn = parseDate(body.visitOn, "visitOn");
  if (body.tasks !== undefined) patch.tasks = parseTasks(body.tasks, false);
  if (
    patch.personId === undefined &&
    patch.cadence === undefined &&
    patch.occasion === undefined &&
    patch.occasionDate === undefined &&
    patch.visitOn === undefined &&
    patch.tasks === undefined
  ) {
    throw new HttpError(400, "No visit fields to update");
  }
  return patch;
}

export function parseSchedule(value: unknown): { status: "scheduled" } {
  const body = record(value);
  const keys = Object.keys(body);
  if (keys.length !== 1 || body.status !== "scheduled") {
    throw new HttpError(400, 'Send { "status": "scheduled" } to put a visit on the calendar');
  }
  return { status: "scheduled" };
}

export function parseDone(value: unknown): { note: string } {
  const body = record(value);
  return { note: requiredString(body.note, "note", 2000) };
}

export function parseStatusFilter(value: string | null): VisitStatus | null {
  if (value === null || value === "") return null;
  if (!STATUSES.includes(value as VisitStatus)) {
    throw new HttpError(400, "status must be requested, scheduled, or done");
  }
  return value as VisitStatus;
}

export function finishVisitPatch(current: {
  cadence: Cadence;
  occasion: string | null;
  occasionDate: string | null;
  visitOn: string;
  tasks: VisitTasks;
  personId: string;
}, patch: VisitPatch): {
  cadence: Cadence;
  occasion: string | null;
  occasionDate: string | null;
  visitOn: string;
  tasks: VisitTasks;
  personId: string;
} {
  const cadence = patch.cadence ?? current.cadence;
  let occasion = patch.occasion === undefined ? current.occasion : patch.occasion;
  let occasionDate = patch.occasionDate === undefined ? current.occasionDate : patch.occasionDate;
  if (cadence !== "special_occasion") {
    occasion = null;
    occasionDate = null;
  } else if (!occasion || !occasionDate) {
    throw new HttpError(400, "A special occasion needs an occasion and a date");
  }
  return {
    personId: patch.personId ?? current.personId,
    cadence,
    occasion,
    occasionDate,
    visitOn: patch.visitOn ?? current.visitOn,
    tasks: { ...current.tasks, ...patch.tasks },
  };
}

function parseCadence(value: unknown): Cadence {
  if (typeof value !== "string" || !CADENCES.includes(value as Cadence)) {
    throw new HttpError(400, "cadence must be one_time, weekly, monthly, or special_occasion");
  }
  return value as Cadence;
}

import "server-only";
import { HttpError } from "./errors";
import { asBool, asDate, asTimestamp, nextVisitOn } from "./dates";
import { sql, withTransaction, type Query } from "./db";
import type { Cadence, FamilyProfile, Person, Role, Visit, VisitStatus, VisitTasks } from "./types";

type AccountRow = { id: string; email: string; role: Role; name: string; password_hash: string };
type FamilyRow = { id: string; account_id: string; name: string; phone: string; email: string; connection: string };
type PersonRow = { id: string; family_id: string; name: string; cemetery: string; plot_notes: string; remembrance: string };

type VisitRow = {
  id: string;
  cadence: Cadence;
  occasion: string | null;
  occasion_date: unknown;
  visit_on: unknown;
  clean_stone: unknown;
  flowers: unknown;
  flag: unknown;
  photo: unknown;
  note_to_leave: string;
  extra_notes: string;
  status: VisitStatus;
  caretaker_note: string | null;
  completed_at: unknown;
  person_id: string;
  person_family_id: string;
  person_name: string;
  person_cemetery: string;
  person_plot_notes: string;
  person_remembrance: string;
  family_id: string;
  family_account_id: string;
  family_name: string;
  family_phone: string;
  family_email: string;
  family_connection: string;
};

const VISIT_SELECT = `
  select
    v.id,
    v.cadence,
    v.occasion,
    v.occasion_date,
    v.visit_on,
    v.clean_stone,
    v.flowers,
    v.flag,
    v.photo,
    v.note_to_leave,
    v.extra_notes,
    v.status,
    v.caretaker_note,
    v.completed_at,
    p.id as person_id,
    p.family_id as person_family_id,
    p.name as person_name,
    p.cemetery as person_cemetery,
    p.plot_notes as person_plot_notes,
    p.remembrance as person_remembrance,
    f.id as family_id,
    f.account_id as family_account_id,
    f.name as family_name,
    f.phone as family_phone,
    f.email as family_email,
    f.connection as family_connection
  from visits v
  join people p on p.id = v.person_id
  join families f on f.id = v.family_id
`;

function mapFamily(row: FamilyRow): FamilyProfile {
  return {
    id: row.id,
    accountId: row.account_id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    connection: row.connection,
  };
}

function mapPerson(row: PersonRow): Person {
  return {
    id: row.id,
    familyId: row.family_id,
    name: row.name,
    cemetery: row.cemetery,
    plotNotes: row.plot_notes,
    remembrance: row.remembrance,
  };
}

function mapVisit(row: VisitRow): Visit {
  return {
    id: row.id,
    cadence: row.cadence,
    occasion: row.occasion,
    occasionDate: row.occasion_date == null ? null : asDate(row.occasion_date),
    visitOn: asDate(row.visit_on),
    tasks: {
      cleanStone: asBool(row.clean_stone),
      flowers: asBool(row.flowers),
      flag: asBool(row.flag),
      photo: asBool(row.photo),
      noteToLeave: row.note_to_leave,
      extraNotes: row.extra_notes,
    },
    status: row.status,
    caretakerNote: row.caretaker_note,
    completedAt: asTimestamp(row.completed_at),
    person: {
      id: row.person_id,
      familyId: row.person_family_id,
      name: row.person_name,
      cemetery: row.person_cemetery,
      plotNotes: row.person_plot_notes,
      remembrance: row.person_remembrance,
    },
    family: {
      id: row.family_id,
      accountId: row.family_account_id,
      name: row.family_name,
      phone: row.family_phone,
      email: row.family_email,
      connection: row.family_connection,
    },
  };
}

async function one<T>(query: Query, text: string, params: unknown[]): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export async function getAccountByEmail(email: string): Promise<AccountRow | null> {
  return one<AccountRow>(sql, `select id, email, role, name, password_hash from accounts where email = $1`, [email]);
}

export async function getAccountById(id: string): Promise<AccountRow | null> {
  return one<AccountRow>(sql, `select id, email, role, name, password_hash from accounts where id = $1`, [id]);
}

export async function getFamilyByAccount(accountId: string): Promise<FamilyProfile | null> {
  const row = await one<FamilyRow>(
    sql,
    `select id, account_id, name, phone, email, connection from families where account_id = $1`,
    [accountId],
  );
  return row ? mapFamily(row) : null;
}

export async function insertSession(token: string, accountId: string): Promise<void> {
  await sql(`insert into sessions (token, account_id, expires_at) values ($1, $2, now() + interval '30 days')`, [
    token,
    accountId,
  ]);
}

export async function deleteSession(token: string): Promise<void> {
  await sql(`delete from sessions where token = $1`, [token]);
}

export async function updateFamily(
  family: FamilyProfile,
  patch: Partial<Pick<FamilyProfile, "name" | "phone" | "email" | "connection">>,
): Promise<FamilyProfile> {
  const next = { ...family, ...patch };
  return withTransaction(async (query) => {
    await query(`update families set name = $2, phone = $3, email = $4, connection = $5 where id = $1`, [
      family.id,
      next.name,
      next.phone,
      next.email,
      next.connection,
    ]);
    await query(`update accounts set name = $2 where id = $1`, [family.accountId, next.name]);
    const row = await one<FamilyRow>(
      query,
      `select id, account_id, name, phone, email, connection from families where id = $1`,
      [family.id],
    );
    if (!row) throw new HttpError(404, "Family profile not found");
    return mapFamily(row);
  });
}

export async function listPeople(familyId: string): Promise<Person[]> {
  const rows = await sql<PersonRow>(
    `select id, family_id, name, cemetery, plot_notes, remembrance
     from people where family_id = $1 order by name asc, id asc`,
    [familyId],
  );
  return rows.map(mapPerson);
}

export async function getPerson(id: string, familyId: string): Promise<Person | null> {
  const row = await one<PersonRow>(
    sql,
    `select id, family_id, name, cemetery, plot_notes, remembrance from people where id = $1 and family_id = $2`,
    [id, familyId],
  );
  return row ? mapPerson(row) : null;
}

export async function insertPerson(familyId: string, draft: Omit<Person, "id" | "familyId">): Promise<Person> {
  const id = crypto.randomUUID();
  const row = await one<PersonRow>(
    sql,
    `insert into people (id, family_id, name, cemetery, plot_notes, remembrance)
     values ($1, $2, $3, $4, $5, $6)
     returning id, family_id, name, cemetery, plot_notes, remembrance`,
    [id, familyId, draft.name, draft.cemetery, draft.plotNotes, draft.remembrance],
  );
  if (!row) throw new HttpError(500, "Could not save the person");
  return mapPerson(row);
}

export async function updatePerson(person: Person, patch: Partial<Omit<Person, "id" | "familyId">>): Promise<Person> {
  const next = { ...person, ...patch };
  const row = await one<PersonRow>(
    sql,
    `update people set name = $3, cemetery = $4, plot_notes = $5, remembrance = $6
     where id = $1 and family_id = $2
     returning id, family_id, name, cemetery, plot_notes, remembrance`,
    [person.id, person.familyId, next.name, next.cemetery, next.plotNotes, next.remembrance],
  );
  if (!row) throw new HttpError(404, "Person not found");
  return mapPerson(row);
}

export async function deletePerson(id: string, familyId: string): Promise<void> {
  const person = await getPerson(id, familyId);
  if (!person) throw new HttpError(404, "Person not found");
  const visits = await sql<{ id: string }>(`select id from visits where person_id = $1 limit 1`, [id]);
  if (visits.length > 0) throw new HttpError(409, "Remove this person's visits before removing the person");
  await sql(`delete from people where id = $1 and family_id = $2`, [id, familyId]);
}

async function selectVisit(query: Query, id: string, familyId?: string): Promise<Visit | null> {
  const params: unknown[] = [id];
  let where = "where v.id = $1";
  if (familyId) {
    params.push(familyId);
    where += " and v.family_id = $2";
  }
  const row = await one<VisitRow>(query, `${VISIT_SELECT} ${where}`, params);
  return row ? mapVisit(row) : null;
}

export async function getVisit(id: string, familyId?: string): Promise<Visit | null> {
  return selectVisit(sql, id, familyId);
}

export async function listVisits(options: { familyId?: string; status?: VisitStatus | null; openOnly?: boolean }): Promise<Visit[]> {
  const params: unknown[] = [];
  const where: string[] = [];
  if (options.familyId) {
    params.push(options.familyId);
    where.push(`v.family_id = $${params.length}`);
  }
  if (options.openOnly) where.push(`v.status in ('requested', 'scheduled')`);
  if (options.status) {
    params.push(options.status);
    where.push(`v.status = $${params.length}`);
  }
  const clause = where.length > 0 ? `where ${where.join(" and ")}` : "";
  const rows = await sql<VisitRow>(
    `${VISIT_SELECT} ${clause} order by v.visit_on asc, v.created_at asc`,
    params,
  );
  return rows.map(mapVisit);
}

type VisitWrite = {
  personId: string;
  familyId: string;
  cadence: Cadence;
  occasion: string | null;
  occasionDate: string | null;
  visitOn: string;
  tasks: VisitTasks;
  status?: VisitStatus;
};

export async function insertVisit(draft: VisitWrite): Promise<Visit> {
  const id = crypto.randomUUID();
  await sql(
    `insert into visits (
      id, family_id, person_id, cadence, occasion, occasion_date, visit_on,
      clean_stone, flowers, flag, photo, note_to_leave, extra_notes, status
    ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
    [
      id,
      draft.familyId,
      draft.personId,
      draft.cadence,
      draft.occasion,
      draft.occasionDate,
      draft.visitOn,
      draft.tasks.cleanStone,
      draft.tasks.flowers,
      draft.tasks.flag,
      draft.tasks.photo,
      draft.tasks.noteToLeave,
      draft.tasks.extraNotes,
      draft.status ?? "requested",
    ],
  );
  const visit = await getVisit(id, draft.familyId);
  if (!visit) throw new HttpError(500, "Could not save the visit");
  return visit;
}

export async function updateVisit(id: string, familyId: string, draft: Omit<VisitWrite, "familyId" | "status">): Promise<Visit> {
  const row = await one<{ id: string }>(
    sql,
    `update visits set
      person_id = $3,
      cadence = $4,
      occasion = $5,
      occasion_date = $6,
      visit_on = $7,
      clean_stone = $8,
      flowers = $9,
      flag = $10,
      photo = $11,
      note_to_leave = $12,
      extra_notes = $13
     where id = $1 and family_id = $2 and status <> 'done'
     returning id`,
    [
      id,
      familyId,
      draft.personId,
      draft.cadence,
      draft.occasion,
      draft.occasionDate,
      draft.visitOn,
      draft.tasks.cleanStone,
      draft.tasks.flowers,
      draft.tasks.flag,
      draft.tasks.photo,
      draft.tasks.noteToLeave,
      draft.tasks.extraNotes,
    ],
  );
  if (!row) {
    const existing = await getVisit(id, familyId);
    if (!existing) throw new HttpError(404, "Visit not found");
    throw new HttpError(409, "This visit is already done");
  }
  const visit = await getVisit(id, familyId);
  if (!visit) throw new HttpError(404, "Visit not found");
  return visit;
}

export async function deleteVisit(id: string, familyId: string): Promise<void> {
  const rows = await sql<{ id: string }>(`delete from visits where id = $1 and family_id = $2 returning id`, [id, familyId]);
  if (rows.length === 0) throw new HttpError(404, "Visit not found");
}

export async function scheduleVisit(id: string, familyId: string): Promise<Visit> {
  const row = await one<{ id: string }>(
    sql,
    `update visits set status = 'scheduled' where id = $1 and family_id = $2 and status = 'requested' returning id`,
    [id, familyId],
  );
  if (!row) {
    const existing = await getVisit(id, familyId);
    if (!existing) throw new HttpError(404, "Visit not found");
    if (existing.status === "done") throw new HttpError(409, "This visit is already done");
    return existing;
  }
  const visit = await getVisit(id, familyId);
  if (!visit) throw new HttpError(404, "Visit not found");
  return visit;
}

type LockedVisit = {
  id: string;
  family_id: string;
  person_id: string;
  cadence: Cadence;
  occasion: string | null;
  occasion_date: unknown;
  visit_on: unknown;
  clean_stone: unknown;
  flowers: unknown;
  flag: unknown;
  photo: unknown;
  note_to_leave: string;
  extra_notes: string;
  status: VisitStatus;
};

export async function markVisitDone(
  id: string,
  note: string,
  familyId: string,
): Promise<{ visit: Visit; nextVisit: Visit | null }> {
  return withTransaction(async (query) => {
    const locked = await one<LockedVisit>(
      query,
      `select * from visits where id = $1 and family_id = $2 for update`,
      [id, familyId],
    );
    if (!locked) throw new HttpError(404, "Visit not found");
    if (locked.status === "done") throw new HttpError(409, "This visit is already done");
    await query(
      `update visits set status = 'done', caretaker_note = $2, completed_at = now() where id = $1`,
      [id, note],
    );
    let nextId: string | null = null;
    if (locked.cadence === "weekly" || locked.cadence === "monthly") {
      nextId = crypto.randomUUID();
      const visitOn = nextVisitOn(asDate(locked.visit_on), locked.cadence);
      await query(
        `insert into visits (
          id, family_id, person_id, cadence, occasion, occasion_date, visit_on,
          clean_stone, flowers, flag, photo, note_to_leave, extra_notes, status
        ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'scheduled')`,
        [
          nextId,
          locked.family_id,
          locked.person_id,
          locked.cadence,
          locked.occasion,
          locked.occasion_date == null ? null : asDate(locked.occasion_date),
          visitOn,
          asBool(locked.clean_stone),
          asBool(locked.flowers),
          asBool(locked.flag),
          asBool(locked.photo),
          locked.note_to_leave,
          locked.extra_notes,
        ],
      );
    }
    const visit = await selectVisit(query, id);
    const nextVisit = nextId ? await selectVisit(query, nextId) : null;
    if (!visit) throw new HttpError(500, "Could not save the visit");
    return { visit, nextVisit };
  });
}

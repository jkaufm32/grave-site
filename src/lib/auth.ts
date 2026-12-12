import "server-only";
import { randomBytes } from "node:crypto";
import { HttpError, isUniqueViolation } from "./errors";
import { readSessionCookie } from "./http";
import { hashPassword, verifyPassword } from "./password";
import { DEMO_CARETAKER, DEMO_FAMILY } from "./demo";
import { getAccountByEmail, getAccountById, getFamilyByAccount, deleteSession, insertSession } from "./records";
import { sql, withTransaction } from "./db";
import type { Account, FamilyProfile, Role } from "./types";
import type { SignupInput } from "./validate";

const DUMMY_HASH =
  "scrypt$00000000000000000000000000000000$0000000000000000000000000000000000000000000000000000000000000000";

export type Session = { token: string; account: Account };

function accountOf(row: { id: string; email: string; role: Role; name: string }, family: FamilyProfile | null): Account {
  return { id: row.id, email: row.email, role: row.role, name: row.name, family };
}

async function openSession(accountId: string, account: Account): Promise<Session> {
  const token = randomBytes(32).toString("base64url");
  await insertSession(token, accountId);
  return { token, account };
}

export async function signupAccount(input: SignupInput): Promise<Session> {
  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(input.password);
  try {
    if (input.role !== "family") throw new HttpError(403, "Only a family account can be created");
    const familyId = crypto.randomUUID();
    await withTransaction(async (query) => {
      await query(
        `insert into accounts (id, email, password_hash, role, name) values ($1, $2, $3, 'family', $4)`,
        [id, input.email, passwordHash, input.name],
      );
      await query(
        `insert into families (id, account_id, name, phone, email, connection) values ($1, $2, $3, $4, $5, $6)`,
        [familyId, id, input.name, input.phone, input.email, input.connection],
      );
    });
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (isUniqueViolation(error)) throw new HttpError(409, "An account with that email already exists");
    throw error;
  }
  const family = await getFamilyByAccount(id);
  return openSession(id, accountOf({ id, email: input.email, role: "family", name: input.name }, family));
}

export async function startDemoSession(which: "family" | "caretaker"): Promise<Session> {
  const accountId = which === "family" ? DEMO_FAMILY.accountId : DEMO_CARETAKER.accountId;
  const account = await reloadAccount(accountId);
  if (account.role !== which) throw new HttpError(403, "That sample sign-in is not available");
  return openSession(account.id, account);
}

export async function loginAccount(email: string, password: string): Promise<Session> {
  const row = await getAccountByEmail(email);
  const hash = row?.password_hash ?? DUMMY_HASH;
  const matches = await verifyPassword(password, hash);
  if (!row || !matches) throw new HttpError(401, "Email or password is wrong");
  const family = row.role === "family" ? await getFamilyByAccount(row.id) : null;
  return openSession(row.id, accountOf(row, family));
}

export async function readAccount(request: Request): Promise<Session | null> {
  const token = readSessionCookie(request);
  if (!token) return null;
  const rows = await sql<{ id: string; email: string; role: Role; name: string; expires_at: string | Date }>(
    `select a.id, a.email, a.role, a.name, s.expires_at
     from sessions s
     join accounts a on a.id = s.account_id
     where s.token = $1`,
    [token],
  );
  const row = rows[0];
  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await deleteSession(token);
    return null;
  }
  const family = row.role === "family" ? await getFamilyByAccount(row.id) : null;
  return { token, account: accountOf(row, family) };
}

export async function endSession(request: Request): Promise<void> {
  const token = readSessionCookie(request);
  if (token) await deleteSession(token);
}

export async function requireAccount(request: Request): Promise<Session> {
  const session = await readAccount(request);
  if (!session) throw new HttpError(401, "Sign in required");
  return session;
}

export async function requireFamily(request: Request): Promise<Session & { account: Account & { family: FamilyProfile } }> {
  const session = await requireAccount(request);
  if (session.account.role !== "family" || !session.account.family) {
    throw new HttpError(403, "A family account is required");
  }
  return session as Session & { account: Account & { family: FamilyProfile } };
}

export async function requireCaretaker(request: Request): Promise<Session> {
  const session = await requireAccount(request);
  if (session.account.role !== "caretaker") throw new HttpError(403, "A caretaker account is required");
  return session;
}

export async function reloadAccount(accountId: string): Promise<Account> {
  const row = await getAccountById(accountId);
  if (!row) throw new HttpError(401, "Sign in required");
  const family = row.role === "family" ? await getFamilyByAccount(row.id) : null;
  return accountOf(row, family);
}

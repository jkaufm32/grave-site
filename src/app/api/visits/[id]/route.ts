import { requireAccount } from "@/lib/auth";
import { DEMO_FAMILY } from "@/lib/demo";
import { HttpError } from "@/lib/errors";
import { handle, json, mutation, readJson } from "@/lib/http";
import { deleteVisit, getPerson, getVisit, scheduleVisit, updateVisit } from "@/lib/records";
import { finishVisitPatch, parseSchedule, parseUuid, parseVisitPatch } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

async function visitId(context: Context): Promise<string> {
  const { id } = await context.params;
  try {
    return parseUuid(id, "id");
  } catch {
    throw new HttpError(404, "Visit not found");
  }
}

export function GET(request: Request, context: Context) {
  return handle(async () => {
    const session = await requireAccount(request);
    const id = await visitId(context);
    if (session.account.role === "family" && !session.account.family) {
      throw new HttpError(403, "A family account is required");
    }
    const visit =
      session.account.role === "family"
        ? await getVisit(id, session.account.family?.id)
        : await getVisit(id, DEMO_FAMILY.familyId);
    if (!visit) throw new HttpError(404, "Visit not found");
    return json({ visit });
  });
}

export function PATCH(request: Request, context: Context) {
  return mutation(request, async () => {
    const id = await visitId(context);
    const body = await readJson(request);
    const session = await requireAccount(request);
    if (session.account.role === "caretaker") {
      parseSchedule(body);
      const visit = await scheduleVisit(id, DEMO_FAMILY.familyId);
      return json({ visit });
    }
    if (session.account.role !== "family" || !session.account.family) {
      throw new HttpError(403, "A family account is required");
    }
    const family = session.account.family;
    const existing = await getVisit(id, family.id);
    if (!existing) throw new HttpError(404, "Visit not found");
    if (existing.status === "done") throw new HttpError(409, "This visit is already done");
    const patch = parseVisitPatch(body);
    const next = finishVisitPatch(
      {
        cadence: existing.cadence,
        occasion: existing.occasion,
        occasionDate: existing.occasionDate,
        visitOn: existing.visitOn,
        tasks: existing.tasks,
        personId: existing.person.id,
      },
      patch,
    );
    const person = await getPerson(next.personId, family.id);
    if (!person) throw new HttpError(404, "Person not found");
    const visit = await updateVisit(id, family.id, next);
    return json({ visit });
  });
}

export function DELETE(request: Request, context: Context) {
  return mutation(request, async () => {
    const session = await requireAccount(request);
    if (session.account.role !== "family" || !session.account.family) {
      throw new HttpError(403, "A family account is required");
    }
    await deleteVisit(await visitId(context), session.account.family.id);
    return json({ ok: true });
  });
}

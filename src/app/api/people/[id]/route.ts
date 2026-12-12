import { requireFamily } from "@/lib/auth";
import { HttpError } from "@/lib/errors";
import { handle, json, mutation, readJson } from "@/lib/http";
import { deletePerson, getPerson, updatePerson } from "@/lib/records";
import { parsePersonPatch, parseUuid } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

async function personId(context: Context): Promise<string> {
  const { id } = await context.params;
  try {
    return parseUuid(id, "id");
  } catch {
    throw new HttpError(404, "Person not found");
  }
}

export function GET(request: Request, context: Context) {
  return handle(async () => {
    const session = await requireFamily(request);
    const person = await getPerson(await personId(context), session.account.family.id);
    if (!person) throw new HttpError(404, "Person not found");
    return json({ person });
  });
}

export function PATCH(request: Request, context: Context) {
  return mutation(request, async () => {
    const session = await requireFamily(request);
    const existing = await getPerson(await personId(context), session.account.family.id);
    if (!existing) throw new HttpError(404, "Person not found");
    const person = await updatePerson(existing, parsePersonPatch(await readJson(request)));
    return json({ person });
  });
}

export function DELETE(request: Request, context: Context) {
  return mutation(request, async () => {
    const session = await requireFamily(request);
    await deletePerson(await personId(context), session.account.family.id);
    return json({ ok: true });
  });
}

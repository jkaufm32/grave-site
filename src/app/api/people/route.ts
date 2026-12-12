import { requireFamily } from "@/lib/auth";
import { handle, json, mutation, readJson } from "@/lib/http";
import { insertPerson, listPeople } from "@/lib/records";
import { parsePersonCreate } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return handle(async () => {
    const session = await requireFamily(request);
    const people = await listPeople(session.account.family.id);
    return json({ people });
  });
}

export function POST(request: Request) {
  return mutation(request, async () => {
    const session = await requireFamily(request);
    const person = await insertPerson(session.account.family.id, parsePersonCreate(await readJson(request)));
    return json({ person }, 201);
  });
}

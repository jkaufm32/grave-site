import { requireAccount, requireFamily } from "@/lib/auth";
import { DEMO_FAMILY } from "@/lib/demo";
import { HttpError } from "@/lib/errors";
import { handle, json, mutation, readJson } from "@/lib/http";
import { getPerson, insertVisit, listVisits } from "@/lib/records";
import { parseStatusFilter, parseVisitCreate } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return handle(async () => {
    const session = await requireAccount(request);
    const status = parseStatusFilter(new URL(request.url).searchParams.get("status"));
    const familyId = session.account.role === "family" ? session.account.family?.id : DEMO_FAMILY.familyId;
    if (session.account.role === "family" && !familyId) throw new HttpError(403, "A family account is required");
    const visits = await listVisits({ familyId, status });
    return json({ visits });
  });
}

export function POST(request: Request) {
  return mutation(request, async () => {
    const session = await requireFamily(request);
    const draft = parseVisitCreate(await readJson(request));
    const person = await getPerson(draft.personId, session.account.family.id);
    if (!person) throw new HttpError(404, "Person not found");
    const visit = await insertVisit({ ...draft, familyId: session.account.family.id });
    return json({ visit }, 201);
  });
}

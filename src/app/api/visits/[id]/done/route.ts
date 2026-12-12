import { requireCaretaker } from "@/lib/auth";
import { DEMO_FAMILY } from "@/lib/demo";
import { HttpError } from "@/lib/errors";
import { json, mutation, readJson } from "@/lib/http";
import { markVisitDone } from "@/lib/records";
import { parseDone, parseUuid } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export function POST(request: Request, context: Context) {
  return mutation(request, async () => {
    await requireCaretaker(request);
    const { id } = await context.params;
    let visitId: string;
    try {
      visitId = parseUuid(id, "id");
    } catch {
      throw new HttpError(404, "Visit not found");
    }
    const { note } = parseDone(await readJson(request));
    const result = await markVisitDone(visitId, note, DEMO_FAMILY.familyId);
    return json(result);
  });
}

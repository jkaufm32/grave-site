import { startDemoSession } from "@/lib/auth";
import { HttpError } from "@/lib/errors";
import { json, mutation, readJson, withSession } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return mutation(request, async () => {
    rateLimit(`demo:${clientKey(request)}`, 30, 60_000);
    const body = await readJson(request);
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      throw new HttpError(400, "Expected a JSON object");
    }
    const which = (body as { as?: unknown }).as;
    if (which !== "family" && which !== "caretaker") {
      throw new HttpError(400, "Choose the family or the caretaker");
    }
    const session = await startDemoSession(which);
    return withSession(json({ account: session.account }), request, session.token);
  });
}

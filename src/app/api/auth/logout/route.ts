import { endSession } from "@/lib/auth";
import { json, mutation, withSession } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return mutation(request, async () => {
    await endSession(request);
    return withSession(json({ ok: true }), request, null);
  });
}

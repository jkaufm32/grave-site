import { reloadAccount, requireFamily } from "@/lib/auth";
import { handle, json, mutation, readJson } from "@/lib/http";
import { updateFamily } from "@/lib/records";
import { parseFamilyPatch } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return handle(async () => {
    const session = await requireFamily(request);
    return json({ profile: session.account.family });
  });
}

export function PATCH(request: Request) {
  return mutation(request, async () => {
    const session = await requireFamily(request);
    const profile = await updateFamily(session.account.family, parseFamilyPatch(await readJson(request)));
    const account = await reloadAccount(session.account.id);
    return json({ profile, account });
  });
}

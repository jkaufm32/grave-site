import { signupAccount } from "@/lib/auth";
import { json, mutation, readJson, withSession } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { parseSignup } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return mutation(request, async () => {
    rateLimit(`signup:${clientKey(request)}`, 30, 60_000);
    const session = await signupAccount(parseSignup(await readJson(request)));
    return withSession(json({ account: session.account }, 201), request, session.token);
  });
}

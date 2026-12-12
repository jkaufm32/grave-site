import { loginAccount } from "@/lib/auth";
import { json, mutation, readJson, withSession } from "@/lib/http";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { parseLogin } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return mutation(request, async () => {
    rateLimit(`login:${clientKey(request)}`, 30, 60_000);
    const input = parseLogin(await readJson(request));
    const session = await loginAccount(input.email, input.password);
    return withSession(json({ account: session.account }), request, session.token);
  });
}

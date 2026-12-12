import { readAccount } from "@/lib/auth";
import { handle, json } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return handle(async () => {
    const session = await readAccount(request);
    return json({ account: session?.account ?? null });
  });
}

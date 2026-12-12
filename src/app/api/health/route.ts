import { sql } from "@/lib/db";
import { handle, json } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return handle(async () => {
    await sql("select 1 as ok");
    return json({ ok: true });
  });
}

import { requireCaretaker } from "@/lib/auth";
import { handle, json } from "@/lib/http";
import { listVisits } from "@/lib/records";
import type { QueueDay } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return handle(async () => {
    await requireCaretaker(request);
    const visits = await listVisits({ openOnly: true });
    const days: QueueDay[] = [];
    for (const visit of visits) {
      const last = days[days.length - 1];
      if (!last || last.date !== visit.visitOn) days.push({ date: visit.visitOn, visits: [visit] });
      else last.visits.push(visit);
    }
    return json({ days });
  });
}

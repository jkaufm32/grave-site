import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DEMO_FAMILY } from "@/lib/demo";
import { listVisits } from "@/lib/records";
import { VisitCard } from "@/components/visit-card";
import { formatDay, todayISO } from "@/ui/format";
import { currentSession } from "@/ui/session";

export const metadata: Metadata = { title: "Work list" };
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function WorkPage() {
  const [session, open, done] = await Promise.all([
    currentSession(),
    listVisits({ openOnly: true, familyId: DEMO_FAMILY.familyId }),
    listVisits({ status: "done", familyId: DEMO_FAMILY.familyId }),
  ]);
  if (!session) redirect("/login");

  return (
    <article className="letter">
      <p className="dateline">{formatDay(todayISO())}</p>
      <h1>{session.account.name}</h1>
      <hr className="rule" />
      <p className="sentence">The open visits, one day at a time.</p>
      {open.length === 0 ? <p>Nothing is waiting.</p> : null}
      {open.length > 0 ? (
        <div className="notes">
          {open.map((visit) => (
            <VisitCard key={visit.id} visit={visit} href={`/work/${visit.id}`} showFamily />
          ))}
        </div>
      ) : null}
      {done.length > 0 ? (
        <section className="letter-section" aria-labelledby="done-title">
          <h2 id="done-title">Finished</h2>
          <hr className="rule long" />
          <div className="notes">
            {done.slice(0, 8).map((visit) => (
              <VisitCard key={visit.id} visit={visit} href={`/work/${visit.id}`} showFamily />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

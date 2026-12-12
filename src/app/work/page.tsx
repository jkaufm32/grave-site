import type { Metadata } from "next";
import { DEMO_FAMILY } from "@/lib/demo";
import { listVisits } from "@/lib/records";
import type { Visit } from "@/lib/types";
import { VisitCard } from "@/components/visit-card";
import { formatDay } from "@/ui/format";

export const metadata: Metadata = { title: "Work list" };
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function groupByDate(visits: Visit[]): { date: string; visits: Visit[] }[] {
  const groups: { date: string; visits: Visit[] }[] = [];
  for (const visit of visits) {
    const last = groups[groups.length - 1];
    if (!last || last.date !== visit.visitOn) groups.push({ date: visit.visitOn, visits: [visit] });
    else last.visits.push(visit);
  }
  return groups;
}

export default async function WorkPage() {
  const [open, done] = await Promise.all([
    listVisits({ openOnly: true, familyId: DEMO_FAMILY.familyId }),
    listVisits({ status: "done", familyId: DEMO_FAMILY.familyId }),
  ]);
  const groups = groupByDate(open);

  return (
    <div className="page">
      <div className="narrow">
        <p className="sample">Work list</p>
        <h1>Work by day</h1>
        <p>Open a visit, confirm the day, and leave a note when it is done. Weekly, monthly, and occasion work are labeled on each card.</p>
      </div>
      <ul className="legend">
        <li>
          <span className="kicker weekly">Weekly</span> a standing clean
        </li>
        <li>
          <span className="kicker monthly">Monthly</span> flowers or a check
        </li>
        <li>
          <span className="kicker occasion">Occasion</span> a birthday, holiday, or chosen day
        </li>
      </ul>
      {groups.length === 0 ? <p>Nothing is waiting.</p> : null}
      {groups.map((group) => (
        <section className="day-group" key={group.date} aria-label={formatDay(group.date)}>
          <h2>{formatDay(group.date)}</h2>
          {group.visits.map((visit) => (
            <VisitCard key={visit.id} visit={visit} href={`/work/${visit.id}`} showFamily />
          ))}
        </section>
      ))}
      {done.length > 0 ? (
        <section>
          <h2>Finished</h2>
          {done.slice(0, 8).map((visit) => (
            <VisitCard key={visit.id} visit={visit} href={`/work/${visit.id}`} showFamily />
          ))}
        </section>
      ) : null}
    </div>
  );
}

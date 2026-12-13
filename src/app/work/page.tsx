import type { Metadata } from "next";
import { DEMO_FAMILY } from "@/lib/demo";
import { listVisits } from "@/lib/records";
import type { Person, Visit } from "@/lib/types";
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
  const people: Person[] = [];
  const seen = new Set<string>();
  for (const visit of [...open, ...done]) {
    if (seen.has(visit.person.id)) continue;
    seen.add(visit.person.id);
    people.push(visit.person);
  }

  return (
    <div className="page work">
      <header className="intro">
        <p className="label">Work list</p>
        <h1>Work by day</h1>
        <p>Open a visit, confirm the day, and leave a note when it is done.</p>
      </header>
      <hr className="brass" />
      {people.length > 0 ? (
        <ul className="once">
          {people.map((person) => (
            <li key={person.id}>
              {person.remembrance ? (
                <>
                  <span className="once-name">{person.name}.</span> {person.remembrance}
                </>
              ) : (
                <span className="once-name">{person.name}</span>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="days">
        {groups.length === 0 ? <p>Nothing is waiting.</p> : null}
        {groups.map((group) => (
          <section className="day-group" key={group.date} aria-label={formatDay(group.date)}>
            <h2>{formatDay(group.date)}</h2>
            {group.visits.map((visit) => (
              <VisitCard key={visit.id} visit={visit} href={`/work/${visit.id}`} showFamily showDate={false} />
            ))}
          </section>
        ))}
      </div>
      {done.length > 0 ? (
        <section className="band" aria-labelledby="done-title">
          <h2 className="label" id="done-title">
            Finished
          </h2>
          {done.slice(0, 8).map((visit) => (
            <VisitCard key={visit.id} visit={visit} href={`/work/${visit.id}`} showFamily />
          ))}
        </section>
      ) : null}
    </div>
  );
}

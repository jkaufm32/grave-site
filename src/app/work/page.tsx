import type { Metadata } from "next";
import { DEMO_FAMILY } from "@/lib/demo";
import { listVisits } from "@/lib/records";
import type { Visit } from "@/lib/types";
import { cadenceClass, cadenceLabel, formatDay, formatDayParts, statusLabel, taskItems, todayISO } from "@/ui/format";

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

function familyLine(visit: Visit): string {
  return visit.family.connection
    ? `${visit.family.name}, ${visit.family.connection.toLowerCase()}`
    : visit.family.name;
}

export default async function WorkPage() {
  const [open, done] = await Promise.all([
    listVisits({ openOnly: true, familyId: DEMO_FAMILY.familyId }),
    listVisits({ status: "done", familyId: DEMO_FAMILY.familyId }),
  ]);
  const groups = groupByDate(open);

  return (
    <div className="page daybook-page">
      <div className="book-intro">
        <p className="sample">Work list</p>
        <h1>Work by day</h1>
        <p>Open a name, confirm the day, and leave a note when the work is done.</p>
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
      <div className="daybook">
        {groups.map((group) => {
          const parts = formatDayParts(group.date);
          return (
            <section className="day" key={group.date} aria-label={formatDay(group.date)}>
              <div className="day-mark">
                <p className="day-weekday">{parts.weekday}</p>
                <p className="day-when">
                  {parts.month} {parts.day}, {parts.year}
                </p>
              </div>
              <div>
                {group.visits.map((visit) => {
                  const tasks = taskItems(visit);
                  const past = visit.visitOn < todayISO();
                  return (
                    <a className="day-stop" href={`/work/${visit.id}`} key={visit.id}>
                      <p className={`kicker ${cadenceClass(visit.cadence)}`}>{cadenceLabel(visit)}</p>
                      <h2>{visit.person.name}</h2>
                      <ul className="day-tasks">
                        {(tasks.length > 0 ? tasks : ["A visit"]).map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                      <p className="meta">{familyLine(visit)}</p>
                      <p className="day-status">
                        <span className={`status ${visit.status}`}>{statusLabel(visit.status)}</span>
                        {past ? <span className="status overdue">Past the day</span> : null}
                      </p>
                    </a>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      {done.length > 0 ? (
        <section className="finished-book">
          <h2>Finished</h2>
          {done.slice(0, 8).map((visit) => (
            <a className="finished-stop" key={visit.id} href={`/work/${visit.id}`}>
              <span className="finished-name">{visit.person.name}</span>
              <span className="meta">
                {formatDay(visit.visitOn)} · {cadenceLabel(visit)}
              </span>
            </a>
          ))}
        </section>
      ) : null}
    </div>
  );
}

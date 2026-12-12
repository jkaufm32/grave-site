import type { Visit } from "@/lib/types";
import { cadenceClass, cadenceLabel, formatDay, statusLabel, taskItems, todayISO } from "@/ui/format";

export function VisitCard({ visit, href, showFamily = false }: { visit: Visit; href: string; showFamily?: boolean }) {
  const tasks = taskItems(visit);
  const past = visit.status !== "done" && visit.visitOn < todayISO();
  return (
    <a className="card" href={href}>
      <div className="row-top">
        <p className={`kicker ${cadenceClass(visit.cadence)}`}>{cadenceLabel(visit)}</p>
        <span>
          <span className={`status ${visit.status}`}>{statusLabel(visit.status)}</span>
          {past ? <span className="status overdue">Past the day</span> : null}
        </span>
      </div>
      <h3>{visit.person.name}</h3>
      <p className="meta">{formatDay(visit.visitOn)}</p>
      <p className="meta">{tasks.length > 0 ? tasks.join(" · ") : "A visit"}</p>
      {showFamily ? (
        <p className="meta">
          {visit.family.name}
          {visit.family.connection ? `, ${visit.family.connection.toLowerCase()}` : ""}
        </p>
      ) : null}
    </a>
  );
}

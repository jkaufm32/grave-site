import type { Visit } from "@/lib/types";
import { formatDay, statusLabel, taskItems, todayISO } from "@/ui/format";

function visitKind(visit: Visit): string {
  if (visit.cadence === "weekly") return "Weekly";
  if (visit.cadence === "monthly") return "Monthly";
  if (visit.cadence === "one_time") return "One time";
  return visit.occasion?.trim() || "Occasion";
}

export function VisitCard({
  visit,
  href,
  showFamily = false,
  showDate = true,
}: {
  visit: Visit;
  href: string;
  showFamily?: boolean;
  showDate?: boolean;
}) {
  const tasks = taskItems(visit);
  const past = visit.status !== "done" && visit.visitOn < todayISO();
  const detail = [showDate ? formatDay(visit.visitOn) : null, statusLabel(visit.status), past ? "Past the day" : null]
    .filter((part) => part != null && part !== "")
    .join(" · ");

  return (
    <a className="entry" href={href}>
      <p className="kind">{visitKind(visit)}</p>
      <p className="name">{visit.person.name}</p>
      {tasks.length > 0 ? (
        <ul className="task-line">
          {tasks.map((task) => (
            <li key={task}>{task}</li>
          ))}
        </ul>
      ) : (
        <p className="task-line">A visit</p>
      )}
      <p className="entry-meta">{detail}</p>
      {showFamily ? (
        <p className="entry-meta">
          {visit.family.name}
          {visit.family.connection ? `, ${visit.family.connection.toLowerCase()}` : ""}
        </p>
      ) : null}
    </a>
  );
}

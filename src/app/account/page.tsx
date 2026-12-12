import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listPeople, listVisits } from "@/lib/records";
import type { Visit } from "@/lib/types";
import { cadenceClass, cadenceLabel, formatDay, statusLabel, taskItems, todayISO } from "@/ui/format";
import { currentSession } from "@/ui/session";

export const metadata: Metadata = { title: "Your people" };
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function VisitLine({ visit, href }: { visit: Visit; href: string }) {
  const tasks = taskItems(visit);
  const past = visit.status !== "done" && visit.visitOn < todayISO();
  return (
    <a className="tending-line" href={href}>
      <span className={`tending-kind ${cadenceClass(visit.cadence)}`}>{cadenceLabel(visit)}</span>
      <span>
        {formatDay(visit.visitOn)}
        {". "}
        {tasks.length > 0 ? tasks.join(", ") : "A visit"}
        {". "}
      </span>
      <span className={`status ${visit.status}`}>{statusLabel(visit.status)}</span>
      {past ? <span className="status overdue">Past the day</span> : null}
    </a>
  );
}

export default async function AccountPage() {
  const session = await currentSession();
  if (!session?.account.family) redirect("/login");
  const family = session.account.family;
  const [people, visits] = await Promise.all([listPeople(family.id), listVisits({ familyId: family.id })]);
  const upcoming = visits.filter((visit) => visit.status !== "done");
  const done = visits.filter((visit) => visit.status === "done");
  const sample = family.email === "family@example.com";

  return (
    <div className="page family-home">
      <header className="narrow">
        {sample ? <p className="sample">Sample family</p> : null}
        <h1>{family.name}</h1>
        <p className="quiet">{family.connection || "Your account"}</p>
        {sample ? (
          <p>Evelyn and Arthur, the weekly clean, the monthly flowers, and the birthday visit are the sample week.</p>
        ) : (
          <p>The people you are remembering, and the visits asked for them.</p>
        )}
        <p className="family-actions">
          <a href="/account/people/new">Add someone</a>
          <a href="/account/requests/new">Request a visit</a>
        </p>
        {people.length === 0 ? <p>Add the person you are remembering. A cemetery and a few words are enough to begin.</p> : null}
        {people.length > 0 && upcoming.length === 0 ? <p>Nothing is waiting. Request a visit when you are ready.</p> : null}
      </header>
      <div className="inscriptions">
        {people.map((person) => {
          const open = upcoming.filter((visit) => visit.person.id === person.id);
          const finished = done.filter((visit) => visit.person.id === person.id);
          return (
            <article className="inscription" key={person.id}>
              <a className="inscription-link" href={`/account/people/${person.id}`}>
                <h2>{person.name}</h2>
                {person.cemetery ? <p className="cemetery">{person.cemetery}</p> : null}
              </a>
              {person.remembrance ? <p className="remembrance">{person.remembrance}</p> : null}
              {open.length > 0 ? (
                <div className="tending">
                  {open.map((visit) => (
                    <VisitLine key={visit.id} visit={visit} href={`/account/visits/${visit.id}`} />
                  ))}
                </div>
              ) : null}
              {finished.length > 0 ? (
                <div className="tending finished">
                  <p className="kicker">Finished</p>
                  {finished.map((visit) => (
                    <VisitLine key={visit.id} visit={visit} href={`/account/visits/${visit.id}`} />
                  ))}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}

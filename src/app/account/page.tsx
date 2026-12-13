import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listPeople, listVisits } from "@/lib/records";
import { VisitCard } from "@/components/visit-card";
import { currentSession } from "@/ui/session";

export const metadata: Metadata = { title: "Your people" };
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await currentSession();
  if (!session?.account.family) redirect("/login");
  const family = session.account.family;
  const [people, visits] = await Promise.all([listPeople(family.id), listVisits({ familyId: family.id })]);
  const upcoming = visits.filter((visit) => visit.status !== "done");
  const done = visits.filter((visit) => visit.status === "done");
  const sample = family.email === "family@example.com";

  return (
    <div className="page">
      <header className="intro">
        {sample ? <p className="label">Sample family</p> : null}
        <h1>{family.name}</h1>
        <p className="quiet">{family.connection || "Your account"}</p>
        {sample ? (
          <p>Evelyn and Arthur, the weekly clean, the monthly flowers, and the birthday visit are the sample week.</p>
        ) : (
          <p>The people you are remembering, and the visits asked for them.</p>
        )}
      </header>
      <hr className="brass" />
      <section aria-labelledby="people-title">
        <div className="section-head">
          <h2 className="label" id="people-title">
            People
          </h2>
          <a href="/account/people/new">Add someone</a>
        </div>
        {people.length === 0 ? (
          <p>Add the person you are remembering. A cemetery and a few words are enough to begin.</p>
        ) : null}
        {people.map((person) => (
          <a className="entry person" href={`/account/people/${person.id}`} key={person.id}>
            <h3 className="name display">{person.name}</h3>
            {person.remembrance ? <p className="remembrance">{person.remembrance}</p> : null}
            {person.cemetery ? <p className="entry-meta">{person.cemetery}</p> : null}
          </a>
        ))}
      </section>
      <section className="band" aria-labelledby="visits-title">
        <div className="section-head">
          <h2 className="label" id="visits-title">
            Upcoming visits
          </h2>
          <a href="/account/requests/new">Request a visit</a>
        </div>
        {upcoming.length === 0 ? <p>Nothing is waiting. Request a visit when you are ready.</p> : null}
        {upcoming.map((visit) => (
          <VisitCard key={visit.id} visit={visit} href={`/account/visits/${visit.id}`} />
        ))}
      </section>
      {done.length > 0 ? (
        <section className="band" aria-labelledby="done-title">
          <h2 className="label" id="done-title">
            Finished
          </h2>
          {done.map((visit) => (
            <VisitCard key={visit.id} visit={visit} href={`/account/visits/${visit.id}`} />
          ))}
        </section>
      ) : null}
    </div>
  );
}

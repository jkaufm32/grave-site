import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listPeople, listVisits } from "@/lib/records";
import { VisitCard } from "@/components/visit-card";
import { formatDay, todayISO } from "@/ui/format";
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
  const sentence = sample
    ? `${family.connection || "The family"}, remembering Evelyn and Arthur: a weekly clean, monthly flowers, and a birthday still ahead.`
    : family.connection
      ? `${family.connection}, and the visits asked for the people remembered here.`
      : "The people remembered here, and the visits asked for them.";

  return (
    <article className="letter">
      <p className="dateline">{formatDay(todayISO())}</p>
      <h1>{family.name}</h1>
      <hr className="rule" />
      <p className="sentence">{sentence}</p>
      {sample ? <p className="fine">These people are fiction.</p> : null}

      <section className="letter-section" aria-labelledby="people-title">
        <h2 id="people-title">People</h2>
        <hr className="rule long" />
        {people.length === 0 ? (
          <p>Add the person you are remembering. A cemetery and a few words are enough to begin.</p>
        ) : (
          <div className="notes">
            {people.map((person) => (
              <a className="note" href={`/account/people/${person.id}`} key={person.id}>
                {person.cemetery ? <p className="place">{person.cemetery}</p> : null}
                <h3>{person.name}</h3>
                <hr className="rule" />
                <p className="sentence">{person.remembrance || "A name, kept here."}</p>
              </a>
            ))}
          </div>
        )}
        <p className="follow">
          <a href="/account/people/new">Add someone</a>
        </p>
      </section>

      <section className="letter-section" aria-labelledby="visits-title">
        <h2 id="visits-title">Still ahead</h2>
        <hr className="rule long" />
        {upcoming.length === 0 ? <p>Nothing is waiting. Request a visit when you are ready.</p> : null}
        {upcoming.length > 0 ? (
          <div className="notes">
            {upcoming.map((visit) => (
              <VisitCard key={visit.id} visit={visit} href={`/account/visits/${visit.id}`} />
            ))}
          </div>
        ) : null}
        <p className="follow">
          <a href="/account/requests/new">Request a visit</a>
        </p>
      </section>

      {done.length > 0 ? (
        <section className="letter-section" aria-labelledby="done-title">
          <h2 id="done-title">Finished</h2>
          <hr className="rule long" />
          <div className="notes">
            {done.map((visit) => (
              <VisitCard key={visit.id} visit={visit} href={`/account/visits/${visit.id}`} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

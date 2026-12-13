import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getPerson, listVisits } from "@/lib/records";
import { PersonForm } from "@/components/person-form";
import { VisitCard } from "@/components/visit-card";
import { isUuid } from "@/ui/format";
import { currentSession } from "@/ui/session";

export const metadata: Metadata = { title: "A person remembered" };
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const session = await currentSession();
  if (!session?.account.family) redirect("/login");
  const familyId = session.account.family.id;
  const [person, visits] = await Promise.all([getPerson(id, familyId), listVisits({ familyId })]);
  if (!person) notFound();
  const theirs = visits.filter((visit) => visit.person.id === person.id);

  return (
    <div className="page">
      <div className="narrow">
        <p className="kicker">Remembered</p>
        <h1 className="name display">{person.name}</h1>
        {person.remembrance ? <p className="remembrance">{person.remembrance}</p> : null}
      </div>
      <div className="home-grid">
        <PersonForm person={person} />
        <section>
          <div className="section-head">
            <h2>Visits</h2>
            <a href={`/account/requests/new?person=${person.id}`}>Request a visit</a>
          </div>
          {theirs.length === 0 ? <p>No visits yet.</p> : null}
          {theirs.map((visit) => (
            <VisitCard key={visit.id} visit={visit} href={`/account/visits/${visit.id}`} />
          ))}
        </section>
      </div>
    </div>
  );
}

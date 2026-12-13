import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getVisit } from "@/lib/records";
import { cadenceLabel, formatDay, isUuid, statusLabel, taskItems } from "@/ui/format";
import { currentSession } from "@/ui/session";

export const metadata: Metadata = { title: "A visit" };
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function FamilyVisitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const session = await currentSession();
  if (!session?.account.family) redirect("/login");
  const visit = await getVisit(id, session.account.family.id);
  if (!visit) notFound();
  const tasks = taskItems(visit);

  return (
    <div className="page narrow">
      <p className="kicker">{cadenceLabel(visit)}</p>
      <h1 className="name">{visit.person.name}</h1>
      <p>
        <span className={`status ${visit.status}`}>{statusLabel(visit.status)}</span>
      </p>
      <dl className="facts">
        <div>
          <dt>When</dt>
          <dd>{formatDay(visit.visitOn)}</dd>
        </div>
        <div>
          <dt>Cemetery</dt>
          <dd>
            {visit.person.cemetery}
            {visit.person.plotNotes ? ` — ${visit.person.plotNotes}` : ""}
          </dd>
        </div>
        <div>
          <dt>What was asked</dt>
          <dd>{tasks.length > 0 ? <ul className="tasks">{tasks.map((item) => <li key={item}>{item}</li>)}</ul> : "A visit"}</dd>
        </div>
        {visit.tasks.noteToLeave ? (
          <div>
            <dt>Note to leave</dt>
            <dd>{visit.tasks.noteToLeave}</dd>
          </div>
        ) : null}
        {visit.tasks.extraNotes ? (
          <div>
            <dt>Notes</dt>
            <dd>{visit.tasks.extraNotes}</dd>
          </div>
        ) : null}
      </dl>
      {visit.person.remembrance ? <p className="remembrance">{visit.person.remembrance}</p> : null}
      <div className="note-block">
        <p className="kicker">From the caretaker</p>
        <p>{visit.caretakerNote || "When the visit is finished, a note will be here."}</p>
      </div>
      <p>
        <a href="/account">Back to your people</a>
      </p>
    </div>
  );
}

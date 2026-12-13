import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEMO_FAMILY } from "@/lib/demo";
import { getVisit } from "@/lib/records";
import { VisitActions } from "@/components/visit-actions";
import { cadenceClass, cadenceLabel, formatDay, isUuid, statusLabel, taskItems } from "@/ui/format";

export const metadata: Metadata = { title: "A visit" };
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function WorkVisitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const visit = await getVisit(id, DEMO_FAMILY.familyId);
  if (!visit) notFound();
  const tasks = taskItems(visit);
  const family = visit.family.connection
    ? `${visit.family.name}, ${visit.family.connection.toLowerCase()}`
    : visit.family.name;

  return (
    <div className="page narrow">
      <p className={`kicker ${cadenceClass(visit.cadence)}`}>{cadenceLabel(visit)}</p>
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
          <dt>Find the grave</dt>
          <dd>
            {visit.person.cemetery}
            {visit.person.plotNotes ? `. ${visit.person.plotNotes}` : ""}
          </dd>
        </div>
        <div>
          <dt>Family</dt>
          <dd>
            {family}
            {visit.family.phone ? ` · ${visit.family.phone}` : ""}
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
            <dt>From the family</dt>
            <dd>{visit.tasks.extraNotes}</dd>
          </div>
        ) : null}
      </dl>
      {visit.person.remembrance ? <p className="remembrance">{visit.person.remembrance}</p> : null}
      {visit.status === "done" ? (
        <div className="note-block">
          <p className="kicker">Your note</p>
          <p>{visit.caretakerNote || "Marked done, with no note."}</p>
        </div>
      ) : (
        <VisitActions visit={visit} />
      )}
      <p style={{ marginTop: "1.5rem" }}>
        <a href="/work">Back to the work list</a>
      </p>
    </div>
  );
}

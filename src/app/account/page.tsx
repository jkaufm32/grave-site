import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listPeople, listVisits } from "@/lib/records";
import type { Visit } from "@/lib/types";
import { StoneCompare } from "@/components/stone-compare";
import { visitSentence } from "@/ui/format";
import { currentSession } from "@/ui/session";

export const metadata: Metadata = { title: "Your people" };
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function planTitle(visit: Visit): string {
  if (visit.cadence === "weekly") return "Weekly";
  if (visit.cadence === "monthly") return "Monthly";
  if (visit.cadence === "one_time") return "One time";
  return visit.occasion?.trim() || "A named day";
}

function planDetail(visit: Visit): string {
  if (visit.cadence === "weekly") return "A standing clean of the stone.";
  if (visit.cadence === "monthly") return "Flowers, or a look, on a day of the month.";
  if (visit.cadence === "one_time") return "A single visit.";
  return "A day the family already keeps.";
}

const FINISHED_PHOTOS: Record<string, string> = {
  "99999999-9999-4999-8999-999999999991": "/stone-after.jpg",
  "99999999-9999-4999-8999-999999999992": "/visit-flowers.jpg",
  "99999999-9999-4999-8999-999999999993": "/visit-plot.jpg",
};

function timelineTitle(visit: Visit): string {
  if (visit.tasks.flowers && !visit.tasks.cleanStone) return "Flowers";
  if (visit.tasks.photo && !visit.tasks.cleanStone && !visit.tasks.flowers) return "A photograph";
  return planTitle(visit);
}

function shortDay(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export default async function AccountPage() {
  const session = await currentSession();
  if (!session?.account.family) redirect("/login");
  const family = session.account.family;
  const [people, visits] = await Promise.all([listPeople(family.id), listVisits({ familyId: family.id })]);
  const upcoming = visits.filter((visit) => visit.status !== "done");
  const past = visits.filter((visit) => visit.status === "done").sort((a, b) => (a.visitOn < b.visitOn ? 1 : -1));
  const active = upcoming[0] ?? null;
  const person = active?.person ?? people[0] ?? null;
  const sample = family.email === "family@example.com";
  const others = person ? people.filter((item) => item.id !== person.id) : people;

  return (
    <article className="letter home-phone">
      {person ? (
        <section className="memorial" aria-labelledby="person-name">
          <p className="dateline">{person.cemetery || "A place kept"}</p>
          <h1 id="person-name">{person.name}</h1>
          {person.plotNotes ? <p className="where">{person.plotNotes}</p> : null}
          <StoneCompare />
        </section>
      ) : (
        <section className="memorial">
          <h1>Someone to remember</h1>
          <p>Add the person you are remembering. A cemetery and a few words are enough to begin.</p>
          <p className="follow">
            <a href="/account/people/new">Add someone</a>
          </p>
        </section>
      )}

      <section className="plan-row" id="plans" aria-labelledby="plan-title">
        <div>
          <p className="dateline" id="plan-title">
            Active plan
          </p>
          {active ? (
            <>
              <h2>{planTitle(active)}</h2>
              <p>{planDetail(active)}</p>
            </>
          ) : (
            <p>
              No visit is on the books yet. <a href="/account/requests/new">Ask for one</a>.
            </p>
          )}
        </div>
      </section>

      <h2 className="block-title">What to ask</h2>
      <ul className="quick">
        <li>
          <a href="/account/requests/new">
            <FlowerMark />
            Flowers
            <span>Ask for a bunch.</span>
          </a>
        </li>
        <li>
          <a href="/account/requests/new">
            <CameraMark />
            A photo
            <span>Ask for one after the visit.</span>
          </a>
        </li>
        <li>
          <a href={active ? `/account/visits/${active.id}` : "/account/requests/new"}>
            <NoteMark />
            A concern
            <span>Tell the caretaker.</span>
          </a>
        </li>
      </ul>

      <section aria-labelledby="past-title">
        <h2 id="past-title" className="block-title">
          Past visits
        </h2>
        {past.length === 0 ? <p>Nothing is finished yet.</p> : null}
        {past.length > 0 ? (
          <ol className="timeline">
            {past.map((visit) => (
              <li key={visit.id}>
                <a href={`/account/visits/${visit.id}`}>
                  {FINISHED_PHOTOS[visit.id] ? (
                    <img src={FINISHED_PHOTOS[visit.id]} alt="Photograph from this visit." width={1280} height={720} />
                  ) : null}
                  <span>
                    <time dateTime={visit.visitOn}>{shortDay(visit.visitOn)}</time>
                    <strong>{timelineTitle(visit)}</strong>
                    <p>{visit.caretakerNote || visitSentence(visit)}</p>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        ) : null}
      </section>

      {others.length > 0 ? (
        <p className="follow">
          Also remembered:{" "}
          {others.map((item, index) => (
            <span key={item.id}>
              {index > 0 ? ", " : null}
              <a href={`/account/people/${item.id}`}>{item.name}</a>
            </span>
          ))}
          .
        </p>
      ) : null}
      {person ? (
        <p className="follow">
          <a href="/account/people/new">Add someone</a>
        </p>
      ) : null}
      {sample ? <p className="fine">These people are fiction.</p> : null}
    </article>
  );
}

function FlowerMark() {
  return (
    <svg className="mark-icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8.2" cy="11" r="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="15.8" cy="11" r="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="13.2" r="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 15.2v5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function CameraMark() {
  return (
    <svg className="mark-icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 8.5 9.2 6h5.6L16 8.5H19a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="13" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function NoteMark() {
  return (
    <svg className="mark-icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4h8l4 4v12H7z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M15 4v4h4M9 12h6M9 16h4" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

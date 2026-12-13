import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listPeople, listVisits } from "@/lib/records";
import type { Person, Visit } from "@/lib/types";
import { formatDayParts, taskItems } from "@/ui/format";
import { currentSession } from "@/ui/session";

export const metadata: Metadata = { title: "Your people" };
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function planName(visit: Visit): string {
  if (visit.cadence === "weekly") return "Weekly";
  if (visit.cadence === "monthly") return "Monthly";
  if (visit.occasion) return visit.occasion;
  return "A named day";
}

function visitTitle(visit: Visit): string {
  if (visit.cadence === "special_occasion" && visit.occasion) return visit.occasion;
  if (visit.cadence === "weekly") return "Weekly clean";
  if (visit.cadence === "monthly") return "Monthly visit";
  if (visit.tasks.flowers) return "Flowers";
  if (visit.tasks.photo) return "A photograph";
  return "A visit";
}

const VISIT_PHOTO: Record<string, string> = {
  "12121212-1212-4121-8121-121212121212": "/dusk-plot.jpg",
  "13131313-1313-4131-8131-131313131313": "/dusk-plot-flowers.jpg",
  "14141414-1414-4141-8141-141414141414": "/dusk-plot-close.jpg",
};

function visitPhoto(visit: Visit): string {
  return VISIT_PHOTO[visit.id] ?? "/dusk-plot.jpg";
}

function visitDetail(visit: Visit): string {
  if (visit.status === "done" && visit.caretakerNote) return visit.caretakerNote;
  const tasks = taskItems(visit);
  if (tasks.length > 0) return tasks.join(". ") + ".";
  return "A visit.";
}

function shortDay(iso: string): string {
  const parts = formatDayParts(iso);
  return `${parts.month.slice(0, 3)} ${parts.day}, ${parts.year}`;
}

function soonestOpen(personId: string, visits: Visit[]): string {
  const open = visits.filter((visit) => visit.person.id === personId && visit.status !== "done");
  return open[0]?.visitOn ?? "9999-99-99";
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await currentSession();
  if (!session?.account.family) redirect("/login");
  const family = session.account.family;
  const [people, visits] = await Promise.all([listPeople(family.id), listVisits({ familyId: family.id })]);
  const ordered = [...people].sort((a, b) => soonestOpen(a.id, visits).localeCompare(soonestOpen(b.id, visits)));
  const query = await searchParams;
  const requested = Array.isArray(query.person) ? query.person[0] : query.person;
  const person = ordered.find((item) => item.id === requested) ?? ordered[0];

  return (
    <div className="page family-home">
      {person ? (
        <Memorial person={person} people={ordered} visits={visits.filter((visit) => visit.person.id === person.id)} />
      ) : (
        <p>
          Add the person you are remembering. A cemetery and a few words are enough to begin.{" "}
          <a href="/account/people/new">Add someone</a>
        </p>
      )}
    </div>
  );
}

function Memorial({ person, people, visits }: { person: Person; people: Person[]; visits: Visit[] }) {
  const open = visits.filter((visit) => visit.status !== "done").sort((a, b) => a.visitOn.localeCompare(b.visitOn));
  const active = open[0];
  const timeline = visits.filter((visit) => visit.status === "done").sort((a, b) => b.visitOn.localeCompare(a.visitOn));
  const ask = `/account/requests/new?person=${person.id}`;

  return (
    <>
      {people.length > 1 ? (
        <nav className="who" aria-label="People">
          {people.map((item) => (
            <a key={item.id} href={item.id === person.id ? "/account" : `/account?person=${item.id}`} aria-current={item.id === person.id ? "true" : undefined}>
              {item.name}
            </a>
          ))}
          <a href="/account/people/new">Add someone</a>
        </nav>
      ) : (
        <p className="hint">
          <a href="/account/people/new">Add someone</a>
        </p>
      )}
      <article className="memorial">
        <h1>{person.name}</h1>
        {person.cemetery ? <p className="cemetery">{person.cemetery}</p> : null}
        <div className="stone-pair">
          <figure>
            <img
              src="/dusk-plot-before.jpg"
              alt="The same stone before the visit, with leaves at the base."
              width={1152}
              height={864}
            />
            <figcaption>Before</figcaption>
          </figure>
          <figure>
            <img
              src="/dusk-plot.jpg"
              alt="The stone after the leaves were cleared."
              width={1152}
              height={864}
            />
            <figcaption className="after">After</figcaption>
          </figure>
        </div>
        {active ? (
          <section className="active-plan" aria-labelledby="plan-title">
            <p className="kicker">Active</p>
            <h2 id="plan-title">{planName(active)}</h2>
            <p>{visitDetail(active)}</p>
          </section>
        ) : (
          <section className="active-plan">
            <p className="kicker">Active</p>
            <h2>No plan yet</h2>
            <p>Ask for a weekly clean, a monthly visit, or a named day.</p>
          </section>
        )}
        <section aria-label="Actions">
          <div className="action-row">
            <a className="action" href={`${ask}&ask=flowers`}>
              <strong>Flowers</strong>
              <span>Ask for a bunch</span>
            </a>
            <a className="action" href={`${ask}&ask=photo`}>
              <strong>A photo</strong>
              <span>After the visit</span>
            </a>
            <a className="action" href={`${ask}&ask=concern`}>
              <strong>A concern</strong>
              <span>Something looks wrong</span>
            </a>
          </div>
        </section>
        <section className="timeline-block" aria-labelledby="visits-title">
          <h2 id="visits-title">Finished</h2>
          {timeline.length === 0 ? <p>Nothing is finished yet.</p> : null}
          <ol className="timeline">
            {timeline.map((visit) => (
              <li key={visit.id}>
                <a href={`/account/visits/${visit.id}`}>
                  <img src={visitPhoto(visit)} alt="" width={120} height={90} />
                  <span className="timeline-copy">
                    <span className="timeline-date">{shortDay(visit.visitOn)}</span>
                    <strong>{visitTitle(visit)}</strong>
                    <span>{visitDetail(visit)}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      </article>
    </>
  );
}

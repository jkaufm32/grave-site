import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StoneCompare } from "@/components/stone-compare";
import { listPeople, listVisits } from "@/lib/records";
import type { Visit } from "@/lib/types";
import { taskItems } from "@/ui/format";
import { currentSession } from "@/ui/session";

export const metadata: Metadata = { title: "Home" };
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function planName(visit: Visit): string {
  if (visit.cadence === "weekly") return "Weekly";
  if (visit.cadence === "monthly") return "Monthly";
  if (visit.cadence === "one_time") return "One time";
  return visit.occasion?.trim() || "A named day";
}

function planLine(visit: Visit): string {
  if (visit.cadence === "weekly") return "A standing clean.";
  if (visit.cadence === "monthly") return "Flowers, or a look.";
  if (visit.cadence === "special_occasion") return "A day the family keeps.";
  return "One visit.";
}

function visitTitle(visit: Visit): string {
  if (visit.cadence === "weekly") return "Weekly clean";
  if (visit.cadence === "monthly") return "Monthly visit";
  if (visit.occasion) return visit.occasion;
  if (visit.tasks.flowers) return "Flowers";
  if (visit.tasks.photo) return "A photograph";
  return "A visit";
}

const PAST_PHOTOS: Record<string, string> = {
  "c1111111-1111-4111-8111-111111111111": "/visit-clean.jpg",
  "c2222222-2222-4222-8222-222222222222": "/visit-flowers.jpg",
  "c3333333-3333-4333-8333-333333333333": "/visit-close.jpg",
};

function visitPhoto(id: string): string {
  return PAST_PHOTOS[id] ?? "/visit-clean.jpg";
}

function formatWhen(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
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
  const open = visits.filter((visit) => visit.status !== "done").sort((a, b) => a.visitOn.localeCompare(b.visitOn));
  const featured = people.find((person) => person.id === open[0]?.person.id) ?? people[0];
  const mine = featured ? visits.filter((visit) => visit.person.id === featured.id) : [];
  const timeline = mine.filter((visit) => visit.status === "done").sort((a, b) => b.visitOn.localeCompare(a.visitOn));
  const plan = open.find((visit) => visit.person.id === featured?.id) ?? open[0] ?? null;
  const others = people.filter((person) => person.id !== featured?.id);

  return (
    <div className="page memorial-home">
      {people.length === 0 || !featured ? (
        <div className="memorial">
          <h1>Your people</h1>
          <p>Add the person you are remembering. A cemetery and a few words are enough to begin.</p>
          <a className="button" href="/account/people/new">
            Add someone
          </a>
        </div>
      ) : (
        <>
          <article className="memorial">
            <p className="label">{family.name}</p>
            <h1 className="name">{featured.name}</h1>
            <p className="cemetery">{featured.cemetery || "Cemetery not set"}</p>
            {featured.plotNotes ? <p className="plot-notes">{featured.plotNotes}</p> : null}
            <hr className="brass" />
            <StoneCompare before="/hearthstone-leaves.jpg" after="/hearthstone-garden.jpg" />
            <p className="compare-note">Before the visit, and after.</p>
          </article>

          {plan ? (
            <section className="plan" id="plan" aria-labelledby="plan-title">
              <p className="label" id="plan-title">
                Active plan
              </p>
              <h2>{planName(plan)}</h2>
              <p>
                {planLine(plan)} Next is {formatWhen(plan.visitOn)}.
              </p>
            </section>
          ) : (
            <section className="plan" id="plan">
              <p className="label">Active plan</p>
              <p>No visit is waiting.</p>
            </section>
          )}

          <section className="quick" aria-labelledby="actions-title">
            <h2 className="label" id="actions-title">
              Actions
            </h2>
            <div className="action-row">
              <a href={`/account/requests/new?person=${featured.id}&ask=flowers`}>
                <ActionIcon kind="flowers" />
                <span>Flowers</span>
                <small>Set them on a visit</small>
              </a>
              <a href={`/account/requests/new?person=${featured.id}&ask=photo`}>
                <ActionIcon kind="photo" />
                <span>A photo</span>
                <small>Ask for one after the work</small>
              </a>
              <a href={`/account/requests/new?person=${featured.id}&ask=concern`}>
                <ActionIcon kind="concern" />
                <span>A concern</span>
                <small>Tell the caretaker</small>
              </a>
            </div>
          </section>

          <section className="record" aria-labelledby="past-title">
            <h2 className="label" id="past-title">
              Past visits
            </h2>
            {timeline.length === 0 ? <p className="quiet">Nothing is finished yet.</p> : null}
            <ol className="timeline">
              {timeline.map((visit) => {
                const tasks = taskItems(visit);
                const detail = visit.caretakerNote || (tasks.length > 0 ? `${tasks.join(". ")}.` : "A visit.");
                return (
                  <li key={visit.id}>
                    <a href={`/account/visits/${visit.id}`}>
                      <img src={visitPhoto(visit.id)} alt="" width={96} height={96} />
                      <span className="timeline-copy">
                        <time dateTime={visit.visitOn}>{formatWhen(visit.visitOn)}</time>
                        <strong>{visitTitle(visit)}</strong>
                        <span>{detail}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>

          {others.length > 0 ? (
            <p className="also">
              {others.map((person) => (
                <a key={person.id} href={`/account/people/${person.id}`}>
                  {person.name}
                </a>
              ))}
              <a href="/account/people/new">Add someone</a>
            </p>
          ) : (
            <p className="also">
              <a href="/account/people/new">Add someone</a>
            </p>
          )}
        </>
      )}
    </div>
  );
}

function ActionIcon({ kind }: { kind: "flowers" | "photo" | "concern" }) {
  if (kind === "flowers") {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="7.5" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="8.4" cy="10" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="15.6" cy="10" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="11.6" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 13.6v6.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  if (kind === "photo") {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 8.5h3l1.4-2h7.2L17 8.5h3V19H4V8.5Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="13.5" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4.5h8l4 4V19.5H6v-15Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M14 4.5V9h4.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

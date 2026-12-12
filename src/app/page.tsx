import type { Metadata } from "next";
import { DemoSignIn } from "@/components/demo-sign-in";
import { DEMO_CARETAKER, DEMO_FAMILY, DEMO_PEOPLE } from "@/lib/demo";

export const metadata: Metadata = {
  title: { absolute: "Tend — grave tending between visits" },
};

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <svg className="mark" width="72" height="48" viewBox="0 0 72 48" aria-hidden="true">
          <path d="M10 40 V22 C10 8 62 8 62 22 V40" fill="none" stroke="currentColor" strokeWidth="1.25" />
          <path d="M4 40 H68" fill="none" stroke="currentColor" strokeWidth="1.25" />
        </svg>
        <h1>Grave tending, between visits.</h1>
        <hr className="rule" />
        <p className="lede">
          The family cannot stand at the stone every week. Leaves still settle in the lettering, and a birthday still
          arrives. Tend is the arrangement with a caretaker who already walks that ground: he cleans and sets the grave
          on a schedule, or on a day you name.
        </p>
        <div className="actions">
          <a className="button" href="/login">
            See the sample week
          </a>
          <a className="button secondary" href="/signup">
            Create an account
          </a>
        </div>
      </section>

      <section className="band" aria-labelledby="ways-title">
        <h2 id="ways-title">How often</h2>
        <div className="ways">
          <article>
            <p className="kicker weekly">Weekly</p>
            <h3>A standing clean</h3>
            <p>The stone is cleared of leaves and grit on a day you choose. Ask for a photograph when the work is finished.</p>
          </article>
          <article>
            <p className="kicker monthly">Monthly</p>
            <h3>Flowers, or a look</h3>
            <p>A small bunch of flowers, a flag, or a check that the plot is in order. You pick the day of the month.</p>
          </article>
          <article>
            <p className="kicker occasion">Occasion</p>
            <h3>A particular day</h3>
            <p>A birthday, an anniversary, a holiday, Memorial Day, or another date the family keeps.</p>
          </article>
        </div>
      </section>

      <section className="band" aria-labelledby="tasks-title">
        <h2 id="tasks-title">What a visit can include</h2>
        <ul className="plain-list">
          <li>Clean the stone</li>
          <li>Flowers</li>
          <li>A flag</li>
          <li>A photograph after the visit</li>
          <li>A short note left at the grave</li>
        </ul>
      </section>

      <section className="band" aria-labelledby="record-title">
        <h2 id="record-title">The record of a visit</h2>
        <ol className="steps">
          <li>
            <strong>Requested.</strong> You say who the visit is for, and what should be done.
          </li>
          <li>
            <strong>Scheduled.</strong> The caretaker puts that day on his list.
          </li>
          <li>
            <strong>Done.</strong> He leaves a note for the family. The photograph is part of the visit when you asked for one.
          </li>
        </ol>
      </section>

      <section className="demo-panel" aria-labelledby="demo-title">
        <p className="kicker">Sample week</p>
        <h2 id="demo-title">Look through the work</h2>
        <p className="remembered-names">
          {DEMO_PEOPLE.map((person) => (
            <span key={person.id}>{person.name}</span>
          ))}
        </p>
        <p>
          {DEMO_FAMILY.name} remembers {DEMO_PEOPLE.map((person) => person.name).join(" and ")}. The week has a weekly
          clean, a monthly visit with flowers, and a birthday still ahead. These people are fiction.
        </p>
        <p>
          Family: <strong>{DEMO_FAMILY.email}</strong>. Caretaker: <strong>{DEMO_CARETAKER.email}</strong>.
        </p>
        <DemoSignIn />
        <p className="fine">Try the demo opens the family home. The other button opens the caretaker&apos;s list.</p>
      </section>
    </>
  );
}

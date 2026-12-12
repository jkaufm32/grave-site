import type { Metadata } from "next";
import { DemoSignIn } from "@/components/demo-sign-in";
import { DEMO_CARETAKER, DEMO_FAMILY } from "@/lib/demo";

export const metadata: Metadata = {
  title: { absolute: "Tend — grave tending between visits" },
};

const remembered = [
  {
    name: "Evelyn Hart",
    line: "She kept the garden gate painted blue and saved the last slice of pie.",
  },
  {
    name: "Arthur Hart",
    line: "He walked the long way home so he could pass the river.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="yard">
      <p className="label">Hearthstone Memorial Gardens</p>
      <ul className="inscriptions">
        {remembered.map((person) => (
          <li key={person.name}>
            <p className="name display">{person.name}</p>
            <p className="remembrance">{person.line}</p>
          </li>
        ))}
      </ul>

      <hr className="brass" />

      <h1>Grave tending, between visits.</h1>
      <p className="lede">
        The family cannot stand at the stone every week. Leaves still settle in the lettering, and a birthday still
        arrives. Tend is the arrangement with a caretaker who already walks that ground: he cleans and sets the grave
        on a schedule, or on a day you name.
      </p>

      <div className="way-in">
        <p className="label">Sample week</p>
        <DemoSignIn />
        <p className="fine">
          The week has a weekly clean, a monthly visit with flowers, and a birthday still ahead. Try the demo opens
          the family home. The other button opens the caretaker&apos;s list. These people are fiction.
        </p>
        <p className="fine">
          Family: <strong>{DEMO_FAMILY.email}</strong>. Caretaker: <strong>{DEMO_CARETAKER.email}</strong>.{" "}
          <a href="/signup">Create an account</a>
        </p>
      </div>

      <section className="band" aria-labelledby="ways-title">
        <h2 className="label" id="ways-title">
          How often
        </h2>
        <div className="register">
          <div>
            <h3>Weekly</h3>
            <p>
              A standing clean. The stone is cleared of leaves and grit on a day you choose. Ask for a photograph when
              the work is finished.
            </p>
          </div>
          <div>
            <h3>Monthly</h3>
            <p>
              Flowers, or a look. A small bunch of flowers, a flag, or a check that the plot is in order. You pick the
              day of the month.
            </p>
          </div>
          <div>
            <h3>Occasion</h3>
            <p>A particular day. A birthday, an anniversary, a holiday, Memorial Day, or another date the family keeps.</p>
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="tasks-title">
        <h2 className="label" id="tasks-title">
          What a visit can include
        </h2>
        <ul className="plain">
          <li>Clean the stone</li>
          <li>Flowers</li>
          <li>A flag</li>
          <li>A photograph after the visit</li>
          <li>A short note left at the grave</li>
        </ul>
      </section>

      <section className="band" aria-labelledby="record-title">
        <h2 className="label" id="record-title">
          The record of a visit
        </h2>
        <ol className="register">
          <li>
            <h3>Requested</h3>
            <p>You say who the visit is for, and what should be done.</p>
          </li>
          <li>
            <h3>Scheduled</h3>
            <p>The caretaker puts that day on his list.</p>
          </li>
          <li>
            <h3>Done</h3>
            <p>He leaves a note for the family. The photograph is part of the visit when you asked for one.</p>
          </li>
        </ol>
      </section>
    </div>
  );
}

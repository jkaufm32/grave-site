import type { Metadata } from "next";
import { DemoSignIn } from "@/components/demo-sign-in";
import { Sprig } from "@/components/sprig";
import { DEMO_CARETAKER, DEMO_FAMILY } from "@/lib/demo";
import { formatDay, todayISO } from "@/ui/format";

export const metadata: Metadata = {
  title: { absolute: "Tend — grave tending between visits" },
};

export default function HomePage() {
  return (
    <article className="letter">
      <Sprig />
      <p className="dateline">{formatDay(todayISO())}</p>
      <h1>
        Grave tending,
        <br />
        between visits.
      </h1>
      <hr className="rule" />
      <p className="sentence">The family cannot stand at the stone every week.</p>
      <DemoSignIn />
      <p className="fine">
        Try the demo opens the family home. The other button opens the caretaker&apos;s list.{" "}
        <a href="/signup">Create an account</a>
      </p>

      <div className="opening">
        <p>
          Leaves still settle in the lettering, and a birthday still arrives. Tend is the arrangement with a caretaker
          who already walks that ground: he cleans and sets the grave on a schedule, or on a day you name.
        </p>
      </div>

      <section className="letter-section" aria-labelledby="ways-title">
        <h2 id="ways-title">How often</h2>
        <hr className="rule long" />
        <p>
          <em className="kind">Weekly.</em> The stone is cleared of leaves and grit on a day you choose. Ask for a
          photograph when the work is finished.
        </p>
        <p>
          <em className="kind">Monthly.</em> A small bunch of flowers, a flag, or a check that the plot is in order. You
          pick the day of the month.
        </p>
        <p>
          <em className="kind">Occasion.</em> A birthday, an anniversary, a holiday, Memorial Day, or another date the
          family keeps.
        </p>
      </section>

      <section className="letter-section" aria-labelledby="tasks-title">
        <h2 id="tasks-title">What a visit can include</h2>
        <hr className="rule long" />
        <p>Clean the stone. Flowers. A flag. A photograph after the visit. A short note left at the grave.</p>
      </section>

      <section className="letter-section" aria-labelledby="record-title">
        <h2 id="record-title">The record of a visit</h2>
        <hr className="rule long" />
        <p>
          <em className="kind">Requested.</em> You say who the visit is for, and what should be done.
        </p>
        <p>
          <em className="kind">Scheduled.</em> The caretaker puts that day on his list.
        </p>
        <p>
          <em className="kind">Done.</em> He leaves a note for the family. The photograph is part of the visit when you
          asked for one.
        </p>
      </section>

      <section className="letter-section" aria-labelledby="demo-title">
        <h2 id="demo-title">Look through the work</h2>
        <hr className="rule long" />
        <p className="sentence">
          {DEMO_FAMILY.name} remembers Evelyn Hart and Arthur Hart. These people are fiction.
        </p>
        <p>
          The week has a weekly clean, a monthly visit with flowers, and a birthday still ahead. Family:{" "}
          <strong>{DEMO_FAMILY.email}</strong>. Caretaker: <strong>{DEMO_CARETAKER.email}</strong>.
        </p>
      </section>
    </article>
  );
}

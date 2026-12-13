import type { Metadata } from "next";
import { DemoSignIn } from "@/components/demo-sign-in";
import { DEMO_CARETAKER, DEMO_FAMILY } from "@/lib/demo";
import { formatDay, todayISO } from "@/ui/format";

export const metadata: Metadata = {
  title: { absolute: "Tend — grave tending between visits" },
};

export default function HomePage() {
  return (
    <article className="letter">
      <figure className="plot">
        <img
          src="/stone.jpg"
          alt="A low granite marker in the grass. The name Charles Anson Bond is cut into the face."
          width={1280}
          height={892}
        />
        <figcaption>
          Photograph by{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Charles_Anson_Bond_headstone_-_Green_Lawn_Cemetery_(44412285525).jpg">
            Tim Evanson
          </a>
          ,{" "}
          <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>.
        </figcaption>
      </figure>
      <p className="dateline">{formatDay(todayISO())}</p>
      <h1 className="rhythms">
        <span className="rhythm">Weekly</span>
        <span className="work">The stone cleared of leaves, on a day you choose.</span>
        <span className="rhythm">Monthly</span>
        <span className="work">Flowers, or a look, on a day of the month.</span>
        <span className="rhythm">A birthday</span>
        <span className="work">A day the family already keeps.</span>
      </h1>
      <hr className="rule" />
      <p className="sentence">The family cannot stand at the stone every week.</p>
      <p className="step">The name on the stone is enough. A photograph comes back when the visit is done.</p>
      <DemoSignIn />
      <p className="fine">
        Try the demo opens the family home. The other button opens the caretaker&apos;s list.{" "}
        <a href="/signup">Create an account</a>
      </p>
      <section className="letter-section" aria-labelledby="demo-title">
        <h2 id="demo-title">The sample week</h2>
        <p>
          {DEMO_FAMILY.name} remembers Evelyn Hart and Arthur Hart. These people are fiction. A weekly clean, monthly
          flowers, and a birthday still ahead. Family: <strong>{DEMO_FAMILY.email}</strong>. Caretaker:{" "}
          <strong>{DEMO_CARETAKER.email}</strong>.
        </p>
      </section>
    </article>
  );
}

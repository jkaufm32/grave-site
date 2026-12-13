import type { Metadata } from "next";
import { DemoSignIn } from "@/components/demo-sign-in";
import { DEMO_CARETAKER, DEMO_FAMILY } from "@/lib/demo";

export const metadata: Metadata = {
  title: { absolute: "Tend — grave tending between visits" },
};

export default function HomePage() {
  return (
    <div className="yard">
      <div className="opening">
        <div className="names">
          <p className="label">Hearthstone Memorial Gardens</p>
          <h1 className="name display">Evelyn Hart</h1>
          <p className="name display">Arthur Hart</p>
        </div>
        <figure className="plot">
          <img
            src="/hearthstone-garden.jpg"
            alt="A plain limestone marker in clipped boxwood, late in the day."
            width={1152}
            height={864}
          />
          <figcaption>Hearthstone, late in the day.</figcaption>
        </figure>
        <div className="step">
          <hr className="brass" />
          <p className="spoken">She kept the garden gate painted blue and saved the last slice of pie.</p>
          <p className="lede">
            The name on the stone is enough. Say how often, and the day. A photograph comes back when the visit is
            done.
          </p>
          <div className="way-in">
            <DemoSignIn />
            <p className="fine">
              Try the demo opens the family home. The other button opens the caretaker&apos;s list. These people are
              fiction.
            </p>
            <p className="fine">
              Family: <strong>{DEMO_FAMILY.email}</strong>. Caretaker: <strong>{DEMO_CARETAKER.email}</strong>.{" "}
              <a href="/signup">Create an account</a>
            </p>
          </div>
        </div>
      </div>

      <section className="rhythms" aria-label="How often">
        <article>
          <h2>Weekly</h2>
          <p>The stone is cleared of leaves and grit on a day you choose.</p>
        </article>
        <article>
          <h2>Monthly</h2>
          <p>Flowers, or a look at the plot, on a day of the month.</p>
        </article>
        <article>
          <h2>Evelyn&apos;s birthday</h2>
          <p>December 28. Flowers, a photograph, and a note left at the grave.</p>
        </article>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import { DemoSignIn } from "@/components/demo-sign-in";

export const metadata: Metadata = {
  title: { absolute: "Tend — grave tending between visits" },
};

export default function HomePage() {
  return (
    <div className="door">
      <figure className="plot">
        <img
          src="/dusk-plot.jpg"
          alt="A low granite marker in dark grass, with a yew hedge behind it at dusk."
          width={1200}
          height={900}
        />
      </figure>
      <div className="door-main">
        <div className="rhythms">
          <article>
            <h2>Weekly</h2>
            <p>The stone is cleared of leaves on a day you choose.</p>
          </article>
          <article>
            <h2>Monthly</h2>
            <p>Flowers, a flag, or a look, on a day of the month.</p>
          </article>
          <article>
            <h2>A named day</h2>
            <p>A birthday, an anniversary, a holiday, or another date the family keeps.</p>
          </article>
        </div>
        <h1 className="spoken">The family cannot stand at the stone every week.</h1>
        <p className="step">The name on the stone is enough. A photograph comes back when the work is done.</p>
        <DemoSignIn />
        <p className="fine">Try the demo opens the family home. The other button opens the caretaker&apos;s list.</p>
        <p className="hint">
          <a href="/signup">Create an account</a>
        </p>
      </div>
    </div>
  );
}

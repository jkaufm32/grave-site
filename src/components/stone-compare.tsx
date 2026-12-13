"use client";

import { useState } from "react";

export function StoneCompare() {
  const [after, setAfter] = useState(true);
  return (
    <div className="stone-compare">
      <img
        src={after ? "/dusk-plot.jpg" : "/dusk-plot-before.jpg"}
        alt={after ? "The stone after the leaves were cleared." : "The same stone before the visit, with leaves at the base."}
        width={1200}
        height={900}
      />
      <div className="stone-toggle" role="group" aria-label="Before and after the visit">
        <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>
          Before
        </button>
        <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>
          After
        </button>
      </div>
    </div>
  );
}

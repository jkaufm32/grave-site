"use client";

import { useState } from "react";

export function StoneCompare() {
  const [after, setAfter] = useState(false);
  return (
    <div className="compare">
      <img
        src={after ? "/stone-after.jpg" : "/stone-before.jpg"}
        alt={after ? "The same unmarked stone after the grass and leaves were cleared." : "An unmarked stone with leaves still on the face."}
        width={1280}
        height={720}
      />
      <div className="compare-toggle" role="group" aria-label="Before and after the tending">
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

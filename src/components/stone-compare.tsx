"use client";

import { useState } from "react";

export function StoneCompare({ before, after }: { before: string; after: string }) {
  const [shown, setShown] = useState<"before" | "after">("after");
  const src = shown === "before" ? before : after;
  const label = shown === "before" ? "Before the stone was tended." : "After the stone was tended.";

  return (
    <div className="compare">
      <img src={src} alt={label} width={1152} height={864} />
      <div className="compare-toggle" role="group" aria-label="Before and after">
        <button type="button" aria-pressed={shown === "before"} onClick={() => setShown("before")}>
          Before
        </button>
        <button type="button" aria-pressed={shown === "after"} onClick={() => setShown("after")}>
          After
        </button>
      </div>
    </div>
  );
}

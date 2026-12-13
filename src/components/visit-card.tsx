import type { Visit } from "@/lib/types";
import { formatDay, visitSentence } from "@/ui/format";

export function VisitCard({ visit, href, showFamily = false }: { visit: Visit; href: string; showFamily?: boolean }) {
  return (
    <a className="note" href={href}>
      <p className="dateline">{formatDay(visit.visitOn)}</p>
      <h3>{visit.person.name}</h3>
      <hr className="rule" />
      <p className="sentence">{visitSentence(visit, showFamily)}</p>
    </a>
  );
}

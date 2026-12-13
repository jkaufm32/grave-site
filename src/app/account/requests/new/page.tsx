import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listPeople } from "@/lib/records";
import { RequestForm } from "@/components/request-form";
import { currentSession } from "@/ui/session";

export const metadata: Metadata = { title: "Request a visit" };
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function NewRequestPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await currentSession();
  if (!session?.account.family) redirect("/login");
  const people = await listPeople(session.account.family.id);
  const query = await searchParams;
  const requested = Array.isArray(query.person) ? query.person[0] : query.person;
  const selected = people.some((person) => person.id === requested) ? (requested as string) : (people[0]?.id ?? "");
  const askRaw = Array.isArray(query.ask) ? query.ask[0] : query.ask;
  const ask = askRaw === "flowers" || askRaw === "photo" || askRaw === "concern" ? askRaw : "";

  return (
    <div className="page narrow">
      <h1>Request a visit</h1>
      <p>Say who it is for, how often, and what should be done. It starts as requested.</p>
      {people.length === 0 ? (
        <p>
          Add a person first. <a href="/account/people/new">Add someone</a>
        </p>
      ) : (
        <RequestForm people={people.map((person) => ({ id: person.id, name: person.name }))} selectedId={selected} ask={ask} />
      )}
    </div>
  );
}

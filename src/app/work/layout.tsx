import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { currentSession } from "@/ui/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function WorkLayout({ children }: { children: ReactNode }) {
  const session = await currentSession();
  if (!session) redirect("/login");
  if (session.account.role !== "caretaker") redirect("/account");
  return children;
}

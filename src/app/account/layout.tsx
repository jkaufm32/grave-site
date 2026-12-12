import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { currentSession } from "@/ui/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const session = await currentSession();
  if (!session) redirect("/login");
  if (session.account.role !== "family" || !session.account.family) redirect("/work");
  return children;
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile-form";
import { SignOut } from "@/components/sign-out";
import { currentSession } from "@/ui/session";

export const metadata: Metadata = { title: "Profile" };
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await currentSession();
  if (!session?.account.family) redirect("/login");
  return (
    <div className="page narrow">
      <h1>Your profile</h1>
      <p>The name, phone, and connection the caretaker sees with a visit. Sign-in stays on {session.account.email}.</p>
      <ProfileForm profile={session.account.family} />
      <p className="hint">
        <SignOut />
      </p>
    </div>
  );
}

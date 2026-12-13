import type { Metadata } from "next";
import { DemoSignIn } from "@/components/demo-sign-in";
import { LoginForm } from "@/components/login-form";
import { Sprig } from "@/components/sprig";
import { DEMO_CARETAKER, DEMO_FAMILY } from "@/lib/demo";
import { formatDay, todayISO } from "@/ui/format";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <article className="letter">
      <Sprig />
      <p className="dateline">{formatDay(todayISO())}</p>
      <h1>Sign in</h1>
      <hr className="rule" />
      <p className="sentence">A family account, or the sample week.</p>
      <LoginForm />
      <section className="letter-section" aria-labelledby="demo-title">
        <h2 id="demo-title">Look through the work</h2>
        <hr className="rule long" />
        <p className="sentence">
          {DEMO_FAMILY.name} and {DEMO_CARETAKER.name} share one fictional week.
        </p>
        <p>
          Evelyn Hart and Arthur Hart, a weekly clean, monthly flowers, and a birthday. These people are fiction.{" "}
          <strong>{DEMO_FAMILY.email}</strong> and <strong>{DEMO_CARETAKER.email}</strong>.
        </p>
        <DemoSignIn />
        <p className="fine">The buttons sign you in.</p>
      </section>
    </article>
  );
}

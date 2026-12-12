import type { Metadata } from "next";
import { DemoSignIn } from "@/components/demo-sign-in";
import { LoginForm } from "@/components/login-form";
import { DEMO_CARETAKER, DEMO_FAMILY, DEMO_PASSWORD } from "@/lib/demo";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="page narrow">
      <h1>Sign in</h1>
      <LoginForm />
      <section className="demo-panel" aria-labelledby="demo-title">
        <p className="kicker">Sample week</p>
        <h2 id="demo-title">Look through the work</h2>
        <p>
          {DEMO_FAMILY.name} is the family. {DEMO_CARETAKER.name} keeps the list. Evelyn Hart and Arthur Hart, a weekly
          clean, monthly flowers, and a birthday. These people are fiction.
        </p>
        <p>
          <strong>{DEMO_FAMILY.email}</strong> and <strong>{DEMO_CARETAKER.email}</strong>, password{" "}
          <strong>{DEMO_PASSWORD}</strong>.
        </p>
        <DemoSignIn />
        <p className="fine">The buttons sign you in. You do not have to type the password.</p>
      </section>
    </div>
  );
}

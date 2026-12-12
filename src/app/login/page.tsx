import type { Metadata } from "next";
import { DemoSignIn } from "@/components/demo-sign-in";
import { LoginForm } from "@/components/login-form";
import { DEMO_CARETAKER, DEMO_FAMILY, DEMO_PEOPLE } from "@/lib/demo";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="page sign-in">
      <div>
        <h1>Sign in</h1>
        <LoginForm />
      </div>
      <section className="demo-panel" aria-labelledby="demo-title">
        <p className="kicker">Sample week</p>
        <h2 id="demo-title">Look through the work</h2>
        <p className="remembered-names">
          {DEMO_PEOPLE.map((person) => (
            <span key={person.id}>{person.name}</span>
          ))}
        </p>
        <p>
          {DEMO_FAMILY.name} is the family. {DEMO_CARETAKER.name} keeps the list.{" "}
          {DEMO_PEOPLE.map((person) => person.name).join(" and ")}, a weekly clean, monthly flowers, and a birthday.
          These people are fiction.
        </p>
        <p>
          <strong>{DEMO_FAMILY.email}</strong> and <strong>{DEMO_CARETAKER.email}</strong>.
        </p>
        <DemoSignIn />
        <p className="fine">The buttons sign you in.</p>
      </section>
    </div>
  );
}

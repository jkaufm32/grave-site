import type { Metadata } from "next";
import { SignupForm } from "@/components/signup-form";

export const metadata: Metadata = { title: "Create an account" };

export default function SignupPage() {
  return (
    <div className="page narrow">
      <h1>Create an account</h1>
      <p>For a family arranging visits. The sample caretaker already has a sign-in on the home page.</p>
      <SignupForm />
      <p className="hint">
        Already have an account? <a href="/login">Sign in</a>
      </p>
    </div>
  );
}

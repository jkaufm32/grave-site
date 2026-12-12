import type { Metadata } from "next";
import { PersonForm } from "@/components/person-form";

export const metadata: Metadata = { title: "Add someone" };

export default function NewPersonPage() {
  return (
    <div className="page narrow">
      <h1>Add someone</h1>
      <p>The person this account is remembering.</p>
      <PersonForm />
    </div>
  );
}

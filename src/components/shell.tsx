import type { ReactNode } from "react";
import type { Account } from "@/lib/types";
import { FamilyTabs } from "@/components/family-tabs";
import { SignOut } from "@/components/sign-out";

export function Shell({ children, account }: { children: ReactNode; account: Account | null }) {
  const family = account?.role === "family";
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className={family ? "wrap with-tabs" : "wrap"}>
        <header className="site-header">
          <a className="wordmark" href={family ? "/account" : "/"}>
            Tend
          </a>
          {account?.role === "caretaker" ? (
            <nav className="nav" aria-label="Caretaker">
              <p className="signed-in">{account.name}</p>
              <a href="/work">Work list</a>
              <SignOut />
            </nav>
          ) : null}
          {account == null ? (
            <nav className="nav" aria-label="Account">
              <a href="/login">Sign in</a>
            </nav>
          ) : null}
        </header>
        <main id="content">{children}</main>
        {family ? <FamilyTabs /> : (
          <footer className="site-footer">
            <p>Tend keeps the people, the visits, and the notes for the families who use it.</p>
          </footer>
        )}
      </div>
    </>
  );
}

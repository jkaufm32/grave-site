import type { ReactNode } from "react";
import type { Account } from "@/lib/types";
import { SignOut } from "@/components/sign-out";
import { FamilyTabs } from "@/components/family-tabs";
import { Sprig } from "@/components/sprig";

export function Shell({ children, account }: { children: ReactNode; account: Account | null }) {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className={account?.role === "family" ? "wrap has-tabs" : "wrap"}>
        <header className="site-header">
          <a className="wordmark" href="/">
            <Sprig />
            <span>Tend</span>
          </a>
          {account?.role === "family" ? (
            <nav className="nav" aria-label="Family">
              <p className="signed-in desktop-only">{account.family?.name || account.name}</p>
              <a className="desktop-only" href="/account">People</a>
              <a className="desktop-only" href="/account/profile">Profile</a>
              <SignOut />
            </nav>
          ) : null}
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
        <footer className="site-footer">
          <p>Tend keeps the people, the visits, and the notes for the families who use it.</p>
        </footer>
        {account?.role === "family" ? <FamilyTabs /> : null}
      </div>
    </>
  );
}

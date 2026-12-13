"use client";

import { usePathname } from "next/navigation";

function IconHome() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function IconPlans() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="4" width="14" height="16" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 9h8M8 13h8M8 17h5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function IconAccount() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="9" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6 19.2c1.2-2.4 3.2-3.6 6-3.6s4.8 1.2 6 3.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function FamilyTabs() {
  const path = usePathname();
  const home = path === "/account";
  const plans = path.startsWith("/account/requests") || path.startsWith("/account/visits");
  const account = path.startsWith("/account/profile") || path.startsWith("/account/people");
  return (
    <nav className="tabbar" aria-label="Family">
      <a href="/account" aria-current={home ? "page" : undefined}>
        <IconHome />
        Home
      </a>
      <a href="/account#plans" aria-current={plans ? "page" : undefined}>
        <IconPlans />
        Plans
      </a>
      <a href="/account/profile" aria-current={account ? "page" : undefined}>
        <IconAccount />
        Account
      </a>
    </nav>
  );
}

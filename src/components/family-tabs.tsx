"use client";

import { usePathname } from "next/navigation";

const tabs = [
  { href: "/account", label: "Home", match: (path: string) => path === "/account" },
  {
    href: "/account/requests/new",
    label: "Plans",
    match: (path: string) => path.startsWith("/account/requests") || path.startsWith("/account/visits"),
  },
  {
    href: "/account/profile",
    label: "Account",
    match: (path: string) => path.startsWith("/account/profile") || path.startsWith("/account/people"),
  },
];

export function FamilyTabs() {
  const path = usePathname();
  return (
    <nav className="tab-bar" aria-label="Family">
      {tabs.map((tab) => (
        <a key={tab.href} href={tab.href} aria-current={tab.match(path) ? "page" : undefined}>
          {tab.label}
        </a>
      ))}
    </nav>
  );
}

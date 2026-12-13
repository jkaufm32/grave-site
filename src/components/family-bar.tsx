"use client";

import { usePathname } from "next/navigation";

const items = [
  { href: "/account", label: "Home", match: (path: string) => path === "/account" },
  { href: "/account#plan", label: "Plans", match: (path: string) => path.startsWith("/account/requests") },
  { href: "/account/profile", label: "Account", match: (path: string) => path.startsWith("/account/profile") },
] as const;

export function FamilyBar() {
  const path = usePathname();

  return (
    <nav className="family-bar" aria-label="Family">
      {items.map((item) => (
        <a key={item.label} href={item.href} aria-current={item.match(path) ? "page" : undefined}>
          <BarIcon name={item.label} />
          {item.label}
        </a>
      ))}
    </nav>
  );
}

function BarIcon({ name }: { name: "Home" | "Plans" | "Account" }) {
  if (name === "Home") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-8.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );
  }
  if (name === "Plans") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 4.5h10v15H7v-15Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9.5 9h5M9.5 12.5h5M9.5 16h3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="9" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6 19.2c1.2-2.4 3.2-3.6 6-3.6s4.8 1.2 6 3.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

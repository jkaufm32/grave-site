import type { ReactNode } from "react";

export const metadata = {
  title: "Tend",
  description: "Accounts and visit requests for families and a caretaker.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f4f0e8", color: "#221e19" }}>{children}</body>
    </html>
  );
}

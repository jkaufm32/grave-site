import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/source-serif-4/latin-400.css";
import "@fontsource/source-serif-4/latin-400-italic.css";
import "@fontsource/source-serif-4/latin-600.css";
import "@fontsource/source-sans-3/latin-400.css";
import "@fontsource/source-sans-3/latin-600.css";
import { Shell } from "@/components/shell";
import { currentSession } from "@/ui/session";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Tend", template: "%s · Tend" },
  description:
    "Grave tending between family visits. A weekly or monthly arrangement, or a day you choose: a birthday, an anniversary, a holiday, Memorial Day.",
};

export const viewport: Viewport = {
  themeColor: "#f4efe6",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = await currentSession();
  return (
    <html lang="en">
      <body>
        <Shell account={session?.account ?? null}>{children}</Shell>
      </body>
    </html>
  );
}

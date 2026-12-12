import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { readAccount, type Session } from "@/lib/auth";

export const currentSession = cache(async (): Promise<Session | null> => {
  const headerList = await headers();
  const request = new Request("https://tend.local/", {
    headers: { cookie: headerList.get("cookie") ?? "" },
  });
  return readAccount(request);
});

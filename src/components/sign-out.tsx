"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { send } from "@/ui/api";

export function SignOut() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <button
      className="text-button"
      type="button"
      disabled={pending}
      onClick={() => {
        setPending(true);
        void send("/api/auth/logout", "POST")
          .then(() => {
            router.push("/");
            router.refresh();
          })
          .catch(() => setPending(false));
      }}
    >
      Sign out
    </button>
  );
}

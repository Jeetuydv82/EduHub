"use client";

import { useSession as useNextAuthSession } from "next-auth/react";
import type { Role } from "@prisma/client";

type SessionUser = {
  id: string;
  role: Role;
  name: string | null;
  email: string;
  image: string | null;
};

export function useSession() {
  const { data: session, status } = useNextAuthSession();

  return {
    session,
    user: session?.user as SessionUser | undefined,
    isAuthenticated: status === "authenticated",
    isLoading: status === "loading",
    isAdmin: (session?.user as SessionUser | undefined)?.role === "ADMIN",
  };
}

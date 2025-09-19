import type { ReactNode } from "react";
import { useAuth } from "@/store/auth";

export default function RoleGuard({ allow, children }: { allow: string[]; children: ReactNode }) {
  const user = useAuth((s) => s.user);
  const roles = user?.roles ?? [];
  const ok = allow.some((r) => roles.includes(r));
  if (!ok) return null; // hide if not allowed
  return <>{children}</>;
}

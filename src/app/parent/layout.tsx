import type { ReactNode } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";

export default function ParentLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard allowedRoles={["parent"]} publicExact={["/parent/register"]}>
      {children}
    </RoleGuard>
  );
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { ParentRegisterWizard } from "@/components/auth/ParentRegisterWizard";

export const metadata: Metadata = {
  title: "تسجيل ولي أمر جديد — مكان",
};

export default function RegisterParentAliasPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F9F7F7]" />}>
      <ParentRegisterWizard />
    </Suspense>
  );
}

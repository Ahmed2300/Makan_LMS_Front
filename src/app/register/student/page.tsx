import { Suspense } from "react";
import type { Metadata } from "next";
import { StudentRegisterWizard } from "@/components/auth/StudentRegisterWizard";

export const metadata: Metadata = {
  title: "تسجيل طالب جديد — مكان",
};

export default function RegisterStudentAliasPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F9F7F7]" />}>
      <StudentRegisterWizard />
    </Suspense>
  );
}

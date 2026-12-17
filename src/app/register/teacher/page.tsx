import { Suspense } from "react";
import type { Metadata } from "next";
import { TeacherRegisterWizard } from "@/components/auth/TeacherRegisterWizard";

export const metadata: Metadata = {
  title: "تسجيل مدرس جديد — مكان",
};

export default function RegisterTeacherAliasPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F9F7F7]" />}>
      <TeacherRegisterWizard />
    </Suspense>
  );
}

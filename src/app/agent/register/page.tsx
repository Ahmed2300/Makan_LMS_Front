import type { Metadata } from "next";
import { AgentRegisterWizard } from "@/components/auth/AgentRegisterWizard";

export const metadata: Metadata = {
  title: "تسجيل حساب وكيل — مكان",
  description:
    "سجّل كوكيل أو أكاديمية في منصة مكان التعليمية لإدارة شبكة المدرسين.",
};

export default function AgentRegisterPage() {
  return <AgentRegisterWizard />;
}

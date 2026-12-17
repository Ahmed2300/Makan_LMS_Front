import type { Metadata } from "next";
import { AgentRegisterWizard } from "@/components/auth/AgentRegisterWizard";

export const metadata: Metadata = {
  title: "تسجيل وكيل تعليمي جديد — مكان",
};

export default function RegisterAgentAliasPage() {
  return <AgentRegisterWizard />;
}

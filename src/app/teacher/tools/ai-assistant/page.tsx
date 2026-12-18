import type { Metadata } from "next";
import { ToolComingSoonView } from "@/components/teacher/tools/ToolStatusGate";

export const metadata: Metadata = {
  title: "مساعد المدرس الشخصي | مكان",
};

export default function AiAssistantPage() {
  return <ToolComingSoonView slug="ai-assistant" />;
}

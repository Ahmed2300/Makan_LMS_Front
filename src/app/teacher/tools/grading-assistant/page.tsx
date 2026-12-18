import type { Metadata } from "next";
import { ToolComingSoonView } from "@/components/teacher/tools/ToolStatusGate";

export const metadata: Metadata = {
  title: "مساعد التصحيح والملاحظات | مكان",
};

export default function GradingAssistantPage() {
  return <ToolComingSoonView slug="grading-assistant" />;
}

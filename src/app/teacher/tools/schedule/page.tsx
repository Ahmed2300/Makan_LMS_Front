import type { Metadata } from "next";
import { ToolComingSoonView } from "@/components/teacher/tools/ToolStatusGate";

export const metadata: Metadata = {
  title: "منظّم المواعيد والتذكير | مكان",
};

export default function SchedulePage() {
  return <ToolComingSoonView slug="schedule" />;
}

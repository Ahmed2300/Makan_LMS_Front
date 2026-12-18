import type { Metadata } from "next";
import { ToolComingSoonView } from "@/components/teacher/tools/ToolStatusGate";

export const metadata: Metadata = {
  title: "لوحة متابعة الطلاب | مكان",
};

export default function StudentTrackerPage() {
  return <ToolComingSoonView slug="student-tracker" />;
}

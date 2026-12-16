import type { Metadata } from "next";
import { WhiteboardClient } from "@/components/teacher/tools/WhiteboardClient";

export const metadata: Metadata = {
  title: "السبورة الذكية للشرح المباشر | مكان",
  description:
    "سبورة مكان التفاعلية للشرح المباشر بملء الشاشة مع دعم العربية ومشاركة الشاشة.",
};

export default function TeacherWhiteboardPage() {
  return <WhiteboardClient />;
}

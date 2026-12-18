import type { Metadata } from "next";
import { LessonPlanClient } from "@/components/teacher/tools/LessonPlanClient";
import { ToolPreviewBanner } from "@/components/teacher/tools/ToolStatusGate";

export const metadata: Metadata = {
  title: "مولّد خطة الحصة السريع | مكان",
};

export default function LessonPlanPage() {
  return (
    <div className="min-w-0">
      <div className="mx-auto max-w-[1160px] px-6 pt-5 lg:px-8">
        <ToolPreviewBanner />
      </div>
      <LessonPlanClient />
    </div>
  );
}

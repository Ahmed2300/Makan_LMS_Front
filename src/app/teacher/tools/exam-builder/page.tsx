import type { Metadata } from "next";
import { ExamBuilderClient } from "@/components/teacher/tools/ExamBuilderClient";
import { ToolPreviewBanner } from "@/components/teacher/tools/ToolStatusGate";

export const metadata: Metadata = {
  title: "مولّد الامتحانات وأوراق العمل | مكان",
};

export default function ExamBuilderPage() {
  return (
    <div className="min-w-0">
      <div className="mx-auto max-w-[1160px] px-6 pt-5 lg:px-8">
        <ToolPreviewBanner />
      </div>
      <ExamBuilderClient />
    </div>
  );
}

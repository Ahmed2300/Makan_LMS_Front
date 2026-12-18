import type { Metadata } from "next";
import { QuizGeneratorClient } from "@/components/teacher/tools/QuizGeneratorClient";
import { ToolPreviewBanner } from "@/components/teacher/tools/ToolStatusGate";

export const metadata: Metadata = {
  title: "مولّد الكويزات والبطاقات | مكان",
};

export default function QuizGeneratorPage() {
  return (
    <div className="min-w-0">
      <div className="mx-auto max-w-[1160px] px-6 pt-5 lg:px-8">
        <ToolPreviewBanner />
      </div>
      <QuizGeneratorClient />
    </div>
  );
}

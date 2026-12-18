import type { Metadata } from "next";
import { LevelAdapterClient } from "@/components/teacher/tools/LevelAdapterClient";
import { ToolPreviewBanner } from "@/components/teacher/tools/ToolStatusGate";

export const metadata: Metadata = {
  title: "مكيّف المستويات (3 نسخ) | مكان",
};

export default function LevelAdapterPage() {
  return (
    <div className="min-w-0">
      <div className="mx-auto max-w-[1160px] px-6 pt-5 lg:px-8">
        <ToolPreviewBanner />
      </div>
      <LevelAdapterClient />
    </div>
  );
}

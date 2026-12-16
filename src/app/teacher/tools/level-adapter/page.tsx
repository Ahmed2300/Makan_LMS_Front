import type { Metadata } from "next";
import { LevelAdapterClient } from "@/components/teacher/tools/LevelAdapterClient";

export const metadata: Metadata = {
  title: "مكيّف المستويات (3 نسخ) | مكان",
  description:
    "تحويل الدرس أو التمرين إلى 3 مستويات: مبسّط، قياسي، وتفكير عليا.",
};

export default function LevelAdapterPage() {
  return <LevelAdapterClient />;
}

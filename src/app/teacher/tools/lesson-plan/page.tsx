import type { Metadata } from "next";
import { LessonPlanClient } from "@/components/teacher/tools/LessonPlanClient";

export const metadata: Metadata = {
  title: "مولّد خطة الحصة السريع | مكان",
  description:
    "خطة حصة جاهزة بالدقائق: مقدمة، نقاط الشرح، سؤال فخ، ونشاط ختامي.",
};

export default function LessonPlanPage() {
  return <LessonPlanClient />;
}

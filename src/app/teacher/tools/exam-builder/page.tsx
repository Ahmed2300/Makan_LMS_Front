import type { Metadata } from "next";
import { ExamBuilderClient } from "@/components/teacher/tools/ExamBuilderClient";

export const metadata: Metadata = {
  title: "مولّد الامتحانات وأوراق العمل | مكان",
  description:
    "أنشئ امتحانات وأوراق عمل جاهزة للطباعة مع نموذج الإجابة للمناهج العربية.",
};

export default function ExamBuilderPage() {
  return <ExamBuilderClient />;
}

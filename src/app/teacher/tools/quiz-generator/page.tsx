import type { Metadata } from "next";
import { QuizGeneratorClient } from "@/components/teacher/tools/QuizGeneratorClient";

export const metadata: Metadata = {
  title: "مولّد الكويزات والبطاقات | مكان",
  description:
    "بطاقات مراجعة تفاعلية وكويز أونلاين سريع التصحيح برابط لطلابك.",
};

export default function QuizGeneratorPage() {
  return <QuizGeneratorClient />;
}

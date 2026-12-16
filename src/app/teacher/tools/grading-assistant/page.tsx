import type { Metadata } from "next";
import { GradingAssistantClient } from "@/components/teacher/tools/GradingAssistantClient";

export const metadata: Metadata = {
  title: "مساعد التصحيح والملاحظات | مكان",
  description:
    "تقييم فوري للإجابات المقالية مع تعليق تشجيعي مخصص للطالب.",
};

export default function GradingAssistantPage() {
  return <GradingAssistantClient />;
}

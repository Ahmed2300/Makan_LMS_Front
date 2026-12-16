import type { Metadata } from "next";
import { AiAssistantClient } from "@/components/teacher/tools/AiAssistantClient";

export const metadata: Metadata = {
  title: "مساعد المدرس الشخصي | مكان",
  description:
    "شات ذكي للمناهج العربية يقترح أمثلة حياتية وأسئلة وطرق شرح بديلة.",
};

export default function AiAssistantPage() {
  return <AiAssistantClient />;
}

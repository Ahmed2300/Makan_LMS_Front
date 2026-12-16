import type { Metadata } from "next";
import { IncomeCalculatorClient } from "@/components/teacher/tools/IncomeCalculatorClient";

export const metadata: Metadata = {
  title: "حاسبة الدخل والهدف الشهري | مكان",
  description:
    "احسب عدد الطلاب والحصص اللازمة لتحقيق هدفك الشهري في منصة مكان.",
};

export default function IncomeCalculatorPage() {
  return <IncomeCalculatorClient />;
}

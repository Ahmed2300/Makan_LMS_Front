import type { Metadata } from "next";
import { ParentReportClient } from "@/components/teacher/tools/ParentReportClient";

export const metadata: Metadata = {
  title: "تقرير ولي الأمر للواتساب | مكان",
  description:
    "أنشئ رسالة متابعة احترافية لولي الأمر في 3 ضغطات وإرسالها عبر واتساب أو مكان.",
};

export default function ParentReportPage() {
  return <ParentReportClient />;
}

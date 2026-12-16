import type { Metadata } from "next";
import { StudentTrackerClient } from "@/components/teacher/tools/StudentTrackerClient";

export const metadata: Metadata = {
  title: "لوحة متابعة الطلاب (الألوان) | مكان",
  description:
    "سجل الحضور والدرجات وبواقي الحصص بمؤشرات أخضر وأصفر وأحمر.",
};

export default function StudentTrackerPage() {
  return <StudentTrackerClient />;
}

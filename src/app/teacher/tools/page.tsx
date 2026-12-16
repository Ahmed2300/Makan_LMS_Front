import type { Metadata } from "next";
import { TeacherToolsHubClient } from "@/components/teacher/TeacherToolsHubClient";

export const metadata: Metadata = {
  title: "أدوات المدرس | مكان",
  description:
    "مركز أدوات المدرس الذكية في منصة مكان — السبورة الذكية، مولّد الامتحانات، تقارير ولي الأمر، واستوديو التسويق.",
};

export default function TeacherToolsPage() {
  return <TeacherToolsHubClient />;
}

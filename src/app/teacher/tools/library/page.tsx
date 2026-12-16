import type { Metadata } from "next";
import { SavedLibraryClient } from "@/components/teacher/tools/SavedLibraryClient";

export const metadata: Metadata = {
  title: "مكتبتي والمفضلة | مكان",
  description:
    "أرشيف كامل يحفظ كل الامتحانات والخطط والتقارير والسبورات التي أنشأتها.",
};

export default function SavedLibraryPage() {
  return <SavedLibraryClient />;
}

import type { Metadata } from "next";
import { ScheduleRemindersClient } from "@/components/teacher/tools/ScheduleRemindersClient";

export const metadata: Metadata = {
  title: "منظّم المواعيد والتذكير | مكان",
  description:
    "جدول حصصك الأسبوعي مع رسائل تذكير لطيفة لولي الأمر عبر واتساب.",
};

export default function ScheduleRemindersPage() {
  return <ScheduleRemindersClient />;
}

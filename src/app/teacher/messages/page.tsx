import { Suspense } from "react";
import { LiveMessagingWorkspace } from "@/components/shared/LiveMessagingWorkspace";

export default function TeacherMessagesPage() {
  return (
    <div className="p-4 sm:p-6">
      <Suspense fallback={<div className="p-8 text-center text-sm">جاري التحميل...</div>}>
        <LiveMessagingWorkspace role="teacher" />
      </Suspense>
    </div>
  );
}

import { Suspense } from "react";
import { ParentSidebar } from "@/components/parent/ParentSidebar";
import { LiveMessagingWorkspace } from "@/components/shared/LiveMessagingWorkspace";

export default function ParentMessagesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <ParentSidebar />
      <main className="min-w-0 flex-1 p-4 sm:p-6">
        <Suspense fallback={<div className="p-8 text-center text-sm">جاري التحميل...</div>}>
          <LiveMessagingWorkspace role="parent" />
        </Suspense>
      </main>
    </div>
  );
}

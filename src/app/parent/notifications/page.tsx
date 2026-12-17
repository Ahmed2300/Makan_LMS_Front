"use client";

import { ParentSidebar } from "@/components/parent/ParentSidebar";
import { NotificationsCenter } from "@/components/shared/NotificationsCenter";

export default function ParentNotificationsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <ParentSidebar />
      <main className="min-w-0 flex-1 p-5 sm:p-9">
        <NotificationsCenter />
      </main>
    </div>
  );
}

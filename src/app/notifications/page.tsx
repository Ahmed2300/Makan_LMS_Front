"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "@/components/shared/Icons";
import { NotificationsCenter } from "@/components/shared/NotificationsCenter";
import { getAccessToken } from "@/lib/api/client";

export default function NotificationsPage() {
  const router = useRouter();

  useEffect(() => {
    if (!getAccessToken()) {
      router.replace("/login");
    }
  }, [router]);

  return (
    <div dir="rtl" className="min-h-screen bg-[#F9F7F7] px-4 py-8 text-[#112D4E] sm:px-8">
      <div className="mx-auto mb-4 max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3F72AF] hover:text-[#112D4E]"
        >
          <ArrowRight className="h-4 w-4" />
          العودة للرئيسية
        </Link>
      </div>
      <NotificationsCenter />
    </div>
  );
}

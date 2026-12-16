"use client";

import { FormEvent, useState } from "react";
import { ParentSidebar } from "@/components/parent/ParentSidebar";

export default function ParentSettingsPage() {
  const [notifyRenew, setNotifyRenew] = useState(true);
  const [notifyMessages, setNotifyMessages] = useState(true);
  const [saved, setSaved] = useState(false);

  function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <ParentSidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-[820px] flex-col gap-6 px-5 py-7 sm:px-8">
          <header>
            <h1 className="text-[24px] font-bold text-[#112D4E]">
              الإعدادات والأمان
            </h1>
            <p className="mt-1 text-[14px] text-[#52657A]">
              تفضيلات الإشعارات وتحديث كلمة المرور.
            </p>
          </header>

          <form
            onSubmit={handleSave}
            className="flex flex-col gap-4 rounded-[24px] border border-[#E2E7F0] bg-white p-6 shadow-[0_8px_24px_rgba(17,45,78,0.04)]"
          >
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-[#F4F6FA] p-4">
              <div>
                <p className="text-[14px] font-bold text-[#112D4E]">
                  تنبيهات تجديد الباقات
                </p>
                <p className="text-[12.5px] text-[#52657A]">
                  إشعار قبل الحصة الرابعة لباقات أبنائك.
                </p>
              </div>
              <input
                type="checkbox"
                checked={notifyRenew}
                onChange={(e) => setNotifyRenew(e.target.checked)}
                className="h-5 w-5 accent-[#112D4E]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-[#F4F6FA] p-4">
              <div>
                <p className="text-[14px] font-bold text-[#112D4E]">
                  إشعارات الرسائل الجديدة
                </p>
                <p className="text-[12.5px] text-[#52657A]">
                  تنبيه عند وصول رسالة من المدرس.
                </p>
              </div>
              <input
                type="checkbox"
                checked={notifyMessages}
                onChange={(e) => setNotifyMessages(e.target.checked)}
                className="h-5 w-5 accent-[#112D4E]"
              />
            </label>

            <div className="mt-2 flex items-center justify-between">
              {saved ? (
                <span className="text-[13.5px] font-semibold text-[#15803D]">
                  تم حفظ الإعدادات
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="h-[44px] rounded-full bg-[#112D4E] px-6 text-[14px] font-bold text-white hover:bg-[#3F72AF]"
              >
                حفظ الإعدادات
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

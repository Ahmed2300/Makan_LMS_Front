"use client";

import { FormEvent, useState } from "react";
import { StudentSidebar } from "@/components/student/StudentSidebar";

export default function StudentSettingsPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saved, setSaved] = useState(false);

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) return;
    setCurrentPassword("");
    setNewPassword("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <StudentSidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto flex w-full max-w-[820px] flex-col gap-6 px-5 py-7 sm:px-8">
          <header>
            <h1 className="text-[24px] font-bold text-[#112D4E]">
              الإعدادات والأمان
            </h1>
            <p className="mt-1 text-[14px] text-[#52657A]">
              تحديث كلمة المرور الخاصة بحساب الطالب.
            </p>
          </header>

          <form
            onSubmit={handleSave}
            className="flex flex-col gap-4 rounded-[24px] border border-[#E2E7F0] bg-white p-6 shadow-[0_8px_24px_rgba(17,45,78,0.04)]"
          >
            <div className="flex flex-col gap-1.5">
              <label className="text-[13.5px] font-semibold">
                كلمة المرور الحالية
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="h-[50px] rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[13.5px] font-semibold">
                كلمة المرور الجديدة (8 أحرف على الأقل)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-[50px] rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-2 flex items-center justify-between">
              {saved ? (
                <span className="text-[13.5px] font-semibold text-[#15803D]">
                  تم تحديث كلمة المرور بنجاح
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="h-[44px] rounded-full bg-[#112D4E] px-6 text-[14px] font-bold text-white hover:bg-[#3F72AF]"
              >
                تحديث كلمة المرور
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

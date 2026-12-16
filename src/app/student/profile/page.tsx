"use client";

import { FormEvent, useState } from "react";
import { StudentSidebar } from "@/components/student/StudentSidebar";

export default function StudentProfilePage() {
  const [name, setName] = useState("يوسف أحمد");
  const [grade, setGrade] = useState("الصف الأول الإعدادي");
  const [curriculum, setCurriculum] = useState("المنهج المصري");
  const [saved, setSaved] = useState(false);

  function handleSave(e: FormEvent) {
    e.preventDefault();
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
              ملفي الشخصي
            </h1>
            <p className="mt-1 text-[14px] text-[#52657A]">
              بيانات الطالب والمرحلة الدراسية.
            </p>
          </header>

          <form
            onSubmit={handleSave}
            className="flex flex-col gap-4 rounded-[24px] border border-[#E2E7F0] bg-white p-6 shadow-[0_8px_24px_rgba(17,45,78,0.04)]"
          >
            <div className="flex flex-col gap-1.5">
              <label className="text-[13.5px] font-semibold">اسم الطالب</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-[50px] rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-[13.5px] font-semibold">
                  الصف الدراسي
                </label>
                <input
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="h-[50px] rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[13.5px] font-semibold">
                  المنهج الدراسي
                </label>
                <input
                  type="text"
                  value={curriculum}
                  onChange={(e) => setCurriculum(e.target.value)}
                  className="h-[50px] rounded-[14px] border border-[#E2E7F0] bg-[#F4F6FA] px-4 text-right text-[14px] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between">
              {saved ? (
                <span className="text-[13.5px] font-semibold text-[#15803D]">
                  تم حفظ التعديلات
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="h-[44px] rounded-full bg-[#112D4E] px-6 text-[14px] font-bold text-white hover:bg-[#3F72AF]"
              >
                حفظ التغييرات
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

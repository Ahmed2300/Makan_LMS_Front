"use client";

import { FormEvent, useMemo, useState } from "react";
import { ParentSidebar } from "@/components/parent/ParentSidebar";

interface MessageItem {
  id: string;
  sender: "parent" | "teacher";
  text: string;
  time: string;
}

interface ParentThread {
  id: string;
  teacherName: string;
  initials: string;
  avatarBg: string;
  subjectMeta: string;
  unread: boolean;
  timeLabel: string;
  messages: MessageItem[];
}

const INITIAL_THREADS: ParentThread[] = [
  {
    id: "t1",
    teacherName: "أ. منى سعيد",
    initials: "مس",
    avatarBg: "#FCE6ED",
    subjectMeta: "اللغة العربية · بخصوص يوسف أحمد (STD-0001)",
    unread: true,
    timeLabel: "منذ 15 د",
    messages: [
      {
        id: "m1",
        sender: "parent",
        text: "السلام عليكم أ. منى، يوسف استفاد جداً من الحصة الثالثة اليوم. هل نثبت الحصة الرابعة يوم الأحد الساعة 7 مساءً؟",
        time: "06:12 م",
      },
      {
        id: "m2",
        sender: "teacher",
        text: "وعليكم السلام م. أحمد، يوم الأحد الساعة 7 مساءً مناسب تماماً، وسنراجع فيه الوحدة الثانية كاملة.",
        time: "06:15 م",
      },
    ],
  },
  {
    id: "t2",
    teacherName: "أ. طارق حسن",
    initials: "طح",
    avatarBg: "#EBF3FA",
    subjectMeta: "الرياضيات · استفسار عن باقة 4 حصص",
    unread: false,
    timeLabel: "أمس",
    messages: [
      {
        id: "m3",
        sender: "parent",
        text: "هل يوجد مواعيد متاحة للصف الأول الإعدادي يومي الإثنين والخميس؟",
        time: "أمس",
      },
    ],
  },
];

export default function ParentMessagesPage() {
  const [threads, setThreads] = useState<ParentThread[]>(INITIAL_THREADS);
  const [activeId, setActiveId] = useState(INITIAL_THREADS[0].id);
  const [draft, setDraft] = useState("");

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeId) ?? threads[0],
    [threads, activeId],
  );

  function handleSelect(id: string) {
    setActiveId(id);
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, unread: false } : t)),
    );
  }

  function handleSend(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeThread) return;

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              timeLabel: "الآن",
              messages: [
                ...t.messages,
                { id: `m-${Date.now()}`, sender: "parent", text, time: "الآن" },
              ],
            }
          : t,
      ),
    );
    setDraft("");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F7] text-[#112D4E] lg:flex-row">
      <ParentSidebar />

      <main className="flex min-w-0 flex-1 items-stretch justify-center">
        <div className="mx-auto flex w-full max-w-[1140px] flex-col p-4 sm:p-6">
          <section className="flex min-h-[680px] flex-1 flex-col overflow-hidden rounded-[24px] border border-[#E8EDF4] bg-white shadow-[0_8px_24px_rgba(17,45,78,0.04)] lg:h-[calc(100vh-48px)] lg:flex-row">
            <div className="flex w-full shrink-0 flex-col border-b border-[#EDF1F7] bg-white lg:w-[320px] lg:border-b-0 lg:border-l">
              <div className="border-b border-[#F0F3F8] p-5">
                <h1 className="text-[20px] font-bold text-[#112D4E]">
                  رسائل المدرسين
                </h1>
              </div>

              <div className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-3">
                {threads.map((thread) => {
                  const isActive = thread.id === activeThread?.id;
                  const last = thread.messages[thread.messages.length - 1];
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => handleSelect(thread.id)}
                      className={
                        isActive
                          ? "flex w-full cursor-pointer items-start gap-3 rounded-2xl border-r-[3px] border-r-[#3F72AF] bg-[#F4F8FD] p-3.5 text-right"
                          : "flex w-full cursor-pointer items-start gap-3 rounded-2xl bg-white p-3.5 text-right hover:bg-[#F9FAFC]"
                      }
                    >
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-[#112D4E]"
                        style={{ backgroundColor: thread.avatarBg }}
                      >
                        {thread.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[14px] font-bold text-[#112D4E]">
                            {thread.teacherName}
                          </span>
                          <span className="text-[11px] text-[#5A6B82]">
                            {thread.timeLabel}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-[12.5px] text-[#5A6B82]">
                          {last?.text}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {activeThread && (
              <div className="flex min-w-0 flex-1 flex-col bg-white">
                <header className="border-b border-[#F0F3F8] px-6 py-4">
                  <h2 className="text-[16px] font-bold text-[#112D4E]">
                    {activeThread.teacherName}
                  </h2>
                  <p className="text-[12px] text-[#5A6B82]">
                    {activeThread.subjectMeta}
                  </p>
                </header>

                <div className="border-b border-[#E2ECF7] bg-[#F4F8FD] px-6 py-2 text-center text-[12px] text-[#4A5D75]">
                  المراسلة داخل مكان تحمي حقوقك — يُمنع مشاركة أرقام الهواتف أو
                  الروابط الخارجية.
                </div>

                <div className="flex flex-1 flex-col gap-4 overflow-y-auto bg-[#FAFBFD] p-6">
                  {activeThread.messages.map((msg) =>
                    msg.sender === "teacher" ? (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[70%] rounded-[18px] rounded-bl-[4px] border border-[#E8EDF4] bg-white px-4 py-3 text-[14px] text-[#112D4E]">
                          <p>{msg.text}</p>
                          <span className="mt-1 block text-[11px] text-[#5A6B82]">
                            {msg.time}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div key={msg.id} className="flex justify-start">
                        <div className="max-w-[70%] rounded-[18px] rounded-br-[4px] bg-[#112D4E] px-4 py-3 text-[14px] text-white">
                          <p>{msg.text}</p>
                          <span className="mt-1 block text-[11px] text-[#9FB3CC]">
                            {msg.time}
                          </span>
                        </div>
                      </div>
                    ),
                  )}
                </div>

                <footer className="border-t border-[#F0F3F8] bg-white px-6 py-4">
                  <form
                    onSubmit={handleSend}
                    className="flex h-[52px] items-center gap-2 rounded-2xl border border-[#E8EDF4] bg-[#F4F6FA] pr-4 pl-2"
                  >
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder={`اكتب رسالتك إلى ${activeThread.teacherName}...`}
                      className="min-w-0 flex-1 bg-transparent text-right text-[14px] text-[#112D4E] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-9 rounded-xl bg-[#112D4E] px-5 text-[13px] font-bold text-white hover:bg-[#3F72AF]"
                    >
                      إرسال
                    </button>
                  </form>
                </footer>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

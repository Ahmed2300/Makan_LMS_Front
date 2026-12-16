"use client";

import { useState } from "react";
import Link from "next/link";
import { TeacherToolTopBar } from "@/components/teacher/tools/TeacherToolTopBar";

interface ChatTurn {
  id: string;
  sender: "teacher" | "ai";
  text: string;
  bullets?: { label: string; body: string }[];
}

const INITIAL_THREAD: ChatTurn[] = [
  {
    id: "m1",
    sender: "teacher",
    text: "أريد مثالاً بسيطاً من الحياة اليومية لأشرح به الفرق بين الخبر المفرد والخبر الجملة لطلاب الصف الأول الإعدادي.",
  },
  {
    id: "m2",
    sender: "ai",
    text: "يمكنك تشبيه الجملة الاسمية بوصف لاعب كرة قدم لطلابك:",
    bullets: [
      {
        label: "الخبر المفرد (كلمة واحدة):",
        body: "«اللاعبُ سريعٌ» — وصفته بكلمة واحدة مباشرة.",
      },
      {
        label: "الخبر الجملة الفعلية (فعل يحدث):",
        body: "«اللاعبُ يركضُ بسرعة» — أخبرتنا بما يفعله الآن.",
      },
      {
        label: "الخبر الجملة الاسمية (صفة لشيء فيه):",
        body: "«اللاعبُ مهاراتُه رائعةٌ» — وصفت جزءاً منه بجملة كاملة.",
      },
    ],
  },
];

export function AiAssistantClient() {
  const [thread, setThread] = useState<ChatTurn[]>(INITIAL_THREAD);
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: ChatTurn = {
      id: `t-${Date.now()}`,
      sender: "teacher",
      text: trimmed,
    };
    const replyMsg: ChatTurn = {
      id: `a-${Date.now() + 1}`,
      sender: "ai",
      text: `إليك فكرة تطبيقية جاهزة لطلبك «${trimmed}»:`,
      bullets: [
        {
          label: "التمهيد السريع (دقيقتان):",
          body: "ابدأ بسؤال من واقع الطالب اليومي لربط القاعدة بالمعنى قبل المسمى النحوي.",
        },
        {
          label: "مثال تطبيقي مضبوط بالشكل:",
          body: "«المعلمُ شرحُه واضحٌ» ثم اطلب من الطالب تحويله لخبر مفرد: «المعلمُ واضحُ الشرحِ».",
        },
      ],
    };
    setThread((prev) => [...prev, userMsg, replyMsg]);
    setInput("");
  };

  return (
    <div className="min-w-0 min-h-full flex flex-col">
      <div className="flex-1 w-full max-w-[780px] mx-auto px-6 pt-7 pb-6 flex flex-col justify-between gap-8">
          <div className="flex flex-col gap-10">
            <TeacherToolTopBar
              title="مساعد المدرس الشخصي"
              hideStar
              badge={
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E6F7F0] text-[#1E6B52] text-[12px] font-semibold whitespace-nowrap">
                  المنهج المصري · الإعدادية
                </span>
              }
              rightActions={
                <button
                  type="button"
                  onClick={() => setThread(INITIAL_THREAD)}
                  className="h-[38px] px-4 rounded-full bg-white border border-[#E8EDF4] text-[#112D4E] text-[13px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#F4F8FD] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>+ محادثة جديدة</span>
                </button>
              }
            />

            {/* CONVERSATION THREAD */}
            <section
              aria-label="المحادثة"
              className="flex flex-col gap-7 pt-2"
            >
              {thread.map((msg) =>
                msg.sender === "teacher" ? (
                  <div key={msg.id} className="flex justify-start">
                    <div className="max-w-[75%] bg-[#112D4E] text-white rounded-[20px] px-5 py-3.5 text-[14.5px] leading-[1.75]">
                      {msg.text}
                    </div>
                  </div>
                ) : (
                  <article
                    key={msg.id}
                    className="bg-white border border-[#E8EDF4] rounded-[22px] p-6 flex flex-col gap-4"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-[34px] h-[34px] rounded-full bg-[#E6F7F0] flex items-center justify-center overflow-hidden shrink-0">
                        <img
                          src="/images/ai_robot_vector.png"
                          alt="مساعد مكان"
                          className="w-7 h-7 object-contain"
                        />
                      </div>
                      <span className="text-[14px] font-bold text-[#112D4E]">
                        مساعد مكان
                      </span>
                    </div>

                    <div className="text-[15px] leading-[1.8] text-[#112D4E] flex flex-col gap-2.5">
                      <p>{msg.text}</p>
                      {msg.bullets && (
                        <ul className="flex flex-col gap-2 pr-1">
                          {msg.bullets.map((b, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span
                                className="text-[#3F72AF] font-bold"
                                aria-hidden="true"
                              >
                                •
                              </span>
                              <span>
                                <strong className="font-bold">{b.label}</strong>{" "}
                                {b.body}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center gap-4 text-[12px] font-semibold text-[#8A9BB0]">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard
                            ?.writeText(msg.text)
                            .catch(() => {});
                          setCopiedId(msg.id);
                          setTimeout(() => setCopiedId(null), 1600);
                        }}
                        className="inline-flex items-center gap-1.5 hover:text-[#112D4E] cursor-pointer"
                      >
                        <span>
                          {copiedId === msg.id ? "تم النسخ" : "نسخ الإجابة"}
                        </span>
                      </button>

                      <Link
                        href="/teacher/tools/whiteboard"
                        className="inline-flex items-center gap-1.5 hover:text-[#112D4E]"
                      >
                        <span>إضافة للسبورة</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => setSavedId(msg.id)}
                        className="inline-flex items-center gap-1.5 hover:text-[#112D4E] cursor-pointer"
                      >
                        <span>
                          {savedId === msg.id
                            ? "تم الحفظ في مكتبتي"
                            : "حفظ في مكتبتي"}
                        </span>
                      </button>
                    </div>
                  </article>
                )
              )}
            </section>
          </div>

          {/* BOTTOM FLOATING COMPOSER */}
          <div className="flex flex-col gap-3 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              {[
                "قصة قصيرة لبداية الحصة",
                "سؤال فخ للمتفوقين",
                "طريقة شرح بديلة أبسط",
              ].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setInput(s)}
                  className="h-[34px] px-3.5 rounded-full bg-white border border-[#E8EDF4] text-[#5A6B82] hover:text-[#112D4E] hover:border-[#CFD9E8] text-[12.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSend}
              className="h-[60px] px-3 bg-white border border-[#DCE4F0] rounded-[22px] shadow-[0_8px_28px_rgba(17,45,78,0.06)] flex items-center justify-between gap-3"
            >
              <input
                type="text"
                aria-label="اسأل مساعد مكان"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="اسأل عن مثال، فكرة حصة، أو طريقة شرح لأي درس..."
                className="flex-1 bg-transparent border-0 px-2 text-[14.5px] text-[#112D4E] placeholder-[#8A9BB0] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="إرسال"
                className="w-10 h-10 rounded-full bg-[#112D4E] hover:bg-[#1A3B63] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <svg
                  aria-hidden="true"
                  className="w-[18px] h-[18px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m5 12 7-7 7 7" />
                  <path d="M12 19V5" />
                </svg>
              </button>
            </form>
          </div>
        </div>
    </div>
  );
}

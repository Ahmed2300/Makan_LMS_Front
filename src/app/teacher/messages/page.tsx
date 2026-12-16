"use client";

import { FormEvent, useMemo, useState } from "react";

interface ChatMessage {
  id: string;
  sender: "parent" | "teacher";
  text: string;
  time: string;
}

interface Conversation {
  id: string;
  parentName: string;
  initials: string;
  avatarBg: string;
  studentMeta: string;
  badgeText: string;
  badgeType: "active" | "inquiry";
  timeLabel: string;
  unread: boolean;
  remainingLessons?: number;
  totalLessons?: number;
  milestoneText?: string;
  messages: ChatMessage[];
}

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-1",
    parentName: "م. أحمد سعيد",
    initials: "أس",
    avatarBg: "#EBF3FA",
    studentMeta: "ولي أمر يوسف أحمد · الصف الأول الإعدادي · STD-0001",
    badgeText: "باقة نشطة · يوسف",
    badgeType: "active",
    timeLabel: "منذ 5 د",
    unread: false,
    remainingLessons: 1,
    totalLessons: 4,
    milestoneText: "باقة 4 حصص نشطة للطالب يوسف أحمد (STD-0001)",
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
        text: "وعليكم السلام م. أحمد، سعيدة جداً بتقدم يوسف في النحو! نعم يوم الأحد الساعة 7 مساءً مناسب تماماً، وسنراجع فيه الوحدة الثانية كاملة.",
        time: "06:15 م",
      },
      {
        id: "m3",
        sender: "parent",
        text: "ممتاز، بانتظاركم يوم الأحد بإذن الله.",
        time: "06:16 م",
      },
    ],
  },
  {
    id: "conv-2",
    parentName: "أ. نورة الدوسري",
    initials: "ند",
    avatarBg: "#FDF2F6",
    studentMeta: "ولية أمر سارة الدوسري · الصف الثاني الإعدادي · المنهج السعودي",
    badgeText: "استفسار جديد",
    badgeType: "inquiry",
    timeLabel: "منذ 18 د",
    unread: true,
    messages: [
      {
        id: "m4",
        sender: "parent",
        text: "السلام عليكم أ. منى، هل المواعيد المسائية متاحة للمنهج السعودي؟",
        time: "05:58 م",
      },
    ],
  },
  {
    id: "conv-3",
    parentName: "م. كريم منصور",
    initials: "كم",
    avatarBg: "#EEF6F2",
    studentMeta: "ولي أمر عمر منصور · الصف الثالث الثانوي · المنهج المصري",
    badgeText: "استفسار جديد",
    badgeType: "inquiry",
    timeLabel: "أمس",
    unread: true,
    messages: [
      {
        id: "m5",
        sender: "parent",
        text: "نرغب في تقوية النحو قبل الامتحانات، ما هي المواعيد المتاحة هذا الأسبوع؟",
        time: "أمس",
      },
    ],
  },
];

export default function TeacherMessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>(
    INITIAL_CONVERSATIONS,
  );
  const [activeId, setActiveId] = useState<string>(INITIAL_CONVERSATIONS[0].id);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [draftMessage, setDraftMessage] = useState("");
  const [lessonRecordedNote, setLessonRecordedNote] = useState(false);

  const unreadCount = useMemo(
    () => conversations.filter((c) => c.unread).length,
    [conversations],
  );

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conversations.filter((conv) => {
      const matchesFilter = filter === "all" || conv.unread;
      const matchesSearch =
        !q ||
        conv.parentName.toLowerCase().includes(q) ||
        conv.studentMeta.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [conversations, filter, searchQuery]);

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === activeId) ?? conversations[0],
    [conversations, activeId],
  );

  function handleSelectConversation(id: string) {
    setActiveId(id);
    setLessonRecordedNote(false);
    setConversations((prev) =>
      prev.map((conv) => (conv.id === id ? { ...conv, unread: false } : conv)),
    );
  }

  function handleSendMessage(e: FormEvent) {
    e.preventDefault();
    const text = draftMessage.trim();
    if (!text || !activeConversation) return;

    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: "teacher",
      text,
      time: "الآن",
    };

    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversation.id
          ? {
              ...conv,
              unread: false,
              timeLabel: "الآن",
              messages: [...conv.messages, newMsg],
            }
          : conv,
      ),
    );
    setDraftMessage("");
  }

  function handleCompleteLesson() {
    if (
      !activeConversation ||
      typeof activeConversation.remainingLessons !== "number" ||
      activeConversation.remainingLessons <= 0
    ) {
      return;
    }

    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversation.id &&
        typeof conv.remainingLessons === "number"
          ? {
              ...conv,
              remainingLessons: Math.max(0, conv.remainingLessons - 1),
            }
          : conv,
      ),
    );
    setLessonRecordedNote(true);
    setTimeout(() => setLessonRecordedNote(false), 2200);
  }

  return (
    <div id="messages" className="flex min-w-0 h-full items-stretch justify-center">
      <div className="mx-auto flex w-full max-w-[1140px] flex-col p-4 sm:p-6">
        <section
          aria-label="محادثات المدرس مع أولياء الأمور"
          className="flex h-[calc(100dvh-88px)] min-h-[520px] flex-1 flex-col overflow-hidden rounded-[24px] border border-[#E8EDF4] bg-white shadow-[0_8px_24px_rgba(17,45,78,0.04)] lg:h-[calc(100dvh-48px)] lg:flex-row"
        >
            {/* RIGHT PANE: Conversations List */}
            <div className="flex w-full shrink-0 flex-col border-b border-[#EDF1F7] bg-white lg:w-[320px] lg:border-b-0 lg:border-l">
              <div className="border-b border-[#F0F3F8] p-5">
                <h1 className="text-[20px] font-bold leading-snug text-[#112D4E]">
                  الرسائل
                </h1>

                <div className="relative mt-3 flex items-center">
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#5A6B82]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث باسم ولي الأمر أو الطالب"
                    className="h-[42px] w-full rounded-xl border border-transparent bg-[#F4F6FA] pr-10 pl-3.5 text-[13.5px] text-[#112D4E] placeholder:text-[#5A6B82] transition-colors focus:border-[#3F72AF] focus:bg-white focus:outline-none"
                  />
                </div>

                <div
                  className="mt-2.5 flex items-center gap-2"
                  role="tablist"
                  aria-label="تصفية المحادثات"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={filter === "all"}
                    onClick={() => setFilter("all")}
                    className={
                      filter === "all"
                        ? "h-8 cursor-pointer rounded-full bg-[#112D4E] px-3.5 text-[12px] font-semibold text-white transition-colors"
                        : "h-8 cursor-pointer rounded-full bg-[#F4F6FA] px-3.5 text-[12px] font-semibold text-[#5A6B82] transition-colors hover:bg-[#EEF2F7]"
                    }
                  >
                    الكل
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={filter === "unread"}
                    onClick={() => setFilter("unread")}
                    className={
                      filter === "unread"
                        ? "h-8 cursor-pointer rounded-full bg-[#112D4E] px-3.5 text-[12px] font-semibold tabular-nums text-white transition-colors"
                        : "h-8 cursor-pointer rounded-full bg-[#F4F6FA] px-3.5 text-[12px] font-semibold tabular-nums text-[#5A6B82] transition-colors hover:bg-[#EEF2F7]"
                    }
                  >
                    غير مقروءة ({unreadCount})
                  </button>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain p-3">
                {filteredConversations.map((conv) => {
                  const isActive = conv.id === activeConversation?.id;
                  const lastMsg = conv.messages[conv.messages.length - 1];

                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => handleSelectConversation(conv.id)}
                      className={
                        isActive
                          ? "relative flex w-full cursor-pointer items-start gap-3 rounded-2xl border-r-[3px] border-r-[#3F72AF] bg-[#F4F8FD] p-3.5 text-right transition-colors"
                          : "flex w-full cursor-pointer items-start gap-3 rounded-2xl bg-white p-3.5 text-right transition-colors hover:bg-[#F9FAFC]"
                      }
                    >
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-[#112D4E]"
                        style={{ backgroundColor: conv.avatarBg }}
                      >
                        {conv.initials}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[14px] font-bold text-[#112D4E]">
                            {conv.parentName}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1.5">
                            <span className="text-[11px] tabular-nums text-[#5A6B82]">
                              {conv.timeLabel}
                            </span>
                            {conv.unread && (
                              <span
                                className="h-2 w-2 rounded-full bg-[#3F72AF]"
                                aria-label="رسالة غير مقروءة"
                              />
                            )}
                          </span>
                        </div>

                        <div className="mt-1 flex items-center gap-1.5">
                          <span
                            className={
                              conv.badgeType === "active"
                                ? "inline-flex shrink-0 items-center rounded-full bg-[#ECF8F2] px-2 py-0.5 text-[11px] font-semibold text-[#14532D]"
                                : "inline-flex shrink-0 items-center rounded-full bg-[#EEF1FC] px-2 py-0.5 text-[11px] font-semibold text-[#2E5D94]"
                            }
                          >
                            {conv.badgeText}
                          </span>
                        </div>

                        <p
                          className={
                            conv.unread
                              ? "mt-1 truncate text-[12.5px] font-semibold text-[#112D4E]"
                              : "mt-1 truncate text-[12.5px] text-[#5A6B82]"
                          }
                        >
                          {lastMsg?.text}
                        </p>
                      </div>
                    </button>
                  );
                })}

                {filteredConversations.length === 0 && (
                  <p className="py-8 text-center text-[13px] text-[#5A6B82]">
                    لا توجد محادثات مطابقة.
                  </p>
                )}
              </div>
            </div>

            {/* LEFT PANE: Active Conversation Thread */}
            {activeConversation && (
              <div className="flex min-w-0 flex-1 flex-col bg-white">
                {/* Thread Top Header */}
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0F3F8] bg-white px-[22px] py-4 xl:flex-nowrap">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[14px] font-bold text-[#112D4E]"
                      style={{ backgroundColor: activeConversation.avatarBg }}
                    >
                      {activeConversation.initials}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[16px] font-bold leading-snug text-[#112D4E]">
                        {activeConversation.parentName}
                      </h2>
                      <p className="text-[12px] leading-snug text-[#5A6B82]">
                        {activeConversation.studentMeta}
                      </p>
                    </div>
                  </div>

                  {typeof activeConversation.remainingLessons === "number" && (
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full border border-[#FDE68A] bg-[#FFFBF2] px-3 py-1.5 text-[12px] font-bold whitespace-nowrap tabular-nums text-[#92400E]">
                        {activeConversation.remainingLessons > 0
                          ? `تبقّت ${activeConversation.remainingLessons} من ${activeConversation.totalLessons}`
                          : "اكتملت الباقة (0/4)"}
                      </span>

                      <button
                        type="button"
                        onClick={handleCompleteLesson}
                        disabled={activeConversation.remainingLessons <= 0}
                        className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#D8E6F5] bg-[#EBF3FA] px-4 text-[12.5px] font-bold whitespace-nowrap text-[#112D4E] transition-colors hover:bg-[#DCEAF8] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <svg
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-[#3F72AF]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <path d="m9 12 2 2 4-4" />
                        </svg>
                        <span>
                          {lessonRecordedNote
                            ? "تم تسجيل الحصة ✓"
                            : "تسجيل حصة مكتملة"}
                        </span>
                      </button>
                    </div>
                  )}
                </header>

                {/* Anti-Leakage Safety Banner */}
                <div className="flex items-center justify-center gap-2 border-b border-[#E2ECF7] bg-[#F4F8FD] px-[22px] py-2">
                  <svg
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-[#3F72AF]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                    <rect width="8" height="5" x="8" y="11" rx="1" />
                    <path d="M10 11V9a2 2 0 1 1 4 0v2" />
                  </svg>
                  <p className="text-[12px] leading-snug text-[#4A5D75]">
                    المراسلة داخل مكان تحمي حقوقك — يُمنع مشاركة أرقام الهواتف أو
                    الروابط الخارجية.
                  </p>
                </div>

                {/* Message Thread */}
                <div className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain bg-[#FAFBFD] p-[22px]">
                  <div className="flex justify-center">
                    <span className="rounded-full border border-[#E8EDF4] bg-white px-3.5 py-1 text-[11.5px] font-semibold text-[#5A6B82]">
                      اليوم
                    </span>
                  </div>

                  {activeConversation.milestoneText && (
                    <div className="flex justify-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F6FA] px-3.5 py-1.5 text-[12px] font-medium text-[#5A6B82]">
                        <svg
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-[#3F72AF]"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <path d="m9 12 2 2 4-4" />
                        </svg>
                        <span>{activeConversation.milestoneText}</span>
                      </span>
                    </div>
                  )}

                  {activeConversation.messages.map((msg) =>
                    msg.sender === "parent" ? (
                      <div
                        key={msg.id}
                        className="flex items-end justify-end gap-2.5"
                      >
                        <div className="flex max-w-[72%] flex-col items-end sm:max-w-[66%]">
                          <div className="rounded-[18px] rounded-bl-[4px] border border-[#E8EDF4] bg-white px-[18px] py-[14px] text-[#112D4E] shadow-[0_2px_10px_rgba(17,45,78,0.03)]">
                            <p className="text-[14px] leading-relaxed">
                              {msg.text}
                            </p>
                          </div>
                          <span
                            dir="ltr"
                            className="mt-1.5 px-1 text-[11px] tabular-nums text-[#5A6B82]"
                          >
                            {msg.time}
                          </span>
                        </div>
                        <div
                          className="mb-5 flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-[#112D4E]"
                          style={{ backgroundColor: activeConversation.avatarBg }}
                        >
                          {activeConversation.initials}
                        </div>
                      </div>
                    ) : (
                      <div key={msg.id} className="flex justify-start">
                        <div className="max-w-[72%] rounded-[18px] rounded-br-[4px] bg-[#112D4E] px-[18px] py-[14px] text-white sm:max-w-[66%]">
                          <p className="text-[14px] leading-relaxed">
                            {msg.text}
                          </p>
                          <div className="mt-1.5 flex items-center justify-end gap-1 text-[11px] text-[#9FB3CC]">
                            <span dir="ltr" className="tabular-nums">
                              {msg.time}
                            </span>
                            <svg
                              aria-label="تمت القراءة"
                              className="h-3.5 w-3.5 shrink-0"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={1.75}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M18 6 7 17l-5-5" />
                              <path d="m22 10-7.5 7.5L13 16" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    ),
                  )}
                </div>

                {/* Bottom Message Composer */}
                <footer className="border-t border-[#F0F3F8] bg-white px-[22px] py-4">
                  <form
                    onSubmit={handleSendMessage}
                    className="flex h-[54px] items-center gap-2 rounded-2xl border border-[#E8EDF4] bg-[#F4F6FA] py-1.5 pr-4 pl-2 transition-colors focus-within:border-[#3F72AF] focus-within:bg-white"
                  >
                    <input
                      type="text"
                      value={draftMessage}
                      onChange={(e) => setDraftMessage(e.target.value)}
                      placeholder={`اكتب رسالتك إلى ${activeConversation.parentName}...`}
                      className="min-w-0 flex-1 border-0 bg-transparent p-0 text-right text-[14px] text-[#112D4E] placeholder:text-[#5A6B82] focus:outline-none"
                    />

                    <button
                      type="button"
                      aria-label="إرفاق ملف"
                      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#5A6B82] transition-colors hover:bg-[#E8EDF4] hover:text-[#112D4E]"
                    >
                      <svg
                        aria-hidden="true"
                        className="h-[18px] w-[18px]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                      </svg>
                    </button>

                    <button
                      type="submit"
                      className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#112D4E] px-[18px] text-[13.5px] font-bold text-white transition-colors hover:bg-[#3F72AF]"
                    >
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m22 2-7 20-4-9-9-4Z" />
                        <path d="M22 2 11 13" />
                      </svg>
                      <span>إرسال</span>
                    </button>
                  </form>
                </footer>
              </div>
            )}
          </section>
      </div>
    </div>
  );
}

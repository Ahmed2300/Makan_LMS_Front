"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MessageSquare, Send, Search, UserCheck } from "@/components/shared/Icons";
import { useRealtimePulse } from "@/hooks/useRealtimePulse";
import {
  getConversationMessages,
  getConversations,
  sendConversationMessage,
  startConversation,
  type ChatMessageItem,
  type ConversationSummary,
} from "@/lib/api/messages";

interface LiveMessagingWorkspaceProps {
  role: "teacher" | "parent";
}

function formatTimeAr(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("ar-EG", {
    hour: "2-digit",
    minute: "2-digit",
    numberingSystem: "latn",
  }).format(d);
}

function getInitials(name?: string | null): string {
  const safe = (name ?? "").trim();
  if (!safe) return "م";
  const parts = safe.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`;
  }
  return safe.slice(0, 2);
}

function getPeerName(conv: ConversationSummary, role: "teacher" | "parent"): string {
  if (role === "teacher") {
    return conv.parent?.name ?? "ولي أمر";
  }
  return conv.teacher?.name ?? "مدرس";
}

export function LiveMessagingWorkspace({ role }: LiveMessagingWorkspaceProps) {
  const searchParams = useSearchParams();
  const targetTeacherId = searchParams.get("teacher")?.trim() ?? "";
  const targetConvId = searchParams.get("conversation")?.trim() ?? "";

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadConversations = useCallback(async () => {
    try {
      const res = await getConversations();
      const list = res.conversations ?? [];
      setConversations(list);
      setSelectedId((prev) => {
        if (prev && list.some((c) => c.id === prev)) return prev;
        if (targetConvId && list.some((c) => c.id === targetConvId)) {
          return targetConvId;
        }
        return list[0]?.id ?? "";
      });
    } catch {
      // ignore
    } finally {
      setLoadingList(false);
    }
  }, [targetConvId]);

  useEffect(() => {
    if (role === "parent" && targetTeacherId) {
      startConversation({ teacher_id: targetTeacherId })
        .then((res) => {
          const convId =
            "conversation" in res ? res.conversation.id : res.id;
          if (convId) {
            setSelectedId(convId);
          }
          void loadConversations();
        })
        .catch(() => {
          void loadConversations();
        });
    } else {
      void loadConversations();
    }
  }, [role, targetTeacherId, loadConversations]);

  const loadActiveMessages = useCallback(
    async (convId: string, silent = false) => {
      if (!convId) {
        setMessages([]);
        return;
      }
      if (!silent) setLoadingMsgs(true);
      try {
        const res = await getConversationMessages(convId);
        setMessages(res.messages ?? []);
      } catch {
        // ignore
      } finally {
        if (!silent) setLoadingMsgs(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (selectedId) {
      void loadActiveMessages(selectedId);
    }
  }, [selectedId, loadActiveMessages]);

  useRealtimePulse({
    intervalMs: 3000,
    onPulse: () => {
      void loadConversations();
      if (selectedId) {
        void loadActiveMessages(selectedId, true);
      }
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => {
      const peer = getPeerName(c, role);
      return (
        peer.toLowerCase().includes(q) ||
        (c.student?.name ?? "").toLowerCase().includes(q) ||
        (c.last_message_preview ?? "").toLowerCase().includes(q)
      );
    });
  }, [conversations, search, role]);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === selectedId) ?? null,
    [conversations, selectedId],
  );

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !selectedId || sending) return;
    setSending(true);
    setErrorMsg(null);
    try {
      const sent = await sendConversationMessage(selectedId, text);
      setDraft("");
      setMessages((prev) => [...prev, sent]);
      void loadConversations();
    } catch {
      setErrorMsg("تعذر إرسال الرسالة، يرجى المحاولة مرة أخرى.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="grid h-[calc(100dvh-130px)] min-h-[540px] overflow-hidden rounded-3xl border border-[#E8EDF4] bg-white shadow-xs lg:grid-cols-12"
    >
      {/* Conversations List */}
      <aside className="flex flex-col border-l border-[#E8EDF4] lg:col-span-4">
        <div className="border-b border-[#E8EDF4] p-4">
          <h2 className="text-base font-extrabold text-[#112D4E]">
            {role === "teacher" ? "رسائل أولياء الأمور" : "محادثاتي مع المدرسين"}
          </h2>
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث بالاسم..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 pr-9 pl-3 text-xs text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#F1F5F9]">
          {loadingList ? (
            <div className="p-6 text-center text-xs text-[#64748B]">
              جاري تحميل المحادثات...
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="mx-auto mb-2 h-8 w-8 text-[#94A3B8]" />
              <p className="text-sm font-bold text-[#112D4E]">
                لا توجد محادثات بعد
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                {role === "parent"
                  ? "يمكنك بدء محادثة مع أي مدرس من صفحة ملفه الشخصي في الدليل."
                  : "عندما يراسلك ولي أمر ستظهر المحادثة هنا فوراً."}
              </p>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const peerName = getPeerName(conv, role);
              const isSelected = conv.id === selectedId;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setSelectedId(conv.id)}
                  className={`flex w-full items-start gap-3 p-4 text-right transition ${
                    isSelected ? "bg-[#F4F8FD]" : "hover:bg-[#F8FAFC]"
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF3F9] text-xs font-bold text-[#112D4E]">
                    {getInitials(peerName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-[#112D4E]">
                        {peerName}
                      </span>
                      <span className="shrink-0 text-[11px] text-[#94A3B8] tabular-nums">
                        {formatTimeAr(conv.last_message_at)}
                      </span>
                    </div>
                    {conv.student?.name && (
                      <p className="mt-0.5 text-[11px] font-semibold text-[#3F72AF]">
                        الطالب: {conv.student.name}
                      </p>
                    )}
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-[#64748B]">
                        {conv.last_message_preview || "بدء محادثة جديدة"}
                      </p>
                      {conv.unread_count > 0 && (
                        <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#3F72AF] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                          {conv.unread_count}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Active Chat Thread */}
      <section className="flex flex-col bg-[#F9F7F7]/50 lg:col-span-8">
        {!activeConv ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <MessageSquare className="mb-3 h-10 w-10 text-[#94A3B8]" />
            <h3 className="text-base font-bold text-[#112D4E]">
              اختر محادثة لعرض الرسائل
            </h3>
            <p className="mt-1 text-xs text-[#64748B]">
              تتحدّث الرسائل لحظياً بين ولي الأمر والمدرس.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-[#E8EDF4] bg-white px-5 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#112D4E] text-xs font-bold text-white">
                  {getInitials(getPeerName(activeConv, role))}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#112D4E]">
                    {getPeerName(activeConv, role)}
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    {role === "teacher"
                      ? activeConv.student?.name
                        ? `ولي أمر ${activeConv.student.name}`
                        : "ولي أمر"
                      : activeConv.teacher?.specialty || "مدرس معتمد في مكان"}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-3 py-1 text-[11px] font-bold text-[#059669]">
                <UserCheck className="h-3.5 w-3.5" />
                تواصل مباشر
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {loadingMsgs && messages.length === 0 ? (
                <div className="text-center text-xs text-[#64748B]">
                  جاري تحميل الرسائل...
                </div>
              ) : messages.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-6 text-center text-xs text-[#64748B]">
                  لا توجد رسائل بعد. ابدأ المحادثة بإرسال أول رسالة بالأسفل.
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.sender_guard === role;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMine ? "justify-start" : "justify-end"}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs ${
                          isMine
                            ? "rounded-tr-sm bg-[#112D4E] text-white"
                            : "rounded-tl-sm border border-[#E8EDF4] bg-white text-[#112D4E]"
                        }`}
                      >
                        <p className="whitespace-pre-wrap leading-relaxed">
                          {msg.body}
                        </p>
                        <span
                          className={`mt-1 block text-[10px] tabular-nums ${
                            isMine ? "text-white/70" : "text-[#94A3B8]"
                          }`}
                        >
                          {formatTimeAr(msg.created_at)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {errorMsg && (
              <div className="mx-5 mb-2 rounded-xl bg-[#FFF1F2] px-3 py-2 text-xs font-semibold text-[#BE123C]">
                {errorMsg}
              </div>
            )}

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-[#E8EDF4] bg-white p-4"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="اكتب رسالتك هنا..."
                className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#112D4E] focus:border-[#3F72AF] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#112D4E] px-5 text-xs font-bold text-white transition hover:bg-[#1a3e6b] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                إرسال
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

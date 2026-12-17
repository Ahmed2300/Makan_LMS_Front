import { apiFetch } from "./client";

export interface ConversationSummary {
  id: string;
  subject_label?: string | null;
  last_message_preview?: string | null;
  last_message_at?: string | null;
  unread_count: number;
  parent?: {
    id: string;
    name: string;
    parent_code?: string | null;
  } | null;
  teacher?: {
    id: string;
    name: string;
    teacher_code?: string | null;
    specialty?: string | null;
  } | null;
  student?: {
    id: string;
    name: string;
    student_code?: string | null;
    grade_level?: string | null;
  } | null;
}

export interface ChatMessageItem {
  id: string;
  conversation_id: string;
  sender_guard: "parent" | "teacher";
  sender_id: string;
  sender_name?: string | null;
  body: string;
  read_at: string | null;
  created_at: string;
}

export interface ConversationDetailResponse {
  conversation: ConversationSummary;
  messages: ChatMessageItem[];
}

export function getConversations(): Promise<{
  conversations: ConversationSummary[];
}> {
  return apiFetch<{ conversations: ConversationSummary[] }>(
    "/messages/conversations",
  );
}

export function startConversation(payload: {
  teacher_id: string;
  student_id?: string | null;
  initial_message?: string | null;
}): Promise<ConversationDetailResponse | ConversationSummary> {
  return apiFetch<ConversationDetailResponse | ConversationSummary>(
    "/messages/conversations",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function getConversationMessages(
  conversationId: string,
): Promise<ConversationDetailResponse> {
  return apiFetch<ConversationDetailResponse>(
    `/messages/conversations/${encodeURIComponent(conversationId)}`,
  );
}

export function sendConversationMessage(
  conversationId: string,
  body: string,
): Promise<ChatMessageItem> {
  return apiFetch<ChatMessageItem>(
    `/messages/conversations/${encodeURIComponent(conversationId)}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ body }),
    },
  );
}

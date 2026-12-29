import { apiFetch } from "@/lib/api-client";
import type { Conversation, ConversationListItem } from "@/types/conversation";

export const openDirectConversation = (userId: number) =>
  apiFetch<{ id: number }>("/api/conversations/direct", {
    method: "POST",
    body: JSON.stringify({ userId }),
  });

export const getConversation = (id: number) => apiFetch<Conversation>(`/api/conversations/${id}`);

export const getConversations = () => apiFetch<ConversationListItem[]>("/api/conversations");

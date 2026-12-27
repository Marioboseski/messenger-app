import { apiFetch } from "@/lib/api-client";
import type { Message, MessagesPage } from "@/types/message";

export const getMessages = (conversationId: number, cursor?: number) =>
  apiFetch<MessagesPage>(`/api/conversations/${conversationId}/messages${cursor ? `?cursor=${cursor}` : ""}`,
  );

export const sendMessage = (conversationId: number, body: string) =>
  apiFetch<Message>(`/api/conversations/${conversationId}/messages`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });

export const markAsRead = (conversationId: number, messageId: number) =>
  apiFetch<void>(`/api/conversations/${conversationId}/messages/read`, {
    method: "POST",
    body: JSON.stringify({ messageId }),
  });

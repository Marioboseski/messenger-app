import { apiFetch } from "@/lib/api-client";
import type { MessagesPage } from "@/types/message";

export const getMessages = (conversationId: number, cursor?: number) =>
  apiFetch<MessagesPage>(`/api/conversations/${conversationId}/messages${cursor ? `?cursor=${cursor}` : ""}`,
  );

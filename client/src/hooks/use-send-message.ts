import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";

import { conversationsQueryKey } from "@/hooks/use-conversations";
import { messagesQueryKey, sendMessageMutationKey } from "@/hooks/use-messages";
import { sendMessage } from "@/services/messageService";
import type { ChatMessage, MessagesPage } from "@/types/message";

type MessagesCache = InfiniteData<MessagesPage, number | undefined>;

function mapMessages(
  cache: MessagesCache | undefined,
  update: (messages: ChatMessage[]) => ChatMessage[],
) {
  if (!cache) return cache;
  return { ...cache, pages: cache.pages.map((page) => ({ ...page, messages: update(page.messages) })) };
}

export function useSendMessage(conversationId: number, myId: number) {
  const queryClient = useQueryClient();
  const queryKey = messagesQueryKey(conversationId);

  return useMutation({
    mutationKey: sendMessageMutationKey(conversationId),
    mutationFn: (body: string) => sendMessage(conversationId, body),

    onMutate: async (body) => {
      await queryClient.cancelQueries({ queryKey });

      const optimistic: ChatMessage = {
        id: -Date.now(),
        body,
        senderId: myId,
        createdAt: new Date().toISOString(),
        status: "sending",
      };

      queryClient.setQueryData<MessagesCache>(queryKey, (cache) => {
        if (!cache || cache.pages.length === 0) return cache;
        const [first, ...rest] = cache.pages;
        return { ...cache, pages: [{ ...first, messages: [optimistic, ...first.messages] }, ...rest] };
      });

      return { optimisticId: optimistic.id };
    },

    onSuccess: (saved, _body, context) => {
      queryClient.invalidateQueries({ queryKey: conversationsQueryKey });
      queryClient.setQueryData<MessagesCache>(queryKey, (cache) =>
        mapMessages(cache, (messages) => {
          const alreadyThere = messages.some((m) => m.id === saved.id);
          return alreadyThere
            ? messages.filter((m) => m.id !== context.optimisticId)
            : messages.map((m) => (m.id === context.optimisticId ? saved : m));
        }),
      );
    },

    onError: (error, _body, context) => {
      console.warn("Send message failed:", error.message);
      if (!context) return;
      queryClient.setQueryData<MessagesCache>(queryKey, (cache) =>
        mapMessages(cache, (messages) =>
          messages.map((m) => (m.id === context.optimisticId ? { ...m, status: "failed" } : m)),
        ),
      );
    },
  });
}

// Removes a failed message from the chat (before sending it again).
export function removeFailedMessage(
  queryClient: ReturnType<typeof useQueryClient>,
  conversationId: number,
  messageId: number,
) {
  queryClient.setQueryData<MessagesCache>(messagesQueryKey(conversationId), (cache) =>
    mapMessages(cache, (messages) => messages.filter((m) => m.id !== messageId)),
  );
}

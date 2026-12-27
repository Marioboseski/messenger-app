import {
  useInfiniteQuery,
  useIsMutating,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";

import { getMessages } from "@/services/messageService";
import type { MessagesPage } from "@/types/message";

const POLL_INTERVAL_MS = 3000;

export const messagesQueryKey = (conversationId: number) =>
  ["conversations", conversationId, "messages"] as const;

export const sendMessageMutationKey = (conversationId: number) =>
  ["sendMessage", conversationId] as const;

export function useMessages(conversationId: number) {
  const queryClient = useQueryClient();
  const queryKey = messagesQueryKey(conversationId);

  const isSending = useIsMutating({ mutationKey: sendMessageMutationKey(conversationId) }) > 0;

  const query = useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam }) => {
      const page = await getMessages(conversationId, pageParam);
      if (pageParam !== undefined) return page;

      const cached = queryClient.getQueryData<InfiniteData<MessagesPage>>(queryKey);
      const localOnly = (cached?.pages[0]?.messages ?? []).filter((m) => m.status);
      return { ...page, messages: [...localOnly, ...page.messages] };
    },
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    refetchInterval: isSending ? false : POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });

  const messages = query.data?.pages.flatMap((page) => page.messages) ?? [];

  return { ...query, messages };
}

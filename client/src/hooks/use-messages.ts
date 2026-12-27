import { useInfiniteQuery } from "@tanstack/react-query";

import { getMessages } from "@/services/messageService";

export const messagesQueryKey = (conversationId: number) =>
  ["conversations", conversationId, "messages"] as const;

export function useMessages(conversationId: number) {
  const query = useInfiniteQuery({
    queryKey: messagesQueryKey(conversationId),
    queryFn: ({ pageParam }) => getMessages(conversationId, pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  const messages = query.data?.pages.flatMap((page) => page.messages) ?? [];

  return { ...query, messages };
}

import { useQuery } from "@tanstack/react-query";

import { getConversations } from "@/services/conversationService";

const POLL_INTERVAL_MS = 10_000;

export const conversationsQueryKey = ["conversations", "list"] as const;

export function useConversations() {
  return useQuery({
    queryKey: conversationsQueryKey,
    queryFn: getConversations,
    refetchInterval: POLL_INTERVAL_MS,
  });
}

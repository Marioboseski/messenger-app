import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

import { conversationsQueryKey } from "@/hooks/use-conversations";
import { markAsRead } from "@/services/messageService";
import type { ChatMessage } from "@/types/message";

export function useMarkAsRead(conversationId: number, myId: number, messages: ChatMessage[]) {
  const lastMarkedId = useRef(0);
  const queryClient = useQueryClient();

  const { mutate } = useMutation({
    mutationFn: (messageId: number) => markAsRead(conversationId, messageId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: conversationsQueryKey }),
    onError: () => {
      lastMarkedId.current = 0;
    },
  });

  const newestIncomingId = messages.find((m) => m.id > 0 && m.senderId !== myId)?.id;

  useEffect(() => {
    if (newestIncomingId && newestIncomingId > lastMarkedId.current) {
      lastMarkedId.current = newestIncomingId;
      mutate(newestIncomingId);
    }
  }, [newestIncomingId, mutate]);
}

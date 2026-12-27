import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

import { markAsRead } from "@/services/messageService";
import type { ChatMessage } from "@/types/message";

export function useMarkAsRead(conversationId: number, myId: number, messages: ChatMessage[]) {
  const lastMarkedId = useRef(0);

  const { mutate } = useMutation({
    mutationFn: (messageId: number) => markAsRead(conversationId, messageId),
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

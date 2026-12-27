import { Text, View } from "react-native";

import { formatTime } from "@/lib/format-date";
import type { Message } from "@/types/message";

type MessageBubbleProps = {
  message: Message;
  isMine: boolean;
  isGrouped: boolean;
};

export function MessageBubble({ message, isMine, isGrouped }: MessageBubbleProps) {
  return (
    <View className={`${isGrouped ? "mt-1" : "mt-3"} ${isMine ? "items-end" : "items-start"}`}>
      <View
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
          isMine ? "rounded-br-md bg-primary" : "rounded-bl-md border border-line bg-surface"
        }`}
      >
        <Text className={`text-base leading-6 ${isMine ? "text-white" : "text-ink"}`}>
          {message.body}
        </Text>
      </View>
      <Text className="mx-1 mt-1 text-[11px] text-muted">{formatTime(message.createdAt)}</Text>
    </View>
  );
}

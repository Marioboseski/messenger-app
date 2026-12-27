import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { formatTime } from "@/lib/format-date";
import type { ChatMessage } from "@/types/message";

type MessageBubbleProps = {
  message: ChatMessage;
  isMine: boolean;
  isGrouped: boolean;
  isRead?: boolean;
  onRetry?: (message: ChatMessage) => void;
};

function MessageMeta({ message, isRead }: { message: ChatMessage; isRead: boolean }) {
  if (message.status === "sending") {
    return (
      <View className="mx-1 mt-1 flex-row items-center gap-1">
        <SymbolView name={{ ios: "clock", android: "schedule", web: "schedule" }} tintColor={colors.muted} size={11} />
        <Text className="text-[11px] text-muted">Sending…</Text>
      </View>
    );
  }

  if (message.status === "failed") {
    return (
      <View className="mx-1 mt-1 flex-row items-center gap-1">
        <SymbolView
          name={{ ios: "exclamationmark.circle.fill", android: "error", web: "error" }}
          tintColor={colors.danger}
          size={12}
        />
        <Text className="text-[11px] font-medium text-red-700">Not sent · Tap to retry</Text>
      </View>
    );
  }

  return (
    <Text className="mx-1 mt-1 text-[11px] text-muted">
      {formatTime(message.createdAt)}
      {isRead && <Text className="font-medium text-primary"> · Read</Text>}
    </Text>
  );
}

export function MessageBubble({
  message,
  isMine,
  isGrouped,
  isRead = false,
  onRetry,
}: MessageBubbleProps) {
  const isFailed = message.status === "failed";

  return (
    <Pressable
      disabled={!isFailed}
      onPress={() => onRetry?.(message)}
      accessibilityRole={isFailed ? "button" : undefined}
      className={`${isGrouped ? "mt-1" : "mt-3"} ${isMine ? "items-end" : "items-start"}`}
    >
      <View
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
          isMine ? "rounded-br-md bg-primary" : "rounded-bl-md border border-line bg-surface"
        } ${message.status === "sending" ? "opacity-70" : ""} ${isFailed ? "opacity-60" : ""}`}
      >
        <Text className={`text-base leading-6 ${isMine ? "text-white" : "text-ink"}`}>
          {message.body}
        </Text>
      </View>
      <MessageMeta message={message} isRead={isRead} />
    </Pressable>
  );
}

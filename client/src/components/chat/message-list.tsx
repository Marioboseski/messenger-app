import type { RefObject } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";

import { DaySeparator } from "@/components/chat/day-separator";
import { MessageBubble } from "@/components/chat/message-bubble";
import { EmptyState } from "@/components/ui/empty-state";
import { colors } from "@/constants/colors";
import { useMarkAsRead } from "@/hooks/use-mark-as-read";
import { useMessages } from "@/hooks/use-messages";
import { isSameDay } from "@/lib/format-date";
import type { ChatMessage } from "@/types/message";

const GROUP_WINDOW_MS = 5 * 60 * 1000;

type MessageListProps = {
  conversationId: number;
  myId: number;
  emptyTitle: string;
  listRef: RefObject<FlatList<ChatMessage> | null>;
  onRetry: (message: ChatMessage) => void;
  readByOtherUpTo: number | null;
};

export function MessageList({
  conversationId,
  myId,
  emptyTitle,
  listRef,
  onRetry,
  readByOtherUpTo,
}: MessageListProps) {
  const { messages, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useMessages(conversationId);

  useMarkAsRead(conversationId, myId, messages);

  const lastReadMineId =
    readByOtherUpTo === null
      ? undefined
      : messages.find((m) => m.senderId === myId && m.id > 0 && m.id <= readByOtherUpTo)?.id;

  if (isPending) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <EmptyState
        icon={{ ios: "wifi.exclamationmark", android: "wifi_off", web: "wifi_off" }}
        title="Couldn't load messages"
        description="Check your connection and try again."
      />
    );
  }

  if (messages.length === 0) {
    return (
      <EmptyState
        icon={{ ios: "hand.wave", android: "waving_hand", web: "waving_hand" }}
        title="No messages yet"
        description={`Say hi to ${emptyTitle}.`}
      />
    );
  }

  return (
    <FlatList
      ref={listRef}
      inverted
      data={messages}
      keyExtractor={(message) => String(message.id)}
      renderItem={({ item, index }) => {
        const older = messages[index + 1];
        const isFirstOfDay = !older || !isSameDay(older.createdAt, item.createdAt);
        const isGrouped =
          !isFirstOfDay &&
          older.senderId === item.senderId &&
          new Date(item.createdAt).getTime() - new Date(older.createdAt).getTime() <
            GROUP_WINDOW_MS;

        return (
          <View>
            {isFirstOfDay && <DaySeparator date={item.createdAt} />}
            <MessageBubble
              message={item}
              isMine={item.senderId === myId}
              isGrouped={isGrouped}
              isRead={item.id === lastReadMineId}
              onRetry={onRetry}
            />
          </View>
        );
      }}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage) fetchNextPage();
      }}
      onEndReachedThreshold={0.3}
      ListFooterComponent={
        isFetchingNextPage ? (
          <ActivityIndicator className="my-4" color={colors.primary} />
        ) : !hasNextPage ? (
          <Text className="my-4 text-center text-xs text-muted">
            This is the beginning of your conversation
          </Text>
        ) : undefined
      }
      contentContainerClassName="px-3 py-3"
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
    />
  );
}

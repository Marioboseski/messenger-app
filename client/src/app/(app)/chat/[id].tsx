import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useRef } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { MessageInput } from "@/components/chat/message-input";
import { MessageList } from "@/components/chat/message-list";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { colors } from "@/constants/colors";
import { ApiError } from "@/lib/api-error";
import { removeFailedMessage, useSendMessage } from "@/hooks/use-send-message";
import { getConversation } from "@/services/conversationService";
import { useAuthStore } from "@/stores/auth-store";
import type { Conversation } from "@/types/conversation";
import type { ChatMessage } from "@/types/message";

function getChatTitle(conversation: Conversation, myId: number) {
  if (conversation.type === "group" && conversation.group) {
    return {
      avatarId: conversation.id,
      title: conversation.group.name,
      subtitle: `${conversation.participants.length} members`,
      otherUserId: null,
    };
  }

  const other = conversation.participants.find((p) => p.id !== myId);
  return {
    avatarId: other?.id ?? conversation.id,
    title: other?.name ?? "Unknown user",
    subtitle: other ? `@${other.username}` : "",
    otherUserId: other?.id ?? null,
  };
}

function BackButton() {
  return (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel="Back"
      hitSlop={10}
      className="h-10 w-10 items-center justify-center"
    >
      <SymbolView
        name={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }}
        tintColor={colors.ink}
        size={22}
      />
    </Pressable>
  );
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const conversationId = Number(id);
  const isValidId = Number.isInteger(conversationId) && conversationId > 0;
  const myId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();
  const listRef = useRef<FlatList<ChatMessage>>(null);
  // Hooks must run on every render, so they come before the early returns below.
  const { mutate: send } = useSendMessage(conversationId, myId ?? 0);

  const handleSend = (body: string) => {
    send(body);
    // Jump to the newest message (offset 0 is the bottom of the inverted list).
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  const handleRetry = (message: ChatMessage) => {
    removeFailedMessage(queryClient, conversationId, message.id);
    handleSend(message.body);
  };

  const { data: conversation, isPending, error } = useQuery({
    queryKey: ["conversations", conversationId],
    queryFn: () => getConversation(conversationId),
    enabled: isValidId,
    refetchInterval: 3000,
  });

  const notFound = !isValidId || (error instanceof ApiError && error.status === 404);

  if (notFound || error || isPending || !conversation || myId === undefined) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="px-2">
          <BackButton />
        </View>
        {notFound ? (
          <EmptyState
            icon={{ ios: "bubble.left.and.exclamationmark.bubble.right", android: "chat_error", web: "chat_error" }}
            title="Conversation not found"
            description="It doesn't exist or you're not part of it."
          />
        ) : error ? (
          <EmptyState
            icon={{ ios: "wifi.exclamationmark", android: "wifi_off", web: "wifi_off" }}
            title="Couldn't load this chat"
            description="Check your connection and try again."
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color={colors.primary} />
          </View>
        )}
      </SafeAreaView>
    );
  }

  const { avatarId, title, subtitle, otherUserId } = getChatTitle(conversation, myId);
  // Read receipts are shown in 1:1 chats only ("Seen by" for groups can come later).
  const readByOtherUpTo =
    conversation.type === "direct"
      ? (conversation.participants.find((p) => p.id !== myId)?.lastReadMessageId ?? null)
      : null;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-surface">
      {/* Header: back, avatar, name. Tapping the person opens their contact info. */}
      <View className="flex-row items-center gap-2 border-b border-line bg-surface px-2 py-2">
        <BackButton />
        <Pressable
          disabled={otherUserId === null}
          onPress={() =>
            otherUserId !== null &&
            router.push({ pathname: "/user/[id]", params: { id: String(otherUserId) } })
          }
          accessibilityRole="button"
          className="flex-1 flex-row items-center gap-3 active:opacity-70"
        >
          <Avatar id={avatarId} name={title} />
          <View className="flex-1">
            <Text className="text-base font-semibold text-ink" numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text className="text-xs text-muted" numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View className="flex-1 bg-[#ECE9E2]">
          <MessageList
            conversationId={conversation.id}
            myId={myId}
            emptyTitle={title}
            listRef={listRef}
            onRetry={handleRetry}
            readByOtherUpTo={readByOtherUpTo}
          />
        </View>

        <MessageInput onSend={handleSend} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

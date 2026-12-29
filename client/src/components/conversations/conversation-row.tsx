import { Pressable, Text, View } from "react-native";

import { Avatar } from "@/components/ui/avatar";
import { formatListTime } from "@/lib/format-date";
import type { ConversationListItem } from "@/types/conversation";

type ConversationRowProps = {
  conversation: ConversationListItem;
  myId: number;
  onPress: () => void;
};

export function getConversationName(conversation: ConversationListItem) {
  return conversation.group?.name ?? conversation.otherUser?.name ?? "Deleted user";
}

export function ConversationRow({ conversation, myId, onPress }: ConversationRowProps) {
  const name = getConversationName(conversation);
  const { lastMessage, unreadCount } = conversation;
  const hasUnread = unreadCount > 0;
  const preview = lastMessage.senderId === myId ? `You: ${lastMessage.body}` : lastMessage.body;
  // A person keeps their avatar color everywhere; a group uses its conversation id.
  const avatarId = conversation.otherUser?.id ?? conversation.id;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}${hasUnread ? `, ${unreadCount} unread` : ""}`}
      className="flex-row items-center gap-3 px-1 py-3 active:opacity-70"
    >
      <Avatar id={avatarId} name={name} />

      <View className="flex-1">
        <View className="flex-row items-center justify-between gap-2">
          <Text className="flex-1 text-base font-semibold text-ink" numberOfLines={1}>
            {name}
          </Text>
          <Text className={`text-xs ${hasUnread ? "font-semibold text-primary" : "text-muted"}`}>
            {formatListTime(lastMessage.createdAt)}
          </Text>
        </View>

        <View className="mt-0.5 flex-row items-center justify-between gap-2">
          <Text
            className={`flex-1 text-sm ${hasUnread ? "font-medium text-ink" : "text-muted"}`}
            numberOfLines={1}
          >
            {preview}
          </Text>
          {hasUnread && (
            <View className="h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5">
              <Text className="text-[11px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

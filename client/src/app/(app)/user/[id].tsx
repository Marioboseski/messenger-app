import { useMutation, useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";

import { Avatar } from "@/components/ui/avatar";
import { PrimaryButton } from "@/components/auth/primary-button";
import { EmptyState } from "@/components/ui/empty-state";
import { colors } from "@/constants/colors";
import { ApiError } from "@/lib/api-error";
import { queryClient } from "@/lib/query-client";
import { openDirectConversation } from "@/services/conversationService";
import { getUserById } from "@/services/userService";
import type { PublicProfile } from "@/types/user";

function findInSearchCache(userId: number) {
  const cached = queryClient.getQueriesData<PublicProfile[]>({ queryKey: ["users", "search"] });
  for (const [, users] of cached) {
    const match = users?.find((user) => user.id === userId);
    if (match) return match;
  }
  return undefined;
}

function formatLastSeen(lastSeenAt: string | null) {
  if (!lastSeenAt) return "Not available";
  return new Date(lastSeenAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between px-4 py-4">
      <Text className="text-base text-muted">{label}</Text>
      <Text className="ml-4 flex-1 text-right text-base text-ink" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export default function UserInfoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = Number(id);
  const isValidId = Number.isInteger(userId) && userId > 0;

  const openChat = useMutation({
    mutationFn: () => openDirectConversation(userId),
    onSuccess: ({ id: conversationId }) => {
      router.push({ pathname: "/chat/[id]", params: { id: String(conversationId) } });
    },
    onError: (error) => {
      console.warn("Open chat failed:", error.message);
    },
  });

  const { data: user, isPending, error } = useQuery({
    queryKey: ["users", userId],
    queryFn: () => getUserById(userId),
    enabled: isValidId,
    placeholderData: () => findInSearchCache(userId),
  });

  if (!isValidId || (error instanceof ApiError && error.status === 404)) {
    return (
      <View className="flex-1 bg-background">
        <EmptyState
          icon={{ ios: "person.crop.circle.badge.questionmark", android: "person_off", web: "person_off" }}
          title="User not found"
          description="This account doesn't exist or was removed."
        />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-background">
        <EmptyState
          icon={{ ios: "wifi.exclamationmark", android: "wifi_off", web: "wifi_off" }}
          title="Couldn't load this profile"
          description="Check your connection and try again."
        />
      </View>
    );
  }

  if (isPending || !user) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="px-5 pb-10 pt-2">
      <View className="items-center">
        <Avatar id={user.id} name={user.name} size="xl" />
        <Text className="mt-4 text-center text-2xl font-bold text-ink">{user.name}</Text>
        <Text className="mt-1 text-base text-muted">@{user.username}</Text>
      </View>

      <View className="mt-6">
        <PrimaryButton
          title="Message"
          loading={openChat.isPending}
          onPress={() => openChat.mutate()}
        />
      </View>

      <Text className="mb-2 ml-1 mt-8 text-xs font-semibold uppercase tracking-wider text-muted">
        Info
      </Text>
      <View className="rounded-2xl border border-line bg-surface">
        <InfoRow label="Username" value={`@${user.username}`} />
        <View className="ml-4 h-px bg-line" />
        <InfoRow label="Last seen" value={formatLastSeen(user.lastSeenAt)} />
      </View>
    </ScrollView>
  );
}

import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from "react-native";

import { ConversationRow, getConversationName } from "@/components/conversations/conversation-row";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChips } from "@/components/ui/filter-chips";
import { Screen } from "@/components/ui/screen";
import { SearchField } from "@/components/ui/search-field";
import { colors } from "@/constants/colors";
import { useConversations } from "@/hooks/use-conversations";
import { useAuthStore } from "@/stores/auth-store";

type Filter = "all" | "unread";

// "Groups" joins these once groups exist.
const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
];

export default function MessagesScreen() {
  const myId = useAuthStore((state) => state.user?.id);
  const { data: conversations, isPending, isError, refetch } = useConversations();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  // Own flag instead of isRefetching: the 10s background poll must not show the pull spinner.
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);

  const handlePullRefresh = async () => {
    setIsPullRefreshing(true);
    await refetch();
    setIsPullRefreshing(false);
  };

  const openContacts = () => router.navigate("/contacts");

  // Search and filters run on the phone: this is MY list, already loaded and small,
  // unlike Contacts, which searches every user on the server.
  const visible = useMemo(() => {
    const text = search.trim().toLowerCase();
    return (conversations ?? []).filter((conversation) => {
      if (filter === "unread" && conversation.unreadCount === 0) return false;
      if (!text) return true;
      const name = getConversationName(conversation).toLowerCase();
      const username = conversation.otherUser?.username.toLowerCase() ?? "";
      return name.includes(text) || username.includes(text);
    });
  }, [conversations, search, filter]);

  const composeButton = (
    <Pressable
      onPress={openContacts}
      accessibilityRole="button"
      accessibilityLabel="New message"
      className="h-12 w-12 items-center justify-center rounded-full bg-primary active:opacity-80"
    >
      <SymbolView
        name={{ ios: "square.and.pencil", android: "edit", web: "edit" }}
        tintColor="#FFFFFF"
        size={20}
      />
    </Pressable>
  );

  const renderContent = () => {
    if (isPending || myId === undefined) {
      return (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      );
    }

    if (isError && !conversations) {
      return (
        <EmptyState
          icon={{ ios: "wifi.exclamationmark", android: "wifi_off", web: "wifi_off" }}
          title="Couldn't load your chats"
          description="Check your connection and pull down to try again."
        />
      );
    }

    if (conversations.length === 0) {
      return (
        <EmptyState
          icon={{ ios: "bubble.left.and.bubble.right", android: "forum", web: "forum" }}
          title="No conversations yet"
          description="Your chats will show up here."
        >
          <Pressable
            onPress={openContacts}
            accessibilityRole="button"
            className="h-12 items-center justify-center rounded-2xl bg-primary px-6 active:opacity-80"
          >
            <Text className="text-base font-semibold text-white">Find people</Text>
          </Pressable>
        </EmptyState>
      );
    }

    return (
      <>
        <SearchField value={search} onChangeText={setSearch} placeholder="Search" variant="filled" />
        <View className="mt-3">
          <FilterChips options={FILTERS} value={filter} onChange={setFilter} />
        </View>

        <FlatList
          data={visible}
          keyExtractor={(conversation) => String(conversation.id)}
          renderItem={({ item }) => (
            <ConversationRow
              conversation={item}
              myId={myId}
              onPress={() =>
                router.push({ pathname: "/chat/[id]", params: { id: String(item.id) } })
              }
            />
          )}
          ItemSeparatorComponent={() => <View className="ml-[60px] h-px bg-line" />}
          refreshControl={
            <RefreshControl
              refreshing={isPullRefreshing}
              onRefresh={handlePullRefresh}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <Text className="mt-10 text-center text-base text-muted">
              {filter === "unread" && !search ? "You're all caught up." : "No chats match your search."}
            </Text>
          }
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          className="mt-2"
          contentContainerClassName="pb-6"
        />
      </>
    );
  };

  return (
    <Screen title="Messages" action={composeButton}>
      {renderContent()}
    </Screen>
  );
}

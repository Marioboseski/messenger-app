import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";

import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";
import { SearchField } from "@/components/ui/search-field";
import { UserRow } from "@/components/users/user-row";
import { colors } from "@/constants/colors";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { searchUsers } from "@/services/userService";

export default function ContactsScreen() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query.trim(), 300);

  const { data: users, isFetching, isError } = useQuery({
    queryKey: ["users", "search", debouncedQuery],
    queryFn: () => searchUsers(debouncedQuery),
    enabled: debouncedQuery.length > 0,
    placeholderData: keepPreviousData,
  });

  const hasQuery = debouncedQuery.length > 0;

  return (
    <Screen title="Contacts" subtitle="Find people to chat with">
      <SearchField
        value={query}
        onChangeText={setQuery}
        placeholder="Search by name or @username"
      />

      <View className="mt-4 flex-1">
        {!hasQuery ? (
          <EmptyState
            icon={{ ios: "person.2", android: "group", web: "group" }}
            title="Find your people"
            description="Search by name or username to start a conversation."
          />
        ) : isError ? (
          <EmptyState
            icon={{ ios: "wifi.exclamationmark", android: "wifi_off", web: "wifi_off" }}
            title="Couldn't load results"
            description="Check your connection and try again."
          />
        ) : users && users.length === 0 ? (
          <EmptyState
            icon={{ ios: "magnifyingglass", android: "search", web: "search" }}
            title="No users found"
            description={`Nobody matches "${debouncedQuery}".`}
          />
        ) : (
          <>
            <View className="mb-2 flex-row items-center justify-between px-1">
              <Text className="text-xs font-semibold uppercase tracking-wider text-muted">
                People{users ? ` · ${users.length}` : ""}
              </Text>
              {isFetching && <ActivityIndicator size="small" color={colors.primary} />}
            </View>
            <FlatList
              data={users ?? []}
              keyExtractor={(user) => String(user.id)}
              renderItem={({ item }) => (
                <UserRow
                  user={item}
                  onPress={() =>
                    router.push({ pathname: "/user/[id]", params: { id: String(item.id) } })
                  }
                />
              )}
              ItemSeparatorComponent={() => <View className="ml-[76px] h-px bg-line" />}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              className="rounded-2xl border border-line bg-surface"
              contentContainerClassName="py-1"
              style={{ flexGrow: 0 }}
            />
          </>
        )}
      </View>
    </Screen>
  );
}

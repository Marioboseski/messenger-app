import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, Text } from "react-native";

import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";

export default function MessagesScreen() {
  const openContacts = () => router.navigate("/contacts");

  return (
    <Screen
      title="Messages"
      action={
        // Compose button from the design: start a new chat by finding someone.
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
      }
    >
      {/* The conversation list comes with the Conversations API. */}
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
    </Screen>
  );
}

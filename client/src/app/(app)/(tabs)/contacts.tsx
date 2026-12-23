import { Text } from "react-native";

import { Screen } from "@/components/ui/screen";

export default function ContactsScreen() {
  return (
    <Screen title="Contacts">
      {/* User search (GET /api/users/search) comes in the next step. */}
      <Text className="text-base text-muted">Search for people to start a chat.</Text>
    </Screen>
  );
}

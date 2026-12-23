import { Text } from "react-native";

import { Screen } from "@/components/ui/screen";

export default function MessagesScreen() {
  return (
    <Screen title="Messages">
      {/* The conversation list comes with the Conversations API. */}
      <Text className="text-base text-muted">No conversations yet.</Text>
    </Screen>
  );
}

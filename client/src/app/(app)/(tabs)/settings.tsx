import { Pressable, Text } from "react-native";

import { Screen } from "@/components/ui/screen";
import { useAuthStore } from "@/stores/auth-store";

export default function SettingsScreen() {
  const signOut = useAuthStore((state) => state.signOut);

  return (
    <Screen title="Settings">
      {/* Profile card and editing (PATCH /api/users/me) come in the next step. */}
      <Pressable
        onPress={signOut}
        accessibilityRole="button"
        className="h-14 items-center justify-center rounded-2xl border border-line bg-surface active:opacity-80"
      >
        <Text className="text-base font-semibold text-red-700">Log out</Text>
      </Pressable>
    </Screen>
  );
}

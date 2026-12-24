import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { Avatar } from "@/components/ui/avatar";
import { Screen } from "@/components/ui/screen";
import { colors } from "@/constants/colors";
import { useAuthStore } from "@/stores/auth-store";

export default function SettingsScreen() {
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  if (!user) return null;

  return (
    <Screen title="Settings">
      <View className="gap-4">
        <Pressable
          onPress={() => router.push("/edit-profile")}
          accessibilityRole="button"
          accessibilityLabel="Edit profile"
          className="flex-row items-center gap-4 rounded-2xl border border-line bg-surface p-4 active:opacity-80"
        >
          <Avatar id={user.id} name={user.name} size="lg" />
          <View className="flex-1">
            <Text className="text-lg font-semibold text-ink" numberOfLines={1}>
              {user.name}
            </Text>
            <Text className="text-sm text-muted" numberOfLines={1}>
              @{user.username}
            </Text>
          </View>
          <SymbolView
            name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }}
            tintColor={colors.muted}
            size={18}
          />
        </Pressable>

        <Pressable
          onPress={signOut}
          accessibilityRole="button"
          className="h-14 items-center justify-center rounded-2xl border border-line bg-surface active:opacity-80"
        >
          <Text className="text-base font-semibold text-red-700">Log out</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

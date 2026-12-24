import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { Avatar } from "@/components/ui/avatar";
import { colors } from "@/constants/colors";
import type { PublicProfile } from "@/types/user";

type UserRowProps = {
  user: PublicProfile;
  onPress?: () => void;
};

export function UserRow({ user, onPress }: UserRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="flex-row items-center gap-3 px-4 py-3 active:bg-background"
    >
      <Avatar id={user.id} name={user.name} />
      <View className="flex-1">
        <Text className="text-base font-semibold text-ink" numberOfLines={1}>
          {user.name}
        </Text>
        <Text className="text-sm text-muted" numberOfLines={1}>
          @{user.username}
        </Text>
      </View>
      <View className="h-9 w-9 items-center justify-center rounded-full bg-teal-50">
        <SymbolView
          name={{ ios: "bubble.left", android: "chat_bubble_outline", web: "chat_bubble_outline" }}
          tintColor={colors.primary}
          size={16}
        />
      </View>
    </Pressable>
  );
}

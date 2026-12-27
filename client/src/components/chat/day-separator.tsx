import { Text, View } from "react-native";

import { formatDayLabel } from "@/lib/format-date";

export function DaySeparator({ date }: { date: string }) {
  return (
    <View className="my-3 items-center">
      <Text className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted">
        {formatDayLabel(date)}
      </Text>
    </View>
  );
}

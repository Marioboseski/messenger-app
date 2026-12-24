import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ScreenProps = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children?: ReactNode;
};

export function Screen({ title, subtitle, action, children }: ScreenProps) {
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-background">
      <View className="flex-1 px-5 pt-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-3xl font-bold text-ink">{title}</Text>
            {subtitle && <Text className="mt-1 text-base text-muted">{subtitle}</Text>}
          </View>
          {action}
        </View>
        <View className="mt-6 flex-1">{children}</View>
      </View>
    </SafeAreaView>
  );
}

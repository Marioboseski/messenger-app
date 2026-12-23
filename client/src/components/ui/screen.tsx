import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ScreenProps = {
  title: string;
  children?: ReactNode;
};

// Base layout for the tab screens: safe area, background and the big title from the design.
export function Screen({ title, children }: ScreenProps) {
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-background">
      <View className="flex-1 px-5 pt-4">
        <Text className="text-3xl font-bold text-ink">{title}</Text>
        <View className="mt-6 flex-1">{children}</View>
      </View>
    </SafeAreaView>
  );
}

import { SymbolView } from "expo-symbols";
import type { ComponentProps, ReactNode } from "react";
import { Text, View } from "react-native";

import { colors } from "@/constants/colors";

type EmptyStateProps = {
  icon: ComponentProps<typeof SymbolView>["name"];
  title: string;
  description: string;
  children?: ReactNode;
};

export function EmptyState({ icon, title, description, children }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-8 pb-16">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-teal-50">
        <SymbolView name={icon} tintColor={colors.primary} size={28} />
      </View>
      <Text className="text-center text-lg font-semibold text-ink">{title}</Text>
      <Text className="mt-1 text-center text-base text-muted">{description}</Text>
      {children && <View className="mt-5">{children}</View>}
    </View>
  );
}

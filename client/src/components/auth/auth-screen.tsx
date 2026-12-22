import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";

type AuthScreenProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
};

// Shared layout for the login and register screens (same design for both).
export function AuthScreen({ title, subtitle, children, footer }: AuthScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerClassName="flex-grow px-6 pb-8 pt-12"
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6 h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            <SymbolView
              name={{ ios: "bubble.left", android: "chat_bubble_outline", web: "chat_bubble_outline" }}
              tintColor="#FFFFFF"
              size={26}
            />
          </View>

          <Text className="text-3xl font-bold text-ink">{title}</Text>
          <Text className="mt-2 text-base text-muted">{subtitle}</Text>

          <View className="mt-8 gap-5">{children}</View>

          {/* Pushes the footer to the bottom of the screen */}
          <View className="flex-1" />

          <View className="mt-10 flex-row justify-center">{footer}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

import { SymbolView } from "expo-symbols";
import { Pressable, TextInput, View, type TextInputProps } from "react-native";

import { colors } from "@/constants/colors";

type SearchFieldProps = Omit<TextInputProps, "value" | "onChangeText"> & {
  value: string;
  onChangeText: (text: string) => void;
};

export function SearchField({ value, onChangeText, ...inputProps }: SearchFieldProps) {
  return (
    <View className="h-12 flex-row items-center gap-2 rounded-2xl border border-line bg-surface px-4">
      <SymbolView
        name={{ ios: "magnifyingglass", android: "search", web: "search" }}
        tintColor={colors.muted}
        size={18}
      />
      <TextInput
        className="flex-1 text-base text-ink"
        placeholderTextColor="#9A968D"
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        {...inputProps}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText("")} accessibilityLabel="Clear search" hitSlop={8}>
          <SymbolView
            name={{ ios: "xmark.circle.fill", android: "cancel", web: "cancel" }}
            tintColor={colors.muted}
            size={18}
          />
        </Pressable>
      )}
    </View>
  );
}

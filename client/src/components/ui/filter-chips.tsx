import { Pressable, Text, View } from "react-native";

type FilterChipsProps<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

// Row of pill buttons; the selected one is dark, like the design.
export function FilterChips<T extends string>({ options, value, onChange }: FilterChipsProps<T>) {
  return (
    <View className="flex-row gap-2">
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            className={`h-9 justify-center rounded-full px-4 ${
              isActive ? "bg-ink" : "border border-line bg-surface"
            }`}
          >
            <Text className={`text-sm font-medium ${isActive ? "text-white" : "text-ink"}`}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

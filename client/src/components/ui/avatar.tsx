import { Text, View } from "react-native";

const PALETTES = [
  "bg-pink-100 text-pink-800",
  "bg-sky-100 text-sky-800",
  "bg-emerald-100 text-emerald-800",
  "bg-amber-100 text-amber-800",
  "bg-violet-100 text-violet-800",
  "bg-cyan-100 text-cyan-800",
] as const;

const SIZES = {
  md: { box: "h-12 w-12", text: "text-base" },
  lg: { box: "h-14 w-14", text: "text-lg" },
  xl: { box: "h-24 w-24", text: "text-3xl" },
} as const;

type AvatarProps = {
  id: number;
  name: string;
  size?: keyof typeof SIZES;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function Avatar({ id, name, size = "md" }: AvatarProps) {
  const [bg, fg] = PALETTES[id % PALETTES.length].split(" ");
  const { box, text } = SIZES[size];

  return (
    <View className={`${box} ${bg} items-center justify-center rounded-full`}>
      <Text className={`${text} ${fg} font-semibold`}>{getInitials(name)}</Text>
    </View>
  );
}

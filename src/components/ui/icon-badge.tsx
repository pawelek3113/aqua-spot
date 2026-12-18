import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useColorScheme, View } from "react-native";

import { THEME_COLORS } from "@/constants/theme";
import { cn } from "@/lib/utils";

type IconBadgeProps = Omit<SymbolViewProps, "className"> & {
  className?: string;
};

export function IconBadge({
  className,
  size = 22,
  weight = "semibold",
  tintColor,
  ...symbolProps
}: IconBadgeProps) {
  const colorScheme = useColorScheme();
  const colors = THEME_COLORS[colorScheme === "dark" ? "dark" : "light"];

  return (
    <View
      className={cn(
        "bg-muted size-11 items-center justify-center rounded-2xl",
        className,
      )}
    >
      <SymbolView
        size={size}
        weight={weight}
        tintColor={tintColor ?? colors.mutedForeground}
        {...symbolProps}
      />
    </View>
  );
}

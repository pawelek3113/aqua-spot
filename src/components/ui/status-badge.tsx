import { SymbolView, type SFSymbol } from "expo-symbols";
import { Text, useColorScheme, View } from "react-native";

import { SPOT_STATUS_LABELS } from "@/constants/spot-labels";
import { cn } from "@/lib/utils";
import type { SpotStatus } from "@/types/spot";

interface StatusBadgeProps {
  status: SpotStatus;
  className?: string;
}

type StatusStyle = {
  container: string;
  text: string;
  icon: { ios: SFSymbol; android: "check_circle" | "error" | "ac_unit" };
  tintLight: string;
  tintDark: string;
};

const STATUS_CONFIG: Record<SpotStatus, StatusStyle> = {
  working: {
    container: "bg-emerald-100 dark:bg-emerald-950",
    text: "text-emerald-800 dark:text-emerald-200",
    icon: { ios: "checkmark.circle.fill", android: "check_circle" },
    tintLight: "#065f46",
    tintDark: "#a7f3d0",
  },
  broken: {
    container: "bg-rose-100 dark:bg-rose-950",
    text: "text-rose-800 dark:text-rose-200",
    icon: { ios: "exclamationmark.triangle.fill", android: "error" },
    tintLight: "#9f1239",
    tintDark: "#fecdd3",
  },
  winter_closed: {
    container: "bg-sky-100 dark:bg-sky-950",
    text: "text-sky-800 dark:text-sky-200",
    icon: { ios: "snowflake", android: "ac_unit" },
    tintLight: "#075985",
    tintDark: "#bae6fd",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const label = SPOT_STATUS_LABELS[status] ?? status;
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.working;

  return (
    <View
      className={cn(
        "flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5",
        config.container,
        className,
      )}
    >
      <SymbolView
        name={config.icon}
        size={15}
        weight="semibold"
        tintColor={isDark ? config.tintDark : config.tintLight}
      />
      <Text className={cn("text-xs font-semibold", config.text)}>{label}</Text>
    </View>
  );
}

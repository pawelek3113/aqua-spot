import { Text, View } from "react-native";
import { SPOT_STATUS_LABELS } from "@/constants/spot-labels";
import { cn } from "@/lib/utils";
import type { SpotStatus } from "@/types/spot";

interface StatusBadgeProps {
  status: SpotStatus;
  className?: string;
}

const STATUS_CONFIG: Record<SpotStatus, { container: string; text: string }> = {
  working: {
    container: "bg-emerald-500/15 border-emerald-500/30",
    text: "text-emerald-700 dark:text-emerald-300",
  },
  broken: {
    container: "bg-rose-500/15 border-rose-500/30",
    text: "text-rose-700 dark:text-rose-300",
  },
  winter_closed: {
    container: "bg-sky-500/15 border-sky-500/30",
    text: "text-sky-700 dark:text-sky-300",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const label = SPOT_STATUS_LABELS[status] ?? status;
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.working;

  return (
    <View
      className={cn(
        "self-start rounded-full border px-2.5 py-1",
        config.container,
        className,
      )}
    >
      <Text className={cn("text-xs font-semibold", config.text)}>{label}</Text>
    </View>
  );
}

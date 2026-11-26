import { Text, View } from "react-native";
import { SPOT_STATUS_LABELS } from "@/constants/spot-labels";
import type { SpotStatus } from "@/types/spot";

interface StatusBadgeProps {
  status: SpotStatus;
  className?: string;
}

const STATUS_STYLES: Record<SpotStatus, { container: string; text: string }> = {
  working: {
    container: "bg-emerald-100 border-emerald-300",
    text: "text-emerald-800",
  },
  broken: {
    container: "bg-rose-100 border-rose-300",
    text: "text-rose-800",
  },
  winter_closed: {
    container: "bg-sky-100 border-sky-300",
    text: "text-sky-800",
  },
};

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const label = SPOT_STATUS_LABELS[status] ?? status;
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.working;

  return (
    <View
      className={`self-start rounded-full border px-3 py-1 ${style.container} ${className}`}
    >
      <Text className={`text-xs font-semibold ${style.text}`}>{label}</Text>
    </View>
  );
}

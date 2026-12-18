import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Marker } from "react-native-maps";

import { SPOT_STATUS_LABELS } from "@/constants/spot-labels";
import { cn } from "@/lib/utils";
import type { Spot, SpotStatus } from "@/types/spot";

const SPOT_MARKER_STYLES: Record<
  SpotStatus,
  { head: string; pointer: string }
> = {
  working: {
    head: "bg-emerald-500",
    pointer: "border-t-emerald-500",
  },
  broken: {
    head: "bg-rose-600",
    pointer: "border-t-rose-600",
  },
  winter_closed: {
    head: "bg-sky-600",
    pointer: "border-t-sky-600",
  },
};

type SpotMarkerProps = {
  spot: Spot;
  onPress: () => void;
};

export function SpotMarker({ spot, onPress }: SpotMarkerProps) {
  const [settledStatus, setSettledStatus] = useState<SpotStatus | null>(null);
  const tracksViewChanges = settledStatus !== spot.status;

  useEffect(() => {
    const timer = setTimeout(() => {
      setSettledStatus(spot.status);
    }, 300);

    return () => clearTimeout(timer);
  }, [spot.status]);

  const markerStyle =
    SPOT_MARKER_STYLES[spot.status] ?? SPOT_MARKER_STYLES.working;

  return (
    <Marker
      coordinate={{ latitude: spot.latitude, longitude: spot.longitude }}
      anchor={{ x: 0.5, y: 1 }}
      tracksViewChanges={tracksViewChanges}
      accessibilityLabel={`${spot.name}, status: ${SPOT_STATUS_LABELS[spot.status]}`}
      onPress={onPress}
    >
      <View className="items-center p-0.5" collapsable={false}>
        <View
          className={cn(
            "size-8.5 items-center justify-center rounded-full shadow-md",
            markerStyle.head,
          )}
        >
          <SymbolView
            name={{ ios: "drop.fill", android: "water_drop" }}
            size={17}
            tintColor="#ffffff"
          />
        </View>
        <View
          className={cn(
            "-mt-0.5 size-0 border-x-[6px] border-t-8 border-x-transparent",
            markerStyle.pointer,
          )}
        />
      </View>
    </Marker>
  );
}

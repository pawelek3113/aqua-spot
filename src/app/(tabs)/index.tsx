import { Map } from "@/components/map";
import { useSpots } from "@/hooks/use-spots";
import { SpotStatus } from "@/types/spot";
import { useRouter } from "expo-router";
import { View } from "react-native";
import { Marker } from "react-native-maps";

const SPOT_STATUS_COLOR: Record<SpotStatus, string> = {
  broken: "#EB9A7A",
  winter_closed: "#9A7AEB",
  working: "#7AEB9A",
} as const;

export default function MapScreen() {
  const { spots, isLoading, error } = useSpots();
  const router = useRouter();
  // TODO: toasts?

  return (
    <View className="bg-background flex-1">
      <Map>
        {spots.map((s) => (
          <Marker
            key={s.id}
            coordinate={{ latitude: s.latitude, longitude: s.longitude }}
            pinColor={SPOT_STATUS_COLOR[s.status]}
            onPress={() => router.push(`/spot/${s.id}`)}
          />
        ))}
      </Map>
    </View>
  );
}

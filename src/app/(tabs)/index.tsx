import { Map, type MapActionContext } from "@/components/map";
import { SpotMarker } from "@/components/map/spot-marker";
import { THEME_COLORS } from "@/constants/theme";
import { useSpots } from "@/hooks/use-spots";
import { findNearestSpot } from "@/lib/geo";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import {
  ActivityIndicator,
  Alert,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function MapScreen() {
  // const { spots, isLoading, error } = useSpots();
  const { spots, isLoading } = useSpots();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = THEME_COLORS[colorScheme === "dark" ? "dark" : "light"];
  // TODO: toasts?

  const insets = useSafeAreaInsets();

  const handleFindNearest = async ({
    mapRef,
    getUserCoords,
  }: MapActionContext) => {
    const userCoords = await getUserCoords();
    if (!userCoords) {
      Alert.alert(
        "Brak lokalizacji",
        "Włącz uprawnienia GPS, aby znaleźć najbliższe poidełko.",
      );
      return;
    }

    const nearest = findNearestSpot(userCoords, spots);
    if (!nearest) {
      Alert.alert(
        "Brak punktów",
        "W bazie nie ma jeszcze żadnych dystrybutorów wody.",
      );
      return;
    }

    const latDelta = Math.max(
      Math.abs(userCoords.latitude - nearest.latitude) * 1.8,
      0.008,
    );
    const lngDelta = Math.max(
      Math.abs(userCoords.longitude - nearest.longitude) * 1.8,
      0.008,
    );

    mapRef.current?.animateToRegion(
      {
        latitude: (userCoords.latitude + nearest.latitude) / 2,
        longitude: (userCoords.longitude + nearest.longitude) / 2,
        latitudeDelta: latDelta,
        longitudeDelta: lngDelta,
      },
      1200,
    );
  };

  return (
    <View className="bg-background flex-1">
      {isLoading && (
        <View
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          className="absolute inset-x-0 items-center"
          style={{ top: insets.top + 12 }}
        >
          <View className="border-border bg-card/90 flex-row items-center gap-2 rounded-full border px-4 py-2">
            <ActivityIndicator size="small" color={colors.primary} />
            <Text className="text-foreground text-xs font-medium">
              Wczytywanie punktów…
            </Text>
          </View>
        </View>
      )}
      <Map
        customButtons={[
          {
            content: (
              <SymbolView
                name={{ ios: "plus", android: "add" }}
                size={24}
                tintColor={colors.foreground}
              />
            ),
            onPress: () => router.push("/spot/new"),
            accessibilityLabel: "Dodaj nowy punkt wody",
            accessibilityHint:
              "Otwiera formularz dodawania nowego dystrybutora wody",
          },
          {
            content: (
              <SymbolView
                name={{ ios: "drop.fill", android: "water_drop" }}
                size={22}
                tintColor={colors.primary}
              />
            ),
            requiresLocation: true,
            disabled: spots.length === 0,
            onPress: handleFindNearest,
            accessibilityLabel: "Znajdź najbliższe poidełko",
            accessibilityHint:
              "Przybliża mapę, aby pokazać Twoją lokalizację i najbliższy punkt wody",
          },
        ]}
      >
        {spots.map((s) => (
          <SpotMarker
            key={s.id}
            spot={s}
            onPress={() => router.push(`/spot/${s.id}`)}
          />
        ))}
      </Map>
    </View>
  );
}

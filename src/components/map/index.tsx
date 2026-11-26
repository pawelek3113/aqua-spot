import { THEME_COLORS } from "@/constants/theme";
import { type Coords, useLocation } from "@/hooks/use-location";
import { SymbolView } from "expo-symbols";
import { ReactNode, RefObject, useEffect, useRef } from "react";
import { Alert, Platform, useColorScheme, View } from "react-native";
import MapView from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassButton } from "../ui/glass-button";

const DEFAULT_REGION = {
  latitude: 51.8929305,
  longitude: 19.2495607,
  latitudeDelta: 7.0,
  longitudeDelta: 7.0,
};

export type MapActionContext = {
  mapRef: RefObject<MapView | null>;
  getUserCoords: () => Promise<Coords | null>;
};

type MapCustomButton = {
  content: ReactNode;
  onPress: (ctx: MapActionContext) => void | Promise<void>;
  accessibilityLabel: string;
  accessibilityHint?: string;
};

type MapProps = {
  children?: ReactNode;
  customButtons?: MapCustomButton[];
};

export const Map = ({ customButtons, children }: MapProps) => {
  const mapRef = useRef<MapView>(null);
  const hasCenteredInitially = useRef(false);
  const { coords, refreshLocation } = useLocation();
  const insets = useSafeAreaInsets();
  const bottomOffset = Platform.OS === "ios" ? insets.bottom + 72 : 20;

  const colorScheme = useColorScheme();
  const colors = THEME_COLORS[colorScheme === "dark" ? "dark" : "light"];

  useEffect(() => {
    if (!coords || hasCenteredInitially.current) return;
    hasCenteredInitially.current = true;

    mapRef.current?.animateToRegion(
      {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      },
      600,
    );
  }, [coords]);

  const getUserCoords = async (): Promise<Coords | null> => {
    return (await refreshLocation()) ?? coords;
  };

  const handleCenterUser = async () => {
    const target = await getUserCoords();
    if (!target) {
      // TODO: temp
      Alert.alert(
        "Brak lokalizacji",
        "Włącz uprawnienia GPS, aby wycentrować mapę na swojej pozycji.",
      );
      return;
    }

    mapRef.current?.animateToRegion(
      {
        latitude: target.latitude,
        longitude: target.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      },
      600,
    );
  };

  return (
    <View className="flex-1">
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        accessibilityLabel="Mapa dystrybutorów wody pitnej"
        showsCompass
        initialRegion={DEFAULT_REGION}
        showsUserLocation
        showsMyLocationButton={false}
        toolbarEnabled={false}
      >
        {children}
      </MapView>

      <View
        pointerEvents="box-none"
        className="absolute right-4 gap-3"
        style={{ bottom: bottomOffset }}
      >
        {customButtons?.map((b, idx) => (
          <GlassButton
            key={idx}
            onPress={() => b.onPress({ mapRef, getUserCoords })}
            accessibilityLabel={b.accessibilityLabel}
            accessibilityHint={b.accessibilityHint}
          >
            {b.content}
          </GlassButton>
        ))}
        <GlassButton
          onPress={handleCenterUser}
          accessibilityLabel="Wycentruj na mojej lokalizacji"
          accessibilityHint="Przybliża mapę do Twojej aktualnej pozycji GPS"
        >
          <SymbolView
            name={{ ios: "location.fill", android: "my_location" }}
            size={22}
            tintColor={colors.foreground}
          />
        </GlassButton>
      </View>
    </View>
  );
};

import { useLocation } from "@/hooks/use-location";
import { useEffect, useRef } from "react";
import MapView from "react-native-maps";

const DEFAULT_REGION = {
  latitude: 51.8929305,
  longitude: 19.2495607,
  latitudeDelta: 7.0,
  longitudeDelta: 7.0,
};

export const Map = () => {
  const mapRef = useRef<MapView>(null);
  const { coords } = useLocation();

  useEffect(() => {
    if (!coords) return;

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

  return (
    <MapView
      style={{ flex: 1 }}
      showsCompass
      initialRegion={DEFAULT_REGION}
      showsUserLocation
      ref={mapRef}
    />
  );
};

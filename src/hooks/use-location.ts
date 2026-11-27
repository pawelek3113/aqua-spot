import * as Location from "expo-location";
import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";

export interface Coords {
  latitude: number;
  longitude: number;
}

async function getCurrentCoords(): Promise<{
  coords: Coords | null;
  denied: boolean;
}> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    return { coords: null, denied: true };
  }

  try {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      coords: {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      },
      denied: false,
    };
  } catch {
    const lastKnown = await Location.getLastKnownPositionAsync();
    if (lastKnown) {
      return {
        coords: {
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
        },
        denied: false,
      };
    }
    return { coords: null, denied: false };
  }
}

export function useLocation() {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    getCurrentCoords()
      .then((result) => {
        if (cancelled) return;
        setPermissionDenied(result.denied);
        if (result.coords) setCoords(result.coords);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState !== "active") return;

      getCurrentCoords().then((result) => {
        if (cancelled) return;
        setPermissionDenied(result.denied);
        if (result.coords) setCoords(result.coords);
      });
    });

    return () => {
      cancelled = true;
      subscription.remove();
    };
  }, []);

  const refreshLocation = useCallback(async (): Promise<Coords | null> => {
    setIsLoading(true);
    try {
      const result = await getCurrentCoords();
      setPermissionDenied(result.denied);
      if (result.coords) setCoords(result.coords);
      return result.coords;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { coords, permissionDenied, isLoading, refreshLocation };
}

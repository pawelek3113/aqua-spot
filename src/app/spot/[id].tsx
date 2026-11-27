import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";

import { StarRating } from "@/components/ui/star-rating";
import { StatusBadge } from "@/components/ui/status-badge";
import { WATER_TYPE_LABELS } from "@/constants/spot-labels";
import { useSpot } from "@/hooks/use-spots";
import { getSpotReviews } from "@/services/spots.service";
import type { Review } from "@/types/spot";

export default function SpotDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  // Pobieranie danych punktu z TanStack Query
  const { spot, isLoading: isSpotLoading } = useSpot(id);

  // Pobieranie opinii
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isReviewsLoading, setIsReviewsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let isMounted = true;

    getSpotReviews(id)
      .then((data) => {
        if (isMounted) setReviews(data);
      })
      .catch((err) => console.error("Błąd podczas pobierania opinii:", err))
      .finally(() => {
        if (isMounted) setIsReviewsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleNavigate = () => {
    if (!spot) return;
    const { latitude, longitude, name } = spot;
    const label = encodeURIComponent(name);

    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${latitude},${longitude}`,
      android: `geo:0,0?q=${latitude},${longitude}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
    });

    if (url) {
      Linking.openURL(url).catch((err) =>
        console.error("Nie udało się otworzyć map:", err),
      );
    }
  };

  if (isSpotLoading) {
    return (
      <View className="bg-background flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#0284c7" />
        <Text className="text-muted-foreground mt-3 text-sm">
          Ładowanie szczegółów punktu...
        </Text>
      </View>
    );
  }

  if (!spot) {
    return (
      <View className="bg-background flex-1 items-center justify-center px-6">
        <Text className="text-foreground text-xl font-bold">
          Nie znaleziono punktu
        </Text>
        <Text className="text-muted-foreground mt-2 text-center text-sm">
          Punkt o identyfikatorze „{id}” nie istnieje w bazie.
        </Text>
      </View>
    );
  }

  const waterTypeLabel = WATER_TYPE_LABELS[spot.waterType] ?? spot.waterType;

  return (
    <ScrollView
      className="bg-background flex-1"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="p-5 pb-12"
    >
      {/* KARTA GŁÓWNA */}
      <View className="border-border bg-card rounded-3xl border p-5 shadow-sm">
        <View className="flex-row items-center justify-between gap-2">
          <StatusBadge status={spot.status} />
          {spot.forPets && (
            <View className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1">
              <Text className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                🐾 Przyjazne psom
              </Text>
            </View>
          )}
        </View>

        <Text className="text-foreground mt-4 text-2xl font-bold">
          {spot.name}
        </Text>
        <Text className="text-primary mt-1 text-sm font-medium">
          {waterTypeLabel}
        </Text>

        <View className="mt-3 flex-row items-center gap-2">
          <StarRating rating={spot.averageRating} size="md" />
          <Text className="text-muted-foreground text-xs">
            ({spot.ratingsCount} {spot.ratingsCount === 1 ? "opinia" : "opinii"}
            )
          </Text>
        </View>

        {/* PRZYCISK NAWIGACJI */}
        <Pressable
          onPress={handleNavigate}
          className="bg-primary mt-5 flex-row items-center justify-center rounded-2xl py-3.5 active:opacity-90"
        >
          <Text className="text-primary-foreground text-base font-semibold">
            🧭 Nawiguj do punktu
          </Text>
        </Pressable>
      </View>

      {/* OPIS */}
      <View className="border-border bg-card mt-4 rounded-3xl border p-5 shadow-sm">
        <Text className="text-foreground text-base font-bold">O punkcie</Text>
        <Text className="text-muted-foreground mt-2 text-sm leading-relaxed">
          {spot.description || "Brak dodatkowego opisu dla tego ujęcia wody."}
        </Text>
      </View>

      {/* RECENZJE */}
      <View className="border-border bg-card mt-4 rounded-3xl border p-5 shadow-sm">
        <View className="flex-row items-center justify-between">
          <Text className="text-foreground text-base font-bold">
            Opinie użytkowników
          </Text>
          <Text className="text-muted-foreground text-xs font-semibold">
            {reviews.length} {reviews.length === 1 ? "wpis" : "wpisów"}
          </Text>
        </View>

        {isReviewsLoading ? (
          <ActivityIndicator className="py-6" color="#0284c7" />
        ) : reviews.length === 0 ? (
          <View className="items-center py-6">
            <Text className="text-muted-foreground text-sm">
              Brak opinii dla tego punktu.
            </Text>
            <Text className="text-muted-foreground mt-1 text-xs">
              Bądź pierwszą osobą, która oceni to miejsce!
            </Text>
          </View>
        ) : (
          <View className="border-border mt-3 divide-y">
            {reviews.map((rev) => (
              <View key={rev.id} className="py-3">
                <View className="flex-row items-center justify-between">
                  <Text className="text-foreground font-semibold">
                    {rev.userName}
                  </Text>
                  <StarRating
                    rating={rev.rating}
                    size="sm"
                    showNumber={false}
                  />
                </View>
                {Boolean(rev.comment) && (
                  <Text className="text-muted-foreground mt-1 text-sm">
                    {rev.comment}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

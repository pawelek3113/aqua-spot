import { useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { StarRating } from "@/components/ui/star-rating";
import { StatusBadge } from "@/components/ui/status-badge";
import { WATER_TYPE_LABELS } from "@/constants/spot-labels";
import { THEME_COLORS } from "@/constants/theme";
import { useSpot } from "@/hooks/use-spots";
import { getSpotReviews } from "@/services/spots.service";
import type { Review } from "@/types/spot";

function formatPolishCount(
  count: number,
  one: string,
  few: string,
  many: string,
): string {
  if (count === 1) return `${count} ${one}`;
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} ${few}`;
  }
  return `${count} ${many}`;
}

export default function SpotDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const colors = THEME_COLORS[isDark ? "dark" : "light"];

  const { spot, isLoading: isSpotLoading } = useSpot(id);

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
      <View className="bg-background flex-1 items-center justify-center gap-3">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-muted-foreground text-sm">
          Ładowanie szczegółów punktu…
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
      contentContainerClassName="px-6 pt-5 pb-12"
    >
      <View className="w-full max-w-md self-center">
        <View>
          <View className="flex-row flex-wrap items-center gap-2">
            <StatusBadge status={spot.status} />
            {spot.forPets && (
              <View className="flex-row items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 dark:bg-amber-950">
                <SymbolView
                  name={{ ios: "pawprint.fill", android: "pets" }}
                  size={15}
                  weight="semibold"
                  tintColor={isDark ? "#fcd34d" : "#b45309"}
                />
                <Text className="text-xs font-semibold text-amber-800 dark:text-amber-200">
                  Przyjazne psom
                </Text>
              </View>
            )}
          </View>

          <Text className="text-foreground mt-4 text-2xl font-bold tracking-tight">
            {spot.name}
          </Text>

          <View className="mt-1.5 flex-row items-center gap-1.5">
            <SymbolView
              name={{ ios: "drop.fill", android: "water_drop" }}
              size={16}
              weight="semibold"
              tintColor={colors.primary}
            />
            <Text className="text-primary text-base font-medium">
              {waterTypeLabel}
            </Text>
          </View>

          <View className="mt-3 flex-row items-center gap-2">
            <StarRating rating={spot.averageRating} size="md" />
            <Text className="text-muted-foreground text-sm">
              (
              {formatPolishCount(
                spot.ratingsCount,
                "opinia",
                "opinie",
                "opinii",
              )}
              )
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={handleNavigate}
            className="bg-primary mt-6 flex-row items-center justify-center gap-2.5 rounded-2xl py-4 active:opacity-85"
          >
            <SymbolView
              name={{ ios: "location.north.fill", android: "navigation" }}
              size={19}
              weight="semibold"
              tintColor={colors.primaryForeground}
            />
            <Text className="text-primary-foreground text-base font-semibold">
              Nawiguj do punktu
            </Text>
          </Pressable>
        </View>

        <View className="border-border mt-7 border-t pt-6">
          <Text className="text-foreground text-lg font-bold">O punkcie</Text>
          <Text className="text-muted-foreground mt-2 text-base leading-6">
            {spot.description || "Brak dodatkowego opisu dla tego ujęcia wody."}
          </Text>
        </View>

        <View className="border-border mt-6 border-t pt-6">
          <View className="flex-row items-center justify-between">
            <Text className="text-foreground text-lg font-bold">
              Opinie użytkowników
            </Text>
            <Text className="text-muted-foreground text-sm font-medium">
              {formatPolishCount(reviews.length, "wpis", "wpisy", "wpisów")}
            </Text>
          </View>

          {isReviewsLoading ? (
            <ActivityIndicator className="py-8" color={colors.primary} />
          ) : reviews.length === 0 ? (
            <View className="items-center py-8">
              <Text className="text-muted-foreground text-base">
                Brak opinii dla tego punktu.
              </Text>
              <Text className="text-muted-foreground mt-1 text-sm">
                Bądź pierwszą osobą, która oceni to miejsce!
              </Text>
            </View>
          ) : (
            <View className="mt-4 gap-4">
              {reviews.map((rev, index) => (
                <View
                  key={rev.id}
                  className={index > 0 ? "border-border border-t pt-4" : ""}
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <Text className="text-foreground flex-1 text-base font-semibold">
                      {rev.userName}
                    </Text>
                    <StarRating
                      rating={rev.rating}
                      size="sm"
                      showNumber={false}
                    />
                  </View>
                  {Boolean(rev.comment) && (
                    <Text className="text-muted-foreground mt-1.5 text-base leading-6">
                      {rev.comment}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

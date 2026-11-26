import { useLocalSearchParams } from "expo-router";
import {
  Text,
  View,
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
} from "react-native";
import { useEffect, useState } from "react";
import { StarRating } from "@/components/ui/star-rating";
import { MOCK_REVIEWS, MOCK_SPOTS } from "@/constants/mock-spots";
import { WATER_TYPE_LABELS } from "@/constants/spot-labels";
import { getSpotById, getSpotReviews } from "@/services/spots.service";
import type { Review, Spot } from "@/types/spot";
import { StatusBadge } from "@/components/ui/status-badge";

export default function SpotDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [spot, setSpot] = useState<Spot | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = false;

    async function loadSpotData() {
      if (!id) return;

      try {
        setIsLoading(true);

        const mockSpot = MOCK_SPOTS.find((s) => s.id === id);
        const mockReviews = MOCK_REVIEWS.filter((r) => r.spotId === id);

        if (mockSpot) {
          if (isMounted) {
            setSpot(mockSpot);
            setReviews(mockReviews);
          }
          return;
        }

        const firestoreSpot = await getSpotById(id);
        const firestoreReviews = await getSpotReviews(id);

        if (isMounted) {
          setSpot(firestoreSpot);
          setReviews(firestoreReviews);
        }
      } catch (error) {
        console.error("Błąd podczas ładowania punktu: ", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadSpotData();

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
      Linking.openURL(url).catch((err) => {
        console.error("Nie udało się otworzyć map:", err);
      });
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#0284c7" />
        <Text className="mt-3 text-sm text-slate-500">
          Ładowanie szczegółów...
        </Text>
      </View>
    );
  }

  if (!spot) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 px-6">
        <Text className="text-xl font-bold text-slate-800">
          Nie znaleziono punktu
        </Text>
        <Text className="mt-2 text-center text-slate-500">
          Punkt o identyfikatorze {id} nie istnieje lub został usunięty.
        </Text>
      </View>
    );
  }

  const waterTypeLabel = WATER_TYPE_LABELS[spot.waterType] ?? spot.waterType;

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerClassName="p-5 pb-12"
    >
      {/* KARTA GŁÓWNA */}
      <View className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <View className="flex-row items-center justify-between gap-2">
          <StatusBadge status={spot.status} />
          {spot.forPets && (
            <View className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1">
              <Text className="text-xs font-semibold text-amber-800">
                🐾 Przyjazne psom
              </Text>
            </View>
          )}
        </View>

        <Text className="mt-4 text-2xl font-bold text-slate-900">
          {spot.name}
        </Text>
        <Text className="mt-1 text-sm font-medium text-sky-600">
          {waterTypeLabel}
        </Text>

        {/* OCENA */}
        <View className="mt-3 flex-row items-center gap-2">
          <StarRating rating={spot.averageRating} size="md" />
          <Text className="text-xs text-slate-400">
            ({spot.ratingsCount} {spot.ratingsCount === 1 ? "opinia" : "opinii"}
            )
          </Text>
        </View>

        {/* PRZYCISK NAWIGACJI */}
        <Pressable
          onPress={handleNavigate}
          className="mt-5 flex-row items-center justify-center rounded-2xl bg-sky-600 py-3.5 active:bg-sky-700"
        >
          <Text className="text-base font-semibold text-white">
            🧭 Nawiguj do punktu
          </Text>
        </Pressable>
      </View>

      {/* OPIS */}
      <View className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <Text className="text-base font-bold text-slate-900">O punkcie</Text>
        <Text className="mt-2 leading-relaxed text-slate-600">
          {spot.description || "Brak dodatkowego opisu dla tego miejsca."}
        </Text>
      </View>

      {/* RECENZJE */}
      <View className="mt-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <View className="flex-row items-center justify-between">
          <Text className="text-base font-bold text-slate-900">
            Opinie użytkowników
          </Text>
          <Text className="text-xs font-semibold text-slate-400">
            {reviews.length} {reviews.length === 1 ? "wpis" : "wpisów"}
          </Text>
        </View>

        {reviews.length === 0 ? (
          <View className="items-center py-6">
            <Text className="text-sm text-slate-400">
              Brak opinii dla tego punktu.
            </Text>
            <Text className="mt-1 text-xs text-slate-400">
              Bądź pierwszą osobą, która oceni to miejsce!
            </Text>
          </View>
        ) : (
          <View className="mt-3 divide-y divide-slate-100">
            {reviews.map((rev) => (
              <View key={rev.id} className="py-3">
                <View className="flex-row items-center justify-between">
                  <Text className="font-semibold text-slate-800">
                    {rev.userName}
                  </Text>
                  <StarRating
                    rating={rev.rating}
                    size="sm"
                    showNumber={false}
                  />
                </View>
                {Boolean(rev.comment) && (
                  <Text className="mt-1 text-sm text-slate-600">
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

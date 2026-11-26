import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { WATER_TYPE_LABELS } from "@/constants/spot-labels";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "@/hooks/use-location";
import { useCreateSpot } from "@/hooks/use-spots";
import type { WaterType } from "@/types/spot";

const WATER_TYPES: WaterType[] = ["fountain", "tap", "spring"];

export default function NewSpotScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { coords } = useLocation();
  const createSpotMutation = useCreateSpot();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [waterType, setWaterType] = useState<WaterType>("fountain");
  const [forPets, setForPets] = useState(false);

  const handleSubmit = async () => {
    // 1. Sprawdzenie uwierzytelnienia
    if (!isAuthenticated) {
      Alert.alert(
        "Wymagane logowanie",
        "Musisz być zalogowany, aby dodać nowy punkt wody.",
        [
          { text: "Anuluj", style: "cancel" },
          { text: "Zaloguj się", onPress: () => router.push("/(auth)/login") },
        ],
      );
      return;
    }

    // 2. Walidacja nazwy
    if (!name.trim()) {
      Alert.alert("Brak nazwy", "Wpisz nazwę punktu wody.");
      return;
    }

    // 3. Pozycja GPS (z hooka lub fallback)
    const latitude = coords?.latitude ?? 52.2297;
    const longitude = coords?.longitude ?? 21.0122;

    try {
      await createSpotMutation.mutateAsync({
        name: name.trim(),
        description: description.trim(),
        waterType,
        forPets,
        status: "working",
        latitude,
        longitude,
      });

      Alert.alert("Sukces!", "Punkt wody został dodany.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Nie udało się zapisać punktu.";
      Alert.alert("Błąd", message);
    }
  };

  return (
    <ScrollView
      className="bg-background flex-1"
      contentContainerClassName="p-5 pb-12"
      keyboardShouldPersistTaps="handled"
    >
      <View className="mb-6">
        <Text className="text-foreground text-2xl font-bold">
          Dodaj punkt wody
        </Text>
        <Text className="text-muted-foreground mt-1 text-sm">
          Podziel się nowym ujęciem wody pitnej ze społecznością.
        </Text>
      </View>

      {/* 1. NAZWA */}
      <View className="mb-5">
        <Text className="text-foreground mb-2 text-sm font-semibold">
          Nazwa punktu <Text className="text-destructive">*</Text>
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="np. Poidełko w Parku Saskim"
          placeholderTextColor="#94a3b8"
          className="border-border bg-card text-foreground rounded-2xl border px-4 py-3.5 text-base shadow-sm"
        />
      </View>

      {/* 2. TYP UJĘCIA */}
      <View className="mb-5">
        <Text className="text-foreground mb-2 text-sm font-semibold">
          Typ ujęcia
        </Text>
        <View className="flex-row gap-2">
          {WATER_TYPES.map((type) => {
            const isSelected = waterType === type;
            const label = WATER_TYPE_LABELS[type] ?? type;

            return (
              <Pressable
                key={type}
                onPress={() => setWaterType(type)}
                className={`flex-1 items-center justify-center rounded-2xl border p-3 ${
                  isSelected
                    ? "border-primary bg-accent"
                    : "border-border bg-card"
                }`}
              >
                <Text
                  className={`text-center text-xs font-semibold ${
                    isSelected
                      ? "text-accent-foreground font-bold"
                      : "text-muted-foreground"
                  }`}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 3. DLA ZWIERZĄT */}
      <View className="border-border bg-card mb-5 flex-row items-center justify-between rounded-2xl border p-4 shadow-sm">
        <View className="flex-1 pr-4">
          <Text className="text-foreground font-semibold">
            Miska dla zwierząt
          </Text>
          <Text className="text-muted-foreground mt-0.5 text-xs">
            Czy przy kraniku znajduje się miska lub dolne ujęcie dla psów?
          </Text>
        </View>
        <Switch
          value={forPets}
          onValueChange={setForPets}
          trackColor={{ false: "#94a3b8", true: "#38bdf8" }}
          thumbColor={forPets ? "#0284c7" : "#f1f5f9"}
        />
      </View>

      {/* 4. OPIS */}
      <View className="mb-5">
        <Text className="text-foreground mb-2 text-sm font-semibold">
          Dodatkowe informacje (opcjonalnie)
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="np. Kranik uruchamia się przyciskiem z prawej strony..."
          placeholderTextColor="#94a3b8"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          className="border-border bg-card text-foreground min-h-[100px] rounded-2xl border p-4 text-base shadow-sm"
        />
      </View>

      {/* 5. POZYCJA GPS */}
      <View className="border-border bg-accent/40 mb-6 rounded-2xl border p-4">
        <Text className="text-accent-foreground text-xs font-medium">
          📍 Współrzędne punktu:{" "}
          {coords
            ? `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`
            : "Pobieranie pozycji GPS (domyślnie centrum)..."}
        </Text>
      </View>

      {/* PRZYCISK ZAPISU */}
      <Pressable
        onPress={handleSubmit}
        disabled={createSpotMutation.isPending}
        className={`bg-primary flex-row items-center justify-center rounded-2xl py-4 shadow-sm active:opacity-90 ${
          createSpotMutation.isPending ? "opacity-60" : ""
        }`}
      >
        {createSpotMutation.isPending ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text className="text-primary-foreground text-base font-bold">
            Dodaj punkt
          </Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

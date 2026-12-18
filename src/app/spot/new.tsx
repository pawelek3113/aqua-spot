import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import { WATER_TYPE_LABELS } from "@/constants/spot-labels";
import { THEME_COLORS } from "@/constants/theme";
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
  const colorScheme = useColorScheme();
  const colors = THEME_COLORS[colorScheme === "dark" ? "dark" : "light"];

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [waterType, setWaterType] = useState<WaterType>("fountain");
  const [forPets, setForPets] = useState(false);

  const handleSubmit = async () => {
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

    if (!name.trim()) {
      Alert.alert("Brak nazwy", "Wpisz nazwę punktu wody.");
      return;
    }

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
    <KeyboardAvoidingView
      className="bg-background flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 pt-6 pb-12"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        <View className="w-full max-w-md gap-6 self-center">
          {/* Name */}
          <View className="gap-2">
            <Text className="text-foreground text-sm font-semibold">
              Nazwa punktu <Text className="text-destructive">*</Text>
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="np. Poidełko w Parku Saskim"
              placeholderTextColor={colors.mutedForeground}
              className="border-input bg-muted text-foreground rounded-2xl border px-4 py-3.5 text-base"
            />
          </View>

          {/* Water type */}
          <View className="gap-2">
            <Text className="text-foreground text-sm font-semibold">
              Typ ujęcia
            </Text>
            <View className="flex-row gap-2.5">
              {WATER_TYPES.map((type) => {
                const isSelected = waterType === type;
                const label = WATER_TYPE_LABELS[type] ?? type;

                return (
                  <Pressable
                    key={type}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setWaterType(type)}
                    className={`flex-1 items-center justify-center rounded-2xl border px-2.5 py-3.5 ${
                      isSelected
                        ? "border-primary bg-accent"
                        : "border-input bg-muted"
                    }`}
                  >
                    <Text
                      className={`text-center text-xs leading-4 ${
                        isSelected
                          ? "text-accent-foreground font-semibold"
                          : "text-muted-foreground font-medium"
                      }`}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Pet friendly toggle */}
          <View className="border-border flex-row items-center justify-between gap-4 border-y py-4">
            <View className="flex-1 flex-row items-center gap-3">
              <SymbolView
                name={{ ios: "pawprint.fill", android: "pets" }}
                size={18}
                tintColor={forPets ? colors.primary : colors.mutedForeground}
              />
              <View className="flex-1">
                <Text className="text-foreground text-sm font-semibold">
                  Miska dla zwierząt
                </Text>
                <Text className="text-muted-foreground mt-0.5 text-xs leading-4">
                  Dostępna miska lub dolne ujęcie dla psów
                </Text>
              </View>
            </View>
            <Switch
              value={forPets}
              onValueChange={setForPets}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={
                Platform.OS === "android"
                  ? forPets
                    ? colors.primaryForeground
                    : colors.muted
                  : undefined
              }
            />
          </View>

          {/* Optional description */}
          <View className="gap-2">
            <Text className="text-foreground text-sm font-semibold">
              Dodatkowe informacje{" "}
              <Text className="text-muted-foreground font-normal">
                (opcjonalnie)
              </Text>
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="np. Kranik uruchamia się przyciskiem z prawej strony…"
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              className="border-input bg-muted text-foreground min-h-[108px] rounded-2xl border p-4 text-base"
            />
          </View>

          {/* GPS coordinates metadata */}
          <View className="flex-row items-center gap-2 px-1">
            <SymbolView
              name={{ ios: "mappin.and.ellipse", android: "location_on" }}
              size={15}
              tintColor={colors.primary}
            />
            <Text className="text-muted-foreground flex-1 text-xs">
              {coords
                ? `Lokalizacja: ${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`
                : "Pobieranie lokalizacji GPS (domyślnie centrum)…"}
            </Text>
          </View>

          {/* Submit */}
          <Pressable
            accessibilityRole="button"
            onPress={handleSubmit}
            disabled={createSpotMutation.isPending}
            className={`bg-primary flex-row items-center justify-center rounded-2xl py-4 active:opacity-85 ${
              createSpotMutation.isPending ? "opacity-60" : ""
            }`}
          >
            {createSpotMutation.isPending ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <Text className="text-primary-foreground text-base font-semibold">
                Dodaj punkt
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

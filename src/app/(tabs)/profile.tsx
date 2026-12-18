import { Link } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { THEME_COLORS } from "@/constants/theme";
import { useAuth } from "@/hooks/use-auth";
import { signOut } from "@/services/auth.service";

export default function ProfileScreen() {
  const { user, isLoading } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const colorScheme = useColorScheme();
  const colors = THEME_COLORS[colorScheme === "dark" ? "dark" : "light"];
  const insets = useSafeAreaInsets();

  async function handleSignOut() {
    setErrorMessage(null);
    setIsSigningOut(true);

    try {
      await signOut();
    } catch {
      setErrorMessage("Nie udało się wylogować. Spróbuj ponownie.");
    } finally {
      setIsSigningOut(false);
    }
  }

  const displayName = user?.username ?? user?.email?.split("@")[0] ?? "Konto";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <View
      className="bg-background flex-1 px-6"
      style={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 88,
      }}
    >
      <View className="w-full max-w-md flex-1 self-center">
        <Text className="text-foreground text-3xl font-bold tracking-tight">
          Profil
        </Text>

        {isLoading ? (
          <View className="flex-1 items-center justify-center gap-3">
            <ActivityIndicator color={colors.primary} />
            <Text className="text-muted-foreground text-sm">
              Ładowanie profilu…
            </Text>
          </View>
        ) : user ? (
          <View className="mt-8 flex-1 justify-between">
            <View>
              <View className="flex-row items-center gap-4">
                <View className="bg-accent size-14 items-center justify-center rounded-full">
                  <Text className="text-accent-foreground text-xl font-bold">
                    {initial}
                  </Text>
                </View>

                <View className="flex-1">
                  <Text
                    className="text-foreground text-xl font-bold"
                    numberOfLines={1}
                  >
                    {displayName}
                  </Text>
                  <Text
                    className="text-muted-foreground mt-0.5 text-sm"
                    numberOfLines={1}
                  >
                    {user.email ?? "Brak adresu e-mail"}
                  </Text>
                </View>
              </View>

              <View className="border-border mt-8 border-t">
                <View className="border-border flex-row items-center gap-3.5 border-b py-4">
                  <SymbolView
                    name={{ ios: "person", android: "person" }}
                    size={18}
                    tintColor={colors.mutedForeground}
                  />
                  <View className="flex-1">
                    <Text className="text-muted-foreground text-xs font-medium">
                      Nazwa użytkownika
                    </Text>
                    <Text className="text-foreground mt-0.5 text-base font-medium">
                      {user.username ? `@${user.username}` : "Nie ustawiono"}
                    </Text>
                  </View>
                </View>

                <View className="border-border flex-row items-center gap-3.5 border-b py-4">
                  <SymbolView
                    name={{ ios: "envelope", android: "mail" }}
                    size={18}
                    tintColor={colors.mutedForeground}
                  />
                  <View className="flex-1">
                    <Text className="text-muted-foreground text-xs font-medium">
                      Adres e-mail
                    </Text>
                    <Text className="text-foreground mt-0.5 text-base font-medium">
                      {user.email ?? "Brak adresu e-mail"}
                    </Text>
                  </View>
                </View>
              </View>

              {errorMessage ? (
                <Text
                  accessibilityRole="alert"
                  className="bg-destructive/10 text-destructive mt-5 rounded-xl px-4 py-3 text-sm leading-5"
                >
                  {errorMessage}
                </Text>
              ) : null}
            </View>

            <Pressable
              accessibilityRole="button"
              className="bg-secondary flex-row items-center justify-center gap-2 rounded-2xl px-4 py-4 active:opacity-80 disabled:opacity-60"
              disabled={isSigningOut}
              onPress={handleSignOut}
            >
              {isSigningOut ? (
                <ActivityIndicator color={colors.destructive} />
              ) : (
                <SymbolView
                  name={{
                    ios: "rectangle.portrait.and.arrow.right",
                    android: "logout",
                  }}
                  size={17}
                  tintColor={colors.destructive}
                />
              )}
              <Text className="text-destructive text-base font-semibold">
                {isSigningOut ? "Wylogowywanie…" : "Wyloguj się"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View className="flex-1 justify-between">
            <View className="flex-1 justify-center">
              <View className="bg-accent mb-5 size-14 items-center justify-center rounded-2xl">
                <SymbolView
                  name={{ ios: "drop.fill", android: "water_drop" }}
                  size={26}
                  tintColor={colors.primary}
                />
              </View>

              <Text className="text-foreground text-2xl font-bold tracking-tight">
                Zaloguj się, aby kontynuować
              </Text>
              <Text className="text-muted-foreground mt-2.5 text-base leading-6">
                Dodawaj nowe punkty z wodą i dziel się opiniami ze społecznością
                Aqua Spot.
              </Text>
            </View>

            <View className="gap-3">
              <Link href="/(auth)/login" asChild>
                <Pressable
                  accessibilityRole="button"
                  className="bg-primary items-center justify-center rounded-2xl px-4 py-4 active:opacity-85"
                >
                  <Text className="text-primary-foreground text-base font-semibold">
                    Zaloguj się
                  </Text>
                </Pressable>
              </Link>

              <Link href="/(auth)/register" asChild>
                <Pressable
                  accessibilityRole="button"
                  className="bg-secondary items-center justify-center rounded-2xl px-4 py-4 active:opacity-80"
                >
                  <Text className="text-secondary-foreground text-base font-semibold">
                    Utwórz konto
                  </Text>
                </Pressable>
              </Link>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

import { Link } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/hooks/use-auth";
import { signOut } from "@/services/auth.service";

export default function ProfileScreen() {
  const { user, isLoading } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className="bg-background flex-1 px-6 py-6"
    >
      <View className="w-full max-w-md self-center">
        <Text className="text-foreground text-3xl font-bold">Profil</Text>

        {isLoading ? (
          <View className="bg-card mt-8 items-center rounded-3xl p-8">
            <ActivityIndicator />
            <Text className="text-muted-foreground mt-3">
              Ładowanie profilu…
            </Text>
          </View>
        ) : user ? (
          <View className="border-border bg-card mt-6 gap-5 rounded-3xl border p-6 shadow-sm">
            <View>
              <Text className="text-card-foreground text-xl font-bold">
                Witaj{user.username ? `, ${user.username}` : ""}!
              </Text>
              <Text className="text-muted-foreground mt-2">
                Jesteś zalogowany(-a) na konto:
              </Text>
            </View>

            <View className="bg-muted rounded-2xl p-4">
              <Text className="text-muted-foreground text-sm font-semibold">
                Nazwa użytkownika
              </Text>
              <Text className="text-card-foreground mt-1 text-base font-medium">
                {user.username ? `@${user.username}` : "Nie ustawiono"}
              </Text>
            </View>

            <View className="bg-muted rounded-2xl p-4">
              <Text className="text-muted-foreground text-sm font-semibold">
                Adres e-mail
              </Text>
              <Text className="text-card-foreground mt-1 text-base font-medium">
                {user.email ?? "Brak adresu e-mail"}
              </Text>
            </View>

            {errorMessage ? (
              <Text
                accessibilityRole="alert"
                className="bg-muted text-destructive rounded-xl px-4 py-3 text-sm leading-5"
              >
                {errorMessage}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              className="bg-secondary flex-row items-center justify-center gap-2 rounded-2xl px-4 py-4 disabled:opacity-60"
              disabled={isSigningOut}
              onPress={handleSignOut}
            >
              {isSigningOut ? <ActivityIndicator /> : null}
              <Text className="text-secondary-foreground font-bold">
                {isSigningOut ? "Wylogowywanie…" : "Wyloguj się"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View className="border-border bg-card mt-6 gap-5 rounded-3xl border p-6 shadow-sm">
            <View>
              <Text className="text-card-foreground text-xl font-bold">
                Zaloguj się, aby kontynuować
              </Text>
              <Text className="text-muted-foreground mt-2 leading-6">
                Zaloguj się lub utwórz konto, aby korzystać z Aqua Spot.
              </Text>
            </View>

            <Link
              href="/(auth)/login"
              className="bg-primary text-primary-foreground rounded-2xl px-4 py-4 text-center font-bold"
            >
              Zaloguj się
            </Link>
            <Link
              href="/(auth)/register"
              className="bg-secondary text-secondary-foreground rounded-2xl px-4 py-4 text-center font-bold"
            >
              Utwórz konto
            </Link>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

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
      className="flex-1 bg-background px-6 py-6"
    >
      <View className="w-full max-w-md self-center">
        <Text className="text-3xl font-bold text-foreground">Profil</Text>

        {isLoading ? (
          <View className="mt-8 items-center rounded-3xl bg-card p-8">
            <ActivityIndicator />
            <Text className="mt-3 text-muted-foreground">Ładowanie profilu…</Text>
          </View>
        ) : user ? (
          <View className="mt-6 gap-5 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <View>
              <Text className="text-xl font-bold text-card-foreground">
                Witaj{user.username ? `, ${user.username}` : ""}!
              </Text>
              <Text className="mt-2 text-muted-foreground">
                Jesteś zalogowany(-a) na konto:
              </Text>
            </View>

            <View className="rounded-2xl bg-muted p-4">
              <Text className="text-sm font-semibold text-muted-foreground">
                Nazwa użytkownika
              </Text>
              <Text className="mt-1 text-base font-medium text-card-foreground">
                {user.username ? `@${user.username}` : "Nie ustawiono"}
              </Text>
            </View>

            <View className="rounded-2xl bg-muted p-4">
              <Text className="text-sm font-semibold text-muted-foreground">
                Adres e-mail
              </Text>
              <Text className="mt-1 text-base font-medium text-card-foreground">
                {user.email ?? "Brak adresu e-mail"}
              </Text>
            </View>

            {errorMessage ? (
              <Text
                accessibilityRole="alert"
                className="rounded-xl bg-muted px-4 py-3 text-sm leading-5 text-destructive"
              >
                {errorMessage}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              className="flex-row items-center justify-center gap-2 rounded-2xl bg-secondary px-4 py-4 disabled:opacity-60"
              disabled={isSigningOut}
              onPress={handleSignOut}
            >
              {isSigningOut ? <ActivityIndicator /> : null}
              <Text className="font-bold text-secondary-foreground">
                {isSigningOut ? "Wylogowywanie…" : "Wyloguj się"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View className="mt-6 gap-5 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <View>
              <Text className="text-xl font-bold text-card-foreground">
                Zaloguj się, aby kontynuować
              </Text>
              <Text className="mt-2 leading-6 text-muted-foreground">
                Zaloguj się lub utwórz konto, aby korzystać z Aqua Spot.
              </Text>
            </View>

            <Link
              href="/(auth)/login"
              className="rounded-2xl bg-primary px-4 py-4 text-center font-bold text-primary-foreground"
            >
              Zaloguj się
            </Link>
            <Link
              href="/(auth)/register"
              className="rounded-2xl bg-secondary px-4 py-4 text-center font-bold text-secondary-foreground"
            >
              Utwórz konto
            </Link>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

import { Link } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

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
    <View className="flex-1 bg-slate-50 px-6 py-10">
      <View className="w-full max-w-md self-center">
        <Text className="text-3xl font-bold text-slate-900">Profil</Text>

        {isLoading ? (
          <View className="mt-8 items-center rounded-3xl bg-white p-8">
            <ActivityIndicator color="#0284c7" />
            <Text className="mt-3 text-slate-600">Ładowanie profilu…</Text>
          </View>
        ) : user ? (
          <View className="mt-6 gap-5 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <View>
              <Text className="text-xl font-bold text-slate-900">
                Witaj{user.username ? `, ${user.username}` : ""}!
              </Text>
              <Text className="mt-2 text-slate-600">
                Jesteś zalogowany(-a) na konto:
              </Text>
            </View>

            <View className="rounded-2xl bg-slate-50 p-4">
              <Text className="text-sm font-semibold text-slate-500">
                Nazwa użytkownika
              </Text>
              <Text className="mt-1 text-base font-medium text-slate-900">
                {user.username ? `@${user.username}` : "Nie ustawiono"}
              </Text>
            </View>

            <View className="rounded-2xl bg-slate-50 p-4">
              <Text className="text-sm font-semibold text-slate-500">
                Adres e-mail
              </Text>
              <Text className="mt-1 text-base font-medium text-slate-900">
                {user.email ?? "Brak adresu e-mail"}
              </Text>
            </View>

            {errorMessage ? (
              <Text
                accessibilityRole="alert"
                className="rounded-xl bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
              >
                {errorMessage}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              className="flex-row items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-4 disabled:opacity-60"
              disabled={isSigningOut}
              onPress={handleSignOut}
            >
              {isSigningOut ? <ActivityIndicator color="white" /> : null}
              <Text className="font-bold text-white">
                {isSigningOut ? "Wylogowywanie…" : "Wyloguj się"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View className="mt-6 gap-5 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <View>
              <Text className="text-xl font-bold text-slate-900">
                Zaloguj się, aby kontynuować
              </Text>
              <Text className="mt-2 leading-6 text-slate-600">
                Zaloguj się lub utwórz konto, aby korzystać z Aqua Spot.
              </Text>
            </View>

            <Link
              href="/(auth)/login"
              className="rounded-2xl bg-sky-600 px-4 py-4 text-center font-bold text-white"
            >
              Zaloguj się
            </Link>
            <Link
              href="/(auth)/register"
              className="rounded-2xl bg-slate-900 px-4 py-4 text-center font-bold text-white"
            >
              Utwórz konto
            </Link>
          </View>
        )}
      </View>
    </View>
  );
}

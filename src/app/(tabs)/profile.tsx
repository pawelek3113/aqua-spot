import { Link } from "expo-router";
import { Text, View } from "react-native";

export default function ProfileScreen() {
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-white px-6">
      <Text className="text-2xl font-bold text-slate-900">Profil</Text>
      <Text className="text-center text-slate-500">PLACEHOLDER (Issue #4)</Text>

      <View className="mt-4 flex-row gap-4">
        <Link
          href="/(auth)/login"
          className="rounded-xl bg-sky-600 px-4 py-2.5 font-semibold text-white"
        >
          Zaloguj się
        </Link>
        <Link
          href="/(auth)/register"
          className="rounded-xl bg-slate-900 px-4 py-2.5 font-semibold text-white"
        >
          Zarejestruj się
        </Link>
      </View>
    </View>
  );
}

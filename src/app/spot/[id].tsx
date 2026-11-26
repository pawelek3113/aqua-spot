import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function SpotDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Text className="text-2xl font-bold text-slate-900">Szczegóły Spota</Text>
      <Text className="mt-2 text-slate-600">Spot ID: {id}</Text>
      <Text className="mt-1 text-center text-slate-500">
        PLACEHOLDER (Issue #5)
      </Text>
    </View>
  );
}

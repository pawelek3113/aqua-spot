import { Stack } from "expo-router";
import "../globals.css";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerBackButtonDisplayMode: "minimal" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="(auth)"
        options={{ headerShown: false, presentation: "modal" }}
      />
      <Stack.Screen name="spot/[id]" options={{ title: "Szczegóły Spota" }} />
      <Stack.Screen
        name="spot/new"
        options={{ title: "Dodaj Spot", presentation: "modal" }}
      />
    </Stack>
  );
}

import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack>
      <Stack.Screen name="login" options={{ title: "Zaloguj się" }} />
      <Stack.Screen name="register" options={{ title: "Stwórz konto" }} />
    </Stack>
  );
}

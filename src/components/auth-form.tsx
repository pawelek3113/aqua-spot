import { Link, router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { signIn, signUp } from "@/services/auth.service";
import { getUsernameValidationError } from "@/utils/username";

type AuthFormProps = {
  mode: "login" | "register";
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getAuthErrorMessage(error: unknown, isRegister: boolean): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : "";

  switch (code) {
    case "auth/email-already-in-use":
      return "Konto z tym adresem e-mail już istnieje.";
    case "auth/username-already-in-use":
      return "Ta nazwa użytkownika jest już zajęta. Wybierz inną.";
    case "auth/invalid-username":
      return "Wpisz poprawną nazwę użytkownika.";
    case "auth/invalid-email":
      return "Wpisz poprawny adres e-mail.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Nieprawidłowy adres e-mail lub hasło.";
    case "auth/weak-password":
      return "Hasło musi mieć co najmniej 6 znaków.";
    case "auth/too-many-requests":
      return "Zbyt wiele prób. Spróbuj ponownie za chwilę.";
    case "auth/network-request-failed":
      return "Brak połączenia z internetem. Sprawdź sieć i spróbuj ponownie.";
    default:
      return isRegister
        ? "Nie udało się utworzyć konta. Spróbuj ponownie."
        : "Nie udało się zalogować. Spróbuj ponownie.";
  }
}

export default function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();
    const usernameValidationMessage = isRegister
      ? getUsernameValidationError(username)
      : null;
    let validationMessage: string | null = null;

    if (usernameValidationMessage) {
      validationMessage = usernameValidationMessage;
    } else if (!trimmedEmail) {
      validationMessage = "Wpisz swój adres e-mail.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      validationMessage = "Wpisz poprawny adres e-mail.";
    } else if (!password) {
      validationMessage = "Wpisz hasło.";
    } else if (password.length < 6) {
      validationMessage = "Hasło musi mieć co najmniej 6 znaków.";
    } else if (isRegister && !passwordConfirmation) {
      validationMessage = "Powtórz hasło.";
    } else if (isRegister && password !== passwordConfirmation) {
      validationMessage = "Podane hasła nie są takie same.";
    }

    if (validationMessage) {
      setErrorMessage(validationMessage);
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      if (isRegister) {
        await signUp(trimmedEmail, password, trimmedUsername);
      } else {
        await signIn(trimmedEmail, password);
      }

      router.replace("/(tabs)/profile");
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error, isRegister));
    } finally {
      setIsSubmitting(false);
    }
  }

  function clearError() {
    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-50"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-grow justify-center px-6 py-10">
          <View className="w-full max-w-md self-center">
            <View className="mb-8">
              <Text className="text-sm font-bold tracking-widest text-sky-700 uppercase">
                Aqua Spot
              </Text>
              <Text className="mt-3 text-3xl font-bold text-slate-900">
                {isRegister ? "Stwórz konto" : "Witaj ponownie"}
              </Text>
              <Text className="mt-2 text-base leading-6 text-slate-600">
                {isRegister
                  ? "Załóż konto, aby korzystać ze wszystkich możliwości Aqua Spot."
                  : "Zaloguj się, aby wrócić do swojego konta."}
              </Text>
            </View>

            <View className="gap-5 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
              {isRegister ? (
                <View className="gap-2">
                  <Text className="font-semibold text-slate-800">
                    Nazwa użytkownika
                  </Text>
                  <TextInput
                    accessibilityLabel="Nazwa użytkownika"
                    autoCapitalize="none"
                    autoComplete="username"
                    autoCorrect={false}
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900"
                    onChangeText={(value) => {
                      setUsername(value);
                      clearError();
                    }}
                    placeholder="np. aqua_123"
                    placeholderTextColor="#94a3b8"
                    value={username}
                  />
                  <Text className="text-sm leading-5 text-slate-500">
                    3–20 znaków: litery, cyfry i znak podkreślenia. Wielkość
                    liter nie ma znaczenia.
                  </Text>
                </View>
              ) : null}

              <View className="gap-2">
                <Text className="font-semibold text-slate-800">
                  Adres e-mail
                </Text>
                <TextInput
                  accessibilityLabel="Adres e-mail"
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900"
                  keyboardType="email-address"
                  onChangeText={(value) => {
                    setEmail(value);
                    clearError();
                  }}
                  placeholder="np. jan@example.com"
                  placeholderTextColor="#94a3b8"
                  value={email}
                />
              </View>

              <View className="gap-2">
                <Text className="font-semibold text-slate-800">Hasło</Text>
                <TextInput
                  accessibilityLabel="Hasło"
                  autoCapitalize="none"
                  autoComplete={
                    isRegister ? "new-password" : "current-password"
                  }
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900"
                  onChangeText={(value) => {
                    setPassword(value);
                    clearError();
                  }}
                  placeholder="Co najmniej 6 znaków"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  value={password}
                />
              </View>

              {isRegister ? (
                <View className="gap-2">
                  <Text className="font-semibold text-slate-800">
                    Powtórz hasło
                  </Text>
                  <TextInput
                    accessibilityLabel="Powtórz hasło"
                    autoCapitalize="none"
                    autoComplete="new-password"
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900"
                    onChangeText={(value) => {
                      setPasswordConfirmation(value);
                      clearError();
                    }}
                    placeholder="Wpisz hasło ponownie"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry
                    value={passwordConfirmation}
                  />
                </View>
              ) : null}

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
                className="mt-1 flex-row items-center justify-center gap-2 rounded-2xl bg-sky-600 px-4 py-4 disabled:opacity-60"
                disabled={isSubmitting}
                onPress={handleSubmit}
              >
                {isSubmitting ? <ActivityIndicator color="white" /> : null}
                <Text className="font-bold text-white">
                  {isSubmitting
                    ? "Proszę czekać…"
                    : isRegister
                      ? "Utwórz konto"
                      : "Zaloguj się"}
                </Text>
              </Pressable>
            </View>

            <View className="mt-6 flex-row flex-wrap justify-center gap-1">
              <Text className="text-slate-600">
                {isRegister ? "Masz już konto?" : "Nie masz jeszcze konta?"}
              </Text>
              <Link
                className="font-bold text-sky-700"
                href={isRegister ? "/(auth)/login" : "/(auth)/register"}
              >
                {isRegister ? "Zaloguj się" : "Zarejestruj się"}
              </Link>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
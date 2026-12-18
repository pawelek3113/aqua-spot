import { zodResolver } from "@hookform/resolvers/zod";
import { Link, router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";

import { THEME_COLORS } from "@/constants/theme";
import { signIn, signUp } from "@/services/auth.service";
import {
  createAuthFormSchema,
  type AuthFormValues,
} from "@/utils/auth-form-schema";

type AuthFormProps = {
  mode: "login" | "register";
};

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
  const colorScheme = useColorScheme();
  const colors = THEME_COLORS[colorScheme === "dark" ? "dark" : "light"];

  const {
    clearErrors,
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    setError,
  } = useForm<AuthFormValues>({
    defaultValues: {
      username: "",
      email: "",
      password: "",
      passwordConfirmation: "",
    },
    resolver: zodResolver(createAuthFormSchema(mode)),
  });

  async function onSubmit(values: AuthFormValues) {
    try {
      if (isRegister) {
        await signUp(values.email, values.password, values.username.trim());
      } else {
        await signIn(values.email, values.password);
      }

      router.replace("/(tabs)/profile");
    } catch (error) {
      setError("root.server", {
        type: "server",
        message: getAuthErrorMessage(error, isRegister),
      });
    }
  }

  return (
    <KeyboardAvoidingView
      className="bg-background flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        <View className="w-full max-w-md grow justify-between self-center px-7 pt-8 pb-10">
          <View>
            <View className="mb-8">
              <Text className="text-foreground text-3xl font-bold tracking-tight">
                {isRegister ? "Stwórz konto" : "Witaj ponownie"}
              </Text>
              <Text className="text-muted-foreground mt-2 text-base leading-6">
                {isRegister
                  ? "Załóż konto, aby dodawać punkty i dzielić się opiniami."
                  : "Zaloguj się, aby wrócić do swojego konta."}
              </Text>
            </View>

            <View className="gap-5">
              {isRegister ? (
                <View className="gap-2">
                  <Text className="text-foreground text-sm font-semibold">
                    Nazwa użytkownika
                  </Text>
                  <Controller
                    control={control}
                    name="username"
                    render={({ field, fieldState }) => (
                      <>
                        <TextInput
                          accessibilityLabel="Nazwa użytkownika"
                          autoCapitalize="none"
                          autoComplete="username"
                          autoCorrect={false}
                          className="border-input bg-muted text-foreground rounded-2xl border px-4 py-4 text-base"
                          onBlur={field.onBlur}
                          onChangeText={(value) => {
                            field.onChange(value);
                            clearErrors("root.server");
                          }}
                          placeholder="np. aqua_123"
                          placeholderTextColor={colors.mutedForeground}
                          ref={field.ref}
                          value={field.value}
                        />
                        {fieldState.error ? (
                          <Text
                            accessibilityRole="alert"
                            className="text-destructive text-sm leading-5"
                          >
                            {fieldState.error.message}
                          </Text>
                        ) : null}
                      </>
                    )}
                  />
                  <Text className="text-muted-foreground text-xs leading-5">
                    3-20 znaków: litery, cyfry i znak podkreślenia.
                  </Text>
                </View>
              ) : null}

              <View className="gap-2">
                <Text className="text-foreground text-sm font-semibold">
                  Adres e-mail
                </Text>
                <Controller
                  control={control}
                  name="email"
                  render={({ field, fieldState }) => (
                    <>
                      <TextInput
                        accessibilityLabel="Adres e-mail"
                        autoCapitalize="none"
                        autoComplete="email"
                        autoCorrect={false}
                        className="border-input bg-muted text-foreground rounded-2xl border px-4 py-4 text-base"
                        keyboardType="email-address"
                        onBlur={field.onBlur}
                        onChangeText={(value) => {
                          field.onChange(value);
                          clearErrors("root.server");
                        }}
                        placeholder="np. jan@example.com"
                        placeholderTextColor={colors.mutedForeground}
                        ref={field.ref}
                        value={field.value}
                      />
                      {fieldState.error ? (
                        <Text
                          accessibilityRole="alert"
                          className="text-destructive text-sm leading-5"
                        >
                          {fieldState.error.message}
                        </Text>
                      ) : null}
                    </>
                  )}
                />
              </View>

              <View className="gap-2">
                <Text className="text-foreground text-sm font-semibold">
                  Hasło
                </Text>
                <Controller
                  control={control}
                  name="password"
                  render={({ field, fieldState }) => (
                    <>
                      <TextInput
                        accessibilityLabel="Hasło"
                        autoCapitalize="none"
                        autoComplete={
                          isRegister ? "new-password" : "current-password"
                        }
                        className="border-input bg-muted text-foreground rounded-2xl border px-4 py-4 text-base"
                        onBlur={field.onBlur}
                        onChangeText={(value) => {
                          field.onChange(value);
                          clearErrors("root.server");
                        }}
                        placeholder="Co najmniej 6 znaków"
                        placeholderTextColor={colors.mutedForeground}
                        ref={field.ref}
                        secureTextEntry
                        value={field.value}
                      />
                      {fieldState.error ? (
                        <Text
                          accessibilityRole="alert"
                          className="text-destructive text-sm leading-5"
                        >
                          {fieldState.error.message}
                        </Text>
                      ) : null}
                    </>
                  )}
                />
              </View>

              {isRegister ? (
                <View className="gap-2">
                  <Text className="text-foreground text-sm font-semibold">
                    Powtórz hasło
                  </Text>
                  <Controller
                    control={control}
                    name="passwordConfirmation"
                    render={({ field, fieldState }) => (
                      <>
                        <TextInput
                          accessibilityLabel="Powtórz hasło"
                          autoCapitalize="none"
                          autoComplete="new-password"
                          className="border-input bg-muted text-foreground rounded-2xl border px-4 py-4 text-base"
                          onBlur={field.onBlur}
                          onChangeText={(value) => {
                            field.onChange(value);
                            clearErrors("root.server");
                          }}
                          placeholder="Wpisz hasło ponownie"
                          placeholderTextColor={colors.mutedForeground}
                          ref={field.ref}
                          secureTextEntry
                          value={field.value}
                        />
                        {fieldState.error ? (
                          <Text
                            accessibilityRole="alert"
                            className="text-destructive text-sm leading-5"
                          >
                            {fieldState.error.message}
                          </Text>
                        ) : null}
                      </>
                    )}
                  />
                </View>
              ) : null}

              {errors.root?.server?.message ? (
                <Text
                  accessibilityRole="alert"
                  className="bg-destructive/10 text-destructive rounded-xl px-4 py-3 text-sm leading-5"
                >
                  {errors.root.server.message}
                </Text>
              ) : null}

              <Pressable
                accessibilityRole="button"
                className="bg-primary mt-2 flex-row items-center justify-center gap-2 rounded-2xl px-4 py-4 active:opacity-85 disabled:opacity-60"
                disabled={isSubmitting}
                onPress={() => {
                  void handleSubmit(onSubmit)();
                }}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={colors.primaryForeground} />
                ) : null}
                <Text className="text-primary-foreground text-base font-semibold">
                  {isSubmitting
                    ? "Proszę czekać…"
                    : isRegister
                      ? "Utwórz konto"
                      : "Zaloguj się"}
                </Text>
              </Pressable>
            </View>
          </View>

          <View className="mt-10 flex-row flex-wrap justify-center gap-1.5">
            <Text className="text-muted-foreground text-sm">
              {isRegister ? "Masz już konto?" : "Nie masz jeszcze konta?"}
            </Text>
            <Link
              className="text-primary text-sm font-semibold"
              href={isRegister ? "/(auth)/login" : "/(auth)/register"}
            >
              {isRegister ? "Zaloguj się" : "Zarejestruj się"}
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

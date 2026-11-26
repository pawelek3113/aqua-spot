import { Link, router } from "expo-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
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
      className="flex-1 bg-slate-50"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="grow justify-center px-6 py-10">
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
                          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900"
                          onBlur={field.onBlur}
                          onChangeText={(value) => {
                            field.onChange(value);
                            clearErrors("root.server");
                          }}
                          placeholder="np. aqua_123"
                          placeholderTextColor="#94a3b8"
                          ref={field.ref}
                          value={field.value}
                        />
                        {fieldState.error ? (
                          <Text
                            accessibilityRole="alert"
                            className="text-sm leading-5 text-red-700"
                          >
                            {fieldState.error.message}
                          </Text>
                        ) : null}
                      </>
                    )}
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
                        className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900"
                        keyboardType="email-address"
                        onBlur={field.onBlur}
                        onChangeText={(value) => {
                          field.onChange(value);
                          clearErrors("root.server");
                        }}
                        placeholder="np. jan@example.com"
                        placeholderTextColor="#94a3b8"
                        ref={field.ref}
                        value={field.value}
                      />
                      {fieldState.error ? (
                        <Text
                          accessibilityRole="alert"
                          className="text-sm leading-5 text-red-700"
                        >
                          {fieldState.error.message}
                        </Text>
                      ) : null}
                    </>
                  )}
                />
              </View>

              <View className="gap-2">
                <Text className="font-semibold text-slate-800">Hasło</Text>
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
                        className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900"
                        onBlur={field.onBlur}
                        onChangeText={(value) => {
                          field.onChange(value);
                          clearErrors("root.server");
                        }}
                        placeholder="Co najmniej 6 znaków"
                        placeholderTextColor="#94a3b8"
                        ref={field.ref}
                        secureTextEntry
                        value={field.value}
                      />
                      {fieldState.error ? (
                        <Text
                          accessibilityRole="alert"
                          className="text-sm leading-5 text-red-700"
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
                  <Text className="font-semibold text-slate-800">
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
                          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900"
                          onBlur={field.onBlur}
                          onChangeText={(value) => {
                            field.onChange(value);
                            clearErrors("root.server");
                          }}
                          placeholder="Wpisz hasło ponownie"
                          placeholderTextColor="#94a3b8"
                          ref={field.ref}
                          secureTextEntry
                          value={field.value}
                        />
                        {fieldState.error ? (
                          <Text
                            accessibilityRole="alert"
                            className="text-sm leading-5 text-red-700"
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
                  className="rounded-xl bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
                >
                  {errors.root.server.message}
                </Text>
              ) : null}

              <Pressable
                accessibilityRole="button"
                className="mt-1 flex-row items-center justify-center gap-2 rounded-2xl bg-sky-600 px-4 py-4 disabled:opacity-60"
                disabled={isSubmitting}
                onPress={() => {
                  void handleSubmit(onSubmit)();
                }}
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
export function getAuthErrorMessage(
  error: unknown,
  isRegister: boolean,
): string {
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

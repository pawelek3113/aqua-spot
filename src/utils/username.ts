export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function getUsernameValidationError(username: string): string | null {
  const trimmedUsername = username.trim();

  if (!trimmedUsername) {
    return "Wpisz nazwę użytkownika.";
  }

  if (trimmedUsername.length < 3 || trimmedUsername.length > 20) {
    return "Nazwa użytkownika musi mieć od 3 do 20 znaków.";
  }

  if (!/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
    return "Nazwa użytkownika może zawierać tylko litery, cyfry i znak podkreślenia.";
  }

  return null;
}

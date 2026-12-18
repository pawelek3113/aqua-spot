import { z } from "zod";

import { getUsernameValidationError } from "@/utils/username";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const baseAuthFormSchema = z.object({
  username: z.string(),
  email: z
    .string()
    .trim()
    .min(1, "Wpisz swój adres e-mail.")
    .regex(EMAIL_PATTERN, "Wpisz poprawny adres e-mail."),
  password: z
    .string()
    .min(1, "Wpisz hasło.")
    .min(6, "Hasło musi mieć co najmniej 6 znaków."),
  passwordConfirmation: z.string(),
});

export type AuthFormValues = z.infer<typeof baseAuthFormSchema>;

export function createAuthFormSchema(mode: "login" | "register") {
  return baseAuthFormSchema.superRefine((values, context) => {
    if (mode !== "register") {
      return;
    }

    const usernameError = getUsernameValidationError(values.username);
    if (usernameError) {
      context.addIssue({
        code: "custom",
        message: usernameError,
        path: ["username"],
      });
    }

    if (!values.passwordConfirmation) {
      context.addIssue({
        code: "custom",
        message: "Powtórz hasło.",
        path: ["passwordConfirmation"],
      });
    } else if (values.password !== values.passwordConfirmation) {
      context.addIssue({
        code: "custom",
        message: "Podane hasła nie są takie same.",
        path: ["passwordConfirmation"],
      });
    }
  });
}

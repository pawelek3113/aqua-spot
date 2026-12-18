import { describe, expect, it } from "bun:test";

import { createAuthFormSchema } from "../src/schemas/auth-form.schema.ts";

const validValues = {
  username: "aqua_spot",
  email: "user@example.com",
  password: "secure-password",
  passwordConfirmation: "secure-password",
};

function getErrorMessages(schema, values) {
  const result = schema.safeParse(values);
  return result.success
    ? []
    : result.error.issues.map((issue) => issue.message);
}

describe("authentication form schema", () => {
  it("validates email and minimum password length for login", () => {
    const schema = createAuthFormSchema("login");

    expect(
      getErrorMessages(schema, {
        ...validValues,
        username: "",
        passwordConfirmation: "",
      }),
    ).toEqual([]);
    expect(
      getErrorMessages(schema, { ...validValues, email: "not-an-email" }),
    ).toContain("Wpisz poprawny adres e-mail.");
    expect(
      getErrorMessages(schema, { ...validValues, password: "12345" }),
    ).toContain("Hasło musi mieć co najmniej 6 znaków.");
  });

  it("requires a valid username and matching password confirmation to register", () => {
    const schema = createAuthFormSchema("register");

    expect(getErrorMessages(schema, validValues)).toEqual([]);
    expect(
      getErrorMessages(schema, { ...validValues, username: "ab" }),
    ).toContain("Nazwa użytkownika musi mieć od 3 do 20 znaków.");
    expect(
      getErrorMessages(schema, {
        ...validValues,
        passwordConfirmation: "different-password",
      }),
    ).toContain("Podane hasła nie są takie same.");
  });

  it("requires password confirmation during registration", () => {
    expect(
      getErrorMessages(createAuthFormSchema("register"), {
        ...validValues,
        passwordConfirmation: "",
      }),
    ).toContain("Powtórz hasło.");
  });
});

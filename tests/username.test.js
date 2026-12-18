import { describe, expect, it } from "bun:test";

import {
  getUsernameValidationError,
  normalizeUsername,
} from "../src/utils/username.ts";

describe("username validation", () => {
  it("normalizes usernames by trimming and ignoring case", () => {
    expect(normalizeUsername(" AquaSpot_7 ")).toBe("aquaspot_7");
  });

  it("accepts 3-20 letters, numbers, and underscores", () => {
    expect(getUsernameValidationError("Aqua_Spot7")).toBeNull();
    expect(getUsernameValidationError("abc")).toBeNull();
    expect(getUsernameValidationError("a".repeat(20))).toBeNull();
  });

  it("rejects missing or incorrectly sized usernames", () => {
    expect(getUsernameValidationError("  ")).toBe("Wpisz nazwę użytkownika.");
    expect(getUsernameValidationError("ab")).toContain("od 3 do 20");
    expect(getUsernameValidationError("a".repeat(21))).toContain("od 3 do 20");
  });

  it("rejects spaces and unsupported characters", () => {
    expect(getUsernameValidationError("two words")).toContain("tylko litery");
    expect(getUsernameValidationError("name!_")).toContain("tylko litery");
  });
});

import { describe, expect, it } from "vitest";
import { passwordOk, passwordRules } from "@/lib/password";

describe("Contraseña nueva", () => {
  it("mínimo 8 caracteres", () => {
    expect(passwordRules("abc1234").length).toBe(false);
    expect(passwordRules("abc12345").length).toBe(true);
  });
  it("incluye una letra y un número", () => {
    expect(passwordOk("abcdefgh")).toBe(false);
    expect(passwordOk("12345678")).toBe(false);
    expect(passwordOk("viajar2027")).toBe(true);
  });
});

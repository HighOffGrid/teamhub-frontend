import { describe, it, expect } from "vitest";
import { registerSchema } from "./validation";

const valid = {
  name: "Iago Sena",
  email: "iago@empresa.com",
  password: "Correct-Horse-9",
  confirmPassword: "Correct-Horse-9",
};

function firstMessage(input: typeof valid) {
  const result = registerSchema.safeParse(input);
  return result.success ? null : result.error.issues[0].message;
}

describe("registerSchema", () => {
  it("aceita dados válidos", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("aceita senha sem símbolo, como o backend", () => {
    const input = { ...valid, password: "senha12345", confirmPassword: "senha12345" };
    expect(registerSchema.safeParse(input).success).toBe(true);
  });

  it("rejeita senha com menos de 8 caracteres", () => {
    const input = { ...valid, password: "abc1234", confirmPassword: "abc1234" };
    expect(firstMessage(input)).toMatch(/mínimo 8/i);
  });

  it("rejeita senha de um único caractere repetido", () => {
    const input = { ...valid, password: "aaaaaaaa", confirmPassword: "aaaaaaaa" };
    expect(firstMessage(input)).toMatch(/caractere repetido/i);
  });

  it("rejeita senha comum, ignorando maiúsculas", () => {
    const input = { ...valid, password: "Password1", confirmPassword: "Password1" };
    expect(firstMessage(input)).toMatch(/muito comum/i);
  });

  it("rejeita senha que contém o nome do e-mail", () => {
    const input = {
      ...valid,
      email: "iagosena@empresa.com",
      password: "IagoSena123",
      confirmPassword: "IagoSena123",
    };
    expect(firstMessage(input)).toMatch(/nome do e-mail/i);
  });

  it("não aplica a regra do nome do e-mail quando ele tem menos de 4 caracteres", () => {
    const input = {
      ...valid,
      email: "ia@empresa.com",
      password: "ia123456",
      confirmPassword: "ia123456",
    };
    expect(registerSchema.safeParse(input).success).toBe(true);
  });

  it("rejeita confirmação diferente da senha", () => {
    const input = { ...valid, confirmPassword: "Outra-Senha-9" };
    expect(firstMessage(input)).toMatch(/não coincidem/i);
  });

  it("rejeita nome com menos de 2 caracteres", () => {
    expect(firstMessage({ ...valid, name: "I" })).toMatch(/nome/i);
  });
});
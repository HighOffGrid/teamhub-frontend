import { z } from "zod";

export const emailSchema = z
  .string()
  .email({ message: "E-mail inválido" })
  .max(255, "E-mail muito longo");

export const passwordSchema = z
  .string()
  .min(8, { message: "Senha deve ter no mínimo 8 caracteres" })
  .max(128, { message: "Senha muito longa" })
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])/,
    { message: "Senha deve ter maiúscula, minúscula, número e símbolo" }
  );

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export type LoginInput = z.infer<typeof loginSchema>;
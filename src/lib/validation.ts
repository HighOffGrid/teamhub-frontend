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
  password: z
    .string()
    .min(1, { message: "Senha obrigatória" })
    .max(128, { message: "Senha muito longa" }),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const organizationSchema = z.object({
  name: z.string().min(1, { message: "Nome obrigatório" }).max(100, { message: "Nome muito longo" }),
  description: z.string().max(500, { message: "Descrição muito longa" }).optional(),
});

export const projectSchema = z.object({
  name: z.string().min(1, { message: "Nome obrigatório" }).max(100, { message: "Nome muito longo" }),
  description: z.string().max(500, { message: "Descrição muito longa" }).optional(),
});

export const taskSchema = z.object({
  title: z.string().min(1, { message: "Título obrigatório" }).max(200, { message: "Título muito longo" }),
  description: z.string().max(1000, { message: "Descrição muito longa" }).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});
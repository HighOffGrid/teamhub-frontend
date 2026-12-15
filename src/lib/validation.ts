import { z } from "zod";

export const emailSchema = z
  .string()
  .email({ message: "E-mail inválido" })
  .max(255, "E-mail muito longo");

const COMMON_PASSWORDS = new Set([
  "12345678",
  "123456789",
  "1234567890",
  "11111111",
  "password",
  "password1",
  "qwertyui",
  "qwerty123",
  "abc12345",
  "iloveyou",
  "admin123",
  "letmein1",
]);

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { message: "Nome deve ter no mínimo 2 caracteres" })
      .max(100, { message: "Nome muito longo" }),
    email: emailSchema,
    password: z
      .string()
      .min(8, { message: "Senha deve ter no mínimo 8 caracteres" })
      .max(128, { message: "Senha muito longa" }),
    confirmPassword: z.string(),
  })
  .superRefine((data, ctx) => {
    const { password, email, confirmPassword } = data;

    if (new Set(password).size === 1) {
      ctx.addIssue({
        code: "custom",
        path: ["password"],
        message: "A senha não pode ser um único caractere repetido",
      });
    }

    if (COMMON_PASSWORDS.has(password.toLowerCase())) {
      ctx.addIssue({
        code: "custom",
        path: ["password"],
        message: "Essa senha é muito comum",
      });
    }

    const localPart = email.split("@")[0].toLowerCase();
    if (localPart.length >= 4 && password.toLowerCase().includes(localPart)) {
      ctx.addIssue({
        code: "custom",
        path: ["password"],
        message: "A senha não pode conter o nome do e-mail",
      });
    }

    if (password !== confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "As senhas não coincidem.",
      });
    }
  });

export type RegisterInput = z.infer<typeof registerSchema>;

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
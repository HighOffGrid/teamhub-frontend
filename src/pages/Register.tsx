import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  ShieldCheck,
  Zap,
  Server,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  UserPlus,
} from "lucide-react";
import { getErrorMessage } from "../lib/errors";
import { registerSchema } from "../lib/validation";

export const Register: React.FC = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    const result = registerSchema.safeParse({
      name,
      email,
      password,
      confirmPassword,
    });
    if (!result.success) {
      setErrorMsg(result.error.issues[0].message);
      return;
    }

    setLoading(true);

    try {
      await api.post("/api/v1/auth/register", {
        name: result.data.name,
        email: result.data.email,
        password: result.data.password,
      });

      navigate("/login");
    } catch (error) {
      setErrorMsg(
        getErrorMessage(
          error,
          "Não foi possível criar a conta. Verifique os dados informados."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-zinc-950 text-zinc-100 font-sans selection:bg-zinc-800">
      <div className="flex flex-col justify-between p-8 sm:p-12 lg:p-16 max-w-xl mx-auto w-full">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-zinc-100 text-zinc-950 flex items-center justify-center font-bold font-mono text-base shadow-sm">
            TH
          </div>

          <div className="flex flex-col">
            <span className="font-semibold text-lg tracking-tight text-zinc-100">
              TeamHub SaaS
            </span>

            <span className="text-[11px] font-mono uppercase text-zinc-500 tracking-wider">
              Control Plane v1.0
            </span>
          </div>
        </div>

        <div className="py-8">
          <div className="space-y-2 mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-50">
              Crie sua conta
            </h1>

            <p className="text-sm text-zinc-400">
              Cadastre-se para criar organizações, gerenciar equipes e acompanhar projetos.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {errorMsg && (
              <div className="p-3 text-xs rounded-md bg-red-950/40 border border-red-900 text-red-300">
                {errorMsg}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">
                Nome completo
              </label>

              <Input
                type="text"
                placeholder="Seu nome"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                className="bg-zinc-900/80 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-1 focus-visible:ring-zinc-400 h-11"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">
                E-mail corporativo
              </label>

              <Input
                type="email"
                placeholder="nome@empresa.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="bg-zinc-900/80 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-1 focus-visible:ring-zinc-400 h-11"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">
                Senha de acesso
              </label>

              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={8}
                  className="bg-zinc-900/80 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-1 focus-visible:ring-zinc-400 h-11 pr-10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">
                Confirmar senha
              </label>

              <div className="relative">
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  minLength={8}
                  className="bg-zinc-900/80 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-1 focus-visible:ring-zinc-400 h-11 pr-10"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium h-11 transition-all mt-2 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Criando conta...
                </>
              ) : (
                <>
                  Criar conta
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-400">
            Já tem uma conta?{" "}
            <Link
              to="/login"
              className="text-zinc-100 font-medium hover:text-zinc-300 transition-colors"
            >
              Entrar
            </Link>
          </p>
        </div>

        <div className="pt-6 border-t border-zinc-900 flex items-center justify-between text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>FastAPI Backend Online</span>
          </div>

          <span className="font-mono">JWT · Multi-tenant</span>
        </div>
      </div>

      <div className="hidden lg:flex flex-col justify-between p-12 bg-zinc-900/40 border-l border-zinc-900 relative overflow-hidden">
        <div className="absolute top-1/4 -right-24 w-96 h-96 bg-zinc-800/30 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex justify-end">
          <span className="px-3 py-1 rounded-full text-[11px] font-mono font-medium border border-zinc-800 bg-zinc-900 text-zinc-400">
            Arquitetura Backend Confiável
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-100">
              Comece a organizar suas equipes
            </h2>

            <p className="text-sm text-zinc-400 leading-relaxed">
              Crie sua conta e tenha acesso a organizações, projetos, tarefas e controle de permissões.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="p-3.5 rounded-lg border border-zinc-800/80 bg-zinc-900/60 flex items-start gap-3">
              <div className="p-2 rounded-md bg-zinc-800 text-zinc-200 mt-0.5">
                <UserPlus className="h-4 w-4" />
              </div>

              <div className="space-y-0.5">
                <h3 className="text-xs font-semibold text-zinc-200">
                  Conta individual
                </h3>

                <p className="text-xs text-zinc-400">
                  Cadastre-se com e-mail e senha para acessar seu workspace.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-lg border border-zinc-800/80 bg-zinc-900/60 flex items-start gap-3">
              <div className="p-2 rounded-md bg-zinc-800 text-zinc-200 mt-0.5">
                <ShieldCheck className="h-4 w-4" />
              </div>

              <div className="space-y-0.5">
                <h3 className="text-xs font-semibold text-zinc-200">
                  Isolamento Multi-Tenant & RBAC
                </h3>

                <p className="text-xs text-zinc-400">
                  Organizações e permissões validadas no nível do banco e das rotas.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-lg border border-zinc-800/80 bg-zinc-900/60 flex items-start gap-3">
              <div className="p-2 rounded-md bg-zinc-800 text-zinc-200 mt-0.5">
                <Zap className="h-4 w-4" />
              </div>

              <div className="space-y-0.5">
                <h3 className="text-xs font-semibold text-zinc-200">
                  Workers Assíncronos com Celery & Redis
                </h3>

                <p className="text-xs text-zinc-400">
                  Registro de auditoria e tarefas pesadas executados fora do ciclo de requisição HTTP.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-lg border border-zinc-800/80 bg-zinc-900/60 flex items-start gap-3">
              <div className="p-2 rounded-md bg-zinc-800 text-zinc-200 mt-0.5">
                <Server className="h-4 w-4" />
              </div>

              <div className="space-y-0.5">
                <h3 className="text-xs font-semibold text-zinc-200">
                  Suíte de Testes Automatizada com Pytest
                </h3>

                <p className="text-xs text-zinc-400">
                  Garantia de que operações não autorizadas recebem 403 e não disparam auditoria.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-zinc-500 font-mono">
          <span>FastAPI · PostgreSQL · Celery · Redis</span>
          <span>Docker Ready</span>
        </div>
      </div>
    </div>
  );
};
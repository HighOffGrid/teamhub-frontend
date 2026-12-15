import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import App from "./App";

function renderApp(path: string) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
    queryClient.clear();
  });

  it("renderiza a tela de login sem erro de roteamento", async () => {
    renderApp("/login");

    expect(
      await screen.findByLabelText(/e-mail corporativo/i)
    ).toBeInTheDocument();
  });

  it("redireciona uma rota protegida sem sessão para o login", async () => {
    renderApp("/dashboard");

    expect(
      await screen.findByLabelText(/e-mail corporativo/i)
    ).toBeInTheDocument();
  });

  it("redireciona uma rota desconhecida para o login quando não há sessão", async () => {
    renderApp("/rota-que-nao-existe");

    expect(
      await screen.findByLabelText(/e-mail corporativo/i)
    ).toBeInTheDocument();
  });
});
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { Login } from "./Login";

const loginMock = vi.fn().mockResolvedValue(undefined);

vi.mock("../hooks/useAuth", () => ({
  useAuth: () => ({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    login: loginMock,
    logout: vi.fn(),
  }),
}));

describe("Login", () => {
  it("renderiza o formulário de login", () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    expect(screen.getByLabelText(/e-mail corporativo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/senha de acesso/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /entrar no workspace/i })
    ).toBeInTheDocument();
  });

  it("chama login ao submeter o formulário com dados válidos", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    await user.type(
      screen.getByLabelText(/e-mail corporativo/i),
      "teste@email.com"
    );
    await user.type(
      screen.getByLabelText(/senha de acesso/i),
      "Senha123!"
    );
    await user.click(
      screen.getByRole("button", { name: /entrar no workspace/i })
    );

    expect(loginMock).toHaveBeenCalledWith("teste@email.com", "Senha123!");
  });

  it("mostra erro de validação para e-mail inválido", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    await user.type(
      screen.getByLabelText(/e-mail corporativo/i),
      "email-invalido"
    );
    await user.type(
      screen.getByLabelText(/senha de acesso/i),
      "Senha123!"
    );
    await user.click(
      screen.getByRole("button", { name: /entrar no workspace/i })
    );

    expect(
      screen.getByText(/e-mail inválido/i)
    ).toBeInTheDocument();
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("mostra erro de validação para senha fraca", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    await user.type(
      screen.getByLabelText(/e-mail corporativo/i),
      "teste@email.com"
    );
    await user.type(
      screen.getByLabelText(/senha de acesso/i),
      "senha123"
    );
    await user.click(
      screen.getByRole("button", { name: /entrar no workspace/i })
    );

    expect(
      screen.getByText(/senha deve ter/i)
    ).toBeInTheDocument();
    expect(loginMock).not.toHaveBeenCalled();
  });
});
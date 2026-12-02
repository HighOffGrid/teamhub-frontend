import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Organizations from "./Organizations";

vi.mock("../hooks/useAuth", () => ({
  useAuth: () => ({
    user: { id: "1", email: "teste@email.com" },
    token: "fake-token",
    isAuthenticated: true,
    isLoading: false,
    login: vi.fn(),
    logout: vi.fn(),
  }),
}));

vi.mock("../api/organizations", () => ({
  organizationService: {
    list: vi.fn().mockResolvedValue([
      {
        id: "1",
        name: "Org Teste",
        description: "Descrição teste",
        created_at: "2024-01-01T00:00:00Z",
      },
    ]),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

describe("Organizations", () => {
  it("renderiza a lista de organizações", async () => {
    render(
      <MemoryRouter>
        <Organizations />
      </MemoryRouter>
    );

    expect(await screen.findByText("Org Teste")).toBeInTheDocument();
  });
});
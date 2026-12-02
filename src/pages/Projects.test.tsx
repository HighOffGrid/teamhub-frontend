import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Projects from "./Projects";
import { projectService } from "../api/projects";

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

vi.mock("../api/projects", () => ({
  projectService: {
    listByOrganization: vi.fn().mockResolvedValue([
      {
        id: "1",
        name: "Projeto Teste",
        description: "Descrição teste",
        status: "active",
        organization_id: "1",
        created_at: "2024-01-01T00:00:00Z",
      },
    ]),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

describe("Projects", () => {
  it("renderiza a lista de projetos", async () => {
    render(
      <MemoryRouter
        initialEntries={["/projects?organization_id=1"]}
      >
        <Projects />
      </MemoryRouter>
    );

    expect(await screen.findByText("Projeto Teste")).toBeInTheDocument();
  });
});
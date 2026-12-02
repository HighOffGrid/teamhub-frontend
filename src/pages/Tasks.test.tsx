import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Tasks from "./Tasks";
import { taskService } from "../api/tasks";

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

vi.mock("../api/tasks", () => ({
  taskService: {
    listByProject: vi.fn().mockResolvedValue([
      {
        id: "1",
        title: "Tarefa Teste",
        description: "Descrição teste",
        status: "todo",
        priority: "medium",
        project_id: "1",
        created_at: "2024-01-01T00:00:00Z",
      },
    ]),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

describe("Tasks", () => {
  it("renderiza a lista de tarefas", async () => {
    render(
      <MemoryRouter initialEntries={["/tasks?project_id=1&organization_id=1"]}>
        <Tasks />
      </MemoryRouter>
    );

    expect(await screen.findByText("Tarefa Teste")).toBeInTheDocument();
  });
});
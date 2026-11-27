import { api } from "./client";

export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  project_id: string;
  assigned_to: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskData {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
}

export interface UpdateTaskData {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
}

export const taskService = {
 
  async listByProject(projectId: string): Promise<Task[]> {
    const response = await api.get("/api/v1/tasks", {
      params: {
        project_id: projectId,
      },
    });

    return response.data;
  },

  async create(projectId: string, data: CreateTaskData): Promise<Task> {
    const response = await api.post("/api/v1/tasks", {
      title: data.title,
      description: data.description || null,
      status: data.status ?? "todo",
      priority: data.priority ?? "medium",
      due_date: data.due_date || null,
      project_id: projectId,
    });

    return response.data;
  },

  async update(taskId: string, data: UpdateTaskData): Promise<Task> {
    const response = await api.patch(`/api/v1/tasks/${taskId}`, data);

    return response.data;
  },

  async remove(taskId: string): Promise<void> {
    await api.delete(`/api/v1/tasks/${taskId}`);
  },
};
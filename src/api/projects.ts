import { api } from "./client";

export type ProjectStatus = "active" | "archived";

export interface Project {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateProjectData {
  name: string;
  description?: string | null;
}

export interface UpdateProjectData {
  name?: string;
  description?: string | null;
  status?: ProjectStatus;
}

export const projectService = {
  
  async listByOrganization(organizationId: string): Promise<Project[]> {
    const response = await api.get("/api/v1/projects", {
      params: {
        organization_id: organizationId,
      },
    });

    return response.data;
  },

  async create(
    organizationId: string,
    data: CreateProjectData
  ): Promise<Project> {
    const response = await api.post("/api/v1/projects", {
      name: data.name,
      description: data.description || null,
      organization_id: organizationId,
    });

    return response.data;
  },

  async update(
    projectId: string,
    data: UpdateProjectData
  ): Promise<Project> {
    const response = await api.patch(`/api/v1/projects/${projectId}`, data);

    return response.data;
  },

  async remove(projectId: string): Promise<void> {
    await api.delete(`/api/v1/projects/${projectId}`);
  },
};
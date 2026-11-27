import { api } from "./client";

export interface Organization {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  created_at: string;
}

export interface OrganizationPayload {
  name: string;
  description?: string | null;
}

export const organizationService = {
  async list(): Promise<Organization[]> {
    const response = await api.get<Organization[]>("/api/v1/organizations");
    return response.data;
  },

  async create(payload: OrganizationPayload): Promise<Organization> {
    const response = await api.post<Organization>(
      "/api/v1/organizations",
      payload
    );
    return response.data;
  },

  async update(
    id: string,
    payload: { name?: string; description?: string | null }
  ): Promise<Organization> {
    const response = await api.patch<Organization>(
      `/api/v1/organizations/${id}`,
      payload
    );
    return response.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/api/v1/organizations/${id}`);
  },
};
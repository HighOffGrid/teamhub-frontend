import { api } from "./client";

export type MembershipRole = "owner" | "admin" | "member" | "viewer";

export interface Membership {
  id: string;
  user_id: string;
  user_email: string | null;
  user_name: string | null;
  organization_id: string;
  role: MembershipRole;
  joined_at: string;
}

export interface AddMembershipData {
  user_email: string;
  role: MembershipRole;
}

export const membershipService = {
  async listByOrganization(organizationId: string): Promise<Membership[]> {
    const response = await api.get(
      `/api/v1/organizations/${organizationId}/memberships`
    );
    return response.data;
  },

  async add(
    organizationId: string,
    data: AddMembershipData
  ): Promise<Membership> {
    const response = await api.post(
      `/api/v1/organizations/${organizationId}/memberships`,
      data
    );
    return response.data;
  },

  async changeRole(
    membershipId: string,
    role: MembershipRole
  ): Promise<Membership> {
    const response = await api.patch(`/api/v1/memberships/${membershipId}`, {
      role,
    });
    return response.data;
  },

  async remove(membershipId: string): Promise<void> {
    await api.delete(`/api/v1/memberships/${membershipId}`);
  },
};
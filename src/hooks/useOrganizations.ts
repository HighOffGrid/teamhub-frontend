import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { organizationService } from "../api/organizations";
import type { Organization, OrganizationPayload } from "../api/organizations";

export const organizationKeys = {
  all: ["organizations"] as const,
  lists: () => [...organizationKeys.all, "list"] as const,
};

export function useOrganizations() {
  return useQuery<Organization[]>({
    queryKey: organizationKeys.lists(),
    queryFn: () => organizationService.list(),
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: OrganizationPayload) =>
      organizationService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: organizationKeys.lists() });
    },
  });
}
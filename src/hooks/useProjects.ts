import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectService } from "../api/projects";
import type { Project, CreateProjectData } from "../api/projects";

export const projectKeys = {
  all: ["projects"] as const,
  list: (organizationId: string) => [...projectKeys.all, organizationId] as const,
};

export function useProjects(organizationId: string) {
  return useQuery<Project[]>({
    queryKey: projectKeys.list(organizationId),
    queryFn: () => projectService.listByOrganization(organizationId),
    enabled: !!organizationId,
  });
}

export function useCreateProject(organizationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProjectData) =>
      projectService.create(organizationId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.list(organizationId) });
    },
  });
}
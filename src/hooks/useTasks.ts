import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { taskService } from "../api/tasks";
import type { Task, CreateTaskData } from "../api/tasks";

export const taskKeys = {
  all: ["tasks"] as const,
  list: (projectId: string) => [...taskKeys.all, projectId] as const,
};

export function useTasks(projectId: string) {
  return useQuery<Task[]>({
    queryKey: taskKeys.list(projectId),
    queryFn: () => taskService.listByProject(projectId),
    enabled: !!projectId,
  });
}

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTaskData) => taskService.create(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.list(projectId) });
    },
  });
}
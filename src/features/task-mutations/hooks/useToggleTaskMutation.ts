import type { Task } from "@/entities/task";
import { queryKeys } from "@/shared/api/queryKeys";
import { todosApi } from "@/shared/api/todosApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useToggleTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, completed }: { id: number; completed: boolean }) =>
      todosApi.update(id, { completed }),

    onMutate: async ({ id, completed }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.list() });
      const previousTasks = queryClient.getQueryData<Task[]>(
        queryKeys.tasks.list(),
      );

      queryClient.setQueryData<Task[]>(queryKeys.tasks.list(), (old = []) =>
        old.map((t) => (t.id === id ? { ...t, completed } : t)),
      );

      return { previousTasks };
    },

    onError: (_err, _vars, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(queryKeys.tasks.list(), context.previousTasks);
      }
    },
  });
}

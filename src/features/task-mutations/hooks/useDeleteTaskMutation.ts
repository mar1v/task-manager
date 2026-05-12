import type { Task } from "@/entities/task";
import { queryKeys } from "@/shared/api/queryKeys";
import { todosApi } from "@/shared/api/todosApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => todosApi.delete(id),

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.list() });
      const previousTasks = queryClient.getQueryData<Task[]>(
        queryKeys.tasks.list(),
      );

      queryClient.setQueryData<Task[]>(queryKeys.tasks.list(), (old = []) =>
        old.filter((t) => t.id !== id),
      );

      return { previousTasks };
    },

    onError: (_err, _id, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(queryKeys.tasks.list(), context.previousTasks);
      }
    },
  });
}

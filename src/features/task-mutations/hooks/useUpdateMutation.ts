import type { Task, UpdateTaskDto } from "@/entities/task";
import { queryKeys } from "@/shared/api/queryKeys";
import { todosApi } from "@/shared/api/todosApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useUpdateMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateTaskDto }) =>
      todosApi.update(id, dto),

    onMutate: async ({ id, dto }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.list() });

      const previousTasks = queryClient.getQueryData<Task[]>(
        queryKeys.tasks.list(),
      );

      queryClient.setQueryData<Task[]>(queryKeys.tasks.list(), (old = []) =>
        old.map((t) => (t.id === id ? { ...t, ...dto } : t)),
      );

      return { previousTasks };
    },

    onError: (_err, _variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(queryKeys.tasks.list(), context.previousTasks);
      }
    },

    onSuccess: (updated) => {
      queryClient.setQueryData<Task[]>(queryKeys.tasks.list(), (old = []) =>
        old.map((t) => (t.id === updated.id ? updated : t)),
      );
    },
  });
}

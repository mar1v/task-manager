import type { CreateTaskDto, Task } from "@/entities/task";
import { queryKeys } from "@/shared/api/queryKeys";
import { todosApi } from "@/shared/api/todosApi";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateTaskDto) => todosApi.create(dto),

    onMutate: async (dto) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.list() });

      const previousTasks = queryClient.getQueryData<Task[]>(
        queryKeys.tasks.list(),
      );

      const optimisticTask: Task = {
        id: Date.now(),
        ...dto,
      };

      queryClient.setQueryData<Task[]>(queryKeys.tasks.list(), (old = []) => [
        optimisticTask,
        ...old,
      ]);

      return { previousTasks };
    },

    onError: (_err, _dto, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(queryKeys.tasks.list(), context.previousTasks);
      }
    },

    onSuccess: (created) => {
      queryClient.setQueryData<Task[]>(queryKeys.tasks.list(), (old = []) =>
        old.map((t) => (t.id === created.id ? created : t)),
      );
    },
  });
}

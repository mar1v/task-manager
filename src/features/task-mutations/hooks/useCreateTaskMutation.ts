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

      const tempId = Date.now();

      const optimisticTask: Task = {
        id: tempId,
        ...dto,
      };

      queryClient.setQueryData<Task[]>(queryKeys.tasks.list(), (old = []) => [
        optimisticTask,
        ...old,
      ]);

      return { previousTasks, tempId };
    },

    onError: (_err, _dto, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(queryKeys.tasks.list(), context.previousTasks);
      }
    },

    onSuccess: (created, _dto, context) => {
      queryClient.setQueryData<Task[]>(queryKeys.tasks.list(), (old = []) => {
        console.log(old);
        console.log(created);
        return old.map((t) => (t.id === context.tempId ? created : t));
      });
    },
  });
}

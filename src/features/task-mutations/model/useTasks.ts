import type { CreateTaskDto, Task } from "@/entities/task";
import { queryKeys } from "@/shared/api/queryKeys";
import { todosApi } from "@/shared/api/todosApi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useTasks() {
  const queryClient = useQueryClient();

  const {
    data: tasks = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.tasks.list(),
    queryFn: () => todosApi.getAll(20),
    staleTime: Infinity,
  });

  const createMutation = useMutation({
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

    onSuccess: (created, _dto) => {
      queryClient.setQueryData<Task[]>(queryKeys.tasks.list(), (old = []) =>
        old.map((t) => (t.id === created.id ? created : t)),
      );
    },
  });

  const toggleMutation = useMutation({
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

  const deleteMutation = useMutation({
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

  return {
    tasks,
    isLoading,
    isError,
    error,

    createTask: (title: string) =>
      createMutation.mutate({ title, completed: false, userId: 1 }),

    toggleTask: (id: number, completed: boolean) =>
      toggleMutation.mutate({ id, completed }),

    deleteTask: (id: number) => deleteMutation.mutate(id),

    isCreating: createMutation.isPending,
    deletingId: deleteMutation.isPending ? deleteMutation.variables : null,
    togglingId: toggleMutation.isPending ? toggleMutation.variables?.id : null,
  };
}

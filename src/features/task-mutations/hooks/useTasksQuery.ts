import { queryKeys } from "@/shared/api/queryKeys";
import { todosApi } from "@/shared/api/todosApi";
import { useQuery } from "@tanstack/react-query";

export function useTasksQuery() {
  return useQuery({
    queryKey: queryKeys.tasks.list(),
    queryFn: () => todosApi.getAll(20),
    staleTime: Infinity,
  });
}

export interface Task {
  id: number;
  userId: number;
  title: string;
  completed: boolean;
}

export type CreateTaskDto = Omit<Task, "id">;

export type UpdateTaskDto = Partial<Pick<Task, "title" | "completed">>;

export type FilterValue = "all" | "pending" | "done";

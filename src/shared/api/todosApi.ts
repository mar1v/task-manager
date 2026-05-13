import type { CreateTaskDto, Task, UpdateTaskDto } from "@/entities/task";

const BASE_URL = "https://jsonplaceholder.typicode.com";

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export const todosApi = {
  getAll: (limit = 20): Promise<Task[]> =>
    apiFetch<Task[]>(`/todos?_limit=${limit}`),

  getById: (id: number): Promise<Task> => apiFetch<Task>(`/todos/${id}`),

  create: (dto: CreateTaskDto): Promise<Task> =>
    apiFetch<Task>("/todos", {
      method: "POST",
      body: JSON.stringify(dto),
    }),

  update: (id: number, dto: UpdateTaskDto): Promise<Task> =>
    apiFetch<Task>(`/todos/${id}`, {
      method: "PATCH",
      body: JSON.stringify(dto),
    }),

  delete: (id: number): Promise<void> =>
    apiFetch<void>(`/todos-broken/${id}`, { method: "DELETE" }),
};

export const queryKeys = {
  tasks: {
    all: ["tasks"] as const,
    list: () => [...queryKeys.tasks.all, "list"] as const,
    detail: (id: number) => [...queryKeys.tasks.all, "detail", id] as const,
  },
};

import { TaskCard } from "@/entities/task";
import {
  TaskFilter,
  filterAtom,
  isAddModalOpenAtom,
  searchAtom,
} from "@/features/task-filter";
import { AddTaskForm } from "@/features/task-mutations";
import {
  useDeleteTaskMutation,
  useTasksQuery,
  useToggleTaskMutation,
  useUpdateMutation,
} from "@/features/task-mutations/hooks";

import { Spinner } from "@/shared/ui/Spinner";
import { useAtomValue, useSetAtom } from "jotai";

export function DashboardPage() {
  const { data: tasks = [], isLoading, isError, error } = useTasksQuery();

  const { mutate: toggleTask, variables: togglingVars } =
    useToggleTaskMutation();
  const { mutate: deleteTask, variables: deletingId } = useDeleteTaskMutation();

  const { mutate: updateTask, variables: updatingVars } = useUpdateMutation();

  const filter = useAtomValue(filterAtom);
  const search = useAtomValue(searchAtom);
  const setIsModalOpen = useSetAtom(isAddModalOpenAtom);

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "done" && task.completed) ||
      (filter === "pending" && !task.completed);

    return matchesSearch && matchesFilter;
  });

  const totalCount = tasks.length;
  const doneCount = tasks.filter((t) => t.completed).length;
  const pendingCount = totalCount - doneCount;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Task Manager
            </h1>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium
              bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4v16m8-8H4"
              />
            </svg>
            New task
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: "Total", value: totalCount, color: "text-gray-900" },
            { label: "Completed", value: doneCount, color: "text-green-600" },
            { label: "Pending", value: pendingCount, color: "text-amber-600" },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              className="bg-white border border-gray-200 rounded-lg p-4"
            >
              <p className="text-xs text-gray-400 mb-1">{label}</p>
              <p className={`text-2xl font-semibold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        <div className="mb-4">
          <TaskFilter />
        </div>

        {isLoading && (
          <div className="flex justify-center py-12">
            <Spinner label="Loading tasks from JSONPlaceholder..." />
          </div>
        )}

        {isError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
            <p className="font-medium mb-1">Failed to load tasks</p>
            <p className="text-red-500">{error?.message}</p>
          </div>
        )}

        {!isLoading && !isError && (
          <>
            {filteredTasks.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <svg
                  className="w-12 h-12 mx-auto mb-3 opacity-30"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
                <p className="text-sm">No tasks found</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {filteredTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggle={() =>
                      toggleTask({ id: task.id, completed: !task.completed })
                    }
                    onDelete={deleteTask}
                    onUpdate={updateTask}
                    isDeleting={deletingId === task.id}
                    isToggling={togglingVars?.id === task.id}
                  />
                ))}
              </div>
            )}

            <p className="text-xs text-gray-400 text-center mt-6">
              Showing {filteredTasks.length} of {totalCount} tasks
            </p>
          </>
        )}
      </div>

      {/* Тепер без пропсів */}
      <AddTaskForm />
    </div>
  );
}

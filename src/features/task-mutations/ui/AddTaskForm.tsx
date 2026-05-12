import { isAddModalOpenAtom } from "@/features/task-filter/model/filterAtoms";
import { useAtom } from "jotai";
import { useState } from "react";
import { useCreateTaskMutation } from "../hooks";

export function AddTaskForm() {
  const [isOpen, setIsOpen] = useAtom(isAddModalOpenAtom);
  const [title, setTitle] = useState("");

  const { mutate: createTask, isPending: isCreating } = useCreateTaskMutation();

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;

    createTask({ title: trimmed, completed: false, userId: 1 });
    setTitle("");
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSubmit();
    if (e.key === "Escape") {
      setIsOpen(false);
      setTitle("");
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setIsOpen(false);
          setTitle("");
        }
      }}
    >
      <div className="bg-white rounded-xl border border-gray-200 p-6 w-full max-w-md shadow-lg">
        <h2 className="text-base font-semibold text-gray-900 mb-4">New task</h2>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="What needs to be done?"
          className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg
            focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300
            placeholder:text-gray-400"
          autoFocus
        />

        <p className="mt-2 text-xs text-gray-400">
          Task will appear instantly (optimistic update)
        </p>

        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={() => {
              setIsOpen(false);
              setTitle("");
            }}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!title.trim() || isCreating}
            className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg
              hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed
              transition-colors"
          >
            {isCreating ? "Saving..." : "Add task"}
          </button>
        </div>
      </div>
    </div>
  );
}

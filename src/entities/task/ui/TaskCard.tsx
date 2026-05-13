import { useState } from "react";
import type { Task } from "../model/types";

interface TaskCardProps {
  task: Task;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  isDeleting?: boolean;
  isToggling?: boolean;
  onUpdate: (args: {
    id: number;
    dto: { title?: string; completed?: boolean };
  }) => void;
}

export function TaskCard({
  task,
  onToggle,
  onDelete,
  isDeleting,
  isToggling,
  onUpdate,
}: TaskCardProps) {
  const [isEdiditg, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(task.title);

  const handleEdit = () => {
    const trimmed = editValue.trim();

    if (!trimmed || trimmed === task.title) {
      setIsEditing(false);
      setEditValue(task.title);
      return;
    }

    onUpdate({ id: task.id, dto: { title: trimmed } });
    setIsEditing(false);
  };
  return (
    <div
      className={`
        flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-lg
        transition-all duration-200
        ${isDeleting ? "opacity-40 scale-95" : "opacity-100"}
      `}
    >
      <button
        onClick={() => onToggle(task.id)}
        disabled={isToggling}
        aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
        className={`
          w-5 h-5 rounded flex-shrink-0 border flex items-center justify-center
          transition-colors duration-150
          ${
            task.completed
              ? "bg-green-100 border-green-400 text-green-600"
              : "bg-white border-gray-300 hover:border-green-400"
          }
          disabled:cursor-not-allowed
        `}
      >
        {task.completed && (
          <svg
            className="w-3 h-3"
            fill="none"
            viewBox="0 0 12 12"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2 6l3 3 5-5"
            />
          </svg>
        )}
      </button>
      <button
        onClick={() => {
          setEditValue(task.title);
          setIsEditing(true);
        }}
        className="bg-black text-white p-2 rounded"
      ></button>
      {isEdiditg ? (
        <input
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleEdit}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleEdit();
            } else if (e.key === "Escape") {
              setIsEditing(false);
              setEditValue(task.title);
            }
          }}
          autoFocus
          className="flex-1 border-b border-gray-300 focus:border-green-400 focus:outline-none transition-colors"
        />
      ) : (
        <span
          onDoubleClick={() => {
            setEditValue(task.title);
            setIsEditing(true);
          }}
          className={`flex-1 text-sm ${task.completed ? "line-through text-gray-400" : "text-gray-800"}`}
        ></span>
      )}
      <span
        className={`flex-1 text-sm ${task.completed ? "line-through text-gray-400" : "text-gray-800"}`}
      >
        {task.title}
      </span>
      <span
        className={`
          text-xs px-2 py-0.5 rounded-full font-medium
          ${task.completed ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}
        `}
      >
        {task.completed ? "done" : "pending"}
      </span>

      <button
        onClick={() => onDelete(task.id)}
        disabled={isDeleting}
        aria-label="Delete task"
        className="text-gray-400 hover:text-red-500 transition-colors disabled:cursor-not-allowed p-1 rounded"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
      </button>
    </div>
  );
}

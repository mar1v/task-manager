import type { FilterValue } from "@/entities/task";
import { atom } from "jotai";

export const filterAtom = atom<FilterValue>("all");

export const searchAtom = atom<string>("");

export const isAddModalOpenAtom = atom<boolean>(false);

export const filterLabelAtom = atom((get) => {
  const filter = get(filterAtom);
  const labels: Record<FilterValue, string> = {
    all: "All tasks",
    pending: "Pending",
    done: "Completed",
  };
  return labels[filter];
});

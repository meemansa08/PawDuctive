import React from "react";
import { apiJson } from "../lib/api";
import { useAuth } from "./AuthContext";

export type TaskCategory = "General" | "Health" | "Work" | "Fun";

export type QuestTask = {
  id: string;
  title: string;
  category: TaskCategory;
  completed: boolean;
};

const STORAGE_PREFIX = "pawductive-quests-v1-";

const DEFAULT_TASKS: QuestTask[] = [
  { id: "1", title: "Do Assignment", category: "Work", completed: false },
  { id: "2", title: "drink water", category: "General", completed: false },
];

function storageKey(userId: string) {
  return `${STORAGE_PREFIX}${userId}`;
}

function coerceTasks(raw: unknown): QuestTask[] | null {
  if (!Array.isArray(raw)) return null;
  const out: QuestTask[] = [];
  const cats = new Set<TaskCategory>(["General", "Health", "Work", "Fun"]);
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    if (typeof o.id !== "string" || typeof o.title !== "string") continue;
    const cat = o.category;
    if (typeof cat !== "string" || !cats.has(cat as TaskCategory)) continue;
    out.push({
      id: o.id,
      title: o.title,
      category: cat as TaskCategory,
      completed: Boolean(o.completed),
    });
  }
  return out.length ? out : null;
}

function loadTasks(userId: string): QuestTask[] {
  if (!userId) return [...DEFAULT_TASKS];
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return [...DEFAULT_TASKS];
    const parsed = coerceTasks(JSON.parse(raw));
    return parsed ?? [...DEFAULT_TASKS];
  } catch {
    return [...DEFAULT_TASKS];
  }
}

function saveTasks(userId: string, tasks: QuestTask[]) {
  if (!userId) return;
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(tasks));
  } catch {
    // ignore
  }
}

type TasksContextValue = {
  tasks: QuestTask[];
  addTask: (title: string, category: TaskCategory) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
};

const TasksContext = React.createContext<TasksContextValue | undefined>(undefined);

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const { user, refreshMe } = useAuth();
  const userId = user?.id ?? "";

  const [tasks, setTasksState] = React.useState<QuestTask[]>(() => loadTasks(userId));

  React.useEffect(() => {
    setTasksState(loadTasks(userId));
  }, [userId]);

  const setTasks = React.useCallback(
    (updater: React.SetStateAction<QuestTask[]>) => {
      setTasksState((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        saveTasks(userId, next);
        return next;
      });
    },
    [userId],
  );

  const addTask = React.useCallback(
    (title: string, category: TaskCategory) => {
      const v = title.trim();
      if (!v) return;
      setTasks((prev) => [{ id: crypto.randomUUID(), title: v, category, completed: false }, ...prev]);
    },
    [setTasks],
  );

  const toggleTask = React.useCallback(
    (id: string) => {
      setTasks((prev) => {
        const current = prev.find((t) => t.id === id);
        const willComplete = Boolean(current && !current.completed);
        const next = prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
        if (willComplete && userId) {
          queueMicrotask(() => {
            void (async () => {
              try {
                await apiJson("/api/rewards/client-task", {
                  method: "POST",
                  body: JSON.stringify({ taskId: id }),
                });
                await refreshMe();
              } catch {
                // Network / auth — local completion still stands.
              }
            })();
          });
        }
        return next;
      });
    },
    [setTasks, userId, refreshMe],
  );

  const deleteTask = React.useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    },
    [setTasks],
  );

  const value = React.useMemo(
    () => ({
      tasks,
      addTask,
      toggleTask,
      deleteTask,
    }),
    [tasks, addTask, toggleTask, deleteTask],
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks() {
  const ctx = React.useContext(TasksContext);
  if (!ctx) {
    throw new Error("useTasks must be used within <TasksProvider>.");
  }
  return ctx;
}

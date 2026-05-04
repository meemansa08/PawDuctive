import React from "react";
import { Trash2 } from "lucide-react";
import { useAuth } from "../state/AuthContext";
import { useTasks, type TaskCategory } from "../state/TasksContext";

const CATEGORIES: TaskCategory[] = ["General", "Health", "Work", "Fun"];

const SMART_SUGGESTIONS: Record<TaskCategory, string[]> = {
  General: ["Drink water", "Stretch 5 minutes", "Tidy desk 10 min"],
  Health: ["Walk 10 minutes", "Sleep by 11pm", "Healthy snack"],
  Work: ["Reply to 3 emails", "Focus 25 minutes", "Plan tomorrow's top 3"],
  Fun: ["Read 10 pages", "Journal 5 minutes", "Dance to one song"],
};

export default function TasksPage() {
  const { user } = useAuth();
  const { tasks, addTask, toggleTask, deleteTask } = useTasks();
  const petName = user?.pet?.name ?? "Mochi";

  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState<TaskCategory>("General");

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    const v = title.trim();
    if (!v) return;
    addTask(v, category);
    setTitle("");
  }

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-4xl font-extrabold text-navyText">Quests</h1>
      <p className="text-sm font-bold text-navyText/70">Complete to earn XP for {petName} 🐾</p>

      <form onSubmit={onAdd} className="paw-card bg-white p-4">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Drink water, walk 10 mins..."
          className="paw-pill w-full bg-warmCream px-5 py-3.5 text-lg font-bold text-navyText outline-none"
          required
        />

        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`paw-pill px-4 py-2.5 text-sm font-extrabold ${
                category === item ? "bg-softPink/90" : "bg-white"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {SMART_SUGGESTIONS[category].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setTitle(s)}
              className="paw-pill border border-navyText/10 bg-warmCream/80 px-4 py-2.5 text-sm font-extrabold text-navyText"
            >
              {s}
            </button>
          ))}
        </div>

        <button type="submit" className="paw-pill mt-4 w-full bg-mint/90 py-3.5 text-3xl font-extrabold text-navyText">
          + Add Quest
        </button>
      </form>

      <div className="space-y-3">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`paw-card flex items-center justify-between px-4 py-4 ${
              task.category === "General" ? "bg-sunYellow/55" : "bg-babyBlue/85"
            }`}
          >
            <button
              type="button"
              onClick={() => toggleTask(task.id)}
              className={`h-9 w-9 rounded-full border-[4px] border-navyText ${
                task.completed ? "bg-mint" : "bg-white"
              }`}
              aria-label={`Toggle ${task.title}`}
            />
            <div className="ml-3 flex-1">
              <p className="text-[28px] font-extrabold text-navyText leading-none">{task.title}</p>
              <p className="text-base font-extrabold uppercase text-navyText/70">{task.category}</p>
            </div>
            <button
              type="button"
              onClick={() => deleteTask(task.id)}
              className="rounded-full border-[4px] border-navyText bg-white p-2.5"
              aria-label={`Delete ${task.title}`}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

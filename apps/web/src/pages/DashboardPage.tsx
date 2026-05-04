import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Zap, Star } from "lucide-react";
import { ApiError, apiJson } from "../lib/api";
import { useAuth } from "../state/AuthContext";
import { useTasks } from "../state/TasksContext";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, refreshMe } = useAuth();
  const { tasks, toggleTask } = useTasks();

  const [feedBusy, setFeedBusy] = React.useState(false);
  const [feedMessage, setFeedMessage] = React.useState<string | null>(null);
  const [feedError, setFeedError] = React.useState<string | null>(null);

  const petName = user?.pet?.name ?? "Mochi";
  const level = user?.pet?.level ?? 1;
  const xp = user?.xp ?? user?.pet?.xp ?? 0;
  const happiness = user?.pet?.happiness ?? 85;
  const energy = user?.pet?.energy ?? 80;

  const incomplete = tasks.filter((t) => !t.completed);
  const completedCount = tasks.filter((t) => t.completed).length;
  const preview = incomplete.slice(0, 4);
  const xpProgress = xp <= 0 ? 0 : xp % 100 === 0 ? 100 : xp % 100;

  async function onFeed() {
    setFeedError(null);
    setFeedMessage(null);
    setFeedBusy(true);
    try {
      await apiJson("/api/pet/feed", { method: "POST", body: "{}" });
      await refreshMe();
      setFeedMessage(`${petName} loved the snack!`);
      window.setTimeout(() => setFeedMessage(null), 2800);
    } catch (e) {
      setFeedError(e instanceof ApiError ? e.message : "Could not feed right now.");
    } finally {
      setFeedBusy(false);
    }
  }

  const stats = [
    { label: "Happy", value: `${happiness}%`, icon: Heart, tint: "bg-softPink" },
    { label: "Energy", value: `${energy}%`, icon: Zap, tint: "bg-sunYellow" },
    { label: "Tasks", value: `${incomplete.length}`, icon: Star, tint: "bg-mint" },
  ];

  return (
    <div className="p-4 space-y-4">
      <div className="paw-card bg-white px-5 py-6">
        <div className="flex items-center gap-4">
          <div className="relative h-24 w-24 overflow-hidden rounded-full border-[5px] border-navyText bg-babyBlue">
            <img
              src="https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=200&q=80"
              alt={petName}
              className="h-full w-full object-cover"
            />
            <div className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-navyText bg-white text-base">
              😊
            </div>
          </div>
          <div className="min-w-0">
            <h1 className="text-4xl font-extrabold text-navyText leading-none">{petName}</h1>
            <p className="mt-1 text-base font-bold text-teal-600">• online & cuddly</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between text-base font-bold text-navyText">
          <span>
            LVL {level}: Baby Pup
          </span>
          <span>
            {xpProgress}/100 XP
          </span>
        </div>
        <div className="mt-2 paw-pill h-6 bg-white p-0.5">
          <div className="h-full rounded-full bg-babyBlue" style={{ width: `${xpProgress}%` }} />
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          {stats.map((item) => (
            <div key={item.label} className="paw-pill bg-white px-2 py-2.5 text-center">
              <div className="inline-flex items-center gap-1 text-sm font-extrabold text-navyText">
                <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${item.tint}`}>
                  <item.icon size={12} />
                </span>
                {item.value}
              </div>
              <div className="text-xs font-bold text-navyText/75">{item.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigate("/games")}
            className="paw-pill bg-softPink/90 py-3.5 text-xl font-extrabold text-navyText transition hover:brightness-95 active:translate-y-px"
          >
            ♥ Play
          </button>
          <button
            type="button"
            onClick={onFeed}
            disabled={feedBusy}
            className="paw-pill bg-sunYellow/90 py-3.5 text-xl font-extrabold text-navyText transition hover:brightness-95 active:translate-y-px disabled:opacity-60"
          >
            {feedBusy ? "…" : "🦴 Feed"}
          </button>
        </div>
        {feedMessage ? (
          <p className="mt-3 text-center text-sm font-bold text-teal-700">{feedMessage}</p>
        ) : null}
        {feedError ? (
          <p className="mt-3 text-center text-sm font-bold text-red-600">{feedError}</p>
        ) : null}
      </div>

      <div className="paw-card bg-white px-5 py-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-extrabold text-navyText">Today&apos;s Quests</h2>
          <Link to="/tasks" className="text-sm font-extrabold text-sky-600">
            SEE ALL →
          </Link>
        </div>
        {tasks.length === 0 ? (
          <>
            <p className="mt-6 text-center text-lg font-bold text-navyText/65">No tasks yet. Add some!</p>
            <p className="mt-2 text-center text-sm font-bold text-navyText/45">0/0 completed today</p>
          </>
        ) : preview.length === 0 ? (
          <>
            <p className="mt-6 text-center text-lg font-bold text-navyText/65">All quests cleared — you&apos;re amazing!</p>
            <p className="mt-2 text-center text-sm font-bold text-navyText/45">
              {completedCount}/{tasks.length} completed today
            </p>
          </>
        ) : (
          <>
            <div className="mt-4 space-y-3">
              {preview.map((task) => (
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
                  <span className="w-11 shrink-0" aria-hidden />
                </div>
              ))}
            </div>
            <p className="mt-4 text-center text-sm font-bold text-navyText/45">
              {completedCount}/{tasks.length} completed today
            </p>
          </>
        )}
      </div>
    </div>
  );
}

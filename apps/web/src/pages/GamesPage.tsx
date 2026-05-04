import React from "react";
import { Puzzle, CircleDot, Bone } from "lucide-react";
import BubblePopGame from "../components/games/BubblePopGame";
import MemoryPawsGame from "../components/games/MemoryPawsGame";
import TreatCatchGame from "../components/games/TreatCatchGame";

type Game = "memory" | "bubble" | "treat";

const GAMES: {
  key: Game;
  title: string;
  desc: string;
  hue: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}[] = [
  { key: "memory", title: "Memory Paws", desc: "Match the pawsome pairs", hue: "bg-softPink/90", icon: Puzzle },
  { key: "bubble", title: "Bubble Pop", desc: "Pop bubbles before time runs out", hue: "bg-babyBlue/90", icon: CircleDot },
  { key: "treat", title: "Treat Catch", desc: "Catch falling treats!", hue: "bg-sunYellow/75", icon: Bone },
];

export default function GamesPage() {
  const [active, setActive] = React.useState<Game | null>(null);

  if (active === "bubble") {
    return (
      <div className="p-4 space-y-4">
        <BubblePopGame onBack={() => setActive(null)} />
      </div>
    );
  }
  if (active === "memory") {
    return (
      <div className="p-4 space-y-4">
        <MemoryPawsGame onBack={() => setActive(null)} />
      </div>
    );
  }
  if (active === "treat") {
    return (
      <div className="p-4 space-y-4">
        <TreatCatchGame onBack={() => setActive(null)} />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-4xl font-extrabold text-navyText">Mini Games</h1>
      <p className="text-sm font-bold text-navyText/70">Play to boost happiness & XP 🎮</p>

      <div className="space-y-3">
        {GAMES.map((game) => (
          <button
            key={game.key}
            type="button"
            onClick={() => setActive(game.key)}
            className={`paw-card flex w-full items-center justify-between p-4 text-left ${game.hue}`}
          >
            <div className="flex items-center gap-3">
              <span className="grid h-13 w-13 place-items-center rounded-full border-[4px] border-navyText bg-white">
                <game.icon size={20} />
              </span>
              <span>
                <p className="text-[32px] font-extrabold text-navyText leading-none">{game.title}</p>
                <p className="text-base font-bold text-navyText/70">{game.desc}</p>
              </span>
            </div>
            <span className="text-3xl font-extrabold text-navyText">→</span>
          </button>
        ))}
      </div>
    </div>
  );
}

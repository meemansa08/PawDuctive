import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "../state/AuthContext";
import { loadRoomSelection, saveRoomSelection, type RoomSelection } from "../state/roomCustomization";

const BACKGROUND_STYLES: Record<string, string> = {
  Meadow: "bg-gradient-to-b from-[#c8f5d9] via-[#a8e8c0] to-[#7dd3a0]",
  Sunset: "bg-gradient-to-b from-[#ffd4a8] via-[#ffb8c9] to-[#e89ec8]",
  Candy: "bg-gradient-to-b from-[#ffe0f3] via-[#e8d4ff] to-[#c9b6ff]",
  Ocean: "bg-gradient-to-b from-[#b8e8ff] via-[#8dd4f0] to-[#5bc4e0]",
};

const BED_EMOJI: Record<string, string> = {
  Cozy: "🛏️",
  Cloud: "☁️",
  Royal: "👑",
};

const TOY_EMOJI: Record<string, string> = {
  Ball: "⚽",
  Bone: "🦴",
  Rope: "🪢",
};

const BOWL_RING: Record<string, string> = {
  Blue: "ring-4 ring-sky-500 bg-sky-100/90",
  Pink: "ring-4 ring-pink-400 bg-pink-100/90",
  Gold: "ring-4 ring-amber-400 bg-amber-100/90",
};

export default function RoomPage() {
  const { user } = useAuth();
  const petName = user?.pet?.name ?? "Your pet";

  const [selected, setSelected] = React.useState<RoomSelection>(() => loadRoomSelection());

  React.useEffect(() => {
    saveRoomSelection(selected);
  }, [selected]);

  const bgClass = BACKGROUND_STYLES[selected.background] ?? BACKGROUND_STYLES.Meadow;
  const bedEmoji = BED_EMOJI[selected.bed] ?? BED_EMOJI.Cozy;
  const toyEmoji = TOY_EMOJI[selected.toy] ?? TOY_EMOJI.Ball;
  const bowlRing = BOWL_RING[selected.bowl] ?? BOWL_RING.Blue;

  return (
    <div className="p-4 space-y-3">
      <h1 className="text-4xl font-extrabold text-navyText">{petName}&apos;s Room</h1>
      <p className="text-sm font-bold text-navyText/70">Make it cozy ✨</p>

      <div className="paw-card bg-mint/80 px-4 py-4">
        <div
          className={`relative h-56 w-full overflow-hidden rounded-3xl border-[4px] border-navyText transition-[background] duration-300 ${bgClass}`}
          aria-label="Room preview"
        >
          <div
            className="absolute left-3 top-3 text-4xl drop-shadow-sm transition-transform duration-200"
            key={`bed-${selected.bed}`}
            title={`Bed: ${selected.bed}`}
          >
            {bedEmoji}
          </div>
          <div
            className={`absolute bottom-3 left-3 grid h-14 w-14 place-items-center rounded-2xl border-2 border-navyText text-3xl shadow-sm transition-all duration-200 ${bowlRing}`}
            title={`Bowl: ${selected.bowl}`}
          >
            🥣
          </div>
          <div
            className="absolute bottom-3 right-3 text-4xl drop-shadow-sm transition-transform duration-200"
            key={`toy-${selected.toy}`}
            title={`Toy: ${selected.toy}`}
          >
            {toyEmoji}
          </div>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative h-24 w-24 overflow-hidden rounded-full border-[5px] border-navyText bg-babyBlue shadow-[4px_4px_0_0_rgba(25,38,74,0.12)]">
              <img
                src="https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=200&q=80"
                alt={petName}
                className="h-full w-full object-cover"
              />
              <div className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-navyText bg-white text-base">
                😊
              </div>
            </div>
          </div>
        </div>
      </div>

      <OptionGroup
        title="Bed"
        items={["Cozy", "Cloud", "Royal"]}
        current={selected.bed}
        onPick={(value) => setSelected((prev) => ({ ...prev, bed: value }))}
      />
      <OptionGroup
        title="Toy"
        items={["Ball", "Bone", "Rope"]}
        current={selected.toy}
        onPick={(value) => setSelected((prev) => ({ ...prev, toy: value }))}
      />
      <OptionGroup
        title="Bowl"
        items={["Blue", "Pink", "Gold"]}
        current={selected.bowl}
        onPick={(value) => setSelected((prev) => ({ ...prev, bowl: value }))}
      />
      <OptionGroup
        title="Background"
        items={["Meadow", "Sunset", "Candy", "Ocean"]}
        current={selected.background}
        onPick={(value) => setSelected((prev) => ({ ...prev, background: value }))}
      />
    </div>
  );
}

function OptionGroup({
  title,
  items,
  current,
  onPick,
}: {
  title: string;
  items: string[];
  current: string;
  onPick: (value: string) => void;
}) {
  return (
    <div className="paw-card mt-3 bg-white p-4">
      <h3 className="text-3xl font-extrabold text-navyText">{title}</h3>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {items.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onPick(item)}
            className={`relative rounded-2xl border-[4px] border-navyText px-2 py-3.5 text-center font-extrabold text-navyText transition-colors ${
              current === item ? "bg-sunYellow/80" : "bg-white hover:bg-warmCream/50"
            }`}
          >
            {current === item ? (
              <span className="absolute -right-1 -top-1 rounded-full bg-white text-teal-500">
                <CheckCircle2 size={18} />
              </span>
            ) : null}
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

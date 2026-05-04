import React from "react";
import { apiJson } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";

type Card = {
  id: number;
  pairId: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
};

const PAIRS = [
  { pairId: 0, emoji: "🐶" },
  { pairId: 1, emoji: "🐱" },
  { pairId: 2, emoji: "🐰" },
  { pairId: 3, emoji: "🦴" },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function buildDeck(): Card[] {
  const base = PAIRS.flatMap((p) => [
    { id: p.pairId * 2, pairId: p.pairId, emoji: p.emoji, flipped: false, matched: false },
    { id: p.pairId * 2 + 1, pairId: p.pairId, emoji: p.emoji, flipped: false, matched: false },
  ]);
  return shuffle(base);
}

type Props = { onBack: () => void };

export default function MemoryPawsGame({ onBack }: Props) {
  const { refreshMe } = useAuth();
  const [phase, setPhase] = React.useState<"intro" | "playing" | "done">("intro");
  const [cards, setCards] = React.useState<Card[]>([]);
  const [moves, setMoves] = React.useState(0);
  const [lock, setLock] = React.useState(false);
  const [claimStatus, setClaimStatus] = React.useState<string | null>(null);
  const finishedRef = React.useRef(false);

  const matchedPairs = React.useMemo(
    () => cards.filter((c) => c.matched).length / 2,
    [cards],
  );

  const start = React.useCallback(() => {
    finishedRef.current = false;
    setPhase("playing");
    setCards(buildDeck());
    setMoves(0);
    setLock(false);
    setClaimStatus(null);
  }, []);

  React.useEffect(() => {
    if (phase !== "playing" || cards.length === 0) return;
    if (matchedPairs !== PAIRS.length) return;
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase("done");
    const baseScore = 200;
    const movePenalty = Math.min(moves * 5, 120);
    const finalScore = Math.max(40, baseScore - movePenalty + 20);
    void (async () => {
      try {
        await apiJson("/api/games/claim", {
          method: "POST",
          body: JSON.stringify({ game: "memory", score: finalScore }),
        });
        await refreshMe();
        setClaimStatus("Rewards added to your account!");
      } catch {
        setClaimStatus("Could not claim rewards (try signing in).");
      }
    })();
  }, [phase, cards.length, matchedPairs, moves, refreshMe]);

  function flipAt(index: number) {
    if (phase !== "playing" || lock) return;
    const card = cards[index];
    if (!card || card.matched || card.flipped) return;

    const flippedCount = cards.filter((c) => c.flipped && !c.matched).length;
    if (flippedCount >= 2) return;

    const next = [...cards];
    next[index] = { ...card, flipped: true };
    setCards(next);

    const nowFlipped = next.filter((c) => c.flipped && !c.matched);
    if (nowFlipped.length < 2) return;

    setMoves((m) => m + 1);
    const [a, b] = nowFlipped;
    if (a.pairId === b.pairId) {
      setLock(true);
      window.setTimeout(() => {
        setCards((prev) =>
          prev.map((c) => (c.pairId === a.pairId ? { ...c, matched: true, flipped: true } : c)),
        );
        setLock(false);
      }, 350);
      return;
    }

    setLock(true);
    window.setTimeout(() => {
      setCards((prev) => prev.map((c) => (c.matched ? c : { ...c, flipped: false })));
      setLock(false);
    }, 700);
  }

  if (phase === "intro") {
    return (
      <div className="paw-card bg-white px-4 py-5 space-y-4">
        <div>
          <p className="text-3xl font-extrabold text-navyText">Memory Paws</p>
          <p className="mt-1 text-sm font-bold text-navyText/70">
            Flip two cards at a time and find all matching pairs. Fewer moves = higher score!
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={start} className="paw-pill bg-softPink px-5 py-2.5 text-lg font-extrabold text-navyText">
            Start
          </button>
          <button type="button" onClick={onBack} className="paw-pill bg-white px-5 py-2.5 text-lg font-extrabold text-navyText border-2 border-navyText/20">
            Back
          </button>
        </div>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className="paw-card bg-white px-4 py-5 space-y-4 text-center">
        <p className="text-3xl font-extrabold text-navyText">You matched them all!</p>
        <p className="text-sm font-bold text-navyText/70">Moves: {moves}</p>
        {claimStatus ? <p className="text-sm font-bold text-navyText">{claimStatus}</p> : null}
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={start} className="paw-pill bg-lavender px-5 py-2 text-lg font-extrabold text-navyText">
            Play again
          </button>
          <button type="button" onClick={onBack} className="paw-pill bg-white px-5 py-2 text-lg font-extrabold text-navyText border-2 border-navyText/20">
            Back to list
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="paw-card bg-white p-3 space-y-3">
      <div className="flex items-center justify-between gap-2 px-1">
        <p className="text-xl font-extrabold text-navyText">Moves: {moves}</p>
        <button type="button" onClick={onBack} className="paw-pill shrink-0 bg-white px-3 py-1.5 text-sm font-extrabold text-navyText border-2 border-navyText/15">
          Exit
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-lg mx-auto">
        {cards.map((card, index) => (
          <button
            key={card.id}
            type="button"
            disabled={lock || card.matched}
            onClick={() => flipAt(index)}
            className={`aspect-square rounded-2xl border-[4px] border-navyText text-4xl sm:text-5xl font-extrabold transition-all shadow-[4px_4px_0_0_rgba(25,38,74,0.12)] disabled:opacity-90 ${
              card.matched
                ? "bg-mint/80 scale-[0.98]"
                : card.flipped
                  ? "bg-white"
                  : "bg-lavender/70 hover:bg-lavender"
            }`}
            aria-label={card.flipped || card.matched ? card.emoji : "Hidden card"}
          >
            {card.flipped || card.matched ? card.emoji : "🐾"}
          </button>
        ))}
      </div>
    </div>
  );
}

import React from "react";
import { apiJson } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";

type BubbleKind = "good" | "minus";

type Bubble = {
  id: string;
  x: number;
  y: number;
  size: number;
  colorClass: string;
  kind: BubbleKind;
};

const COLORS = [
  "bg-babyBlue border-navyText",
  "bg-softPink border-navyText",
  "bg-mint border-navyText",
  "bg-lavender border-navyText",
  "bg-sunYellow border-navyText",
];

const MINUS_STYLE =
  "bg-gradient-to-br from-[#ff7b7b] to-[#d946ef] border-navyText shadow-[0_0_14px_rgba(239,68,68,0.55)] animate-pulse";
const MINUS_CHANCE = 0.24;

const DURATION_MS = 30_000;

function randomBubble(): Bubble {
  const minus = Math.random() < MINUS_CHANCE;
  return {
    id: crypto.randomUUID(),
    x: 8 + Math.random() * 84,
    y: 8 + Math.random() * 72,
    size: minus ? 34 + Math.random() * 22 : 36 + Math.random() * 28,
    kind: minus ? "minus" : "good",
    colorClass: minus ? MINUS_STYLE : COLORS[Math.floor(Math.random() * COLORS.length)]!,
  };
}

type Props = { onBack: () => void };

export default function BubblePopGame({ onBack }: Props) {
  const { refreshMe } = useAuth();
  const [phase, setPhase] = React.useState<"intro" | "playing" | "done">("intro");
  const [bubbles, setBubbles] = React.useState<Bubble[]>([]);
  const [score, setScore] = React.useState(0);
  const [timeLeftMs, setTimeLeftMs] = React.useState(DURATION_MS);
  const [claimStatus, setClaimStatus] = React.useState<string | null>(null);

  const finishedRef = React.useRef(false);
  const scoreRef = React.useRef(0);

  React.useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  const start = React.useCallback(() => {
    finishedRef.current = false;
    setPhase("playing");
    setScore(0);
    scoreRef.current = 0;
    setTimeLeftMs(DURATION_MS);
    setBubbles(Array.from({ length: 6 }, () => randomBubble()));
    setClaimStatus(null);
  }, []);

  React.useEffect(() => {
    if (phase !== "playing") return;

    const spawn = window.setInterval(() => {
      setBubbles((prev) => {
        const next = [...prev, randomBubble()];
        return next.length > 18 ? next.slice(-18) : next;
      });
    }, 700);

    const tick = window.setInterval(() => {
      setTimeLeftMs((t) => {
        if (t <= 100) {
          window.clearInterval(spawn);
          window.clearInterval(tick);
          return 0;
        }
        return t - 100;
      });
    }, 100);

    return () => {
      window.clearInterval(spawn);
      window.clearInterval(tick);
    };
  }, [phase]);

  React.useEffect(() => {
    if (phase !== "playing" || timeLeftMs > 0) return;
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase("done");
    const finalScore = scoreRef.current;
    void (async () => {
      try {
        await apiJson("/api/games/claim", {
          method: "POST",
          body: JSON.stringify({ game: "bubble", score: finalScore }),
        });
        await refreshMe();
        setClaimStatus("Rewards added to your account!");
      } catch {
        setClaimStatus("Could not claim rewards (try signing in).");
      }
    })();
  }, [phase, timeLeftMs, refreshMe]);

  function pop(bubble: Bubble) {
    if (phase !== "playing") return;
    setBubbles((prev) => prev.filter((b) => b.id !== bubble.id));
    setScore((s) => {
      const delta = bubble.kind === "minus" ? -1 : 1;
      const ns = Math.max(0, s + delta);
      scoreRef.current = ns;
      return ns;
    });
  }

  if (phase === "intro") {
    return (
      <div className="paw-card bg-white px-4 py-5 space-y-4">
        <div>
          <p className="text-3xl font-extrabold text-navyText">Bubble Pop</p>
          <p className="mt-1 text-sm font-bold text-navyText/70">
            Pop as many bubbles as you can in {DURATION_MS / 1000} seconds. Colorful bubbles{" "}
            <span className="text-teal-700">+1</span> — glowing{" "}
            <span className="text-red-600">“minus”</span> bubbles <span className="text-red-600">−1</span> (watch out,
            they look wild ✨).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={start} className="paw-pill bg-babyBlue px-5 py-2.5 text-lg font-extrabold text-navyText">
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
        <p className="text-3xl font-extrabold text-navyText">Time&apos;s up!</p>
        <p className="text-5xl font-extrabold text-teal-600">{score}</p>
        <p className="text-sm font-bold text-navyText/70">bubbles popped (minus bubbles count down)</p>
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

  const seconds = Math.ceil(timeLeftMs / 1000);

  return (
    <div className="paw-card bg-white p-3 space-y-3">
      <div className="flex items-center justify-between gap-2 px-1">
        <div>
          <p className="text-2xl font-extrabold text-navyText">Score: {score}</p>
          <p className="text-sm font-bold text-navyText/70">{seconds}s left</p>
        </div>
        <button type="button" onClick={onBack} className="paw-pill shrink-0 bg-white px-3 py-1.5 text-sm font-extrabold text-navyText border-2 border-navyText/15">
          Exit
        </button>
      </div>

      <div
        className="relative mx-auto h-[min(420px,62vh)] w-full max-w-lg overflow-hidden rounded-3xl border-[4px] border-navyText bg-gradient-to-b from-[#dff4ff] to-[#fff9e6] touch-manipulation"
        role="application"
        aria-label="Bubble pop playfield"
      >
        {bubbles.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => pop(b)}
            className={`absolute flex items-center justify-center rounded-full border-[3px] font-extrabold text-navyText shadow-[3px_3px_0_0_rgba(25,38,74,0.12)] transition-transform hover:scale-105 active:scale-95 ${b.colorClass} ${
              b.kind === "minus" ? "text-white text-2xl sm:text-3xl drop-shadow-md" : ""
            }`}
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: b.size,
              height: b.size,
              transform: "translate(-50%, -50%)",
            }}
            aria-label={b.kind === "minus" ? "Minus bubble subtracts one point" : "Pop bubble for one point"}
          >
            {b.kind === "minus" ? "−" : null}
          </button>
        ))}
      </div>
    </div>
  );
}

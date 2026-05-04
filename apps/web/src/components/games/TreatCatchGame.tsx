import React from "react";
import { apiJson } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";

type Falling = {
  id: string;
  x: number;
  y: number;
};

const DURATION_SEC = 45;
const SPAWN_MS = 1000;
/** Horizontal distance (percent) from pet center to count as a catch */
const CATCH_X = 16;
const CATCH_Y_MIN = 82;
const CATCH_Y_MAX = 99;

type Props = { onBack: () => void };

export default function TreatCatchGame({ onBack }: Props) {
  const { refreshMe } = useAuth();
  const [phase, setPhase] = React.useState<"intro" | "playing" | "done">("intro");
  const [petX, setPetX] = React.useState(50);
  const [falling, setFalling] = React.useState<Falling[]>([]);
  const [score, setScore] = React.useState(0);
  const [timeLeft, setTimeLeft] = React.useState(DURATION_SEC);
  const [claimStatus, setClaimStatus] = React.useState<string | null>(null);

  const petXRef = React.useRef(petX);
  const scoreRef = React.useRef(0);
  const phaseRef = React.useRef(phase);
  const finishedRef = React.useRef(false);
  const rafRef = React.useRef(0);
  const lastTsRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    petXRef.current = petX;
  }, [petX]);
  React.useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  React.useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const stopLoop = React.useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    lastTsRef.current = null;
  }, []);

  const finish = React.useCallback(
    (finalScore: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      stopLoop();
      setPhase("done");
      void (async () => {
        try {
          await apiJson("/api/games/claim", {
            method: "POST",
            body: JSON.stringify({ game: "treat", score: finalScore }),
          });
          await refreshMe();
          setClaimStatus("Rewards added to your account!");
        } catch {
          setClaimStatus("Could not claim rewards (try signing in).");
        }
      })();
    },
    [stopLoop, refreshMe],
  );

  const start = React.useCallback(() => {
    finishedRef.current = false;
    setPhase("playing");
    setPetX(50);
    petXRef.current = 50;
    setFalling([]);
    setScore(0);
    scoreRef.current = 0;
    setTimeLeft(DURATION_SEC);
    setClaimStatus(null);
    lastTsRef.current = null;
  }, []);

  React.useEffect(() => {
    if (phase !== "playing") return;

    const timer = window.setInterval(() => {
      setTimeLeft((t) => (t <= 1 ? 0 : t - 1));
    }, 1000);

    const spawner = window.setInterval(() => {
      if (phaseRef.current !== "playing") return;
      const id = crypto.randomUUID();
      const x = 14 + Math.random() * 72;
      setFalling((prev) => [...prev, { id, x, y: -6 }]);
    }, SPAWN_MS);

    const step = (ts: number) => {
      if (phaseRef.current !== "playing") return;

      const last = lastTsRef.current ?? ts;
      lastTsRef.current = ts;
      const dt = Math.min((ts - last) / 16.67, 3);

      const pet = petXRef.current;
      const catches = scoreRef.current;
      /** Gentle start; speed ramps up as you catch more treats. */
      const speedMul = 0.34 + Math.min(1.25, catches * 0.055);

      setFalling((prev) => {
        let deltaScore = 0;
        const next: Falling[] = [];
        for (const item of prev) {
          const ny = item.y + speedMul * dt * 18;

          const inBand = ny >= CATCH_Y_MIN && ny <= CATCH_Y_MAX;
          const aligned = Math.abs(item.x - pet) < CATCH_X;

          if (inBand && aligned) {
            deltaScore += 1;
            continue;
          }

          if (ny > 105) continue;

          next.push({ ...item, y: ny });
        }
        if (deltaScore !== 0) {
          setScore((s) => {
            const ns = Math.max(0, s + deltaScore);
            scoreRef.current = ns;
            return ns;
          });
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(spawner);
      stopLoop();
    };
  }, [phase, stopLoop]);

  React.useEffect(() => {
    if (phase !== "playing" || timeLeft > 0) return;
    finish(scoreRef.current);
  }, [phase, timeLeft, finish]);

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (phaseRef.current !== "playing") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setPetX((x) => {
          const nx = Math.max(10, x - 7);
          petXRef.current = nx;
          return nx;
        });
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setPetX((x) => {
          const nx = Math.min(90, x + 7);
          petXRef.current = nx;
          return nx;
        });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function onPointerMove(e: React.PointerEvent) {
    if (phase !== "playing") return;
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 100;
    const nx = Math.min(90, Math.max(10, px));
    petXRef.current = nx;
    setPetX(nx);
  }

  if (phase === "intro") {
    return (
      <div className="paw-card bg-white px-4 py-5 space-y-4">
        <div>
          <p className="text-3xl font-extrabold text-navyText">Treat Catch</p>
          <p className="mt-1 text-sm font-bold text-navyText/70">
            Catch falling treats 🦴 — they start slow, then fall faster as your score climbs. Drag the field or use ← →
            to move your pet.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={start} className="paw-pill bg-sunYellow/90 px-5 py-2.5 text-lg font-extrabold text-navyText">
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
        <p className="text-3xl font-extrabold text-navyText">Great run!</p>
        <p className="text-5xl font-extrabold text-teal-600">{score}</p>
        <p className="text-sm font-bold text-navyText/70">treats caught</p>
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
        <div>
          <p className="text-2xl font-extrabold text-navyText">Score: {score}</p>
          <p className="text-sm font-bold text-navyText/70">
            {timeLeft}s left · fall speed {(0.34 + Math.min(1.25, score * 0.055)).toFixed(2)}×
          </p>
        </div>
        <button type="button" onClick={onBack} className="paw-pill shrink-0 bg-white px-3 py-1.5 text-sm font-extrabold text-navyText border-2 border-navyText/15">
          Exit
        </button>
      </div>

      <div
        role="application"
        aria-label="Treat catch playfield"
        onPointerMove={onPointerMove}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        className="relative mx-auto h-[min(420px,58vh)] w-full max-w-lg cursor-grab active:cursor-grabbing touch-none overflow-hidden rounded-3xl border-[4px] border-navyText bg-gradient-to-b from-[#e8f4ff] via-[#fff8f0] to-[#d4f5e8] select-none"
      >
        {falling.map((f) => (
          <div
            key={f.id}
            className="absolute flex h-10 w-10 sm:h-12 sm:w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border-[3px] border-navyText bg-sunYellow/95 text-2xl shadow-[3px_3px_0_0_rgba(25,38,74,0.12)]"
            style={{ left: `${f.x}%`, top: `${f.y}%` }}
          >
            🦴
          </div>
        ))}

        <div
          className="absolute bottom-[5%] flex h-14 w-[24%] min-w-[76px] -translate-x-1/2 items-center justify-center rounded-2xl border-[4px] border-navyText bg-softPink text-3xl shadow-[4px_4px_0_0_rgba(25,38,74,0.15)]"
          style={{ left: `${petX}%` }}
        >
          🐾
        </div>

        <p className="pointer-events-none absolute bottom-1 left-0 right-0 text-center text-[10px] font-bold text-navyText/50">
          Drag or ← → keys
        </p>
      </div>
    </div>
  );
}

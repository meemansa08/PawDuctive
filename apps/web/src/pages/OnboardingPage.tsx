import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { PetType, useAuth } from "../state/AuthContext";

const PET_TYPES: { type: PetType; label: string; emoji: string }[] = [
  { type: "pup", label: "Pup", emoji: "🐶" },
  { type: "cat", label: "Cat", emoji: "🐱" },
  { type: "bunny", label: "Bunny", emoji: "🐰" },
];

export default function OnboardingPage() {
  const auth = useAuth();
  const navigate = useNavigate();

  const [petType, setPetType] = React.useState<PetType>("pup");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await auth.completeOnboarding(petType);
      navigate("/home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Onboarding failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md rounded-3xl border border-white/70 bg-white/70 shadow-soft p-6"
      >
        <h2 className="text-2xl font-extrabold text-navyText">Meet your buddy</h2>
        <p className="mt-1 text-sm text-navyText/70">
          Choose your starter pet — you can always switch vibes later.
        </p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <div>
            <div className="text-sm font-semibold text-navyText">Starter pet</div>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PET_TYPES.map((t) => {
                const selected = t.type === petType;
                return (
                  <button
                    key={t.type}
                    type="button"
                    onClick={() => setPetType(t.type)}
                    className={`rounded-2xl border px-3 py-3 text-center transition ${
                      selected
                        ? "border-lavender bg-lavender/40 shadow-glow"
                        : "border-navyText/10 bg-white/60 hover:bg-white"
                    }`}
                  >
                    <div className="text-2xl">{t.emoji}</div>
                    <div className="text-xs font-semibold mt-1 text-navyText/80">
                      {t.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {error ? <div className="text-sm text-red-600">{error}</div> : null}

          <button
            disabled={submitting}
            className="w-full rounded-2xl bg-babyBlue text-navyText font-semibold py-3 shadow-soft hover:translate-y-[-1px] transition disabled:opacity-60"
          >
            {submitting ? "Setting up..." : "Let’s go!"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}


import React from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Gamepad2, Heart, Star } from "lucide-react";
import { ApiError } from "../lib/api";
import { useAuth } from "../state/AuthContext";
import { useSelectedPet } from "../state/SelectedPetContext";

export default function SignupPage() {
  const auth = useAuth();
  const { clearSelectedPet, selectedPet } = useSelectedPet();
  const navigate = useNavigate();

  const [userName, setUserName] = React.useState("");
  const [petName, setPetName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (auth.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-navyText font-semibold">
        Loading...
      </div>
    );
  }

  if (auth.user) {
    return <Navigate to={selectedPet ? "/home" : "/select-pet"} replace />;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await auth.signup(userName, petName, email, password);
      clearSelectedPet();
      navigate("/select-pet");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Signup failed");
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
        <h2 className="text-2xl font-extrabold text-navyText">Create your buddy</h2>
        <p className="mt-1 text-sm text-navyText/70">
          We’ll set up your pet in seconds.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-navyText/10 bg-lavender/90 shadow-[inset_0_2px_0_rgba(255,255,255,0.65)]">
              <Star
                className="h-7 w-7 text-[#a89fdc]"
                fill="currentColor"
                fillOpacity={0.25}
                strokeWidth={1.75}
              />
            </div>
            <div className="mt-2 text-[11px] font-bold uppercase tracking-wide text-navyText/75">
              XP
            </div>
          </div>
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-navyText/10 bg-mint/90 shadow-[inset_0_2px_0_rgba(255,255,255,0.65)]">
              <Heart
                className="h-7 w-7 text-[#7ec9a9]"
                fill="currentColor"
                fillOpacity={0.28}
                strokeWidth={1.75}
              />
            </div>
            <div className="mt-2 text-[11px] font-bold uppercase tracking-wide text-navyText/75">
              Pet Mood
            </div>
          </div>
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-navyText/10 bg-babyBlue/90 shadow-[inset_0_2px_0_rgba(255,255,255,0.65)]">
              <Gamepad2
                className="h-7 w-7 text-[#7eb8e0]"
                strokeWidth={1.75}
              />
            </div>
            <div className="mt-2 text-[11px] font-bold uppercase tracking-wide text-navyText/75">
              Mini Games
            </div>
          </div>
        </div>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <div className="text-sm font-semibold text-navyText">Your name</div>
            <input
              className="mt-1 w-full rounded-2xl border border-navyText/10 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-lavender/60"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
              autoComplete="name"
            />
          </label>
          <label className="block">
            <div className="text-sm font-semibold text-navyText">Pet name</div>
            <input
              className="mt-1 w-full rounded-2xl border border-navyText/10 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-lavender/60"
              value={petName}
              onChange={(e) => setPetName(e.target.value)}
              autoComplete="off"
              placeholder="e.g. Mochi (optional — defaults to Buddy)"
            />
          </label>
          <label className="block">
            <div className="text-sm font-semibold text-navyText">Email</div>
            <input
              className="mt-1 w-full rounded-2xl border border-navyText/10 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-lavender/60"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              autoComplete="email"
            />
          </label>
          <label className="block">
            <div className="text-sm font-semibold text-navyText">Password</div>
            <input
              className="mt-1 w-full rounded-2xl border border-navyText/10 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-lavender/60"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              autoComplete="new-password"
            />
          </label>

          {error ? <div className="text-sm text-red-600">{error}</div> : null}

          <button
            disabled={submitting}
            className="w-full rounded-2xl bg-lavender text-navyText font-semibold py-3 shadow-soft hover:translate-y-[-1px] transition disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Sign up"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-navyText/70">
          Already have an account?{" "}
          <Link className="font-semibold text-navyText hover:underline" to="/login">
            Log in
          </Link>
        </div>
      </motion.div>
    </div>
  );
}


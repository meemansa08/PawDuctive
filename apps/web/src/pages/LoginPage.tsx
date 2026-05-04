import React from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ApiError } from "../lib/api";
import { useAuth } from "../state/AuthContext";
import { useSelectedPet } from "../state/SelectedPetContext";

const HUSKY_IMG =
  "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=280&q=80";

function validateLogin(emailRaw: string, password: string): { email?: string; password?: string } {
  const email = emailRaw.trim();
  const errors: { email?: string; password?: string } = {};

  if (!email) {
    errors.email = "Enter your email.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Use a valid email address.";
  }

  if (!password) {
    errors.password = "Enter your password.";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  return errors;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const { selectedPet } = useSelectedPet();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<{ email?: string; password?: string }>({});
  const [submitAttempted, setSubmitAttempted] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);

  if (auth.loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-pink-100 via-[#fffbeb] to-green-100 text-slate-800 font-semibold">
        Loading...
      </div>
    );
  }

  if (auth.user) {
    return <Navigate to={selectedPet ? "/home" : "/select-pet"} replace />;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitAttempted(true);
    setApiError(null);
    const errors = validateLogin(email, password);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setSubmitting(true);
    try {
      await auth.login(email.trim(), password);
      navigate(selectedPet ? "/home" : "/select-pet", { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setApiError(
          "Invalid email or password. Use the exact same email and password as sign-up, and the same site (for example only localhost or only 127.0.0.1). If you restarted the API without MongoDB, accounts from the in-memory database are reset.",
        );
      } else {
        setApiError(err instanceof ApiError ? err.message : "Login failed. Try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const showEmailError = submitAttempted && fieldErrors.email;
  const showPasswordError = submitAttempted && fieldErrors.password;

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-pink-100 via-[#fffbeb] to-green-100">
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        <div className="relative mb-5">
          <div className="h-28 w-28 overflow-hidden rounded-full border-[4px] border-slate-800 bg-[#dff4ff]">
            <img src={HUSKY_IMG} alt="Your pup" className="h-full w-full object-cover" />
          </div>
          <div className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-slate-800 bg-white text-xl leading-none shadow-sm">
            😌
          </div>
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-slate-800">Pawductive</h1>
        <p className="mt-2 max-w-xs text-center text-base font-semibold text-slate-800">
          💖 Your cozy productivity buddy 💖
        </p>

        <section className="mt-8 w-full max-w-[400px] rounded-[28px] border-[3px] border-slate-800 bg-white p-6 shadow-[6px_6px_0_0_rgba(15,23,42,0.12)]">
          <h2 className="text-2xl font-bold text-slate-800">Welcome back!</h2>

          <form className="mt-6 space-y-5" onSubmit={onSubmit} noValidate>
            <label className="block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-800">
                Email
              </span>
              <input
                className={`w-full rounded-2xl border-[3px] bg-[#fefce8] px-4 py-3.5 font-semibold text-slate-800 outline-none placeholder:text-slate-400 ${
                  showEmailError ? "border-red-500" : "border-slate-800"
                }`}
                value={email}
                onChange={(ev) => {
                  setEmail(ev.target.value);
                  if (submitAttempted) setFieldErrors(validateLogin(ev.target.value, password));
                }}
                placeholder="hello@puppy.com"
                type="email"
                inputMode="email"
                autoComplete="email"
                aria-invalid={Boolean(showEmailError)}
                aria-describedby={showEmailError ? "login-email-error" : undefined}
              />
              {showEmailError ? (
                <p id="login-email-error" className="mt-1.5 text-sm font-semibold text-red-600">
                  {fieldErrors.email}
                </p>
              ) : null}
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-800">
                Password
              </span>
              <input
                className={`w-full rounded-2xl border-[3px] bg-[#fefce8] px-4 py-3.5 font-semibold text-slate-800 outline-none placeholder:text-slate-400 ${
                  showPasswordError ? "border-red-500" : "border-slate-800"
                }`}
                value={password}
                onChange={(ev) => {
                  setPassword(ev.target.value);
                  if (submitAttempted) setFieldErrors(validateLogin(email, ev.target.value));
                }}
                placeholder="••••••••"
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(showPasswordError)}
                aria-describedby={showPasswordError ? "login-password-error" : undefined}
              />
              {showPasswordError ? (
                <p id="login-password-error" className="mt-1.5 text-sm font-semibold text-red-600">
                  {fieldErrors.password}
                </p>
              ) : null}
            </label>

            {apiError ? (
              <p className="text-sm font-semibold text-red-600" role="alert">
                {apiError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="relative flex w-full items-center justify-center gap-2 rounded-full border-[3px] border-slate-800 bg-[#38bdf8] px-6 py-3.5 text-lg font-bold text-white shadow-[4px_4px_0_0_rgba(15,23,42,1)] transition active:translate-y-0.5 active:shadow-[2px_2px_0_0_rgba(15,23,42,1)] disabled:opacity-60"
            >
              Let&apos;s go!
              <span className="text-slate-800" aria-hidden>
                🐾🐾
              </span>
            </button>
          </form>

          <p className="mt-5 text-center text-sm font-semibold text-slate-700">
            New here?{" "}
            <Link
              className="font-bold text-sky-600 underline decoration-2 underline-offset-2 hover:text-sky-700"
              to="/signup"
            >
              Adopt a pup
            </Link>
          </p>
        </section>
      </main>

      <footer className="pb-6 text-center text-xs font-semibold text-slate-500">
        🐾 Made with love & paws
      </footer>
    </div>
  );
}

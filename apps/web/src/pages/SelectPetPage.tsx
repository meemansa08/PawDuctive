import React from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { ApiError, apiJson } from "../lib/api";
import type { PetType } from "../state/AuthContext";
import { useAuth } from "../state/AuthContext";
import { useSelectedPet } from "../state/SelectedPetContext";

const PET_OPTIONS: Array<{
  type: PetType;
  label: string;
  subtitle: string;
  emoji: string;
}> = [
  { type: "pup", label: "Dog", subtitle: "Loyal & playful", emoji: "🐶" },
  { type: "cat", label: "Cat", subtitle: "Calm & curious", emoji: "🐱" },
  { type: "bunny", label: "Bunny", subtitle: "Soft & bouncy", emoji: "🐰" },
];

export default function SelectPetPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const { selectedPet, setSelectedPet } = useSelectedPet();
  const [choice, setChoice] = React.useState<PetType | null>(selectedPet);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (selectedPet) {
      setChoice(selectedPet);
    }
  }, [selectedPet]);

  if (selectedPet) {
    return <Navigate to="/home" replace />;
  }

  async function onContinue() {
    if (!choice || pending) return;
    setError(null);
    setPending(true);
    try {
      await apiJson("/api/auth/pet-type", {
        method: "POST",
        body: JSON.stringify({ petType: choice }),
      });
      await auth.refreshMe();
      setSelectedPet(choice);
      auth.updatePetType(choice);
      navigate("/home", { replace: true });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not save your pet. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-pink-100 via-[#fffbeb] to-green-100 px-4 py-8">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <p className="text-center text-sm font-bold uppercase tracking-wide text-navyText/65">
          Pawductive
        </p>
        <h1 className="mt-2 text-center text-4xl font-bold text-navyText">Select Your Pet</h1>
        <p className="mt-2 text-center text-sm font-semibold text-navyText/75">
          Pick a companion to unlock your cozy dashboard. You can&apos;t skip this step!
        </p>

        <div className="mt-8 grid grid-cols-2 gap-3">
          {PET_OPTIONS.map((pet) => {
            const active = choice === pet.type;
            return (
              <button
                key={pet.type}
                type="button"
                onClick={() => setChoice(pet.type)}
                className={`rounded-[22px] border-[4px] px-3 py-4 text-left transition shadow-[4px_4px_0_0_rgba(25,38,74,0.14)] ${
                  active
                    ? "border-navyText bg-sunYellow/85"
                    : "border-navyText bg-white hover:bg-warmCream"
                }`}
              >
                <div className="relative flex items-start justify-between gap-2">
                  <span className="text-4xl leading-none">{pet.emoji}</span>
                  {active ? (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-navyText bg-white text-teal-600">
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                  ) : (
                    <span className="flex h-8 w-8 shrink-0 rounded-full border-2 border-navyText/30 bg-white" />
                  )}
                </div>
                <p className="mt-3 text-lg font-bold text-navyText">{pet.label}</p>
                <p className="text-xs font-semibold text-navyText/65">{pet.subtitle}</p>
              </button>
            );
          })}
        </div>

        {error ? (
          <p className="mt-4 text-center text-sm font-semibold text-red-600" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="button"
          disabled={!choice || pending}
          onClick={() => void onContinue()}
          className="paw-pill mt-8 w-full bg-lavender py-3.5 text-lg font-extrabold text-navyText disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Saving…" : "Continue to app"}
        </button>
      </div>
    </div>
  );
}

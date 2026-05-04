import React from "react";
import type { PetType } from "./AuthContext";
import { useAuth } from "./AuthContext";

const STORAGE_KEY = "pawductive-selected-pet";

export function petSelectionStoredPet(parsed: unknown): PetType | null {
  const value =
    typeof parsed === "string"
      ? parsed.trim()
      : parsed != null
        ? String(parsed).trim()
        : "";
  return value === "pup" || value === "cat" || value === "bunny" ? value : null;
}

function loadStoredPet(): PetType | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return petSelectionStoredPet(JSON.parse(raw));
    } catch {
      return petSelectionStoredPet(raw.replace(/^"|"$/g, ""));
    }
  } catch {
    return null;
  }
}

type SelectedPetContextValue = {
  selectedPet: PetType | null;
  setSelectedPet: (pet: PetType) => void;
  clearSelectedPet: () => void;
};

const SelectedPetContext = React.createContext<SelectedPetContextValue | undefined>(
  undefined,
);

export function SelectedPetProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const [selectedPet, setSelectedPetState] = React.useState<PetType | null>(() =>
    typeof window !== "undefined" ? loadStoredPet() : null,
  );

  React.useEffect(() => {
    const stored = loadStoredPet();
    if (stored) {
      auth.updatePetType(stored);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- one-time sync from localStorage

  const setSelectedPet = React.useCallback((pet: PetType) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pet));
    setSelectedPetState(pet);
  }, []);

  const clearSelectedPet = React.useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSelectedPetState(null);
  }, []);

  const value = React.useMemo(
    () => ({
      selectedPet,
      setSelectedPet,
      clearSelectedPet,
    }),
    [selectedPet, setSelectedPet, clearSelectedPet],
  );

  return (
    <SelectedPetContext.Provider value={value}>{children}</SelectedPetContext.Provider>
  );
}

export function useSelectedPet() {
  const ctx = React.useContext(SelectedPetContext);
  if (!ctx) {
    throw new Error("useSelectedPet must be used within <SelectedPetProvider>.");
  }
  return ctx;
}

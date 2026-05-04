import React from "react";
import { ApiError, apiJson } from "../lib/api";

export type PetType = "pup" | "cat" | "bunny";
export type PetMood = "happy" | "sleepy" | "sad" | "excited" | "proud";

export interface PetSummary {
  id: string;
  name: string;
  type: PetType;
  level: number;
  xp: number;
  mood: PetMood;
  happiness: number;
  energy: number;
  equippedItems: {
    accessories: string[];
    roomItems: string[];
  };
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  /** Total pet XP (same value as `pet.xp`; stored on the server user record). */
  xp: number;
  coins: number;
  streakCount: number;
  pet: PetSummary;
}

type MeResponse = {
  user: {
    id: string;
    name: string;
    email: string;
    xp?: number;
    coins: number;
    streakCount: number;
    pet: {
      id: string;
      name: string;
      type: PetType;
      level: number;
      xp: number;
      mood: PetMood;
      happiness: number;
      energy: number;
      equippedItems: {
        accessories: string[];
        roomItems: string[];
      };
    } | null;
  };
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function mapMe(data: MeResponse): AppUser {
  const u = data.user;
  const p = u.pet;
  const xpTotal = typeof u.xp === "number" ? u.xp : (p?.xp ?? 0);
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    xp: xpTotal,
    coins: u.coins,
    streakCount: u.streakCount,
    pet: p
      ? {
          id: p.id,
          name: p.name,
          type: p.type,
          level: p.level,
          xp: xpTotal,
          mood: p.mood,
          happiness: p.happiness,
          energy: p.energy,
          equippedItems: {
            accessories: p.equippedItems?.accessories ?? [],
            roomItems: p.equippedItems?.roomItems ?? [],
          },
        }
      : {
          id: "",
          name: "",
          type: "pup",
          level: 1,
          xp: xpTotal,
          mood: "happy",
          happiness: 60,
          energy: 70,
          equippedItems: { accessories: [], roomItems: [] },
        },
  };
}

type AuthContextValue = {
  user: AppUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (userName: string, petName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
  updatePetType: (petType: PetType) => void;
  completeOnboarding: (petType: PetType) => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AppUser | null>(null);
  const [loading, setLoading] = React.useState(true);

  const refreshMe = React.useCallback(async () => {
    try {
      const data = await apiJson<MeResponse>("/api/auth/me");
      setUser(mapMe(data));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setUser(null);
        return;
      }
      throw e;
    }
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await refreshMe();
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshMe]);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login: async (email, password) => {
        const em = normalizeEmail(email);
        await apiJson("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email: em, password }),
        });
        await refreshMe();
      },
      signup: async (userName, petName, email, password) => {
        const trimmedPet = petName.trim();
        const em = normalizeEmail(email);
        await apiJson("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify({
            name: userName,
            ...(trimmedPet.length > 0 ? { petName: trimmedPet } : {}),
            email: em,
            password,
          }),
        });
        await apiJson("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email: em, password }),
        });
        await refreshMe();
      },
      logout: async () => {
        try {
          await apiJson("/api/auth/logout", { method: "POST" });
        } catch {
          // still sign out locally
        }
        setUser(null);
      },
      refreshMe,
      updatePetType: (petType: PetType) => {
        setUser((prev) =>
          prev ? { ...prev, pet: { ...prev.pet, type: petType } } : prev,
        );
      },
      completeOnboarding: async (petType) => {
        await apiJson("/api/auth/onboarding", {
          method: "POST",
          body: JSON.stringify({ petType }),
        });
        await refreshMe();
      },
    }),
    [refreshMe, user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider>.");
  }
  return ctx;
}

export { AuthContext };

import type { PetType, PetMood } from "./petTypes";

export function getPetDefaults({ type }: { type: PetType }) {
  const mood: PetMood = "happy";
  const level = 1;
  const xp = 0;
  const happiness = type === "cat" ? 58 : type === "bunny" ? 62 : 60;
  const energy = type === "cat" ? 72 : type === "bunny" ? 68 : 70;

  return {
    level,
    xp,
    mood,
    happiness,
    energy,
    equippedItems: {
      accessories: [],
      roomItems: [],
    },
  };
}


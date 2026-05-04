export type { PetMood, PetType } from "./petTypes";
import type { PetMood, PetType } from "./petTypes";

import type { IPet } from "../models/Pet";

/** Each level spans 100 total XP: level 1 = 0–99, level 2 = 100–199, etc. */
export const XP_PER_LEVEL = 100;

export function levelFromXp(totalXp: number): number {
  const xp = Math.max(0, Math.floor(totalXp));
  return Math.min(99, Math.floor(xp / XP_PER_LEVEL) + 1);
}

/** XP within the current 100-XP band (for progress UI, e.g. 45/100). */
export function xpIntoCurrentLevel(totalXp: number): number {
  return Math.max(0, Math.floor(totalXp)) % XP_PER_LEVEL;
}

export function xpNeededForNextLevel(_level: number): number {
  return XP_PER_LEVEL;
}

export function getPetStage(level: number) {
  if (level < 5) return "baby";
  if (level < 10) return "playful";
  if (level < 20) return "smart";
  return "hero";
}

export function computeMood(params: {
  currentMood: PetMood;
  completedToday: number;
  missedToday: boolean;
  streakActive: boolean;
  idleMinutes: number;
}): PetMood {
  const { completedToday, missedToday, streakActive, idleMinutes } = params;

  if (missedToday) return "sad";
  if (streakActive) return "proud";
  if (completedToday >= 2) return "excited";
  if (idleMinutes >= 180) return "sleepy"; // 3 hours
  return params.currentMood ?? "happy";
}

type UserXpFields = { xp: number };

/**
 * Adds XP on the **user** (source of truth), mirrors onto the pet, and updates level/mood.
 */
export function applyXpAndRecomputePet(params: {
  user: UserXpFields;
  pet: IPet;
  gainedXp: number;
  gainedHappiness: number;
  gainedEnergy: number;
  completedToday: number;
  missedToday: boolean;
  streakActive: boolean;
  idleMinutes: number;
}) {
  const { pet, user } = params;

  const add = Math.max(0, Math.floor(params.gainedXp));
  user.xp = Math.max(0, Math.floor(user.xp ?? 0) + add);
  pet.xp = user.xp;

  pet.happiness = clamp(pet.happiness + params.gainedHappiness, 0, 100);
  pet.energy = clamp(pet.energy + params.gainedEnergy, 0, 100);

  pet.level = Math.max(1, levelFromXp(user.xp));

  pet.mood = computeMood({
    currentMood: pet.mood,
    completedToday: params.completedToday,
    missedToday: params.missedToday,
    streakActive: params.streakActive,
    idleMinutes: params.idleMinutes,
  });

  pet.lastMoodAt = new Date();
  pet.lastInteractionAt = new Date();
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/** If legacy data only raised `pet.xp`, copy the higher value onto `user.xp`. */
export function migrateUserXpFromPet(user: UserXpFields, pet: IPet) {
  const ux = Math.max(0, Math.floor(user.xp ?? 0));
  const px = Math.max(0, Math.floor(pet.xp ?? 0));
  if (px > ux) {
    user.xp = px;
  }
}

/** Keep pet.xp / pet.level aligned with user.xp (after migration or grants). */
export function syncPetFromUserXp(user: UserXpFields, pet: IPet) {
  pet.xp = Math.max(0, Math.floor(user.xp ?? 0));
  pet.level = Math.max(1, levelFromXp(pet.xp));
}

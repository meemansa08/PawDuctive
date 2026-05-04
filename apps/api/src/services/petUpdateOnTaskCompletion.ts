import { TaskPriority } from "../models/Task";
import type { IUser } from "../models/User";
import { sameDay, startOfDay, daysBetween } from "./dateUtils";
import { applyXpAndRecomputePet } from "./petProgression";
import type { IPet } from "../models/Pet";

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function computeIdleDecay(pet: IPet, now: Date) {
  const idleMinutes = Math.max(
    0,
    (now.getTime() - pet.lastInteractionAt.getTime()) / (60 * 1000),
  );
  const hours = idleMinutes / 60;
  // Soft decay: keep it gentle for emotional design.
  const energyLoss = hours * 3.2; // 3.2 per hour
  const happinessLoss = hours * 1.3; // 1.3 per hour

  return {
    idleMinutes,
    energyLoss: Math.round(energyLoss * 10) / 10,
    happinessLoss: Math.round(happinessLoss * 10) / 10,
  };
}

export function priorityBoost(priority: TaskPriority) {
  if (priority === "high") return { happiness: 10, energy: 4, coinsMult: 1.4 };
  if (priority === "low") return { happiness: 6, energy: 2, coinsMult: 0.9 };
  return { happiness: 8, energy: 3, coinsMult: 1.1 };
}

export function missedDayBeforeCompletion(lastStreakDate: Date | null, now: Date) {
  if (!lastStreakDate) return false;
  const diff = daysBetween(lastStreakDate, now);
  return diff >= 2;
}

export function updateStreakOnCompletion(params: {
  lastStreakDate: Date | null;
  streakCount: number;
  now: Date;
}) {
  const { lastStreakDate, streakCount, now } = params;

  if (!lastStreakDate) {
    return { streakCount: 1, lastStreakDate: startOfDay(now), streakActive: true };
  }

  if (sameDay(lastStreakDate, now)) {
    return { streakCount, lastStreakDate: startOfDay(now), streakActive: true };
  }

  const diff = daysBetween(lastStreakDate, now);
  if (diff === 1) {
    return { streakCount: streakCount + 1, lastStreakDate: startOfDay(now), streakActive: true };
  }

  return { streakCount: 1, lastStreakDate: startOfDay(now), streakActive: true };
}

export function updatePetAfterTaskCompletion(params: {
  user: IUser;
  pet: IPet;
  gainedXp: number;
  gainedCoinsBase: number;
  priority: TaskPriority;
  completedTodayCount: number;
  missedToday: boolean;
  streakActive: boolean;
  now: Date;
}) {
  const { pet, user } = params;
  const { idleMinutes, energyLoss, happinessLoss } = computeIdleDecay(pet, params.now);
  pet.energy = clamp(pet.energy - energyLoss, 0, 100);
  pet.happiness = clamp(pet.happiness - happinessLoss, 0, 100);

  const boost = priorityBoost(params.priority);

  const gainedHappiness = boost.happiness + Math.min(12, Math.floor(params.completedTodayCount * 2));
  const gainedEnergy = boost.energy + Math.min(6, Math.floor(params.completedTodayCount));
  const gainedXp = params.gainedXp;

  // Let XP drive level recalculation + mood (XP stored on user, mirrored on pet).
  applyXpAndRecomputePet({
    user,
    pet,
    gainedXp,
    gainedHappiness,
    gainedEnergy,
    completedToday: params.completedTodayCount,
    missedToday: params.missedToday,
    streakActive: params.streakActive,
    idleMinutes,
  });

  const coinsReward = Math.round(params.gainedCoinsBase * boost.coinsMult);
  return { coinsReward };
}


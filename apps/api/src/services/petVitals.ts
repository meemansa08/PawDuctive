import type { IPet } from "../models/Pet";
import type { IUser } from "../models/User";
import { computeIdleDecay, missedDayBeforeCompletion } from "./petUpdateOnTaskCompletion";
import { computeMood } from "./petProgression";
import { sameDay } from "./dateUtils";
import { Task } from "../models/Task";

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export async function refreshPetVitals(params: {
  pet: IPet;
  user: Pick<IUser, "lastStreakDate" | "streakCount"> & { _id: any };
  now: Date;
}) {
  const { pet, user, now } = params;

  const completedToday = await Task.countDocuments({
    userId: user._id,
    completed: true,
    completedAt: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) }, // quick window; analytics uses startOfDay
  });

  const idle = computeIdleDecay(pet as any, now);
  pet.energy = clamp(pet.energy - idle.energyLoss, 0, 100);
  pet.happiness = clamp(pet.happiness - idle.happinessLoss, 0, 100);

  const missedToday = missedDayBeforeCompletion(user.lastStreakDate ?? null, now);
  const streakActive = user.lastStreakDate ? sameDay(user.lastStreakDate, now) : false;

  pet.mood = computeMood({
    currentMood: pet.mood,
    completedToday,
    missedToday,
    streakActive,
    idleMinutes: idle.idleMinutes,
  });

  // Mood updates should feel “alive” but shouldn’t reset idle timers.
  (pet as any).lastMoodAt = new Date();
}


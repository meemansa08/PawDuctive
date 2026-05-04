import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../middleware/auth";
import { User } from "../models/User";
import { Pet } from "../models/Pet";
import { Task } from "../models/Task";
import { startOfDay, sameDay } from "../services/dateUtils";
import { updatePetAfterTaskCompletion } from "../services/petUpdateOnTaskCompletion";
import { GAME_MIN_COINS } from "../constants/xpRewards";

const router = Router();

const claimSchema = z.object({
  game: z.enum(["memory", "bubble", "treat", "puzzle", "whack"]),
  score: z.number().int().min(0).max(10000),
});

router.post("/claim", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const parsed = claimSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

    const userId = req.userId!;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const pet = await Pet.findOne({ userId: user._id });
    if (!pet) return res.status(404).json({ error: "Pet not found" });

    const now = new Date();
    const completedTodayCount = await Task.countDocuments({
      userId,
      completed: true,
      completedAt: { $gte: startOfDay(now) },
    });

    const streakActive =
      user.lastStreakDate ? sameDay(user.lastStreakDate, now) : false;

    const gainedXp = Math.round(parsed.data.score / 2);
    const gainedCoinsBase = Math.round(parsed.data.score / 4);

    // Happiness/energy gained are baked into petUpdateOnTaskCompletion.
    const boost = updatePetAfterTaskCompletion({
      user,
      pet,
      gainedXp,
      gainedCoinsBase,
      priority: "medium",
      completedTodayCount,
      missedToday: false,
      streakActive,
      now,
    });

    const coinsEarned = Math.max(GAME_MIN_COINS, boost.coinsReward);
    user.coins += coinsEarned;
    await user.save();
    await pet.save();

    return res.json({ ok: true, coinsReward: coinsEarned, pet });
  } catch (err) {
    next(err);
  }
});

export const gamesRouter = router;


import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../middleware/auth";
import { User } from "../models/User";
import { Pet } from "../models/Pet";
import { Task } from "../models/Task";
import { startOfDay, sameDay } from "../services/dateUtils";
import { missedDayBeforeCompletion, updatePetAfterTaskCompletion } from "../services/petUpdateOnTaskCompletion";
import { TASK_COMPLETE_XP } from "../constants/xpRewards";

const router = Router();

const clientTaskSchema = z.object({
  taskId: z.string().trim().min(1).max(100),
});

/**
 * Grants XP when the user checks off a quest in the web app (localStorage-backed tasks).
 * Called each time a quest goes from incomplete → complete.
 */
router.post("/client-task", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const parsed = clientTaskSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

    const userId = req.userId!;
    const { taskId } = parsed.data;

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
    const missedToday = missedDayBeforeCompletion(user.lastStreakDate, now);
    const streakActive = user.lastStreakDate ? sameDay(user.lastStreakDate, now) : false;

    const boost = updatePetAfterTaskCompletion({
      user,
      pet,
      gainedXp: TASK_COMPLETE_XP,
      gainedCoinsBase: 0,
      priority: "medium",
      completedTodayCount,
      missedToday,
      streakActive,
      now,
    });
    user.coins += boost.coinsReward;
    await user.save();
    await pet.save();

    return res.json({
      ok: true,
      taskId,
      xpGranted: TASK_COMPLETE_XP,
      userCoins: user.coins,
      pet,
    });
  } catch (err) {
    next(err);
  }
});

export const rewardsRouter = router;

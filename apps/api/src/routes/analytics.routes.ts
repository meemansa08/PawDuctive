import { Router } from "express";
import { requireAuth, type AuthedRequest } from "../middleware/auth";
import { User } from "../models/User";
import { Pet } from "../models/Pet";
import { Task } from "../models/Task";
import { startOfDay } from "../services/dateUtils";
import { refreshPetVitals } from "../services/petVitals";

const router = Router();

router.get("/dashboard", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const userId = req.userId!;
    const user = await User.findById(userId).select("coins streakCount lastStreakDate");
    const pet = await Pet.findOne({ userId });
    if (!user || !pet) return res.status(404).json({ error: "Not found" });

    const now = new Date();
    await refreshPetVitals({
      pet,
      user: { _id: user._id, lastStreakDate: user.lastStreakDate, streakCount: user.streakCount },
      now,
    } as any);
    await pet.save();

    const todayStart = startOfDay(now);
    const tasksCompletedToday = await Task.countDocuments({
      userId,
      completed: true,
      completedAt: { $gte: todayStart },
    });

    // weekly consistency: number of distinct days with >=1 completed task
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    const byDay = await Task.aggregate([
      { $match: { userId, completed: true, completedAt: { $gte: weekStart } } },
      { $project: { day: { $dateToString: { format: "%Y-%m-%d", date: "$completedAt" } } } },
      { $group: { _id: "$day" } },
    ]);

    const distinctDays = byDay.length;
    const weeklyConsistency = Math.round((distinctDays / 7) * 100);

    const currentStreak = user.streakCount;
    const productivityScore = Math.max(
      0,
      Math.min(
        100,
        Math.round(tasksCompletedToday * 18 + weeklyConsistency * 0.45 + currentStreak * 6 + pet.happiness * 0.12),
      ),
    );

    return res.json({
      tasksCompletedToday,
      weeklyConsistency,
      currentStreak,
      productivityScore,
      pet: {
        mood: pet.mood,
        happiness: pet.happiness,
        energy: pet.energy,
      },
    });
  } catch (err) {
    next(err);
  }
});

export const analyticsRouter = router;


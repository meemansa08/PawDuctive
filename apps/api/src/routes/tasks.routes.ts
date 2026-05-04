import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../middleware/auth";
import { Task } from "../models/Task";
import { User } from "../models/User";
import { Pet } from "../models/Pet";
import {
  missedDayBeforeCompletion,
  updatePetAfterTaskCompletion,
  updateStreakOnCompletion,
} from "../services/petUpdateOnTaskCompletion";
import { startOfDay } from "../services/dateUtils";
import { TASK_COMPLETE_XP } from "../constants/xpRewards";

const router = Router();

const createTaskSchema = z.object({
  title: z.string().min(1).max(120),
  category: z.enum(["Work", "Study", "Health", "Personal", "Fun"]),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: z.string().datetime().optional().nullable(),
  xpReward: z.number().int().min(1).max(200).optional(),
});

router.use(requireAuth);

function toTaskDto(task: any) {
  return {
    id: String(task._id),
    title: task.title,
    category: task.category,
    priority: task.priority,
    completed: task.completed,
    xpReward: task.xpReward,
    dueDate: task.dueDate ? new Date(task.dueDate).toISOString() : null,
  };
}

router.get("/today", async (req: AuthedRequest, res, next) => {
  try {
    const userId = req.userId!;
    const now = new Date();
    const s = startOfDay(now);
    // Include tasks due today or tasks without due date.
    const tasks = await Task.find({
      userId,
      completed: false,
      $or: [{ dueDate: null }, { dueDate: { $gte: s } }],
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    res.json({ tasks: tasks.map(toTaskDto) });
  } catch (err) {
    next(err);
  }
});

router.get("/", async (req: AuthedRequest, res, next) => {
  try {
    const userId = req.userId!;
    const tasks = await Task.find({ userId })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ tasks: tasks.map(toTaskDto) });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req: AuthedRequest, res, next) => {
  try {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

    const userId = req.userId!;
    const data = parsed.data;
    const task = await Task.create({
      userId,
      title: data.title.trim(),
      category: data.category,
      priority: data.priority,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      completed: false,
      completedAt: null,
      xpReward: data.xpReward ?? (data.priority === "high" ? 18 : data.priority === "low" ? 9 : 12),
    });
    res.status(201).json({ task: toTaskDto(task.toObject ? task.toObject() : task) });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/complete", async (req: AuthedRequest, res, next) => {
  try {
    const userId = req.userId!;
    const task = await Task.findOne({ _id: req.params.id, userId });
    if (!task) return res.status(404).json({ error: "Task not found" });
    if (task.completed) {
      return res.json({ ok: true, task: toTaskDto(task.toObject ? task.toObject() : task) });
    }

    const now = new Date();

    // Determine whether user missed a day before this completion.
    const missedToday = missedDayBeforeCompletion(
      (await User.findById(userId))?.lastStreakDate ?? null,
      now,
    );

    // Mark task complete.
    task.completed = true;
    task.completedAt = now;
    await task.save();

    const user = await User.findById(userId);
    if (!user) throw new Error("User not found");

    // Count how many tasks completed today (including this one now).
    const todayCount = await Task.countDocuments({
      userId,
      completed: true,
      completedAt: { $gte: startOfDay(now) },
    });

    // Update streak based on completion day.
    const streakUpdate = updateStreakOnCompletion({
      lastStreakDate: user.lastStreakDate,
      streakCount: user.streakCount,
      now,
    });
    user.streakCount = streakUpdate.streakCount;
    user.lastStreakDate = streakUpdate.lastStreakDate;
    await user.save();

    const pet = await Pet.findOne({ userId: user._id });
    if (!pet) throw new Error("Pet not found");

    const boost = updatePetAfterTaskCompletion({
      user,
      pet,
      gainedXp: TASK_COMPLETE_XP,
      gainedCoinsBase: task.xpReward,
      priority: task.priority,
      completedTodayCount: todayCount,
      missedToday,
      streakActive: streakUpdate.streakActive,
      now,
    });

    user.coins += boost.coinsReward;
    await user.save();

    await pet.save();

    return res.json({
      ok: true,
      task: toTaskDto(task.toObject ? task.toObject() : task),
      coinsReward: boost.coinsReward,
      pet,
    });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req: AuthedRequest, res, next) => {
  try {
    const userId = req.userId!;
    const deleted = await Task.findOneAndDelete({ _id: req.params.id, userId });
    if (!deleted) return res.status(404).json({ error: "Task not found" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export const tasksRouter = router;


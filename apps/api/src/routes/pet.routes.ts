import { Router } from "express";
import { requireAuth, type AuthedRequest } from "../middleware/auth";
import { Pet } from "../models/Pet";

const router = Router();

/** Quick care action from the home screen — bumps vitals slightly. */
router.post("/feed", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const userId = req.userId!;
    const pet = await Pet.findOne({ userId });
    if (!pet) return res.status(404).json({ error: "Pet not found" });

    pet.happiness = Math.min(100, pet.happiness + 10);
    pet.energy = Math.min(100, pet.energy + 8);
    pet.lastInteractionAt = new Date();
    pet.lastMoodAt = new Date();
    if (pet.mood === "sad" || pet.mood === "sleepy") {
      pet.mood = "happy";
    }
    await pet.save();

    return res.json({
      ok: true,
      pet: {
        happiness: pet.happiness,
        energy: pet.energy,
        mood: pet.mood,
      },
    });
  } catch (err) {
    next(err);
  }
});

export const petRouter = router;

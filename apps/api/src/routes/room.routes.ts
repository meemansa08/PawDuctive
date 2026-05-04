import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../middleware/auth";
import { User } from "../models/User";
import { Pet } from "../models/Pet";
import type { IPet } from "../models/Pet";
import { RewardItem } from "../models/RewardItem";

const router = Router();

router.get("/", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const userId = req.userId!;
    const user = await User.findById(userId).select("coins petId").populate("petId");
    if (!user) return res.status(404).json({ error: "User not found" });

    const pet = user.petId as any as IPet | null;
    if (!pet) return res.status(404).json({ error: "Pet not found" });

    const [accessories, roomItems] = await Promise.all([
      RewardItem.find({ type: "accessory", minLevel: { $lte: pet.level } }).sort({ price: 1 }).lean(),
      RewardItem.find({ type: "room", minLevel: { $lte: pet.level } }).sort({ price: 1 }).lean(),
    ]);

    res.json({
      coins: user.coins,
      petLevel: pet.level,
      equippedItems: {
        accessories: pet.equippedItems.accessories.map((x: any) => String(x)),
        roomItems: pet.equippedItems.roomItems.map((x: any) => String(x)),
      },
      shop: {
        accessories: accessories.map((x) => ({ ...x, id: String(x._id) })),
        roomItems: roomItems.map((x) => ({ ...x, id: String(x._id) })),
      },
    });
  } catch (err) {
    next(err);
  }
});

const buySchema = z.object({
  itemId: z.string().min(1),
});

router.post("/buy", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const parsed = buySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

    const userId = req.userId!;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const item = await RewardItem.findById(parsed.data.itemId);
    if (!item) return res.status(404).json({ error: "Item not found" });

    const pet = await Pet.findOne({ userId: user._id });
    if (!pet) return res.status(404).json({ error: "Pet not found" });

    if (pet.level < item.minLevel) {
      return res.status(400).json({ error: "Unlock level too low" });
    }
    if (user.coins < item.price) {
      return res.status(400).json({ error: "Not enough coins" });
    }

    const idStr = String(item._id);
    if (item.type === "accessory") {
      const exists = pet.equippedItems.accessories.some((x) => String(x) === idStr);
      if (!exists) pet.equippedItems.accessories.push(item._id);
    }
    if (item.type === "room") {
      const exists = pet.equippedItems.roomItems.some((x) => String(x) === idStr);
      if (!exists) pet.equippedItems.roomItems.push(item._id);
    }

    user.coins -= item.price;

    // Purchases should feel rewarding.
    pet.happiness = Math.min(100, pet.happiness + 6);
    pet.lastInteractionAt = new Date();
    pet.lastMoodAt = new Date();

    await user.save();
    await pet.save();

    return res.json({ ok: true, coins: user.coins, pet });
  } catch (err) {
    next(err);
  }
});

export const roomRouter = router;


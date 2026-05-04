import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

import { requireAuth } from "../middleware/auth";
import { User } from "../models/User";
import { Pet } from "../models/Pet";
import type { IPet } from "../models/Pet";
import type { AuthedRequest } from "../middleware/auth";
import type { PetMood, PetType } from "../services/petProgression";
import { migrateUserXpFromPet, syncPetFromUserXp } from "../services/petProgression";
import { getPetDefaults } from "../services/petDefaults";
import { refreshPetVitals } from "../services/petVitals";
import { resolvePetDisplayName } from "../services/petDisplayName";

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET ?? "dev_secret_change_me";
const COOKIE_NAME = process.env.JWT_COOKIE_NAME ?? "pawductive_auth";

const signupSchema = z.object({
  name: z.string().trim().min(1).max(40),
  petName: z.string().trim().max(24).optional(),
  email: z.string().trim().email(),
  password: z.string().min(6).max(72),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(72),
});

const onboardingSchema = z.object({
  petType: z.enum(["pup", "cat", "bunny"]),
  petName: z.string().trim().max(24).optional(),
});

function signToken(userId: string) {
  // Short-lived access token. For this local-first build we keep it simple
  // and re-issue on refresh (logout/login) via /auth/me.
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: "7d" });
}

function getAuthCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  } as const;
}

router.post("/signup", async (req, res, next) => {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid signup input";
      return res.status(400).json({ error: message });
    }

    const { name, petName, email, password } = parsed.data;
    const normalizedName = name.trim();
    const storedPetName = petName?.trim() ?? "";
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) return res.status(409).json({ error: "Email already in use" });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      passwordHash,
      coins: 0,
      streakCount: 0,
      lastStreakDate: null,
      petId: null,
    });

    // Create pet early so onboarding can be persisted.
    const pet = await Pet.create({
      userId: user._id,
      name: storedPetName,
      ...getPetDefaults({ type: "pup" as PetType }),
    });

    user.petId = pet._id;
    await user.save();

    return res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid login input";
      return res.status(400).json({ error: message });
    }

    const { email, password } = parsed.data;
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const token = signToken(String(user._id));

    res.cookie(COOKIE_NAME, token, getAuthCookieOptions());

    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

const petTypeOnlySchema = z.object({
  petType: z.enum(["pup", "cat", "bunny"]),
});

router.post("/pet-type", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const parsed = petTypeOnlySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid pet type" });

    const userId = req.userId!;
    const pet = await Pet.findOne({ userId });
    if (!pet) return res.status(404).json({ error: "Pet not found" });

    pet.type = parsed.data.petType as PetType;
    await pet.save();
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", requireAuth, async (req, res) => {
  res.clearCookie(COOKIE_NAME, { path: "/" });
  return res.json({ ok: true });
});

router.get("/me", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const userId = req.userId!;
    const user = await User.findById(userId)
      .select("name email xp coins streakCount lastStreakDate petId")
      .populate("petId");
    if (!user) return res.status(404).json({ error: "User not found" });

    const pet = (user.petId as any) as IPet | null;
    if (pet) {
      const u = user as any;
      const xpBefore = Math.floor(u.xp ?? 0);
      migrateUserXpFromPet(u, pet);
      syncPetFromUserXp(u, pet);
      const userXpMigrated = Math.floor(u.xp ?? 0) !== xpBefore;

      await refreshPetVitals({
        pet,
        user: {
          _id: user._id,
          lastStreakDate: user.lastStreakDate,
          streakCount: user.streakCount,
        },
        now: new Date(),
      });
      await (user.petId as any).save();
      if (userXpMigrated) await user.save();
    }

    const xpTotal = Math.max(0, Math.floor((user as any).xp ?? 0));

    const response = {
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        xp: xpTotal,
        coins: user.coins,
        streakCount: user.streakCount,
        pet: pet
          ? {
              id: String((pet as any)._id),
              name: resolvePetDisplayName(pet.name),
              type: pet.type,
              level: pet.level,
              xp: xpTotal,
              mood: pet.mood as PetMood,
              happiness: pet.happiness,
              energy: pet.energy,
              equippedItems: {
                accessories:
                  pet.equippedItems?.accessories?.map((x: any) => String(x)) ??
                  [],
                roomItems:
                  pet.equippedItems?.roomItems?.map((x: any) => String(x)) ??
                  [],
              },
            }
          : null,
      },
    };

    return res.json(response);
  } catch (err) {
    next(err);
  }
});

router.post("/onboarding", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const parsed = onboardingSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

    const { petType, petName } = parsed.data;

    const userId = req.userId!;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    let pet = user.petId ? await Pet.findById(user.petId) : null;
    if (!pet) {
      pet = await Pet.create({ userId: user._id, ...getPetDefaults({ type: petType }) });
      user.petId = pet._id;
      await user.save();
    }

    const defaults = getPetDefaults({ type: petType });
    if (petName !== undefined && petName.trim().length > 0) {
      pet.name = petName.trim();
    }
    pet.type = petType as PetType;
    user.xp = 0;
    pet.level = defaults.level;
    pet.xp = defaults.xp;
    pet.mood = defaults.mood;
    pet.happiness = defaults.happiness;
    pet.energy = defaults.energy;
    pet.equippedItems = defaults.equippedItems;
    pet.lastInteractionAt = new Date();
    pet.lastMoodAt = new Date();
    await pet.save();
    await user.save();

    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export const authRouter = router;


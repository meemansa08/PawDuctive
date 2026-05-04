import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../middleware/auth";
import { Pet } from "../models/Pet";
import { buildPetSystemPrompt } from "../services/petChatPrompt";
import { generatePetChatReply } from "../services/openaiPetChat";
import { resolvePetDisplayName } from "../services/petDisplayName";

const router = Router();

const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(4000),
});

const bodySchema = z.object({
  messages: z.array(chatMessageSchema).min(1).max(60),
});

router.post("/respond", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const parsed = bodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid chat payload" });
    }

    const { messages } = parsed.data;
    const last = messages[messages.length - 1];
    if (last.role !== "user") {
      return res.status(400).json({ error: "Last message must be from the user" });
    }

    const userId = req.userId!;
    const pet = await Pet.findOne({ userId });
    if (!pet) return res.status(404).json({ error: "Pet not found" });

    const systemPrompt = buildPetSystemPrompt({
      petName: resolvePetDisplayName(pet.name),
      petType: pet.type,
      mood: pet.mood,
    });

    try {
      const reply = await generatePetChatReply({
        systemPrompt,
        messages,
      });
      return res.json({ reply, mood: pet.mood });
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: number })?.status === "number"
          ? (err as { status: number }).status
          : null;
      if (status === 503) {
        return res.status(503).json({ error: (err as Error).message });
      }
      // eslint-disable-next-line no-console
      console.error("OpenAI chat error:", err);
      return res.status(502).json({
        error: "Could not reach your pet right now. Please try again in a moment.",
      });
    }
  } catch (err) {
    next(err);
  }
});

export const chatRouter = router;

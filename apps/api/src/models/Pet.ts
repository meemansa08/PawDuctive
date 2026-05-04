import mongoose from "mongoose";
import type { PetMood, PetType } from "../services/petProgression";

export interface IPet {
  userId: mongoose.Types.ObjectId;
  name: string;
  type: PetType;
  level: number;
  xp: number;
  mood: PetMood;
  happiness: number; // 0..100
  energy: number; // 0..100
  equippedItems: {
    accessories: mongoose.Types.ObjectId[];
    roomItems: mongoose.Types.ObjectId[];
  };
  lastInteractionAt: Date;
  lastMoodAt: Date;
}

const petSchema = new mongoose.Schema<IPet>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, default: "", trim: true },
    type: { type: String, enum: ["pup", "cat", "bunny"], default: "pup" },
    level: { type: Number, default: 1 },
    xp: { type: Number, default: 0 },
    mood: { type: String, enum: ["happy", "sleepy", "sad", "excited", "proud"], default: "happy" },
    happiness: { type: Number, default: 60 },
    energy: { type: Number, default: 70 },
    equippedItems: {
      accessories: [{ type: mongoose.Schema.Types.ObjectId, ref: "RewardItem", default: [] }],
      roomItems: [{ type: mongoose.Schema.Types.ObjectId, ref: "RewardItem", default: [] }],
    },
    lastInteractionAt: { type: Date, default: () => new Date() },
    lastMoodAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true },
);

export const Pet = mongoose.model<IPet>("Pet", petSchema);


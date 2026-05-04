import mongoose from "mongoose";

export interface IUser {
  name: string;
  email: string;
  passwordHash: string;
  /** Total pet XP for this account (canonical). */
  xp: number;
  coins: number;
  streakCount: number;
  lastStreakDate: Date | null;
  petId: mongoose.Types.ObjectId | null;
}

const userSchema = new mongoose.Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    xp: { type: Number, default: 0, min: 0 },
    coins: { type: Number, default: 0 },
    streakCount: { type: Number, default: 0 },
    lastStreakDate: { type: Date, default: null },
    petId: { type: mongoose.Schema.Types.ObjectId, ref: "Pet", default: null },
  },
  { timestamps: true },
);

export const User = mongoose.model<IUser>("User", userSchema);


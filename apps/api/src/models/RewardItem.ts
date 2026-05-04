import mongoose from "mongoose";

export type RewardItemType = "accessory" | "room";
export type RewardItemRarity = "common" | "rare" | "epic" | "legendary";
export type RewardRoomSlot = "bed" | "toy" | "bowl" | "wallpaper" | "decoration";

export interface IRewardItem {
  name: string;
  type: RewardItemType;
  slot?: RewardRoomSlot;
  price: number;
  rarity: RewardItemRarity;
  minLevel: number;
}

const rewardItemSchema = new mongoose.Schema<IRewardItem>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    type: { type: String, enum: ["accessory", "room"], required: true },
    slot: { type: String, enum: ["bed", "toy", "bowl", "wallpaper", "decoration"], default: undefined },
    price: { type: Number, required: true, min: 0 },
    rarity: { type: String, enum: ["common", "rare", "epic", "legendary"], default: "common" },
    minLevel: { type: Number, default: 1, min: 1 },
  },
  { timestamps: false },
);

export const RewardItem = mongoose.model<IRewardItem>("RewardItem", rewardItemSchema);


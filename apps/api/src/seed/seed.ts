import "dotenv/config";
import { connectMongo } from "../services/mongo";
import { RewardItem } from "../models/RewardItem";

const REWARD_ITEMS: Array<{
  name: string;
  type: "accessory" | "room";
  slot?: any;
  price: number;
  rarity: "common" | "rare" | "epic" | "legendary";
  minLevel: number;
}> = [
  // Accessories
  { name: "Soft Bow", type: "accessory", price: 40, rarity: "common", minLevel: 1 },
  { name: "Gentle Collar", type: "accessory", price: 75, rarity: "rare", minLevel: 5 },
  { name: "Lucky Charm", type: "accessory", price: 130, rarity: "epic", minLevel: 10 },
  { name: "Hero Crown", type: "accessory", price: 260, rarity: "legendary", minLevel: 20 },

  // Room: beds
  { name: "Cozy Bed", type: "room", slot: "bed", price: 80, rarity: "common", minLevel: 1 },
  { name: "Cloudy Cushion", type: "room", slot: "bed", price: 150, rarity: "rare", minLevel: 5 },
  { name: "Royal Lounger", type: "room", slot: "bed", price: 280, rarity: "epic", minLevel: 10 },
  { name: "Hero Haven", type: "room", slot: "bed", price: 520, rarity: "legendary", minLevel: 20 },

  // Room: toys
  { name: "Bouncy Ball", type: "room", slot: "toy", price: 55, rarity: "common", minLevel: 1 },
  { name: "Squeaky Buddy", type: "room", slot: "toy", price: 120, rarity: "rare", minLevel: 5 },
  { name: "Magic Rope", type: "room", slot: "toy", price: 220, rarity: "epic", minLevel: 10 },

  // Room: bowl
  { name: "Blue Bowl", type: "room", slot: "bowl", price: 60, rarity: "common", minLevel: 1 },
  { name: "Mint Bowl", type: "room", slot: "bowl", price: 130, rarity: "rare", minLevel: 5 },

  // Room: wallpaper
  { name: "Lavender Walls", type: "room", slot: "wallpaper", price: 90, rarity: "common", minLevel: 1 },
  { name: "Ocean Breeze", type: "room", slot: "wallpaper", price: 170, rarity: "rare", minLevel: 10 },

  // Decorations
  { name: "Star Garland", type: "room", slot: "decoration", price: 110, rarity: "rare", minLevel: 5 },
  { name: "Memory Sparkles", type: "room", slot: "decoration", price: 240, rarity: "epic", minLevel: 20 },
];

async function main() {
  await connectMongo();
  console.log("Seeding reward items...");

  for (const item of REWARD_ITEMS) {
    await RewardItem.findOneAndUpdate(
      { name: item.name },
      item,
      { upsert: true, new: true },
    );
  }

  console.log(`Seeded ${REWARD_ITEMS.length} reward items.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


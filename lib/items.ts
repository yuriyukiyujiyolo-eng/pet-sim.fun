import type { StatKey } from "./gameState";

export type ItemCategory = "food" | "boost" | "toy" | "accessory";

export interface AccessoryBoost {
  xpMultiplier: number;
  passiveGoldBonus: number;
}

export interface Item {
  id: string;
  name: string;
  emoji: string;
  price: number;
  category: ItemCategory;
  description: string;
  effect?: { stat: StatKey; amount: number };
  levelRequired?: number;
  accessoryBoost?: AccessoryBoost;
}

export const ITEMS: Item[] = [
  // Food — restores Energy. Daily limit 5/day.
  { id: "berry", name: "Fresh Berry", emoji: "🍓", price: 5, category: "food", description: "A small, juicy treat.", effect: { stat: "energy", amount: 6 } },
  { id: "fish", name: "River Fish", emoji: "🐟", price: 12, category: "food", description: "Caught at dawn, still glistening.", effect: { stat: "energy", amount: 12 } },
  { id: "sushi", name: "Soft Sushi", emoji: "🍣", price: 18, category: "food", description: "Delicate and savory.", effect: { stat: "energy", amount: 18 } },
  { id: "steak", name: "Royal Steak", emoji: "🥩", price: 30, category: "food", description: "A hearty feast worthy of nobility.", effect: { stat: "energy", amount: 28 } },
  { id: "cake", name: "Crown Cake", emoji: "🍰", price: 50, category: "food", description: "Pure indulgence in every bite.", effect: { stat: "energy", amount: 40 }, levelRequired: 2 },

  // Boosts — restore Mood / Bond. One-shot.
  { id: "elixir", name: "Joy Elixir", emoji: "🧪", price: 14, category: "boost", description: "Lifts the spirit.", effect: { stat: "mood", amount: 18 } },
  { id: "crystal", name: "Bond Crystal", emoji: "💎", price: 35, category: "boost", description: "Strengthens the bond between you.", effect: { stat: "bond", amount: 22 } },
  { id: "moon", name: "Moonpetal", emoji: "🌙", price: 45, category: "boost", description: "Calms a restless soul.", effect: { stat: "mood", amount: 25 }, levelRequired: 2 },
  { id: "star", name: "Lucky Star", emoji: "🌟", price: 70, category: "boost", description: "A rare moment of luck.", effect: { stat: "mood", amount: 35 }, levelRequired: 3 },

  // Toys — each grants 5 plays. Daily limit 5/day.
  { id: "ball", name: "Sparkle Ball", emoji: "🎾", price: 20, category: "toy", description: "5 fetches before it's lost.", effect: { stat: "mood", amount: 14 } },
  { id: "yoyo", name: "Silver Yo-yo", emoji: "🪀", price: 28, category: "toy", description: "Up and down. 5 plays.", effect: { stat: "mood", amount: 16 } },
  { id: "dice", name: "Lucky Dice", emoji: "🎲", price: 22, category: "toy", description: "Roll for joy. 5 throws.", effect: { stat: "mood", amount: 12 } },
  { id: "kite", name: "Wind Kite", emoji: "🪁", price: 45, category: "toy", description: "Catch the breeze. 5 flights.", effect: { stat: "mood", amount: 24 }, levelRequired: 2 },

  // Accessories — equip for passive boosts (XP gain + gold/sec).
  {
    id: "rose",
    name: "Velvet Rose",
    emoji: "🌹",
    price: 90,
    category: "accessory",
    description: "+10% XP from feeding & playing.",
    levelRequired: 3,
    accessoryBoost: { xpMultiplier: 1.1, passiveGoldBonus: 0 },
  },
  {
    id: "hat",
    name: "Top Hat",
    emoji: "🎩",
    price: 180,
    category: "accessory",
    description: "+25% XP · +1 gold every tick.",
    levelRequired: 5,
    accessoryBoost: { xpMultiplier: 1.25, passiveGoldBonus: 1 },
  },
  {
    id: "diadem",
    name: "Star Diadem",
    emoji: "✨",
    price: 320,
    category: "accessory",
    description: "+40% XP · +2 gold every tick.",
    levelRequired: 7,
    accessoryBoost: { xpMultiplier: 1.4, passiveGoldBonus: 2 },
  },
  {
    id: "crown",
    name: "Royal Crown",
    emoji: "👑",
    price: 500,
    category: "accessory",
    description: "+60% XP · +3 gold every tick.",
    levelRequired: 10,
    accessoryBoost: { xpMultiplier: 1.6, passiveGoldBonus: 3 },
  },
];

export const ITEMS_BY_ID: Record<string, Item> = Object.fromEntries(
  ITEMS.map((i) => [i.id, i])
);

export const CATEGORY_LABELS: Record<ItemCategory | "all", string> = {
  all: "All",
  food: "Food",
  boost: "Boosts",
  toy: "Toys",
  accessory: "Accessories",
};

export const CATEGORY_ORDER: (ItemCategory | "all")[] = ["all", "food", "boost", "toy", "accessory"];

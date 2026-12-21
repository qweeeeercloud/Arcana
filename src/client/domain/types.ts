import type { MemoryAnchor } from "../../shared/types.js";

export const categories = ["词语秘典", "材料学", "数学", "学术文献", "错题复盘"] as const;
export type Category = (typeof categories)[number];
export const categoryThemes: Record<
  Category,
  { id: string; name: string; description: string }
> = {
  材料学: {
    id: "astral",
    name: "材料与器件",
    description: "从结构、性质到应用，收藏材料学概念。",
  },
  词语秘典: {
    id: "depths",
    name: "英语单词",
    description: "收藏词义、语境与记忆线索。",
  },
  数学: { id: "moonlit", name: "公式与推导", description: "收藏公式、公理与推导过程。" },
  学术文献: { id: "astral", name: "研究与证据", description: "收藏研究问题、方法与证据。" },
  错题复盘: { id: "embers", name: "纠错与复盘", description: "收藏错因与可检查的纠偏规则。" },
};
export const rarities = ["common", "rare", "epic", "legendary"] as const;
export type Rarity = (typeof rarities)[number];
export const rarityLabels: Record<Rarity, string> = {
  common: "普通",
  rare: "稀有",
  epic: "史诗",
  legendary: "传说",
};
export const difficultyLabels: Record<Rarity, string> = {
  common: "易记",
  rare: "进阶",
  epic: "较难",
  legendary: "挑战",
};
export type Art =
  | "compass"
  | "moth"
  | "tree"
  | "sun"
  | "moon"
  | "mountain"
  | "eye"
  | "portal"
  | "flower"
  | "wave"
  | "hourglass"
  | "feather";
export interface CardIllustration {
  src: string;
  alt: string;
  cue: string;
  scene: string;
}
export interface KnowledgeCard {
  id: string;
  title: string;
  phonetic: string;
  partOfSpeech: string;
  meaning: string;
  definition: string;
  example: string;
  exampleTranslation: string;
  memoryTip: string;
  category: Category;
  rarity: Rarity;
  tags: string[];
  art: Art;
  createdAt: string;
  source?: { type: "sample" | "manual" | "obsidian"; path?: string };
  customIllustration?: CardIllustration;
  memoryAnchor?: MemoryAnchor;
  anchorHistory?: MemoryAnchor[];
  mrMNote?: string;
}
export interface Deck {
  id: string;
  name: string;
  description: string;
  cardIds: string[];
  createdAt: string;
}
export interface LibraryState {
  version: 1 | 2;
  cards: KnowledgeCard[];
  decks: Deck[];
  favorites: string[];
  /** Prevent intentionally deleted cards from being re-added by seed updates. */
  deletedCardIds?: string[];
}
/** A future Markdown adapter returns this model; UI never needs to know file format. */
export interface KnowledgeSource {
  load(): Promise<KnowledgeCard[]>;
}

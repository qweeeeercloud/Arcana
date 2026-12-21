import { initialState } from "./seed.js";
import { categories, rarities } from "../domain/types.js";
import type { KnowledgeCard, LibraryState } from "../domain/types";
import { knowledgeCategories, type KnowledgeCategory, type MemoryAnchor } from "../../shared/types.js";

export const STORAGE_KEY = "arcana.library.v1";
const legacyCategories = new Set([
  "心绪与感知",
  "自然与诗意",
  "思考与认知",
  "成长与行动",
]);
const arts = [
  "compass",
  "moth",
  "tree",
  "sun",
  "moon",
  "mountain",
  "eye",
  "portal",
  "flower",
  "wave",
  "hourglass",
  "feather",
];
function isAnchor(value: unknown): value is MemoryAnchor {
  if (!value || typeof value !== "object") return false;
  const a = value as MemoryAnchor;
  const path = (v: unknown) => v === undefined || (typeof v === "string" && /^\/assets\/scenes\/[a-f0-9-]{36}(?:-hud)?\.jpg$/u.test(v));
  return [a.id, a.spaceId, a.spaceName, a.locusId, a.locusName, a.batchId, a.batchTitle,
    a.firstPrincipleFormula, a.visualSummary, a.hudLine1, a.hudLine2, a.commentary, a.anchoredAt]
    .every((item) => typeof item === "string" && !!item.trim()) &&
    Number.isInteger(a.order) && a.order > 0 && path(a.hudImagePath) && path(a.rawImagePath) &&
    (a.cognateOrExtension === undefined || typeof a.cognateOrExtension === "string");
}
function isCustomIllustration(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.src === "string" &&
    /^\/assets\/cards\/[a-f0-9-]{36}\.jpg$/u.test(item.src) &&
    [item.alt, item.cue, item.scene].every(
      (field) => typeof field === "string" && !!field.trim(),
    )
  );
}
export function isCard(value: unknown): value is KnowledgeCard {
  if (!value || typeof value !== "object") return false;
  const c = value as KnowledgeCard;
  return (
    [
      "id",
      "title",
      "phonetic",
      "partOfSpeech",
      "meaning",
      "definition",
      "example",
      "exampleTranslation",
      "memoryTip",
      "createdAt",
    ].every((key) => typeof c[key as keyof KnowledgeCard] === "string") &&
    !!c.id &&
    !!c.title.trim() &&
    categories.includes(c.category) &&
    rarities.includes(c.rarity) &&
    arts.includes(c.art) &&
    Array.isArray(c.tags) &&
    c.tags.every((t) => typeof t === "string") &&
    (c.customIllustration === undefined || isCustomIllustration(c.customIllustration)) &&
    (c.memoryAnchor === undefined || isAnchor(c.memoryAnchor)) &&
    (c.anchorHistory === undefined || (Array.isArray(c.anchorHistory) && c.anchorHistory.every(isAnchor)))
  );
}
export function parseLibrary(raw: string): LibraryState {
  const data = JSON.parse(raw) as LibraryState;
  // Early Palace v2 exports used short category codes and per-card stars.
  if (data?.version === 2 && Array.isArray(data.cards) && !Array.isArray(data.favorites)) {
    const old = data.cards as (KnowledgeCard & { favorite?: boolean; palaceAnchor?: { sessionId?: string } })[];
    data.favorites = old.filter((card) => card?.favorite).map((card) => card.id);
    data.cards = old.map((card) => {
      if (!card || !Object.hasOwn(knowledgeCategories, card.category)) return card;
      const seed = initialState.cards.find((item) => item.id === card.id);
      const { favorite: _favorite, palaceAnchor: _anchor, anchorHistory, source, ...fields } = card;
      const compatibleHistory = Array.isArray(anchorHistory) ? anchorHistory.filter(isAnchor) : undefined;
      return {
        ...fields,
        category: knowledgeCategories[card.category as KnowledgeCategory],
        art: seed?.art ?? "portal",
        source: seed?.source ?? { type: "manual" },
        phonetic: card.phonetic ?? "",
        partOfSpeech: card.partOfSpeech ?? "",
        definition: card.definition ?? "",
        example: card.example ?? "",
        exampleTranslation: card.exampleTranslation ?? "",
        memoryTip: card.memoryTip ?? "",
        anchorHistory: compatibleHistory?.length ? compatibleHistory : undefined,
      };
    });
  }
  if (Array.isArray(data?.cards)) {
    data.cards = data.cards.map((card) => {
      if (
        card &&
        typeof card === "object" &&
        legacyCategories.has(card.category)
      ) {
        return { ...card, category: categories[0] };
      }
      return card;
    });
  }
  if (
    !data ||
    (data.version !== 1 && data.version !== 2) ||
    !Array.isArray(data.cards) ||
    !data.cards.every(isCard) ||
    new Set(data.cards.map((c) => c.id)).size !== data.cards.length ||
    !Array.isArray(data.decks) ||
    !Array.isArray(data.favorites)
  )
    throw new Error("无效的档案格式");
  const ids = new Set(data.cards.map((c) => c.id));
  if (data.deletedCardIds !== undefined && (
    !Array.isArray(data.deletedCardIds) ||
    !data.deletedCardIds.every((id) => typeof id === "string" && !!id && !ids.has(id)) ||
    new Set(data.deletedCardIds).size !== data.deletedCardIds.length
  )) throw new Error("无效的卡牌删除记录");
  const isIds = (v: unknown): v is string[] =>
    Array.isArray(v) &&
    v.every((id) => typeof id === "string" && ids.has(id)) &&
    new Set(v).size === v.length;
  if (
    !isIds(data.favorites) ||
    !data.decks.every(
      (d) =>
        d &&
        typeof d.id === "string" &&
        typeof d.name === "string" &&
        !!d.name.trim() &&
        typeof d.description === "string" &&
        typeof d.createdAt === "string" &&
        isIds(d.cardIds),
    ) ||
    new Set(data.decks.map((d) => d.id)).size !== data.decks.length
  )
    throw new Error("卡组或收藏数据不完整");
  return { ...data, version: 2 };
}

import type { StateSnapshot } from "../../server/storage/store";
import type { Space } from "../../shared/types";
import type { KnowledgeCard } from "./types";

export function routeChoices({ palace, library }: Pick<StateSnapshot, "palace" | "library">) {
  // A station can outlive its card, and a retained anchor can outlive its batch.
  const used = new Map(palace.spaces.map(space => [space.id, new Set<string>()]));
  const linked = new Set<string>();
  for (const batch of palace.batches) {
    for (const station of batch.stations) {
      used.get(batch.spaceId)?.add(station.locusId);
      if (station.cardId) linked.add(station.cardId);
    }
  }
  for (const card of library.cards) {
    for (const anchor of [card.memoryAnchor, ...(card.anchorHistory ?? [])]) {
      if (!anchor) continue;
      used.get(anchor.spaceId)?.add(anchor.locusId);
      linked.add(card.id);
    }
  }
  return {
    cards: library.cards.filter(card => !linked.has(card.id)),
    spaces: palace.spaces.map(space => ({
      ...space,
      loci: space.loci.filter(locus => !used.get(space.id)?.has(locus.id)).sort((a, b) => a.order - b.order),
    })),
  };
}

export function routePrompt(space: Space, cards: KnowledgeCard[]) {
  if (!cards.length || cards.length > space.loci.length || new Set(cards.map(c => c.id)).size !== cards.length) return "";
  const stations = cards.map((card, i) => ({
    locusId: space.loci[i].id,
    locusName: space.loci[i].name,
    cardId: card.id,
    keyword: card.title,
  }));
  return [
    "M先生，请按本项目 AGENTS.md 将下列已有卡牌依次放入空闲地点桩，新建一座展厅。",
    JSON.stringify({ spaceId: space.id, spaceName: space.name, stations }, null, 2),
    "先运行 npm run palace -- status，再从本地档案核对 ID、桩序和占用。若路线已失效，请指出冲突并保留原档案。",
    "按站生成 16:9 无字实景底图与双行 HUD，在对话中图上文下导览。保持卡牌正文、卡面和难度不变。",
    '用新的批次 ID 将完整 UTF-8 JSON 留在工作区，执行 npm run palace -- anchor --file "BATCH.json"（替换为实际文件名），再核对站数、地点桩与卡牌。',
  ].join("\n");
}

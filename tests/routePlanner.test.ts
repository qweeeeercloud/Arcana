import { describe, expect, it } from "vitest";
import { sampleCards } from "../src/client/data/seed.js";
import { routeChoices, routePrompt } from "../src/client/domain/routePlanner.js";
import type { Space } from "../src/shared/types.js";

const space: Space = {
  id: "lab", name: "实验室", description: "",
  loci: [5, 1, 2, 4, 3].map(order => ({ id: "l" + order, name: "桩" + order, order, description: "" })),
};

describe("route planner", () => {
  it("reserves exhibit stations and retained anchors only within the same space", () => {
    const anchor = {
      id: "a", spaceId: space.id, spaceName: space.name, locusId: "l1", locusName: "桩1", order: 1,
      batchId: "deleted", batchTitle: "旧展厅", anchoredAt: "2026-01-01", firstPrincipleFormula: "",
      visualSummary: "", hudLine1: "", hudLine2: "", commentary: "",
    };
    const choices = routeChoices({
      library: {
        version: 2, favorites: [], decks: [],
        cards: [
          { ...sampleCards[0], memoryAnchor: anchor, anchorHistory: [{ ...anchor, locusId: "l3" }] },
          sampleCards[1], sampleCards[2],
        ],
      },
      palace: {
        spaces: [space, { ...space, id: "dorm" }],
        batches: [{
          id: "walk", title: "新展厅", spaceId: space.id, spaceName: space.name,
          createdAt: "2026-01-02", openingNarration: "",
          stations: [{ ...anchor, knowledgeType: "vocab", keyword: "X", coreMeaning: "",
            locusId: "l4", cardId: sampleCards[1].id }],
        }],
      },
    });
    expect(choices.cards).toEqual([sampleCards[2]]);
    expect(choices.spaces.map(s => s.loci.map(l => l.order))).toEqual([[2, 5], [1, 2, 3, 4, 5]]);
    expect(space.loci[0].order).toBe(5);
  });

  it("preserves selection order and exact IDs even when card titles collide", () => {
    const target = { ...space, loci: space.loci.slice(1, 3) };
    const cards = [sampleCards[3], sampleCards[0]].map(card => ({ ...card, title: 'A "quote"' }));
    const prompt = routePrompt(target, cards);
    expect(prompt).toContain("npm run palace -- status");
    expect(prompt).toContain("npm run palace -- anchor --file");
    const route = JSON.parse(prompt.slice(prompt.indexOf("{"), prompt.lastIndexOf("}") + 1));
    expect(route.spaceId).toBe("lab");
    expect(route.stations).toMatchObject([
      { locusId: "l1", cardId: cards[0].id, keyword: cards[0].title },
      { locusId: "l2", cardId: cards[1].id, keyword: cards[1].title },
    ]);
  });

  it("prevents copying incomplete, overfull or duplicate selections", () => {
    expect(routePrompt(space, [])).toBe("");
    expect(routePrompt({ ...space, loci: [] }, [sampleCards[0]])).toBe("");
    expect(routePrompt(space, [sampleCards[0], sampleCards[0]])).toBe("");
  });
});

import { describe, expect, it } from "vitest";
import type { KnowledgeCard } from "../src/client/domain/types";
import { dealMatch, flipMatch, hideFlash } from "../src/client/games/matchRound";

function card(id: string, title = id, meaning = `词义 ${id}`): KnowledgeCard {
  return {
    id, title, meaning, category: "词语秘典", rarity: "common", art: "tree", tags: [],
    phonetic: "", partOfSpeech: "", definition: "", example: "", exampleTranslation: "",
    memoryTip: "", createdAt: "2026-12-12",
  };
}

const keepOrder = () => 0.999;
const twoPairs = () => dealMatch([card("a"), card("b")], keepOrder);

describe("dealMatch", () => {
  it("rejects blank entries and repeated ids, normalized titles or meanings", () => {
    const cards = [
      card("a", "First", "全角 A！"), card("a", "Other", "另一个"),
      card("b", "ＦＩＲ‐ＳＴ"), card("c", "Third", "全角ａ"),
      card("d", "？！"), card("e", "Fifth", "  "), card("f"),
    ];
    const round = dealMatch(cards, keepOrder);
    expect(round.art).toEqual([cards[0], cards[6]]);
    expect(round.meanings).toEqual([cards[6], cards[0]]);
    expect(round).toMatchObject({ pick: null, flash: null, paired: [], moves: 0 });
  });

  it("selects at most four pairs, shuffles the two sides apart and preserves the source", () => {
    const cards = ["a", "b", "c", "d", "e"].map(id => card(id));
    const original = structuredClone(cards);
    for (const random of [keepOrder, () => 0]) {
      const { art, meanings } = dealMatch(cards, random);
      expect(art).toHaveLength(4);
      expect(meanings).toHaveLength(4);
      expect(meanings).toEqual(expect.arrayContaining(art));
      expect(meanings).not.toEqual(art);
      expect(cards).toEqual(original);
    }
  });

  it("handles an empty deck and a single usable pair", () => {
    expect(dealMatch([])).toMatchObject({ art: [], meanings: [] });
    const one = dealMatch([card("a"), card("a")]);
    expect(one.art).toHaveLength(1);
    expect(one.meanings).toEqual(one.art);
  });
});

describe("flipMatch", () => {
  // The two sides are [a, b] and [b, a].
  it("locks rapid flips and remembers the first choice after it disappears", () => {
    const round = twoPairs();
    for (const i of [-1, 4]) expect(flipMatch(round, i)).toBe(round);
    const first = flipMatch(round, 0);
    expect(first).toMatchObject({ pick: 0, flash: 0, moves: 0 });
    for (const i of [0, 1, 2, 3]) expect(flipMatch(first, i)).toBe(first);
    const hidden = hideFlash(first);
    expect(hidden).toMatchObject({ pick: 0, flash: null, moves: 0 });
    expect(hideFlash(hidden)).toBe(hidden);
    expect(flipMatch(hidden, 1)).toMatchObject({ pick: 1, flash: 1, moves: 0 });
    expect(flipMatch(hidden, 0)).toEqual(round);
    expect(round.pick).toBeNull();
  });

  it("flashes only the second face on a miss and allows retry from either side", () => {
    const round = twoPairs();
    const miss = flipMatch(hideFlash(flipMatch(round, 0)), 2);
    expect(miss).toMatchObject({ pick: null, flash: 2, paired: [], moves: 1 });
    expect(flipMatch(miss, 1)).toBe(miss);
    const hidden = hideFlash(miss);
    expect(hidden).toMatchObject({ pick: null, flash: null, moves: 1 });
    const retry = flipMatch(hidden, 2);
    expect(retry).toMatchObject({ pick: 2, flash: 2, moves: 1 });
    const matched = flipMatch(hideFlash(retry), 1);
    expect(round.missed).toEqual([]);
    expect(matched.missed).toEqual(["a", "b"]);
    expect(matched).toMatchObject({ pick: null, flash: null, paired: ["b"], moves: 2 });
    expect(retry.paired).toEqual([]);
    const last = hideFlash(flipMatch(matched, 0));
    for (const index of [1, 2]) expect(flipMatch(last, index)).toBe(last);
    const done = flipMatch(last, 3);
    expect(done).toMatchObject({ pick: null, flash: null, paired: ["b", "a"], moves: 3 });
    expect(matched.paired).toEqual(["b"]);
    for (const index of [0, 1, 2, 3]) expect(flipMatch(done, index)).toBe(done);
  });
});

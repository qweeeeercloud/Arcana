import { describe, expect, it } from "vitest";
import { initial, parseBag, payout, updateBag } from "../src/client/games/satchel";
import { wares } from "../src/client/games/wares";
import { dealMatch } from "../src/client/games/matchRound";
import type { KnowledgeCard } from "../src/client/domain/types";

describe("arcade", () => {
  it("keeps the chosen size within the available pairs", () => {
    const cards = Array.from({length: 7}, (_, i) => ({id: String(i), title: "T" + i, meaning: "M" + i} as KnowledgeCard));
    for (const n of [3, 4, 6]) {
      const round = dealMatch(cards, Math.random, n);
      expect(round.art).toHaveLength(n);
      expect(round.meanings).toHaveLength(n);
      expect(round.meanings).toEqual(expect.arrayContaining(round.art));
    }
    expect(dealMatch(cards.slice(0, 3), Math.random, 6).art).toHaveLength(3);
  });

  it("credits each find once and leaves insufficient funds intact", () => {
    const first = updateBag(initial, {find: "a"});
    expect(updateBag(first, {find: "a"})).toBe(first);
    expect(updateBag(first, {equip: "gem"})).toBe(first);
    expect(updateBag(initial, {buy: "lamp"})).toBe(initial);
    expect(updateBag(first, {buy: "lamp"}).gold).toBe(3);
    expect(initial.gold).toBe(0);
  });

  it("pays for completion, with a bonus for a clean run", () => {
    expect(payout(3, 0)).toEqual({ base: 3, bonus: 2, total: 5 });
    expect(payout(3, 7).total).toBe(3);
    expect(payout(12, 0).total).toBe(8);
    const first = updateBag(initial, {award: payout(4, 1).total});
    expect(updateBag(first, {award: payout(4, 1).total}).gold).toBe(8);
  });

  it("loads existing balances and unlocks without inventing stock", () => {
    const legacy = {gold: 8, found: ["abc"], design: "gem", owned: ["trail", "gem"]};
    expect(parseBag(JSON.stringify(legacy))).toEqual({...initial, ...legacy});
    expect(parseBag(JSON.stringify({...legacy, stock: {lamp: -2, glass: 1}})).stock).toEqual({...initial.stock, lamp: 0, glass: 1});
    expect(parseBag("{")).toBe(initial);
  });

  it("deducts once on purchase and only consumes stored items on use", () => {
    const start = updateBag(initial, {award: 5});
    const bought = updateBag(updateBag(start, {buy: "glass"}), {buy: "lamp"});
    expect(bought.gold).toBe(0);
    expect(bought.stock).toEqual({...initial.stock, lamp: 1, glass: 1});
    expect(updateBag(bought, {buy: "lamp"})).toBe(bought);
    const used = updateBag(parseBag(JSON.stringify(bought)), {use: "glass"});
    expect(used.stock).toEqual({...initial.stock, lamp: 1, glass: 0});
    expect(updateBag(used, {use: "glass"})).toBe(used);
    expect(used.gold).toBe(0);
  });

  it("trades every item, preserves each slot and charges once for permanent unlocks", () => {
    expect(new Set(wares.map(w => w.id)).size).toBe(wares.length);
    let bag = {...initial, gold: 500};
    for (const item of wares) {
      const before = bag.gold;
      if (item.slot === "supply") {
        const bought = updateBag(bag, {buy:item.id});
        expect(bought.stock[item.id]).toBe(1);
        bag = updateBag(bought, {use:item.id});
        expect(updateBag(bag, {use:item.id})).toBe(bag);
      } else {
        if (item.cost) expect(updateBag(initial, {equip:item.id})).toBe(initial);
        bag = updateBag(bag, {equip:item.id});
        expect(bag[item.slot]).toBe(item.id);
        expect(updateBag(bag, {equip:item.id})).toBe(bag);
      }
      expect(bag.gold).toBe(before - item.cost);
      expect(parseBag(JSON.stringify(bag))).toEqual(bag);
    }
    for (const item of wares) if (item.slot !== "supply") {
      expect(updateBag(bag, {equip:item.id}).gold).toBe(bag.gold);
    }
    expect(parseBag(JSON.stringify({...initial, theme:"study", buddy:"missing", tune:"bass"}))).toEqual(initial);
  });

  it("persists a paid unlock when swapping and rejects invalid awards", () => {
    const original = updateBag(initial, {award: 10});
    const after = updateBag(original, {equip: "gem"});
    expect(after.gold).toBe(1);
    const swapped = updateBag(after, {equip: "trail"});
    expect(updateBag(swapped, {equip: "gem"})).toEqual(after);
    for (const award of [-3, 0.5, NaN]) expect(updateBag(after, {award})).toBe(after);
  });
});

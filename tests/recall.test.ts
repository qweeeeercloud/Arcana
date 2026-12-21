import { describe, expect, it } from "vitest";
import { grade, recallClue, startRound } from "../src/client/domain/recall";
import type { Station } from "../src/shared/types";

const scene = "/assets/scenes/11111111-1111-1111-1111-111111111111.jpg";
const hud = scene.replace(".jpg", "-hud.jpg");
const station: Station = {
  id: "door", order: 1, knowledgeType: "vocab", locusId: "door", locusName: "门口",
  keyword: "Ephemeral", coreMeaning: "短暂的；转瞬即逝的",
  visualSummary: "ＥＰＨＥＭＥＲＡＬ 短暂的光芒，转瞬即逝的星屑",
  firstPrincipleFormula: "formula", hudLine1: "Ephemeral", hudLine2: "meaning",
  rawImagePath: scene, hudImagePath: hud, commentary: "Ephemeral",
};

describe("route recall", () => {
  it("only exposes the masked location, clue and raw image", () => {
    expect(recallClue("Ephemeral 实验室", station)).toEqual({
      location: "*** 实验室 · 门口", scene: "*** ***光芒,***星屑", image: scene,
    });
  });

  it("never falls back to a HUD or external image", () => {
    for (const rawImagePath of [undefined, hud, hud.replaceAll("1", "2"), "https://host/scene.jpg"]) {
      expect(recallClue("实验室", { ...station, rawImagePath }).image).toBeUndefined();
    }
  });

  it("uses every station once, preserving the original single-direction route", () => {
    const stations = [station, { ...station, id: "desk", order: 3 }, { ...station, id: "window", order: 4 }];
    const reverse = startRound(stations, "倒序");
    expect(reverse.route.map(s => s.order)).toEqual([4, 3, 1]);
    expect(startRound(reverse.route).route).toEqual(stations);
    expect(startRound(stations, "随机").route.map(s => s.order).sort()).toEqual([1, 3, 4]);
    expect(stations.map(s => s.order)).toEqual([1, 3, 4]);
  });

  it("only accepts one mark per revealed station and can retry missed stations alone", () => {
    const desk = { ...station, id: "desk", order: 2 };
    const start = startRound([station, desk]);
    expect(grade(start, true)).toBe(start);
    const next = grade({ ...start, revealed: true }, true);
    expect(grade(next, true)).toBe(next);
    const result = grade({ ...next, revealed: true }, false);
    expect(result.cursor).toBe(2);
    expect(result.missed).toEqual([desk]);
    expect(startRound(result.missed)).toEqual(startRound([desk]));
    expect(grade({ ...startRound([]), revealed: true }, true).cursor).toBe(0);
  });
});

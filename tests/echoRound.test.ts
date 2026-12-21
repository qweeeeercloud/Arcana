import { describe, expect, it } from "vitest";
import { advanceEcho, chooseEcho, firstLength, lastLength, newEcho, watchEcho, type EchoRound } from "../src/client/games/echoRound";

function watchAll(round: EchoRound) {
  let current = watchEcho(round);
  for (let i = 0; i < current.size; i++) {
    expect(current).toMatchObject({ phase: "watch", cursor: i });
    expect(chooseEcho(current, current.trail[i])).toBe(current);
    current = advanceEcho(current);
  }
  expect(current).toMatchObject({ phase: "recall", cursor: 0 });
  return current;
}

describe("星轨回响", () => {
  it("keeps every signal in range and avoids adjacent duplicates", () => {
    for (const sample of [0, .4, .999]) {
      const round = newEcho(() => sample);
      expect(round.trail).toHaveLength(lastLength);
      round.trail.forEach((place, i) => {
        expect([0, 1, 2, 3]).toContain(place);
        expect(place).not.toBe(round.trail[i - 1]);
      });
      expect(chooseEcho(round, 0)).toBe(round);
      expect(advanceEcho(round)).toBe(round);
    }
  });

  it("replays the exact prefix after an error or a voluntary restart", () => {
    const round = watchAll(newEcho(() => 0));
    for (const bad of [-1, 1.5, 4]) expect(chooseEcho(round, bad)).toBe(round);
    const first = chooseEcho(round, round.trail[0]);
    expect(first.cursor).toBe(1);
    expect(watchAll(first)).toEqual(round);
    const miss = chooseEcho(first, round.trail[0]);
    expect(miss).toMatchObject({ phase: "miss", cursor: 1, wrong: round.trail[0] });
    expect(chooseEcho(miss, round.trail[1])).toBe(miss);
    expect(watchAll(miss)).toEqual(round);
  });

  it("adds exactly one step per clear and stays finished until a new round", () => {
    let round = newEcho(() => .5);
    const trail = [...round.trail];
    for (let size = firstLength; size <= lastLength; size++) {
      round = watchAll(round);
      expect(round.size).toBe(size);
      for (const place of trail.slice(0, size)) round = chooseEcho(round, place);
      expect(round.phase).toBe(size === lastLength ? "won" : "passed");
      expect(chooseEcho(round, 0)).toBe(round);
    }
    expect(watchEcho(round)).toBe(round);
    expect(newEcho().phase).toBe("ready");
  });
});

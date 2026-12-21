import { expect, it } from "vitest";
import { moveToTarget } from "../src/client/domain/moveToTarget";

it("moves a room to the target position without changing the source or the other rooms' order", () => {
  const rooms = [{ id: "lab" }, { id: "dorm" }, { id: "classroom" }];
  const [a, b, c] = rooms;
  const moved = moveToTarget(rooms, a, c);
  expect(moved).toEqual([b, c, a]);
  expect(moved[2]).toBe(a);
  expect(rooms).toEqual([a, b, c]);
  expect(moveToTarget(moved, a, b)).toEqual(rooms);
});

it("keeps collection order unchanged on missing or identical targets", () => {
  const ids = ["a", "b", "c"];
  expect(moveToTarget(ids, "b", "b")).toBe(ids);
  expect(moveToTarget(ids, "a", "gone")).toBe(ids);
  expect(moveToTarget(ids, "gone", "c")).toBe(ids);
});

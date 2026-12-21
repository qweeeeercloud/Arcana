import { describe, expect, it } from "vitest";
import { createCanvas } from "@napi-rs/canvas";
import { initial, parseBag, updateBag } from "../src/client/games/satchel";
import { addressFor, afterwords, drawLetter, isAddress, lastAddress, letters, parseAddress, routes, sender } from "../src/client/secrets/letters";
import { frameCount, relic } from "../src/client/secrets/relics";
import { melody, paintCity, skyline } from "../src/client/secrets/skyline";

describe("encounters", () => {
  it("makes every entry reachable and avoids repeats within a set", () => {
    expect(new Set(letters.map(l => l[0])).size).toBe(letters.length);
    expect(new Set(letters.map(l => l[2])).size).toBe(letters.length);
    const designs = letters.map((_, i) => relic(i));
    expect(new Set(designs.map(d => JSON.stringify(d))).size).toBe(letters.length);
    for (const design of designs) {
      expect(new Set(design.map(p => p.colour)).size).toBeGreaterThanOrEqual(6);
      expect(design.every(p => p.x >= 0 && p.y >= 0 && p.x < 18 && p.y < 18)).toBe(true);
    }
    const saved: number[] = [];
    for (const route of routes) {
      for (let i=0; i<10; i++) {
        const code = drawLetter(route, saved, () => 0);
        expect(sender(code)).toBe(saved.length);
        saved.push(code);
      }
      const again = drawLetter(route, saved, () => 0.9999999999999999);
      expect(isAddress(again)).toBe(true);
      expect(sender(again)).toBe(saved.length - 1);
    }
    expect(saved).toHaveLength(letters.length);
    expect(afterwords(saved.slice(0,9))).toHaveLength(0);
    expect(afterwords(saved.slice(0,10))).toHaveLength(1);
    expect(afterwords(saved)).toHaveLength(routes.length + 1);
  });

  it("gives each miniature a distinct motion with visible, bounded frames", () => {
    const motions = letters.map((_, index) => {
      const frames = Array.from({length:frameCount}, (_, f) => {
        const pixels = relic(index, f);
        expect(pixels.length).toBeGreaterThan(70);
        const grid = Array<string>(18 * 18).fill("");
        for (const {x,y,colour} of pixels) grid[y * 18 + x] = colour;
        expect(grid.filter(Boolean)).toHaveLength(pixels.length);
        expect(pixels.every(p => p.x >= 0 && p.y >= 0 && p.x < 18 && p.y < 18)).toBe(true);
        return grid;
      });
      expect(new Set(frames.map(f => f.join(","))).size).toBeGreaterThanOrEqual(5);
      // Compare changed pixels only, so different artwork can't mask a shared animation.
      return frames.map(f => f.flatMap((c,i) => c === frames[0][i] ? [] : [i]).join(",")).join("|");
    });
    expect(new Set(motions).size).toBe(letters.length);
  });

  it("accepts the full range and rejects impossible addresses", () => {
    expect(parseAddress("00000000000001")).toBe(1);
    expect(parseAddress("99999999999999")).toBe(lastAddress);
    for (const invalid of ["", "1e2", "1.5", "-1", "0", "100000000000000", "000000000000001"]) {
      expect(parseAddress(invalid)).toBeUndefined();
    }
    for (let i=0; i<letters.length; i++) {
      const top = addressFor(i, () => 1 - Number.EPSILON);
      expect(isAddress(top)).toBe(true);
      expect(sender(top)).toBe(i);
      expect(top + letters.length).toBeGreaterThan(lastAddress);
    }
  });

  it("preserves all fourteen digits and renders reproducible variations", () => {
    for (let position=0; position<14; position++) {
      const levels = new Set<number>();
      for (let digit=0; digit<10; digit++) {
        const value = Number("1".repeat(14).split("").map((n,i)=>i===position ? digit : n).join(""));
        const heights = skyline(value);
        expect(heights).toHaveLength(14);
        levels.add(heights[position]);
      }
      expect(levels.size).toBe(10);
    }
    const canvas = createCanvas(280,150);
    function paint(n: number, signed = false) {
      paintCity(canvas as unknown as HTMLCanvasElement,n,signed);
      return canvas.toDataURL("image/png");
    }
    const first = paint(lastAddress);
    expect(paint(lastAddress - 1)).not.toBe(first);
    expect(paint(lastAddress,true)).not.toBe(first);
    expect(paint(lastAddress)).toBe(first);
    expect(melody(lastAddress)).toHaveLength(14);
    expect(melody(lastAddress).every(Number.isFinite)).toBe(true);
  });

  it("migrates old wallets and saves just the first encounter per sender", () => {
    const old = { ...initial, mail: undefined, found:["a"], gold:16, stock:{...initial.stock,glass:2} };
    const bag = parseBag(JSON.stringify(old));
    expect(bag).toEqual({...old,mail:[]});
    const once = updateBag(bag, {receive:1});
    expect(once.gold).toBe(17);
    expect(updateBag(once, {receive:1 + letters.length})).toBe(once);
    expect(updateBag(once, {receive:lastAddress+1})).toBe(once);
    const dirty = {...once,mail:[1,1+letters.length,null,-1,0,2.5,"3",lastAddress+1]};
    expect(parseBag(JSON.stringify(dirty))).toEqual(once);
    const all = letters.reduce((b,_,i) => updateBag(b, {receive:i+1}),once);
    expect(all.mail).toHaveLength(letters.length);
    expect(all.gold).toBe(bag.gold+letters.length);
    expect(parseBag(JSON.stringify(all))).toEqual(all);
  });
});

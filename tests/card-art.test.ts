import { readFile } from "node:fs/promises";
import { loadImage } from "@napi-rs/canvas";
import { expect, it } from "vitest";
import { materialIllustrations } from "../src/client/data/materialArtwork";
import { getCardIllustration } from "../src/client/data/wordIllustrations";

it("resolves a full-size card and an independent local fallback for every material", async () => {
  for (const [title, art] of Object.entries(materialIllustrations)) {
    expect(getCardIllustration({ title })).toEqual(art);
    expect(art.fallbackSrc).toMatch(/^\/art\/materials\/.+\.svg$/);
    const image = await loadImage("public" + art.src);
    expect([image.width, image.height]).toEqual([768,1152]);
    expect(await readFile("public" + art.fallbackSrc, "utf8")).toMatch(/<svg\b/);
  }
});

it("keeps custom art ahead of built-in artwork", () => {
  const customIllustration = {src:"/assets/cards/example.jpg",alt:"alt",scene:"scene",cue:"cue"};
  expect(getCardIllustration({title:"MOF", customIllustration})).toBe(customIllustration);
});

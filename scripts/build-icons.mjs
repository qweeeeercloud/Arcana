import { createCanvas, loadImage } from "@napi-rs/canvas";
import { readFile, writeFile } from "node:fs/promises";

const asset = name => new URL("../public/" + name, import.meta.url);
const svg = await readFile(asset("pixel-a.svg"), "utf8");
await writeFile(asset("favicon.svg"), svg, "utf8");
// Rasterise the SVG on its native pixel grid before scaling to shell and web sizes.
const art = await loadImage(Buffer.from(svg.replace("<svg ", '<svg width="32" height="32" ')));
const grid = createCanvas(32, 32);
grid.getContext("2d").drawImage(art, 0, 0);

function png(size) {
  const canvas = createCanvas(size, size);
  const context = canvas.getContext("2d");
  context.imageSmoothingEnabled = false;
  context.drawImage(grid, 0, 0, size, size);
  return canvas.toBuffer("image/png");
}

for (const size of [180, 192, 512]) {
  await writeFile(asset(`pixel-a-${size}.png`), png(size));
}

// Windows reads PNG frames through a six-byte ICONDIR and one entry per size.
const sizes = [16, 20, 24, 32, 40, 48, 64, 96, 128, 256];
const directory = Buffer.alloc(6 + 16 * sizes.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
let offset = directory.length;
const frames = sizes.map((size, i) => {
  const frame = png(size);
  const entry = 6 + i * 16;
  directory[entry] = directory[entry + 1] = size === 256 ? 0 : size;
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(frame.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += frame.length;
  return frame;
});
const ico = Buffer.concat([directory, ...frames]);
for (const name of ["pixel-a.ico", "arcana.ico", "arcana-rainbow-a.ico", "arcana-prism.ico", "arcana-aura.ico", "arcana-skybook.ico", "arcana-azure.ico"]) await writeFile(asset(name), ico);

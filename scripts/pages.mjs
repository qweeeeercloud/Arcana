import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

// Use the public starter snapshot only. Never publish a running application's data directory.
const sample = path => execFileSync("git", ["show", "430b33c8af0cb5dd3ddbd4bc3dc7d84fc0f54e68:data/" + path], {maxBuffer: 8 * 1024 * 1024});
const library = JSON.parse(sample("library.json"));
const palace = JSON.parse(sample("palace.json"));
const out = "dist/pages";
mkdirSync(out + "/assets/scenes", { recursive: true });
for (const batch of palace.batches) {
  for (const station of batch.stations) {
    for (const file of [station.rawImagePath, station.hudImagePath]) {
      if (file) writeFileSync(out + file, sample(file.slice(1)));
    }
  }
}
writeFileSync(out + "/starter.json", JSON.stringify({ library, palace }));
writeFileSync(out + "/.nojekyll", "");

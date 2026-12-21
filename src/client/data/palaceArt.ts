import type { Space } from "../../shared/types";

export const palaceArt = "/art/pixel/palace.webp";
export const libraryArt = "/art/pixel/library.webp";

export function roomArt(space: Space) {
  if (space.referenceImagePath) return space.referenceImagePath;
  // A custom room's fallback scenery travels with it when reordered.
  return ["lab", "dorm", "classroom", "math"].includes(space.id)
    ? `/art/pixel/${space.id}.webp` : space.id.charCodeAt(space.id.length - 1) % 2 ? libraryArt : palaceArt;
}

import { sender } from "./letters";
import { frameCount, relic } from "./relics";
import "./stamps.css";

// Keep one strip per design, independent of the address and display size.
// The first tile is the original artwork for reduced motion.
const sheets = new Map<number, string>();
function sheet(index: number) {
  const cached = sheets.get(index);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = 18 * (frameCount + 1);
  canvas.height = 18;
  const ctx = canvas.getContext("2d")!;
  for (let frame = -1; frame < frameCount; frame++) {
    for (const {x,y,colour} of relic(index, frame)) {
      ctx.fillStyle = colour;
      ctx.fillRect((frame + 1) * 18 + x, y, 1, 1);
    }
  }
  const url = canvas.toDataURL();
  sheets.set(index, url);
  return url;
}

export function Stamp({ code }: {code: number}) {
  const index = sender(code);
  return <span aria-hidden="true" className="relic-sprite" style={{
    backgroundImage: `url(${sheet(index)})`,
    backgroundSize: `${100 * (frameCount + 1)}% 100%`,
    animationDuration: `${1760 + (index % 7) * 110}ms`,
    animationTimingFunction: `steps(${frameCount}, jump-none)`,
    "--first-pose": `${100 / frameCount}%`
  } as React.CSSProperties}/>;
}

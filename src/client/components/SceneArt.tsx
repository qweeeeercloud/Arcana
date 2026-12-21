import { useEffect, useState } from "react";

// Downsample only the built-in scenery. Photos and card illustrations keep their original resolution.
const cache = new Map<string, Promise<string>>();
function raster(src: string, width: number) {
  const key = src + ":" + width;
  if (!cache.has(key)) {
    const img = new Image();
    img.src = src;
    cache.set(key, img.decode().then(() => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = Math.round(width * img.height / img.width);
      const ctx = canvas.getContext("2d");
      if (!ctx) return src;
      ctx.imageSmoothingQuality = "high";
      ctx.filter = "contrast(1.09) saturate(1.06)";
      ctx.drawImage(img, 0, 0, width, canvas.height);
      return canvas.toDataURL();
    }).catch(() => src));
  }
  return cache.get(key)!;
}

export function SceneArt({ src, width, alt = "" }: {src: string; width: number; alt?: string}) {
  const [result, setResult] = useState<{src: string; url: string}>();
  useEffect(() => {
    if (!src.startsWith("/art/pixel/")) return;
    let active = true;
    raster(src, width).then(url => { if (active) setResult({src, url}); });
    return () => { active = false; };
  }, [src, width]);
  return <img src={result?.src === src ? result.url : src} alt={alt}
    style={{imageRendering: result?.src === src ? "pixelated" : "auto"}}/>;
}

import { useEffect, useRef, useState } from "react";
import type { KnowledgeCard } from "../domain/types";
import { getCardIllustration, type WordIllustration } from "../data/wordIllustrations";
import { ArtMotion } from "./ArtMotion";

type Mode = "static" | "card" | "detail";

export function WorldArt({ card, mode = "static", priority = false }: {
  card: KnowledgeCard;
  mode?: Mode;
  priority?: boolean;
}) {
  const illustration = getCardIllustration(card);
  return (
    <div
      className={`world-art${illustration?.collectionFit === "contain" ? " preserve-scene" : ""}`}
      data-art-mode={mode}
    >
      {illustration ? (
        <Painting key={illustration.src} card={card} art={illustration} mode={mode} eager={priority || mode === "detail"}/>
      ) : (
        <div className="word-art-placeholder" role="img" aria-label={`${card.title} 的记忆插画待补充`}>
          <span aria-hidden="true">{card.title.slice(0, 1).toLocaleUpperCase()}</span>
          <small>记忆插画待补充</small>
        </div>
      )}
      <span className="world-vignette" aria-hidden="true" />
    </div>
  );
}

const delays = [350, 1400];
function Painting({ card, art, mode, eager }: {
  card: KnowledgeCard; art: WordIllustration; mode: Mode; eager: boolean;
}) {
  const image = useRef<HTMLImageElement>(null);
  const [attempt, retry] = useState(0);
  const [failed, setFailed] = useState(false);
  const [size, setSize] = useState<{width: number; height: number}>();
  const src = attempt > delays.length ? art.fallbackSrc : attempt === 0 ? art.src :
    art.src + (art.src.includes("?") ? "&" : "?") + "retry=" + attempt;
  function measure(el: HTMLImageElement) {
    if (el.naturalWidth) setSize({ width: el.naturalWidth, height: el.naturalHeight });
    else setFailed(true);
  }
  useEffect(() => {
    // A cached resource may be complete before the load listener is attached.
    if (image.current?.complete) measure(image.current);
  }, [src]);
  useEffect(() => {
    if (!failed || attempt > delays.length) return;
    const timer = window.setTimeout(() => {
      setFailed(false);
      retry(n => n + 1);
    }, delays[attempt] ?? 0);
    return () => window.clearTimeout(timer);
  }, [failed, attempt]);

  return <>
    {!size && <div className="painting-wait" aria-hidden="true">{card.title}</div>}
    {src && !failed && <img
      key={src}
      ref={image}
      className="world-painting word-painting"
      src={src}
      alt={art.alt}
      loading={eager || attempt ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding={eager ? "auto" : "async"}
      onLoad={event => measure(event.currentTarget)}
      onError={() => setFailed(true)}
    />}
    {size && mode !== "static" && !!art.motion?.length && (
      <ArtMotion
        layers={art.motion}
        width={size.width}
        height={size.height}
        contain={mode === "card" && art.collectionFit === "contain"}
        rate={mode === "card" ? 0.62 : 0.82}
        seed={`${card.id}:${art.src}`}
      />
    )}
  </>;
}

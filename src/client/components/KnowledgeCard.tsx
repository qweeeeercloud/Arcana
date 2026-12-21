import { Star, Sparkles, MapPin } from "lucide-react";
import { useEffect, useRef } from "react";
import type { CSSProperties, DragEvent, PointerEvent } from "react";
import type { KnowledgeCard as Card } from "../domain/types";
import {
  categoryThemes,
  difficultyLabels,
  rarityLabels,
} from "../domain/types";
import { WorldArt } from "./WorldArt";
import { MaterialFrame } from "./MaterialFrame";
import { getCardIllustration } from "../data/wordIllustrations";
import { playCardSfx } from "../audio/cardSounds";

export function KnowledgeCard({
  card,
  index = 0,
  priority = false,
  favorite,
  reorderable = false,
  dragging = false,
  dropTarget = false,
  onOpen,
  onFavorite,
  onDragStart,
  onDragEnter,
  onDrop,
  onDragEnd,
}: {
  card: Card;
  index?: number;
  priority?: boolean;
  favorite: boolean;
  reorderable?: boolean;
  dragging?: boolean;
  dropTarget?: boolean;
  onOpen: () => void;
  onFavorite: () => void;
  onDragStart?: () => void;
  onDragEnter?: () => void;
  onDrop?: () => Promise<boolean>;
  onDragEnd?: () => void;
}) {
  const illustration = getCardIllustration(card);
  const didDrag = useRef(false);
  const dragPreview = useRef<HTMLElement | null>(null);
  useEffect(() => () => dragPreview.current?.remove(), []);
  function tilt(event: PointerEvent<HTMLElement>) {
    if (
      dragging ||
      event.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width,
      y = (event.clientY - rect.top) / rect.height;
    event.currentTarget.style.setProperty("--rx", `${(0.5 - y) * 5}deg`);
    event.currentTarget.style.setProperty("--ry", `${(x - 0.5) * 6}deg`);
    event.currentTarget.style.setProperty("--shine-x", `${x * 100}%`);
    event.currentTarget.style.setProperty("--shine-y", `${y * 100}%`);
  }
  function reset(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
  }
  return (
    <article
      className={`knowledge-card rarity-${card.rarity} theme-${categoryThemes[card.category].id}${reorderable ? " is-reorderable" : ""}${dragging ? " is-dragging" : ""}${dropTarget ? " is-drop-target" : ""}`}
      style={{ "--index": Math.min(index, 11) } as CSSProperties}
      onPointerMove={tilt}
      onPointerLeave={reset}
      onDragEnter={() => reorderable && onDragEnter?.()}
      onDragOver={(event: DragEvent<HTMLElement>) => {
        if (!reorderable) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
      }}
      onDrop={(event: DragEvent<HTMLElement>) => {
        if (!reorderable) return;
        event.preventDefault();
        void onDrop?.().then(saved => { if (saved) playCardSfx("drop"); });
      }}
    >
      <button
        className="card-open"
        draggable={reorderable}
        onPointerDown={(event) => {
          if (event.button === 0) {
            didDrag.current = false;
            playCardSfx("touch");
          }
        }}
        onDragStart={(event) => {
          if (!reorderable) {
            event.preventDefault();
            return;
          }
          didDrag.current = true;
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", card.id);
          const cardElement = event.currentTarget.closest(
            ".knowledge-card",
          ) as HTMLElement;
          const rect = cardElement.getBoundingClientRect();
          const preview = cardElement.cloneNode(true) as HTMLElement;
          preview.classList.add("card-drag-preview");
          preview.setAttribute("aria-hidden", "true");
          preview.style.width = `${cardElement.offsetWidth}px`;
          preview.style.height = `${cardElement.offsetHeight}px`;
          document.body.append(preview);
          dragPreview.current?.remove();
          dragPreview.current = preview;
          event.dataTransfer.setDragImage(
            preview,
            event.clientX - rect.left,
            event.clientY - rect.top,
          );
          cardElement.style.setProperty("--rx", "0deg");
          cardElement.style.setProperty("--ry", "0deg");
          onDragStart?.();
          playCardSfx("lift");
        }}
        onDragEnd={() => {
          dragPreview.current?.remove();
          dragPreview.current = null;
          onDragEnd?.();
          requestAnimationFrame(() => {
            didDrag.current = false;
          });
        }}
        onClick={(event) => {
          if (didDrag.current) {
            event.preventDefault();
            return;
          }
          if (event.detail === 0) playCardSfx("touch");
          onOpen();
        }}
        aria-label={`查看 ${card.title} 的知识详情`}
      >
        <div className="art-panel">
          <span className="edition-label">ARCANA · {card.category === "材料学" ? "MATERIALS" : card.category === "词语秘典" ? "WORDS" : card.category}</span>
          <WorldArt card={card} mode="card" priority={priority} />
          <span className="card-number">
            {String(index + 1).padStart(3, "0")}
          </span>
          <span className="art-category">
            {categoryThemes[card.category].name}
          </span>
        </div>
        <div className="card-body">
          <div className="card-title-row">
            <h3>{card.title}</h3>
          </div>
          <p className="phonetic">
            {card.phonetic}
            <span>{card.partOfSpeech}</span>
          </p>
          <p className="meaning">{card.meaning}</p>
          {illustration && (
            <p className="visual-memory" title={illustration.scene}>
              <Sparkles size={12} aria-hidden="true" />
              <span>{illustration.cue}</span>
            </p>
          )}
          {card.memoryAnchor && (
            <p className="card-anchor" title={card.memoryAnchor.spaceName + " · " + card.memoryAnchor.locusName}>
              <MapPin size={11} aria-hidden="true" />
              <span>{card.memoryAnchor.spaceName} · {card.memoryAnchor.order} {card.memoryAnchor.locusName}</span>
            </p>
          )}
          <div className="card-footer">
            <span className="rarity-label">
              <i />
              {rarityLabels[card.rarity]} · {difficultyLabels[card.rarity]}
            </span>
            <span>{card.category}</span>
          </div>
        </div>
      </button>
      <button
        className={`favorite-button ${favorite ? "is-favorite" : ""}`}
        onClick={onFavorite}
        aria-label={`${favorite ? "取消星标" : "星标收藏"} ${card.title}`}
        aria-pressed={favorite}
      >
        <Star size={14} fill={favorite ? "currentColor" : "none"} />
      </button>
      <MaterialFrame />
      <span className="card-shine" />
    </article>
  );
}

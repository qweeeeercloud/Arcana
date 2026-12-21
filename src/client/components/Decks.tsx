import { SceneArt } from "./SceneArt";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  Layers3,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import type { Deck, KnowledgeCard } from "../domain/types";
import { CardArt } from "./CardArt";
import { MaterialFrame } from "./MaterialFrame";
import { WorldArt } from "./WorldArt";
import { categoryThemes, difficultyLabels, rarityLabels } from "../domain/types";
import { Modal } from "./Modal";

export function DeckGrid({
  decks,
  cards,
  onOpen,
  onCreate,
  onEdit,
  onDelete,
}: {
  decks: Deck[];
  cards: KnowledgeCard[];
  onOpen: (deck: Deck) => void;
  onCreate: () => void;
  onEdit: (deck: Deck) => void;
  onDelete: (deck: Deck) => void;
}) {
  return (
    <div className="deck-grid">
      {decks.map((deck, index) => (
        <article className="deck-tile" key={deck.id}>
          <button
            className="deck-tile-open"
            onClick={() => onOpen(deck)}
            aria-label={`打开卡组 ${deck.name}`}
          >
            <div className="deck-stack">
              <SceneArt src={`/art/pixel/${["palace","dorm","classroom"][index % 3]}.webp`} width={index % 3 ? 288 : 432}/>
              {[2, 1, 0].map((i) => {
                const card = cards.find((c) => c.id === deck.cardIds[i]);
                return (
                  <div
                    key={i}
                    className={`deck-mini-card deck-layer-${i} ${card ? `is-framed rarity-${card.rarity} theme-${categoryThemes[card.category].id}` : ""}`}
                    title={card && `${card.title} · ${rarityLabels[card.rarity]} · ${difficultyLabels[card.rarity]}`}
                  >
                    {card ? (
                      <>
                        <WorldArt card={card} priority={index < 3} />
                        <MaterialFrame />
                      </>
                    ) : (
                      <CardArt kind="portal" />
                    )}
                  </div>
                );
              })}
              <span className="deck-art-title">A CURATED COLLECTION</span>
            </div>
            <div className="deck-tile-copy">
              <div className="section-kicker">PERSONAL DECK</div>
              <h3>{deck.name}</h3>
              <p>{deck.description || "等待你的第一束灵感。"}</p>
              <div>
                <span>
                  <Layers3 size={13} />
                  {deck.cardIds.length} 张卡牌
                </span>
                <ArrowRight size={16} />
              </div>
            </div>
          </button>
          <div className="deck-tile-tools">
            <button
              className="icon-button"
              aria-label={`编辑卡组 ${deck.name}`}
              onClick={() => onEdit(deck)}
            >
              <Pencil size={14} />
            </button>
            <button
              className="icon-button danger-hover"
              aria-label={`删除卡组 ${deck.name}`}
              onClick={() => onDelete(deck)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </article>
      ))}
      <button className="new-deck-tile" onClick={onCreate}>
        <span>
          <Plus size={25} />
        </span>
        <h3>开启一个新的收藏</h3>
        <p>让散落的知识，聚成星座。</p>
      </button>
    </div>
  );
}

export function AddCardsDialog({
  deck,
  cards,
  onToggle,
  onClose,
}: {
  deck: Deck;
  cards: KnowledgeCard[];
  onToggle: (cardId: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const filtered = cards.filter((card) =>
    `${card.title} ${card.meaning} ${card.tags.join(" ")}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <Modal title={`为 ${deck.name} 选择卡牌`} onClose={onClose}>
      <div className="form-content">
        <div className="section-kicker">BUILD YOUR DECK</div>
        <h2>把灵感，收在一起。</h2>
        <p className="form-intro">
          {deck.name} · 已选择 {deck.cardIds.length} 张卡牌
        </p>
        <label className="search-box">
          <Search size={16} />
          <input
            aria-label="搜索可加入的卡牌"
            placeholder="搜索单词或释义..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="add-cards-list">
          {filtered.map((card) => (
            <label className="add-card-option" key={card.id}>
              <input
                type="checkbox"
                checked={deck.cardIds.includes(card.id)}
                onChange={() => onToggle(card.id)}
              />
              <span
                className={`add-card-art theme-${categoryThemes[card.category].id}`}
              >
                <WorldArt card={card} />
              </span>
              <span>
                <strong>{card.title}</strong>
                <small>{card.meaning}</small>
              </span>
              <span className="check-square">
                {deck.cardIds.includes(card.id) && <Check size={13} />}
              </span>
            </label>
          ))}
          {!filtered.length && (
            <p className="no-cards-hint">没有匹配的卡牌，试试其他关键词。</p>
          )}
        </div>
        <div className="form-actions">
          <span className="inline-save">
            <Check size={12} />
            选择即时保存
          </span>
          <button className="button primary" onClick={onClose}>
            完成
            <Check size={14} />
          </button>
        </div>
      </div>
    </Modal>
  );
}

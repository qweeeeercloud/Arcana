import { browserOnly } from "../data/localState";
import { useState } from "react";
import { BookOpen, Check, Layers3, Lightbulb, MapPin, Plus, Star, Trash2 } from "lucide-react";
import { MaterialFrame } from "./MaterialFrame";
import { WorldArt } from "./WorldArt";
import { Modal } from "./Modal";
import { getCardIllustration } from "../data/wordIllustrations";
import type { Deck, KnowledgeCard, Rarity } from "../domain/types";
import type { MemoryAnchor } from "../../shared/types";
import {
  categoryThemes,
  difficultyLabels,
  rarities,
  rarityLabels,
} from "../domain/types";

export function CardDetail({
  card,
  decks,
  favorite,
  onClose,
  onFavorite,
  onToggleDeck,
  onCreateDeck,
  onTag,
  onDifficulty,
  onDelete,
  onAnchorChange,
  onStudy,
  onDraw,
}: {
  card: KnowledgeCard;
  decks: Deck[];
  favorite: boolean;
  onClose: () => void;
  onFavorite: () => void;
  onToggleDeck: (deckId: string) => void;
  onCreateDeck: () => void;
  onTag: (tag: string) => void;
  onDifficulty: (rarity: Rarity) => void;
  onDelete: () => void;
  onAnchorChange: (anchor: MemoryAnchor, remove?: boolean, expected?: MemoryAnchor) => Promise<void>;
  onStudy?: (id: string) => void;
  onDraw?: () => void;
}) {
  const [selecting, setSelecting] = useState(false);
  const illustration = getCardIllustration(card);
  const isMaterial = card.category === "材料学";
  const isWord = card.category === "词语秘典";
  return (
    <Modal title={`${card.title} · 知识详情`} onClose={onClose} wide>
      <div
        className={`detail-layout rarity-${card.rarity} theme-${categoryThemes[card.category].id}`}
      >
        <aside className="folio-plate">
          <figure>
            <div className="detail-art-frame">
              <div className="detail-card-surface">
                <div className="detail-edition">ARCANA · {isMaterial ? "MATERIALS ARCHIVE" : isWord ? "THE WORD ARCHIVE" : card.category}</div>
                <WorldArt card={card} mode="detail" />
                <div className="detail-card-name">{card.title}</div>
                <div className="detail-divider">✧</div>
                <div className="rarity-label">
                  <i />
                  {rarityLabels[card.rarity]} · {difficultyLabels[card.rarity]}
                </div>
              </div>
              <MaterialFrame />
            </div>
            {illustration?.cue && <figcaption>{illustration.cue}</figcaption>}
          </figure>
          {onDraw && <button className="button draw-again" onClick={onDraw}>再抽一张</button>}
          <div className="folio-difficulty">
            <label htmlFor="memory-difficulty">记忆难度</label>
            <select id="memory-difficulty" value={card.rarity}
              onChange={event => onDifficulty(event.target.value as Rarity)}>
              {rarities.map(r => (
                <option key={r} value={r}>{rarityLabels[r]} · {difficultyLabels[r]}</option>
              ))}
            </select>
          </div>
        </aside>
        <div className="detail-copy">
          <div className="folio-origin">
            <img src="/pixel-a.svg?v=azure" alt="" />{card.category}
            <span>{card.source?.type === "sample" ? "ARCANA 原创示例"
              : card.source?.type === "obsidian" ? "来自 Obsidian" : "我的知识档案"}</span>
          </div>
          <h2>{card.title}</h2>
          {(card.phonetic || card.partOfSpeech) && (
            <div className="detail-phonetic">
              {card.phonetic}
              {card.partOfSpeech && <span>{card.partOfSpeech}</span>}
            </div>
          )}
          <h3>{card.meaning}</h3>
          {card.definition && <p className="definition">{card.definition}</p>}
          {card.example && (
            <section className="example-block">
              <div className="detail-label">
                <BookOpen size={13} />
                {isMaterial ? "典型用途" : isWord ? "语境例句" : "示例"}
              </div>
              <blockquote>{card.example}</blockquote>
              {card.exampleTranslation && <p>{card.exampleTranslation}</p>}
            </section>
          )}
          {(card.memoryTip || illustration) && (
            <section className="memory-block">
              <div className="detail-label">
                <Lightbulb size={14} />
                记忆线索
              </div>
              {illustration?.scene && <p>{illustration.scene}</p>}
              {card.memoryTip && <p>{card.memoryTip}</p>}
            </section>
          )}
          <div className="tags">
            {card.tags.map((tag) => (
              <button key={tag} onClick={() => onTag(tag)}>
                # {tag}
              </button>
            ))}
          </div>
          <div className="detail-actions">
            <button
              className="button primary"
              onClick={() => setSelecting(!selecting)}
              aria-expanded={selecting}
            >
              <Layers3 size={15} />
              {selecting ? "收起卡组选择" : "加入卡组"}
            </button>
            <button
              className={`button ${favorite ? "favorited" : ""}`}
              onClick={onFavorite}
              aria-pressed={favorite}
            >
              <Star size={14} fill={favorite ? "currentColor" : "none"} />
              {favorite ? "已星标" : "星标收藏"}
            </button>
            <button className="button danger" onClick={onDelete}>
              <Trash2 size={14} />
              删除卡牌
            </button>
          </div>
          {selecting && (
            <div className="deck-picker">
              <div className="picker-title">
                选择卡组 <span>可加入多个卡组</span>
              </div>
              {decks.map((deck) => (
                <label key={deck.id} className="deck-checkbox">
                  <input
                    type="checkbox"
                    checked={deck.cardIds.includes(card.id)}
                    onChange={() => onToggleDeck(deck.id)}
                  />
                  <span className="check-square">
                    {deck.cardIds.includes(card.id) && <Check size={12} />}
                  </span>
                  <span>{deck.name}</span>
                  <small>{deck.cardIds.length} 张</small>
                </label>
              ))}
              <button className="picker-create" onClick={onCreateDeck}>
                <Plus size={13} />
                新建一个卡组
              </button>
            </div>
          )}
          {card.memoryAnchor && (
            <AnchorDetail key={card.memoryAnchor.batchId + "/" + card.memoryAnchor.id}
              anchor={card.memoryAnchor} onChange={onAnchorChange} onStudy={onStudy} />
          )}
        </div>
      </div>
    </Modal>
  );
}

const anchorFields = {
  firstPrincipleFormula: "第一性原理公式",
  cognateOrExtension: "同源词或拓展",
  visualSummary: "核心画面",
  hudLine1: "HUD 第一行",
  hudLine2: "HUD 第二行",
  commentary: "导览讲解",
} as const;

function AnchorDetail({ anchor, onChange, onStudy }: {
  anchor: MemoryAnchor;
  onChange: (anchor: MemoryAnchor, remove?: boolean, expected?: MemoryAnchor) => Promise<void>;
  onStudy?: (id: string) => void;
}) {
  const [draft, setDraft] = useState<MemoryAnchor>();
  const [original, setOriginal] = useState<MemoryAnchor>();
  const [confirmRemove, setConfirmRemove] = useState<MemoryAnchor>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function apply(next: MemoryAnchor, remove = false) {
    setBusy(true);
    setError("");
    try {
      await onChange(next, remove, remove ? confirmRemove : original);
      setDraft(undefined);
      setConfirmRemove(undefined);
    }
    catch (cause) { setError((cause as Error).message); }
    finally { setBusy(false); }
  }
  return <section className="memory-block anchor-detail">
    <div className="anchor-detail-head">
      <div className="detail-label"><MapPin size={14} />记忆殿堂锚点</div>
      <span className="palace-badge">{anchor.spaceName} · {String(anchor.order).padStart(2, "0")} {anchor.locusName}</span>
    </div>
    {draft ? (
      <form className="palace-form" onSubmit={event => { event.preventDefault(); void apply(draft); }}>
        {(Object.keys(anchorFields) as (keyof typeof anchorFields)[]).map(key =>
          <label key={key}>{anchorFields[key]}<textarea rows={key === "commentary" ? 4 : 2}
            value={draft[key] ?? ""} required={key !== "cognateOrExtension"}
            onChange={event => setDraft({ ...draft, [key]: event.target.value })} /></label>
        )}
        <div className="palace-actions">
          <button className="button primary palace-gold-btn" disabled={busy}>保存锚点</button>
          <button type="button" className="button" disabled={busy} onClick={() => setDraft(undefined)}>取消</button>
        </div>
      </form>
    ) : <>
      {anchor.hudImagePath && (
        <img className="palace-hud" src={import.meta.env.BASE_URL + anchor.hudImagePath.slice(1)} alt={anchor.visualSummary} />
      )}
      <p className="anchor-formula">{anchor.firstPrincipleFormula}</p>
      {anchor.cognateOrExtension && <p className="anchor-ext">延伸 · {anchor.cognateOrExtension}</p>}
      <p className="palace-narration">{anchor.commentary}</p>
      <div className="palace-actions">
        {onStudy && <button className="button primary palace-gold-btn" onClick={() => onStudy(anchor.spaceId)}>进入殿堂</button>}
        {!browserOnly && <>
          <button className="button" onClick={() => { setDraft(anchor); setOriginal(anchor); setConfirmRemove(undefined); setError(""); }}>编辑锚点</button>
          <button className="button danger" onClick={() => setConfirmRemove(confirmRemove ? undefined : anchor)}>移除锚点</button>
        </>}
      </div>
      {confirmRemove && <p className="anchor-confirm">从此卡移除当前锚点并保留历史记录。 <button className="button danger"
        disabled={busy} onClick={() => void apply(anchor, true)}>确认移除</button></p>}
    </>}
    {error && <p role="alert">{error}</p>}
  </section>;
}

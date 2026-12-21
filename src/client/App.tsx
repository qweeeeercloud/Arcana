import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  ArrowDownUp,
  ArrowRight,
  Check,
  Pause,
  Play,
  Compass,
  Download,
  FolderHeart,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { BackButton } from "./components/BackButton";
import { moveToTarget } from "./domain/moveToTarget";
import {
  categories,
  difficultyLabels,
  rarities,
  rarityLabels,
} from "./domain/types";
import type {
  Category,
  Deck,
  KnowledgeCard as Card,
  LibraryState,
  Rarity,
} from "./domain/types";
import { parseLibrary, STORAGE_KEY } from "./data/storage";
import { browserOnly, json, request, useLocalState } from "./data/localState";
import { initialState } from "./data/seed";
import { getCardIllustration } from "./data/wordIllustrations";
import {
  isCardSfxEnabled,
  playCardSfx,
  setCardSfxEnabled,
} from "./audio/cardSounds";
import { KnowledgeCard } from "./components/KnowledgeCard";

import { CardDetail } from "./components/CardDetail";
import { NewCardForm, DeckForm } from "./components/Forms";
import { AddCardsDialog, DeckGrid } from "./components/Decks";
import { Modal } from "./components/Modal";
import { PalaceGallery } from "./components/PalaceGallery";
import { makePalace } from "./study/palaceData";
import type { MemoryAnchor } from "../shared/types";
import type { StateSnapshot } from "../server/storage/store";

import { ArchiveSearch } from "./components/ArchiveSearch";
import { PlayRoom } from "./games/PlayRoom";
import { changeBag } from "./games/satchel";
import { PixelIcon } from "./components/PixelIcon";
import { LibrarySky } from "./components/SceneLife";
import { Keepsake, PostOffice } from "./secrets/PostOffice";
import { AchievementBook, AchievementButton, useAchievements } from "./games/AchievementBook";

const sections = [
  ["palace", "记忆殿堂"],
  ["library", "收藏册"],
  ["decks", "我的卡组"],
  ["favorites", "星标收藏"],
  ["games", "游艺厅"],
] as const;
const Study = lazy(() => import("./study/Study"));
type View = typeof sections[number][0];

function readLocation() {
  const [section, encoded] = location.hash.slice(1).split("/");
  const view = sections.find(([id]) => id === section)?.[0] ?? "palace";
  let id = "";
  try { id = decodeURIComponent(encoded ?? ""); } catch { /* Malformed bookmark. */ }
  return {
    view,
    galleryId: section === "exhibit" ? id : "",
    studyId: ["study", "space", "manage"].includes(section) ? id || "lab" : "",
    activeDeckId: view === "decks" ? id : "",
  };
}

type Form =
  | { type: "card" }
  | { type: "deck"; deck?: Deck; addCardId?: string }
  | { type: "add"; deckId: string }
  | { type: "delete"; deck: Deck }
  | { type: "delete-card"; card: Card }
  | { type: "restore"; state: LibraryState };

function replaceVisibleIds(baseIds: string[], visibleIds: string[]) {
  const visible = new Set(visibleIds);
  let index = 0;
  return baseIds.map((id) => (visible.has(id) ? visibleIds[index++] : id));
}

export default function App() {
  const { state, problem: saveProblem, refresh, run } = useLocalState();
  const [motion, setMotion] = useState(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    try { return localStorage.getItem("arcana.motion") !== "off"; } catch { return true; }
  });
  const motionLabel = motion ? "暂停场景动效" : "开启场景动效";
  const seen = useRef(new Set<string>());
  const [drawing, setDrawing] = useState(false);
  const library = state?.library ?? initialState;
  const [{ view, galleryId, studyId, activeDeckId }, setLocation] = useState(readLocation);
  const roomId=studyId || (galleryId && state?.palace.batches.find(b=>b.id===galleryId)?.spaceId);
  const [overlay, setOverlay] = useState<"search" | "archive" | "achievements" | null>(null);
  const book = useAchievements();
  const [legacyBackup] = useState(() => {
    try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
  });
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [rarity, setRarity] = useState<Rarity | "all">("all");
  const [sort, setSort] = useState("collection");
  const [soundEnabled, setSoundEnabled] = useState(isCardSfxEnabled);
  const [toast, setToast] = useState<{ message: string; id: number } | null>(
    null,
  );
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
  const [dragOverCardId, setDragOverCardId] = useState<string | null>(null);
  const draggingCardRef = useRef<string | null>(null);
  const dragOverCardRef = useRef<string | null>(null);
  const dragOriginalOrderRef = useRef<string[] | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const currentDeck = library.decks.find((d) => d.id === activeDeckId);
  const selectedCard = library.cards.find((c) => c.id === selectedCardId);
  const addingDeck =
    form?.type === "add"
      ? library.decks.find((d) => d.id === form.deckId)
      : undefined;

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const pause = () => { if (media.matches) setMotion(false); };
    media.addEventListener("change", pause);
    return () => media.removeEventListener("change", pause);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (
        event.key === "/" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) &&
        !target.isContentEditable &&
        !document.querySelector("dialog[open]")
      ) {
        event.preventDefault();
        if (searchRef.current) searchRef.current.focus();
        else setOverlay("search");
      }
    }
    function pop() {
      setLocation(readLocation());
      openCard(null);
      setForm(null);
      setOverlay(null);
      clearFilters();
    }
    window.addEventListener("keydown", shortcut);
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("keydown", shortcut);
      window.removeEventListener("popstate", pop);
    };
  }, []);

  function notify(message: string) {
    setToast({ message, id: Date.now() });
  }
  function surprise() {
    let pool = library.cards.filter(c => !seen.current.has(c.id));
    if (!pool.length) {
      seen.current.clear();
      pool = library.cards.filter(c => c.id !== selectedCardId);
    }
    const card = pool[Math.floor(Math.random() * pool.length)];
    if (!card) return;
    seen.current.add(card.id);
    playCardSfx("lift");
    setDrawing(true);
    setSelectedCardId(card.id);
  }
  function openCard(id: string | null) {
    setDrawing(false);
    setSelectedCardId(id);
  }
  async function commit(next: LibraryState): Promise<boolean> {
    if (!state) {
      notify("请先同步本地档案。");
      return false;
    }
    try {
      await run(() => request<StateSnapshot>("/api/library", json("PUT", next, state.libraryRevision)));
      return true;
    } catch (error) {
      notify((error as Error).message);
      return false;
    }
  }
  async function changeAnchor(card: Card, anchor: MemoryAnchor, remove = false, expected = anchor) {
    if (!state) return;
    if (JSON.stringify(card.memoryAnchor) !== JSON.stringify(expected)) {
      throw new Error("锚点已同步新版本，请取消编辑后重新打开。");
    }
    const url = "/api/library/" + encodeURIComponent(card.id) + "/anchors/" + encodeURIComponent(anchor.id);
    await run(() => request<StateSnapshot>(url, json(remove ? "DELETE" : "PUT",
      remove ? undefined : anchor, state.libraryRevision)));
  }
  function clearFilters() {
    setQuery("");
    setCategory("all");
    setRarity("all");
  }
  function navigate(next: View | "study", id?: string) {
    const hash = "#" + next + (id ? "/" + encodeURIComponent(id) : "");
    const update = () => {
      if (location.hash !== hash) history.pushState(null, "", hash);
      setLocation(readLocation());
      openCard(null);
      setOverlay(null);
      clearFilters();
    };
    // Decks animate each card already. A page snapshot can freeze a partly
    // loaded grid or time out while the browser is decoding its paintings.
    if (view !== "decks" && next !== "decks" && motion && document.startViewTransition && !document.querySelector("dialog[open]") &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.startViewTransition(() => {
        flushSync(update);
        window.scrollTo(0, 0);
      });
    } else {
      update();
      window.scrollTo(0, 0);
    }
  }
  function startCardDrag(cardId: string) {
    const order = filtered.map((card) => card.id);
    draggingCardRef.current = cardId;
    dragOverCardRef.current = cardId;
    dragOriginalOrderRef.current = order;
    setDraggingCardId(cardId);
    setDragOverCardId(cardId);
  }
  function previewCardDrag(targetId: string) {
    const sourceId = draggingCardRef.current;
    if (!sourceId || targetId === dragOverCardRef.current) return;
    dragOverCardRef.current = targetId;
    setDragOverCardId(targetId);
  }
  function clearCardDrag() {
    draggingCardRef.current = null;
    dragOverCardRef.current = null;
    dragOriginalOrderRef.current = null;
    setDraggingCardId(null);
    setDragOverCardId(null);
  }
  async function finishCardDrag(targetId: string): Promise<boolean> {
    const sourceId = draggingCardRef.current;
    const original = dragOriginalOrderRef.current;
    const order =
      sourceId && original
        ? moveToTarget(original, sourceId, targetId)
        : original;
    if (
      !order ||
      !original ||
      order.every((id, index) => id === original[index])
    ) {
      clearCardDrag();
      return false;
    }
    clearCardDrag();
    let saved = false;
    if (currentDeck) {
      const cardIds = replaceVisibleIds(currentDeck.cardIds, order);
      saved = await commit({
        ...library,
        decks: library.decks.map((deck) =>
          deck.id === currentDeck.id ? { ...deck, cardIds } : deck,
        ),
      });
    } else {
      const cardsById = new Map(library.cards.map((card) => [card.id, card]));
      const ids = replaceVisibleIds(
        library.cards.map((card) => card.id),
        order,
      );
      saved = await commit({
        ...library,
        cards: ids.map((id) => cardsById.get(id)!),
      });
    }
    if (saved) notify(currentDeck ? "卡组顺序已保存" : "卡牌顺序已保存");
    return saved;
  }
  async function favoriteCard(cardId: string) {
    const already = library.favorites.includes(cardId);
    if (
      await commit({
        ...library,
        favorites: already
          ? library.favorites.filter((id) => id !== cardId)
          : [...library.favorites, cardId],
      })
    )
      notify(already ? "已取消星标" : "已收入星标收藏");
  }
  async function deleteCard(card: Card) {
    const seedIds = initialState.cards.filter((item) =>
      item.title.trim().toLowerCase() === card.title.trim().toLowerCase() &&
      !library.cards.some((saved) => saved.id === item.id && saved.id !== card.id)
    ).map((item) => item.id);
    if (await commit({
      ...library,
      cards: library.cards.filter((item) => item.id !== card.id),
      favorites: library.favorites.filter((id) => id !== card.id),
      decks: library.decks.map((deck) => ({
        ...deck,
        cardIds: deck.cardIds.filter((id) => id !== card.id),
      })),
      deletedCardIds: [...new Set([
        ...(library.deletedCardIds ?? []), card.id, ...seedIds,
      ])],
    })) {
      setSelectedCardId(null);
      setForm(null);
      notify(`「${card.title}」已删除`);
    }
  }
  async function toggleDeck(deckId: string, cardId: string, silent = false) {
    const deck = library.decks.find((d) => d.id === deckId);
    if (!deck) return;
    const included = deck.cardIds.includes(cardId);
    if (
      await commit({
        ...library,
        decks: library.decks.map((d) =>
          d.id === deckId
            ? {
                ...d,
                cardIds: included
                  ? d.cardIds.filter((id) => id !== cardId)
                  : [...d.cardIds, cardId],
              }
            : d,
        ),
      }) &&
      !silent
    )
      notify(
        included
          ? "已从卡组移除，知识卡牌仍保留在收藏册"
          : `已加入「${deck.name}」`,
      );
  }
  async function saveDeck(name: string, description: string) {
    if (form?.type !== "deck") return;
    if (
      library.decks.some(
        (d) =>
          d.name.toLocaleLowerCase() === name.toLocaleLowerCase() &&
          d.id !== form.deck?.id,
      )
    ) {
      notify("已有同名卡组，试着取个不同的名字。");
      return;
    }
    if (form.deck) {
      if (
        await commit({
          ...library,
          decks: library.decks.map((d) =>
            d.id === form.deck?.id ? { ...d, name, description } : d,
          ),
        })
      ) {
        setForm(null);
        notify("卡组已更新");
      }
    } else {
      const deck: Deck = {
        id: crypto.randomUUID(),
        name,
        description,
        cardIds: form.addCardId ? [form.addCardId] : [],
        createdAt: new Date().toISOString(),
      };
      if (await commit({ ...library, decks: [...library.decks, deck] })) {
        const fromCard = form.addCardId;
        setForm(null);
        notify(fromCard ? "卡组已创建，当前卡牌已加入" : "新卡组已创建");
        if (!fromCard) {
          navigate("decks", deck.id);
        }
      }
    }
  }
  async function setDifficulty(cardId: string, nextRarity: Rarity) {
    if (
      await commit({
        ...library,
        cards: library.cards.map((c) =>
          c.id === cardId ? { ...c, rarity: nextRarity } : c,
        ),
      })
    )
      notify(`记忆难度已调整为「${difficultyLabels[nextRarity]}」`);
  }
  async function saveCard(card: Card) {
    if (await commit({ ...library, cards: [...library.cards, card] })) {
      setForm(null);
      navigate("library");
      setCategory(card.category);
      openCard(card.id);
      notify("新的知识卡牌已收入收藏");
    }
  }
  function downloadBackup() {
    try {
      const content = JSON.stringify(library, null, 2);
      const url = URL.createObjectURL(
        new Blob([content], { type: "application/json;charset=utf-8" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `arcana-${new Date().toLocaleDateString("sv-SE")}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify("档案备份已导出");
    } catch {
      notify("无法读取本地档案，请检查浏览器存储权限。");
    }
  }
  async function readBackup(file?: File) {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      notify("备份超过 10 MB，请选择较小的 Arcana JSON 文件。");
      return;
    }
    try {
      setForm({ type: "restore", state: parseLibrary(await file.text()) });
    } catch {
      notify("这不是有效的 Arcana 备份，当前档案没有被修改。");
    }
  }
  async function restore(next: LibraryState) {
    if (!await commit(next)) return;
    setForm(null);
    setSelectedCardId(null);
    navigate("library");
    notify("档案已恢复，并保存在本地");
  }

  const canReorder =
    !!state &&
    sort === "collection" &&
    !query.trim() &&
    rarity === "all" &&
    view !== "favorites";
  const filtered = useMemo(() => {
    const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const cardsById = new Map(library.cards.map((card) => [card.id, card]));
    const sourceCards = currentDeck
      ? currentDeck.cardIds
          .map((id) => cardsById.get(id))
          .filter((card): card is Card => !!card)
      : library.cards;
    const cards = sourceCards
      .filter((c) => {
        const illustration = getCardIllustration(c);
        const text =
          `${c.title} ${c.meaning} ${c.tags.join(" ")} ${c.definition} ${c.example} ${c.exampleTranslation} ${c.memoryTip} ${illustration?.cue ?? ""} ${illustration?.scene ?? ""} ${illustration?.alt ?? ""}`.toLocaleLowerCase();
        return (
          (view !== "favorites" || library.favorites.includes(c.id)) &&
          (!currentDeck || currentDeck.cardIds.includes(c.id)) &&
          (category === "all" || c.category === category) &&
          (rarity === "all" || c.rarity === rarity) &&
          words.every((word) => text.includes(word))
        );
      })
      .sort((a, b) =>
        sort === "az"
          ? a.title.localeCompare(b.title)
          : sort === "rarity"
            ? rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity)
            : sort === "newest"
              ? b.createdAt.localeCompare(a.createdAt)
              : 0,
      );
    return cards;
  }, [library, query, category, rarity, sort, view, currentDeck]);

  const isDeckOverview = view === "decks" && !currentDeck;
  const hasFilters = !!query.trim() || rarity !== "all" || category !== "all";
  const collectionCount = currentDeck?.cardIds.length ??
    (view === "favorites" ? library.favorites.length : library.cards.length);
  const soundLabel = soundEnabled ? "关闭卡牌音效" : "开启卡牌音效";
  return (
    <div className={motion ? "app-shell pixel" : "app-shell pixel still"}>
      <PostOffice>
      <header className="museum-header">
        <div className="museum-navbar">
          <a className="wordmark" href="#palace" onClick={e => { e.preventDefault(); navigate("palace"); }}>
            <img src="/pixel-a.svg?v=azure" width="46" height="46" alt="" />
            Arcana
          </a>
          <nav aria-label="主导航">
            {sections.map(([id, label]) => (
              <button key={id} aria-current={id === view ? "page" : undefined} onClick={() => navigate(id)}>
                <PixelIcon name={id} size={22}/>{label}
              </button>
            ))}
          </nav>
          <div className="museum-tools">
            <button className="motion-switch" title={motionLabel} aria-label={motionLabel}
              aria-pressed={motion} onClick={() => {
                setMotion(!motion);
                try { localStorage.setItem("arcana.motion", motion ? "off" : "on"); } catch { /* Session only */ }
              }}>{motion ? <Pause size={13} fill="currentColor"/> : <Play size={13} fill="currentColor"/>}动效</button>
            <button title="全馆搜索 (/)" aria-label="全馆搜索" onClick={() => setOverlay("search")} disabled={!state}>
              <Search size={20} />
            </button>
            <button aria-label={soundLabel} title={soundLabel} aria-pressed={soundEnabled} onClick={() => {
              const next = !soundEnabled;
              setCardSfxEnabled(next);
              setSoundEnabled(next);
              if (next) playCardSfx("touch");
            }}>
              {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
            <span className="tool-separator" />
            <AchievementButton book={book} open={() => setOverlay("achievements")}/>
            <button className="profile-seal" aria-label="本地档案与备份" title="本地档案与备份" onClick={() => setOverlay("archive")}>
              <img src="/archive-chest.svg" alt="" width="40" height="40" />
            </button>
          </div>
        </div>
      </header>
      <main>
          {saveProblem && (
            <div className="storage-warning" role="alert">
              <span>{saveProblem}</span>
            </div>
          )}
          {view === "palace" && (state ? roomId && state.palace.spaces.length ? (
            <Suspense fallback={<div className="loading-palace">正在点亮房间…</div>}>
              <Study rooms={makePalace(state.palace, state.library.cards)} start={roomId}
                onFind={find=>changeBag({find})}
                onMove={async (from,to)=>{
                  const {spaces}=state.palace;
                  const left=spaces.find(r=>r.id===from),right=spaces.find(r=>r.id===to);
                  if(left&&right)await run(()=>request<StateSnapshot>("/api/palace/spaces",
                    json("PUT",moveToTarget(spaces,left,right),state.palaceRevision)));
                }}
                still={!motion} initialMute={!soundEnabled} exit={() => navigate("palace")} />
            </Suspense>
          ) : (
            <PalaceGallery state={state} onDraw={surprise} onStudy={id => navigate("study", id)}
              run={run} notify={notify} />
          ) : <div className="loading-palace" role="status">
            {saveProblem ? <button className="button" onClick={refresh}>重新连接</button> : "正在打开记忆殿堂…"}
          </div>)}
          {view === "games" && state && <PlayRoom state={state} />}
          {view !== "palace" && view !== "games" && <section className="collection museum-width">
            <LibrarySky route={currentDeck ? "cinema" : view === "favorites" ? "legend" : view === "decks" ? "gallery" : "shelf"}/>
            {currentDeck && <BackButton to="我的卡组" onClick={() => navigate("decks")} />}
            <div className="section-heading">
              <div>
                <div className="atlas-caption"><i />
                  {isDeckOverview
                    ? "CARD DECKS"
                    : view === "favorites"
                      ? "FAVORITES"
                      : currentDeck
                        ? "A CURATED COLLECTION"
                        : "THE COLLECTION"}
                </div>
                <h2>
                  {currentDeck
                    ? currentDeck.name
                    : isDeckOverview
                      ? "我的卡组"
                      : view === "favorites"
                        ? "星标收藏"
                        : "收藏册"}{" "}
                  <span>
                    {isDeckOverview ? library.decks.length : collectionCount}
                  </span>
                </h2>
                {currentDeck && (
                  <p className="deck-description">{currentDeck.description}</p>
                )}
              </div>
              {currentDeck ? (
                <div className="heading-actions">
                  <button
                    className="icon-button"
                    aria-label="编辑当前卡组"
                    onClick={() => setForm({ type: "deck", deck: currentDeck })}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    className="icon-button danger-hover"
                    aria-label="删除当前卡组"
                    onClick={() =>
                      setForm({ type: "delete", deck: currentDeck })
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                  <button
                    className="button primary"
                    onClick={() =>
                      setForm({ type: "add", deckId: currentDeck.id })
                    }
                  >
                    <Plus size={15} />
                    加入卡牌
                  </button>
                </div>
              ) : (
                <div className="heading-actions">
                <button
                  className="button primary"
                  onClick={() =>
                    setForm({ type: isDeckOverview ? "deck" : "card" })
                  }
                >
                  <Plus size={16} />
                  {isDeckOverview ? "新建卡组" : "新建卡牌"}
                </button>
                {view === "library" && !!library.cards.length &&
                  <button className="button" onClick={surprise}><Sparkles size={16} />随心抽取</button>}
                </div>
              )}
            </div>
            {isDeckOverview ? (
              <DeckGrid
                decks={library.decks}
                cards={library.cards}
                onOpen={deck => navigate("decks", deck.id)}
                onCreate={() => setForm({ type: "deck" })}
                onEdit={(deck) => setForm({ type: "deck", deck })}
                onDelete={(deck) => setForm({ type: "delete", deck })}
              />
            ) : (
              <>
                <div className="collection-toolbar">
                  <div className="filter-row">
                    <label className="search-box">
                      <Search size={17} />
                      <input
                        ref={searchRef}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="搜索名称、释义或画面联想..."
                        aria-label="搜索知识卡牌"
                      />
                      {query ? (
                        <button
                          aria-label="清空搜索"
                          onClick={() => {
                            setQuery("");
                            searchRef.current?.focus();
                          }}
                        >
                          <X size={14} />
                        </button>
                      ) : (
                        <kbd>/</kbd>
                      )}
                    </label>
                    <label className="filter-select">
                      <Compass size={15} />
                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as Category | "all")
                        }
                        aria-label="分类筛选"
                      >
                        <option value="all">全部分类</option>
                        {categories.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <label className="filter-select">
                      <Sparkles size={15} />
                      <select
                        value={rarity}
                        onChange={(e) =>
                          setRarity(e.target.value as Rarity | "all")
                        }
                        aria-label="稀有度筛选"
                      >
                        <option value="all">全部记忆难度</option>
                        {rarities.map((r) => (
                          <option key={r} value={r}>
                            {rarityLabels[r]} · {difficultyLabels[r]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="filter-select sort-select">
                      <ArrowDownUp size={14} />
                      <select
                        aria-label="卡牌排序"
                        value={sort}
                        onChange={(e) => setSort(e.target.value)}
                      >
                        <option value="collection">收藏顺序</option>
                        <option value="newest">最新收藏</option>
                        <option value="az">名称 A–Z</option>
                        <option value="rarity">挑战难度优先</option>
                      </select>
                    </label>
                  </div>
                </div>
                <div className="results-bar" aria-live="polite">
                  <span>
                    共 <strong>{filtered.length}</strong> 张卡牌
                    <span className="results-dot">·</span>
                    {hasFilters ? (
                      "正在探索你的收藏"
                    ) : (
                      <>
                        <span className="pointer-hint">悬停卡牌，查看知识</span>
                        <span className="touch-hint">轻触卡牌，查看知识</span>
                        {canReorder && (
                          <span className="drag-hint"> · 拖动调整顺序</span>
                        )}
                      </>
                    )}
                    {hasFilters && (
                      <button className="clear-filters" onClick={clearFilters}>
                        <X size={11} />
                        清除筛选
                      </button>
                    )}
                  </span>
                </div>
                <div className={`card-grid${draggingCardId ? " is-sorting" : ""}`}>
                  {filtered.map((c, position) => {
                    const element = (
                      <KnowledgeCard
                        key={c.id}
                        card={c}
                        priority={position < 5}
                        index={library.cards.indexOf(c)}
                        favorite={library.favorites.includes(c.id)}
                        reorderable={canReorder}
                        dragging={draggingCardId === c.id}
                        dropTarget={
                          dragOverCardId === c.id && draggingCardId !== c.id
                        }
                        onOpen={() => openCard(c.id)}
                        onFavorite={() => favoriteCard(c.id)}
                        onDragStart={() => startCardDrag(c.id)}
                        onDragEnter={() => previewCardDrag(c.id)}
                        onDrop={() => finishCardDrag(c.id)}
                        onDragEnd={clearCardDrag}
                      />
                    );
                    return currentDeck ? (
                      <div className="deck-card-item" key={c.id}>
                        {element}
                        <button
                          className="remove-from-deck"
                          onClick={() => toggleDeck(currentDeck.id, c.id)}
                          aria-label={`从卡组移除 ${c.title}`}
                        >
                          <X size={11} />
                          移出卡组
                        </button>
                      </div>
                    ) : (
                      element
                    );
                  })}
                </div>
                {!filtered.length && (
                  <div className="empty-state">
                    {view === "favorites" && !hasFilters ? (
                      <Star size={34} />
                    ) : (
                      <Search size={32} />
                    )}
                    <h3>
                      {hasFilters
                        ? "还没有找到这张卡牌"
                        : view === "favorites"
                          ? "留一个位置，给你的偏爱。"
                          : currentDeck
                            ? "这个卡组，还在等待灵感。"
                            : "你的收藏故事，从这里开始。"}
                    </h3>
                    <p>
                      {hasFilters
                        ? "试试其他关键词，或清除筛选条件。"
                        : view === "favorites"
                          ? "点亮卡牌右上角的星星，把喜欢的知识收在这里。"
                          : "选择第一张卡牌，让知识之间产生连接。"}
                    </p>
                    <button
                      className="button"
                      onClick={() =>
                        hasFilters
                          ? clearFilters()
                          : currentDeck
                            ? setForm({ type: "add", deckId: currentDeck.id })
                            : navigate("library")
                      }
                    >
                      {hasFilters
                        ? "清除筛选"
                        : currentDeck
                          ? "选择卡牌"
                          : "探索收藏册"}
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>}
          <footer className="museum-footer museum-width">
            <button onClick={() => setOverlay("archive")}><FolderHeart size={15} /> 本地档案与备份</button>
            <button onClick={async () => { if (await refresh()) notify("已同步本地档案"); }}>
              <RefreshCw size={14} />刷新同步
            </button>
            <input
              className="screen-reader-only"
              type="file"
              accept=".json,application/json"
              tabIndex={-1}
              ref={importRef}
              aria-label="选择 Arcana JSON 备份"
              onChange={(e) => {
                setOverlay(null);
                void readBackup(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </footer>
      </main>
      {state && overlay === "search" && (
        <ArchiveSearch state={state} onClose={() => setOverlay(null)}
          onCard={id => { setOverlay(null); openCard(id); }}
          onSpace={id => navigate("study", id)} />
      )}
      {overlay === "achievements" && (
        <AchievementBook book={book} close={() => { book.markViewed(); setOverlay(null); }}/>
      )}
      {overlay === "archive" && (
        <Modal title="本地档案与备份" onClose={() => setOverlay(null)}>
          <div className="archive-panel">
            <Keepsake/>
            <h2>我的私人档案馆</h2>
            <p>{saveProblem ?? (state ? "已连接本地档案" : "正在同步")}</p>
            {state && <p>{library.cards.length} 张藏品　·　{library.decks.length} 个卡组　·　{state.palace.spaces.length} 个空间</p>}
            <button className="button" onClick={async () => {
              if (await refresh()) { setOverlay(null); notify("已同步本地档案"); }
            }}><RefreshCw size={15} />刷新同步</button>
            {browserOnly && <p>档案仅保存在当前浏览器。换设备或清除网站数据前，请导出备份。</p>}
            <p>JSON 备份包含卡牌、星标、卡组和锚点。</p>
            <div className="backup-controls">
              <button onClick={() => { setOverlay(null); downloadBackup(); }} disabled={!state}>
                <Download size={12} />
                导出 JSON
              </button>
              <button onClick={() => importRef.current?.click()}>
                <Upload size={12} />
                导入/恢复 JSON
              </button>
              {legacyBackup && <button onClick={() => {
                setOverlay(null);
                try { setForm({ type: "restore", state: parseLibrary(legacyBackup) }); }
                catch { notify("浏览器中的旧档案无法解析。"); }
              }}>导入旧浏览器档案</button>}
            </div>
            {!browserOnly && !!state?.palace.batches.length && (
              <details className="history-backups">
                <summary>历史图文备份</summary>
                {state.palace.batches.map(batch => (
                  <p key={batch.id}><a className="text-action" download href={"/api/archive/"+encodeURIComponent(batch.id)+"/zip"}>
                    <Download size={14} />{batch.title} · ZIP
                  </a></p>
                ))}
              </details>
            )}
          </div>
        </Modal>
      )}
      {selectedCard && !form && (
        <CardDetail
          key={selectedCard.id}
          card={selectedCard}
          decks={library.decks}
          favorite={library.favorites.includes(selectedCard.id)}
          onDifficulty={(r) => setDifficulty(selectedCard.id, r)}
          onClose={() => openCard(null)}
          onDraw={drawing && library.cards.length > 1 ? surprise : undefined}
          onFavorite={() => favoriteCard(selectedCard.id)}
          onDelete={() => setForm({ type: "delete-card", card: selectedCard })}
          onAnchorChange={(anchor, remove, expected) => changeAnchor(selectedCard, anchor, remove, expected)}
          onStudy={state?.palace.spaces.some(s => s.id === selectedCard.memoryAnchor?.spaceId)
            ? (id) => navigate("study", id)
            : undefined}
          onToggleDeck={(deckId) => toggleDeck(deckId, selectedCard.id)}
          onCreateDeck={() =>
            setForm({ type: "deck", addCardId: selectedCard.id })
          }
          onTag={(tag) => {
            setSelectedCardId(null);
            navigate("library");
            setQuery(tag);
          }}
        />
      )}
      {form?.type === "card" && (
        <NewCardForm onClose={() => setForm(null)} onSave={saveCard} />
      )}
      {form?.type === "deck" && (
        <DeckForm
          deck={form.deck}
          onClose={() => setForm(null)}
          onSave={saveDeck}
        />
      )}
      {form?.type === "add" && addingDeck && (
        <AddCardsDialog
          deck={addingDeck}
          cards={library.cards}
          onToggle={(id) => toggleDeck(addingDeck.id, id, true)}
          onClose={() => setForm(null)}
        />
      )}
      {form?.type === "delete-card" && (
        <Modal title="删除卡牌" onClose={() => setForm(null)}>
          <div className="form-content">
            <div className="section-kicker">DELETE KNOWLEDGE CARD</div>
            <h2>删除这张卡牌？</h2>
            <p className="confirm-copy">
              「{form.card.title}」将从收藏册、所有卡组和星标中删除，无法撤销。
            </p>
            <div className="form-actions">
              <button className="button" onClick={() => setForm(null)}>保留卡牌</button>
              <button className="button danger" onClick={() => deleteCard(form.card)}>
                确认删除
              </button>
            </div>
          </div>
        </Modal>
      )}
      {form?.type === "delete" && (
        <Modal title="删除卡组" onClose={() => setForm(null)}>
          <div className="form-content">
            <div className="section-kicker">YOUR KNOWLEDGE STAYS</div>
            <h2>解散这个卡组？</h2>
            <p className="confirm-copy">
              「{form.deck.name}」将被删除。里面的 {form.deck.cardIds.length}{" "}
              张知识卡牌仍会保留在收藏册。
            </p>
            <div className="form-actions">
              <button className="button" onClick={() => setForm(null)}>
                保留卡组
              </button>
              <button
                className="button danger"
                onClick={async () => {
                  if (
                    await commit({
                      ...library,
                      decks: library.decks.filter((d) => d.id !== form.deck.id),
                    })
                  ) {
                    setForm(null);
                    if (activeDeckId === form.deck.id) navigate("decks");
                    notify("卡组已删除，知识卡牌完整保留");
                  }
                }}
              >
                删除卡组
              </button>
            </div>
          </div>
        </Modal>
      )}
      {form?.type === "restore" && (
        <Modal title="恢复档案备份" onClose={() => setForm(null)}>
          <div className="form-content">
            <div className="section-kicker">RESTORE YOUR ARCHIVE</div>
            <h2>恢复这份知识档案？</h2>
            <p className="confirm-copy">
              备份包含 {form.state.cards.length} 张卡牌、
              {form.state.decks.length} 个卡组和 {form.state.favorites.length}{" "}
              张星标卡牌。恢复会替换当前档案，建议先导出当前数据。
            </p>
            <div className="form-actions">
              <button className="button" onClick={downloadBackup}>
                先导出当前档案
              </button>
              <button
                className="button primary"
                onClick={() => restore(form.state)}
              >
                确认恢复
              </button>
            </div>
          </div>
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status" key={toast.id}>
          <Check size={16} />
          <span>{toast.message}</span>
          <button aria-label="关闭提示" onClick={() => setToast(null)}>
            <X size={13} />
          </button>
        </div>
      )}
      </PostOffice>
    </div>
  );
}

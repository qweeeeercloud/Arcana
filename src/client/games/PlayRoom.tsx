import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, RotateCcw, Trophy } from "lucide-react";
import type { StateSnapshot } from "../../server/storage/store";
import type { KnowledgeCard, LibraryState } from "../domain/types";
import { playCardSfx, playChime } from "../audio/cardSounds";
import { getCardIllustration } from "../data/wordIllustrations";
import { Airship } from "../components/SceneLife";
import { Flight } from "../components/LittleScenes";
import { PixelIcon } from "../components/PixelIcon";
import { usePost } from "../secrets/PostOffice";
import { bestScore, dealMatch, flipMatch, hideFlash } from "./matchRound";
import { Pocket, Tools } from "./ArcadeExtras";
import { changeBag, payout, useBag } from "./satchel";
import { selected } from "./wares";
import { Buddy } from "./ShopArt";
import { SceneArt } from "../components/SceneArt";
import "./playroom.css";

const flashMs = 800;

export function PlayRoom({ state }: { state: StateSnapshot }) {
  const bag = useBag();
  const theme = selected("theme", bag.theme);
  useEffect(() => {
    function turn(e: KeyboardEvent) {
      if (e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || !/^[1-9qwerty]$/i.test(e.key) ||
        document.querySelector("dialog[open]") ||
        (e.target instanceof Element && e.target.closest("select, input, textarea, [contenteditable]"))) return;
      document.querySelector<HTMLButtonElement>('.game-panel:not([hidden]) [data-key="' + e.key.toLowerCase() + '"]')?.click();
    }
    window.addEventListener("keydown", turn);
    return () => window.removeEventListener("keydown", turn);
  }, []);

  return <section className="playroom museum-width" style={{"--face-a":theme.colors[0], "--face-b":theme.colors[1]} as React.CSSProperties}>
    <div className="arcade-mast">
      <div className="arcade-scenery" style={{filter:theme.filter}}>
        <SceneArt src={"/art/pixel/"+theme.scene+".webp"} width={768}/>
      </div>
      {bag.buddy !== "solo" && <Buddy key={bag.buddy} id={bag.buddy}/>}
      <div className="atlas-caption"><i/>ARCADE</div>
      <h2>游艺厅</h2>
      <Flight><Airship/></Flight>
    </div>
    <div className="arcade-controls">
      <h3 className="arcade-title"><PixelIcon name="decks"/>镜像配对</h3>
      <Pocket/>
    </div>
    <div className="game-panel"><Match library={state.library}/></div>
  </section>;
}

function useRound() {
  const { tune } = useBag();
  const paid = useRef(false);
  const assisted = useRef(false);
  const retry = useRef(false);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!seconds) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !document.querySelector("dialog[open]")) setSeconds(s => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [seconds]);
  function finish(key: string, score: number, reward: number) {
    if (paid.current) return;
    paid.current = true;
    bestScore(key, score);
    changeBag({ award: reward, finish: { key, score, assisted: assisted.current, retry: retry.current } });
    playChime("win", selected("tune", tune).notes);
  }
  function restart(replay = false) {
    paid.current = false;
    assisted.current = false;
    retry.current = replay;
    setSeconds(0);
    playCardSfx("lift");
  }
  return { finish, restart, seconds, assisted, preview: () => setSeconds(5) };
}

function Result({ title, length, errors, children }: {
  title: string; length: number; errors: number; children: ReactNode;
}) {
  const send = usePost();
  const { base, bonus, total } = payout(length, errors);
  return <div className="arcade-result">
    <button className="prize" aria-label="举起奖杯" onClick={() => send("arcade")}><PixelIcon name="cup" size={40}/></button>
    <div role="status"><strong>{title}</strong>
      <small>通关 +{base}{bonus ? "　零失误 +" + bonus : "　失误 " + errors + " 次"}</small>
    </div>
    <span><PixelIcon name="coin" size={28}/>+{total} 金币</span>
    {children}
  </div>;
}

function Score({ label, score, best, won, reset, children }: {
  label: string; score: number; best?: number; won: boolean; reset: () => void; children: ReactNode;
}) {
  return <div className="game-score">
    <span>{label} {score} 次</span>
    <span><Trophy size={16}/> 最佳 {best === undefined ? "—" : best + " 次"}</span>
    <div className="game-options">{children}</div>
    <button className="button" onClick={reset}><RotateCcw size={15}/>{won ? "再来一局" : "重新洗牌"}</button>
  </div>;
}

function Match({ library }: { library: LibraryState }) {
  const [deckId, setDeckId] = useState("");
  const [count, setCount] = useState(4);
  const deck = library.decks.find(d => d.id === deckId);
  const cards = deck ? library.cards.filter(c => deck.cardIds.includes(c.id)) : library.cards;
  return <MatchTable key={(deck?.id ?? "") + ":" + count} cards={cards} count={count}>
    <select aria-label="配对卡组" value={deck?.id ?? ""} onChange={e => setDeckId(e.target.value)}>
      <option value="">全部藏品</option>
      {library.decks.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
    </select>
    <select aria-label="配对难度" value={count} onChange={e => setCount(Number(e.target.value))}>
      <option value={3}>轻松 · 3 对</option><option value={4}>标准 · 4 对</option><option value={6}>挑战 · 6 对</option>
    </select>
  </MatchTable>;
}

function MatchTable({ cards, count, children }: { cards: KnowledgeCard[]; count: number; children: ReactNode }) {
  const [round, setRound] = useState(() => dealMatch(cards, Math.random, count));
  const [streak, setStreak] = useState(0);
  const [target, setTarget] = useState("");
  const { design } = useBag();
  const { seconds, finish, restart, assisted, preview } = useRound();
  const size = round.art.length;
  const key = "match." + size;
  const won = size >= 2 && round.paired.length === size;
  const { pick, flash } = round;
  const busy = !!seconds || flash !== null;
  const miss = flash !== null && pick === null;
  useEffect(() => {
    if (flash === null) return;
    const timer = window.setTimeout(() => setRound(hideFlash), flashMs);
    return () => window.clearTimeout(timer);
  }, [flash]);
  useEffect(() => {
    for (const card of round.art) {
      const art = getCardIllustration(card);
      if (art) new Image().src = art.src;
    }
  }, [round.art]);

  function reset(pool?: KnowledgeCard[]) {
    restart(!!pool);
    setTarget("");
    setStreak(0);
    setRound(dealMatch(pool ?? cards, Math.random, count));
  }
  function flip(index: number) {
    if (won || busy) return;
    settle(flipMatch(round, index));
  }
  function settle(next: typeof round) {
    const hit = next.paired.length > round.paired.length;
    if (hit || next.moves > round.moves) setStreak(hit ? streak + 1 : 0);
    if (next.paired.length === size) {
      finish(key, next.moves, payout(size, next.moves - size).total);
    } else if (hit && streak) playChime("quest");
    else playCardSfx(hit ? "drop" : "touch");
    if (next.moves > round.moves) setTarget("");
    setRound(next);
  }

  return <>
    <Score label="尝试" score={round.moves} best={bestScore(key)} won={won} reset={() => reset()}>
      {children}
    </Score>
    {size < 2 ? <p>这个卡组还凑不齐两对。换一个卡组或在收藏册里补充不同的标题和释义。</p> : <>
      {won ? <Result title={round.moves === size ? "完美配对！" : "全部配对成功！"} length={size} errors={round.moves - size}>
        {round.missed.length > 0 && <button className="button" onClick={() => reset(round.art.filter(c => round.missed.includes(c.id)))}>
          重练错配的 {round.missed.length} 对
        </button>}
      </Result> :
      <div className="play-message">
        <b>{round.paired.length} / {size}</b>
        <span role="status">{seconds ? "记住牌面，" + seconds + " 秒后盖回。" :
          miss ? "没对上，记住这张牌。" : flash !== null ? "记住这张牌，盖回后再选。" :
          target ? "按金框提示配对。" :
          pick !== null ? (pick < size ? "找出对应的释义。" : "找出对应的图鉴。") :
          streak > 1 ? "连续配对 × " + streak : streak ? "配对成功，继续下一对。" : "每张亮 " + flashMs / 1000 + " 秒，配对图鉴和释义。"}</span>
        <Tools errors={round.moves - round.paired.length} busy={busy} guided={!!target} onUse={item => {
          assisted.current = true;
          if (item === "glass") return preview();
          if (item === "quill") return setRound({ ...round, moves: round.moves - 1 });
          const pair = pick === null ? round.art.find(c => !round.paired.includes(c.id)) : [...round.art, ...round.meanings][pick];
          if (item === "magnet" && pair) {
            return settle(flipMatch({ ...round, pick: round.art.indexOf(pair) }, size + round.meanings.indexOf(pair)));
          }
          if (pair) setTarget(pair.id);
        }}/>
      </div>}
      <div className="match-board" data-size={size} data-complete={won}>
        {[round.art, won ? round.art : round.meanings].map((row, side) =>
          <div className="match-row" key={side} style={{ "--pairs": size } as React.CSSProperties}>
            {row.map((card, i) => {
              const index = side * size + i;
              const pair = won ? i + 1 : round.paired.indexOf(card.id) + 1;
              const paired = pair > 0;
              const visible = !!seconds || paired || flash === index;
              const selected = !visible && pick === index;
              const art = !side && visible && getCardIllustration(card);
              const hotkey = side ? "qwerty"[i] : String(i + 1);
              return <button className="match-tile" key={card.id} disabled={paired} aria-pressed={visible}
                aria-disabled={busy || paired} data-key={hotkey} aria-keyshortcuts={hotkey}
                data-mark={target === card.id ? "guide" : miss && flash === index ? "miss" : selected ? "pick" : undefined}
                onClick={() => flip(index)}>
                {flash === index && <i className="flash-clock" aria-hidden="true" style={{ animationDuration: flashMs + "ms" }}/>}
                {paired && <small aria-label={"第 " + pair + " 对"}><Check size={13}/>{pair}</small>}
                {visible ? <span>{art && <img alt="" src={art.src}/>}{side ? card.meaning : card.title}</span> :
                  <b><PixelIcon name={design === "trail" && side ? "library" : design} size={52}/>{selected ? "已选" : side ? "释义" : "图鉴"} {i + 1}</b>}
              </button>;
            })}
          </div>)}
      </div>
    </>}
  </>;
}

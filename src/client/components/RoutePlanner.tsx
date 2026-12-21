import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Copy, Plus, Route, Search, X } from "lucide-react";
import type { StateSnapshot } from "../../server/storage/store";
import { getCardIllustration } from "../data/wordIllustrations";
import { routeChoices, routePrompt } from "../domain/routePlanner";
import { difficultyLabels } from "../domain/types";
import { Modal } from "./Modal";
import "../planner.css";

export function RoutePlanner({ state, spaceId, onClose }: {
  state: StateSnapshot;
  spaceId?: string;
  onClose: () => void;
}) {
  const { cards, spaces } = routeChoices(state);
  const [destination, setDestination] = useState(spaceId ?? spaces.find(s => s.loci.length)?.id ?? spaces[0]?.id);
  const [ids, setIds] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [hardOnly, setHardOnly] = useState(false);
  const [copied, setCopied] = useState("");
  const [preview, setPreview] = useState(false);
  const [manual, setManual] = useState(false);

  const space = spaces.find(item => item.id === destination);
  const loci = space?.loci ?? [];
  const available = new Map(cards.map(card => [card.id, card]));
  const selected = ids.flatMap(id => available.get(id) ?? []);
  const stale = selected.length !== ids.length || ids.length > loci.length;
  const prompt = space && !stale ? routePrompt(space, selected) : "";
  const success = prompt && copied === prompt;
  const terms = query.trim().normalize("NFKC").toLowerCase().split(/\s+/);
  const matches = cards.filter(card => {
    if (hardOnly && card.rarity !== "epic" && card.rarity !== "legendary") return false;
    const text = [card.title, card.meaning, card.category, card.id, ...card.tags].join(" ").normalize("NFKC").toLowerCase();
    return terms.every(term => text.includes(term));
  });

  function toggle(id: string) {
    setIds(ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
  }

  function move(index: number, offset: number) {
    const next = [...ids];
    const to = index + offset;
    [next[index], next[to]] = [next[to], next[index]];
    setIds(next);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(prompt);
      setManual(false);
    } catch {
      setManual(true);
      setCopied("");
      setPreview(true);
    }
  }

  return (
    <Modal title="规划路线" wide onClose={onClose}>
      <div className="route-planner">
        <header>
          <h2><Route size={22} />规划路线</h2>
          <select aria-label="选择记忆空间" value={space?.id ?? ""}
            onChange={e => setDestination(e.target.value)}>
            {!space && <option value="">请选择空间</option>}
            {spaces.map(s => (
              <option key={s.id} value={s.id} disabled={s.loci.length < ids.length}>
                {s.name} · {s.loci.length} 个空桩
              </option>
            ))}
          </select>
        </header>

        <div className="plan-body">
          <section aria-label="未入殿卡牌">
            <div className="plan-tools">
              <label>
                <Search size={16} />
                <input type="search" value={query} onChange={e => setQuery(e.target.value)}
                  aria-label="搜索未入殿卡牌" placeholder="搜索卡牌、释义或标签" />
              </label>
              <button aria-pressed={hardOnly} onClick={() => setHardOnly(!hardOnly)}>较难与挑战</button>
            </div>
            <div className="plan-cards">
              {matches.map(card => {
                const art = getCardIllustration(card);
                const chosen = ids.includes(card.id);
                return (
                  <button key={card.id} className="plan-card" aria-pressed={chosen} title={`${card.title} · ${card.id}`}
                    disabled={!chosen && (stale || ids.length >= loci.length)} onClick={() => toggle(card.id)}>
                    {art ? <img src={art.src} alt="" loading="lazy" /> : <b>{card.title.slice(0, 1)}</b>}
                    <span>
                      <strong>{card.title}</strong>
                      <small>{difficultyLabels[card.rarity]} · {card.meaning}</small>
                    </span>
                    {chosen ? <Check size={17} /> : <Plus size={17} />}
                  </button>
                );
              })}
              {!matches.length && <p>{cards.length ? "没有匹配的卡牌，试试其他关键词或筛选条件。" : "所有卡牌都已入殿，可先在收藏册里添加新卡。"}</p>}
            </div>
          </section>

          <section aria-label="路线预览">
            <div className="plan-count">
              <strong aria-live="polite">已选 {selected.length} / {loci.length} 站</strong>
              {ids.length > 0 && <button onClick={() => setIds([])}>清空选择</button>}
            </div>
            {stale ? <p role="alert">同步后卡牌或空桩已变化，请清空选择并重新规划。</p>
              : !loci.length ? <p>{spaces.length ? "请选择有空桩的空间，或返回殿堂添加地点桩。" : "请先在记忆殿堂新建空间并添加地点桩。"}</p>
              : <ol className="plan-stops">
                {loci.map((locus, i) => {
                  const card = selected[i];
                  return (
                    <li key={locus.id} className={card ? "is-assigned" : ""}>
                      <b>{String(locus.order).padStart(2, "0")}</b>
                      <span>
                        <strong>{locus.name}</strong>
                        <small>{card?.title ?? "待选卡牌"}</small>
                      </span>
                      {card && <div>
                        <button disabled={i === 0} aria-label={`上移 ${card.title}`} onClick={() => move(i, -1)}><ArrowUp size={16} /></button>
                        <button disabled={i + 1 === ids.length} aria-label={`下移 ${card.title}`} onClick={() => move(i, 1)}><ArrowDown size={16} /></button>
                        <button aria-label={`移除 ${card.title}`} onClick={() => toggle(card.id)}><X size={16} /></button>
                      </div>}
                    </li>
                  );
                })}
              </ol>}
          </section>
        </div>

        {preview && prompt && <textarea key={manual ? "manual" : "preview"} readOnly aria-label="发给 M先生的指令"
          value={prompt} autoFocus onFocus={e => e.target.select()} />}
        <footer>
          <span role="status">
            {manual && preview && prompt ? "浏览器无法复制，请选中上方指令手动复制。"
              : success ? "指令已复制，粘贴到本项目的对话即可开始。"
              : "按选卡顺序分配空桩。复制指令后，粘贴到 Codex 或 Antigravity 对话。"}
          </span>
          <button disabled={!prompt} aria-expanded={preview && !!prompt}
            onClick={() => setPreview(!preview)}>{preview && prompt ? "收起指令" : "预览指令"}</button>
          <button className="plan-copy" disabled={!prompt} onClick={copy}>
            {success ? <Check size={16} /> : <Copy size={16} />}{success ? "已复制" : "复制给 M先生"}
          </button>
        </footer>
      </div>
    </Modal>
  );
}

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight, Compass, Search, SearchX } from "lucide-react";
import type { StateSnapshot } from "../../server/storage/store";
import { getCardIllustration } from "../data/wordIllustrations";
import { roomArt } from "../data/palaceArt";
import { Modal } from "./Modal";
import { LostLetter } from "../secrets/PostOffice";
import "../archive-search.css";

type Result = {
  kind: "空间" | "地点桩" | "卡牌";
  id: string;
  spaceId?: string;
  title: string;
  detail: string;
  image?: string;
  keywords: (string | undefined)[];
};

const normalize = (text: string) => text.normalize("NFKC").toLowerCase().trim();

function search({ library, palace }: StateSnapshot, query: string): Result[] {
  const spaces = palace.spaces.map<Result>(space => ({
    kind: "空间", id: space.id, title: space.name,
    detail: space.loci.map(locus => locus.name).join(" → ") || space.description || "尚未设置地点桩",
    image: roomArt(space),
    keywords: [space.description],
  }));
  const cards = library.cards.map<Result>(card => {
    const art = getCardIllustration(card);
    const anchor = card.memoryAnchor;
    return {
      kind: "卡牌", id: card.id, title: card.title, image: art?.src,
      detail: `${card.category} · ${card.meaning}`,
      keywords: [...card.tags, card.definition, card.example, card.exampleTranslation, card.memoryTip,
        art?.cue, art?.scene, anchor?.spaceName, anchor?.locusName, anchor?.visualSummary, anchor?.firstPrincipleFormula],
    };
  });
  const term = normalize(query);
  if (!term) {
    const starred = cards.filter(card => library.favorites.includes(card.id));
    return [...spaces.slice(0, 3), ...(starred.length ? starred : cards).slice(0, 2)];
  }

  const loci = palace.spaces.flatMap((space, index) => space.loci.map<Result>(locus => ({
    kind: "地点桩", id: locus.id, spaceId: space.id, title: locus.name,
    detail: `${space.name} · 第 ${locus.order} 站`,
    image: locus.referenceImagePath ?? spaces[index].image, keywords: [locus.description],
  })));
  const words = term.split(/\s+/);
  const rank = (item: Result) => {
    const name = normalize(item.title);
    return name === term || normalize(item.id) === term ? 0 : name.startsWith(term) ? 1 : name.includes(term) ? 2 : 3;
  };
  return [...cards, ...loci, ...spaces].filter(item => {
    const text = normalize([item.title, item.detail, item.kind, item.id, ...item.keywords].join(" "));
    return words.every(word => text.includes(word));
  }).sort((a, b) => rank(a) - rank(b));
}

export function ArchiveSearch({ state, onClose, onCard, onSpace }: {
  state: StateSnapshot;
  onClose: () => void;
  onCard: (id: string) => void;
  onSpace: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useId();
  const results = search(state, query);
  const selected = Math.min(index, results.length - 1);
  const optionId = (i: number) => `${list}-${i}`;

  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => {
    document.getElementById(`${list}-${selected}`)?.scrollIntoView({ block: "nearest" });
  }, [list, selected, query]);

  function open(item: Result) {
    if (item.kind === "卡牌") onCard(item.id);
    else onSpace(item.spaceId ?? item.id);
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229 || !results.length) return;
    if (event.key === "Enter") {
      event.preventDefault();
      open(results[selected]);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIndex((selected + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
    }
  }

  return (
    <Modal title="全局搜索" onClose={onClose}>
      <div className="archive-search">
        <div className="archive-query">
          <Search size={21} />
          <input ref={input} role="combobox" aria-label="全局搜索" aria-expanded="true"
            aria-controls={list} aria-activedescendant={selected >= 0 ? optionId(selected) : undefined}
            aria-autocomplete="list" autoComplete="off" placeholder="搜索卡牌、空间或地点桩"
            value={query} onChange={event => { setQuery(event.target.value); setIndex(0); }}
            onKeyDown={navigate} />
        </div>
        <div className="archive-status">
          <span role="status">{query.trim() ? `找到 ${results.length} 项` : "快速访问"}</span>
          <span>↑ ↓ 选择　Enter 打开　Esc 关闭</span>
        </div>
        <div id={list} role="listbox" aria-label="搜索结果">
          {results.map((item, i) => (
            <button key={`${item.kind}:${item.spaceId ?? ""}:${item.id}`} id={optionId(i)}
              role="option" tabIndex={-1} aria-selected={i === selected}
              onMouseDown={event => event.preventDefault()} onClick={() => open(item)}>
              <span className="archive-thumb">
                <Compass size={19} />
                {item.image && <img src={item.image} loading="lazy" alt=""
                  onError={event => { event.currentTarget.hidden = true; }} />}
              </span>
              <span><strong>{item.title}</strong><small>{item.detail}</small></span>
              <small>{item.kind}</small>
              <ArrowUpRight size={16} />
            </button>
          ))}
        </div>
        {!results.length && <p><SearchX size={24} />{query.trim()
          ? "没有匹配的内容，试试名称、标签或画面线索。" : "还没有可访问的卡牌和空间。"}</p>}
        {!results.length && <LostLetter query={query}/>}
      </div>
    </Modal>
  );
}

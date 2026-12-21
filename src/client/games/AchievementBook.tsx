import { useEffect, useMemo, useRef, useState } from "react";
import { Modal } from "../components/Modal";
import { PixelIcon } from "../components/PixelIcon";
import { SceneArt } from "../components/SceneArt";
import { palaceArt } from "../data/palaceArt";
import { usePost } from "../secrets/PostOffice";
import { Stamp } from "../secrets/Stamps";
import { achievements, type Category } from "./achievements";
import { useBag } from "./satchel";
import "./achievements.css";

const viewedKey = "arcana.achievements.viewed";
const groups = ["全部", "镜像配对", "彩蛋"] as const;
const pageSize = 12;
function viewed() {
  try {
    const ids = JSON.parse(localStorage.getItem(viewedKey) ?? "[]");
    if (Array.isArray(ids)) return new Set<number>(ids.filter(Number.isInteger));
  } catch { /* Keep the indicator usable without storage. */ }
  return new Set<number>();
}

export function useAchievements() {
  const bag = useBag();
  const [seen, setSeen] = useState(viewed);
  // 先分配原存档编号再排除已下架的游戏，保留旧成就和已读状态。
  const entries = useMemo(() => achievements(bag).map((entry, id) =>
    ({ ...entry, id, fresh: !!entry.prize && !seen.has(id) })).filter(e=>e.group!=="时序回廊"), [bag, seen]);
  const earned = entries.filter(e => e.prize);
  const previous = useRef(earned.length);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const gained = earned.length - previous.current;
    previous.current = earned.length;
    if (gained > 0 && !document.querySelector("dialog[open]")) {
      setNotice(gained === 1 ? "新成就已解锁" : "解锁了 " + gained + " 项成就");
    }
  }, [earned.length]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2700);
    return () => window.clearTimeout(timer);
  }, [notice]);
  function markViewed() {
    const ids = new Set([...seen, ...earned.map(e => e.id)]);
    setSeen(ids);
    try { localStorage.setItem(viewedKey, JSON.stringify([...ids])); } catch { /* Session only. */ }
  }
  return { entries, earned:earned.length, unread:earned.some(e => e.fresh), notice, markViewed };
}

type Book = ReturnType<typeof useAchievements>;

export function AchievementButton({ book, open }: { book: Book; open: () => void }) {
  return <button className="award-button" aria-label="成就册" title="成就册" onClick={open} aria-haspopup="dialog">
    <PixelIcon name="cup" size={24}/><span>成就</span>
    {book.unread && <i aria-hidden="true"/>}
    {book.notice && book.unread && <b role="status"><PixelIcon name="cup" size={20}/>{book.notice}</b>}
  </button>;
}

function Wings() {
  return <div className="award-wings" aria-hidden="true">
    <svg viewBox="0 0 64 32" fill="#203557" shapeRendering="crispEdges">
      {[false,true].map(right => <g key={String(right)} transform={right ? "translate(64) scale(-1 1)" : undefined}>
        <path d="M1 6h6v2h7v2h8v14h-7v-2h-5v-2H7v-3H5v-4H3v-3H1Z"/>
        <path fill="#fffef2" d="M3 8h3v2h7v2h8v8h-6v-2H9v-2H7v-4H5v-2H3Z"/>
        <path fill="#89afe7" d="M7 12h6v2h6v2h-5v-1h-4v-1H7zm3 6h6v2h5v2h-5v-2h-6Z"/>
      </g>)}
    </svg>
    <PixelIcon name="cup" size={54}/>
  </div>;
}

function Locked() {
  return <div className="award-locked">
    <svg aria-hidden="true" viewBox="0 0 18 20" width="26" height="30" shapeRendering="crispEdges">
      <path fill="#8396ae" d="M5 1h8v2h2v6h2v10H1V9h2V3h2Zm1 4v4h6V5Z" fillRule="evenodd"/>
      <path fill="#d9e4ed" d="M3 11h12v6H3Z"/>
      <path fill="#8195ad" d="M7 12h4v2h-1v2H8v-2H7Z"/>
    </svg>
    <span>？？？</span>
  </div>;
}

export function AchievementBook({ book, close }: { book: Book; close: () => void }) {
  const send = usePost();
  const [tab, select] = useState<Category | "全部">("全部");
  const [onlyEarned, filter] = useState(false);
  const [page, turn] = useState(0);
  const group = book.entries.filter(e => tab === "全部" || e.group === tab);
  const unlocked = group.filter(e => e.prize);
  const list = [...unlocked.filter(e => e.fresh), ...unlocked.filter(e => !e.fresh),
    ...(onlyEarned ? [] : group.filter(e => !e.prize))];
  const pages = Math.max(1, Math.ceil(list.length / pageSize));
  const index = Math.min(page, pages - 1);

  return <Modal title="成就册" onClose={close}>
    <section className="award-book" onKeyDown={e => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (e.key === "ArrowLeft" && index > 0) turn(index - 1);
      if (e.key === "ArrowRight" && index + 1 < pages) turn(index + 1);
    }}>
      <header>
        <SceneArt src={palaceArt} width={512}/>
        <Wings/>
        <div>
          <h2>成就册</h2>
          <div className="award-progress">
            <progress max={book.entries.length} value={book.earned} aria-label="总成就进度"/>
            <span>{book.earned} / {book.entries.length}</span>
          </div>
        </div>
      </header>
      <div className="award-tabs" role="group" aria-label="成就分类">
        {groups.map(t => <button key={t} aria-pressed={tab === t} onClick={() => { select(t); turn(0); }}>{t}</button>)}
        <small>{unlocked.length} / {group.length}</small>
      </div>
      <div className="award-grid" key={tab + index + onlyEarned}>
        {list.slice(index * pageSize,(index + 1) * pageSize).map(({id,prize,fresh,group}) => {
          if (!prize) return <Locked key={id}/>;
          const {code, icon, title, detail} = prize;
          const content = <>
            <div className="award-medal" data-motion={group === "彩蛋" && !code ? icon : undefined}>
              {code ? <Stamp code={code}/> : <PixelIcon name={icon} size={30}/>}
            </div>
            <div><h3>{title}</h3><small>{detail}{code ? " →" : ""}</small></div>
            {fresh && <i aria-label="新解锁"/>}
          </>;
          return code ? <button key={id} className="award-earned" onClick={() => send(code)}>{content}</button> :
            <div key={id} className="award-earned">{content}</div>;
        })}
        {!list.length && <p>这里还没有解锁的成就</p>}
      </div>
      <footer>
        <label><input type="checkbox" checked={onlyEarned} onChange={e => {filter(e.target.checked); turn(0);}}/>只看已解锁</label>
        <button aria-label="上一页" disabled={!index} onClick={() => turn(index - 1)}>←</button>
        <span aria-live="polite">{index+1} / {pages}</span>
        <button aria-label="下一页" disabled={index + 1 >= pages} onClick={() => turn(index + 1)}>→</button>
      </footer>
    </section>
  </Modal>;
}

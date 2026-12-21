import { useRef, useState } from "react";
import { isCardSfxEnabled, playChime } from "../audio/cardSounds";
import { Modal } from "../components/Modal";
import { BackButton } from "../components/BackButton";
import { PixelIcon } from "../components/PixelIcon";
import { ItemArt, merchant } from "./ShopArt";
import { usePost } from "../secrets/PostOffice";
import { changeBag, useBag } from "./satchel";
import { labels, selected, wares, type Ware } from "./wares";
import "./shop.css";

const tabs = { all:"全部", ...labels, bag:"已拥有" };
type Tab = keyof typeof tabs;
const effects = {
  supply:"镜像配对 · 单次使用",
  design:"镜像配对 · 牌背徽章",
  buddy:"游艺厅 · 点击玩伴打招呼",
  theme:"游艺厅背景与配对牌背配色",
  tune:"镜像配对 · 通关乐曲",
};
const chat = [
  "白天带你认路，晚上看店。我这顶帽子也算身兼两职。",
  "每局都能赚金币。零失误配完所有牌，我再添两枚。",
  "昨天清点货架，多了一串脚印，少了一罐鱼干。",
  "我最喜欢你按下「再来一局」时的声音。",
  "有时卡在一站，闭眼想想进门时闻见了什么。",
];

export function Shop({ onClose }: { onClose: () => void }) {
  const send = usePost();
  const bag = useBag();
  const [tab, setTab] = useState<Tab>("all");
  const [item, select] = useState<Ware>(wares[0]);
  const [line, say] = useState("欢迎回来！想带点什么去下一局？");
  const turn = useRef(0);
  const suggestions = useRef(0);
  const shelf = useRef<HTMLDivElement>(null);
  const has = (w: Ware) => w.slot === "supply" ? bag.stock[w.id] > 0 : !w.cost || bag.owned.includes(w.id);
  const worn = (w: Ware) => w.slot !== "supply" && bag[w.slot] === w.id;
  const list = (t: Tab) => wares.filter(w => t === "all" || (t === "bag" ? has(w) : w.slot === t));
  const theme = selected("theme", bag.theme);
  const price = item.slot !== "supply" && has(item) ? 0 : item.cost;
  const short = price - bag.gold;
  function switchTab(next: Tab) {
    setTab(next);
    select(list(next)[0]);
    if (shelf.current) shelf.current.scrollTop = 0;
  }
  function suggest() {
    const picks = wares.filter(w => w.cost && !has(w) && w.cost <= bag.gold);
    const choices = picks.length ? picks : wares.filter(w => w.cost && w.cost <= Math.max(3,bag.gold));
    const pick = choices[suggestions.current++ % choices.length];
    setTab("all");
    select(pick);
    say(pick.cost > bag.gold ? "先逛逛，通关就能攒金币。" :
      pick.id === "lamp" ? "翻开一张牌再点灯，它会帮你找另一半。" :
      "我给你挑了「"+pick.title+"」，瞧瞧合不合心意？");
    requestAnimationFrame(() => shelf.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:"nearest"}));
  }
  function buy() {
    if (!changeBag(item.slot === "supply" ? {buy:item.id} : {equip:item.id})) return;
    playChime("quest");
    say("「"+item.title+"」"+(item.slot === "supply" ? "放进背包了，回到游戏就能用。" : "已换上。想换回来就找我。"));
  }
  function talk() {
    const next = turn.current++ % (chat.length + 1);
    if (next < chat.length) return say(chat[next]);
    say("有位老朋友捎了东西来，我就替你签收了。");
    send(({ supply:"lab", design:"gallery", theme:"cinema", tune:"music", buddy:"legend" } as const)[item.slot]);
  }

  return <Modal title="M 先生的杂货铺" onClose={onClose}>
    <section className="market">
      <header>
        <button className="keeper" aria-label="和 M 先生聊天" onClick={talk}>{merchant}</button>
        <div className="shop-name">
          <h2>M 先生的杂货铺</h2>
          <div role="status">{line}</div>
        </div>
        <div className="ask"><button onClick={talk}>聊两句</button><button onClick={suggest}>帮我挑</button></div>
        <strong aria-label={bag.gold+" 金币"}><PixelIcon name="coin"/>{bag.gold}</strong>
      </header>
      <div className="market-tabs" role="group" aria-label="商品分类">
        {(Object.keys(tabs) as Tab[]).map(t => <button key={t} aria-pressed={tab === t} onClick={() => switchTab(t)}>
          {tabs[t]}<small>{list(t).length}</small>
        </button>)}
      </div>
      <div className="counter">
        <div className="shelf" ref={shelf} role="group" aria-label="货架">
          {list(tab).map(w => <button key={w.id} aria-pressed={w === item}
            aria-label={w.title} onClick={() => select(w)}>
            <ItemArt item={w}/>
            {w.title}
            <small>{worn(w) ? "使用中" : has(w) && w.slot !== "supply" ? "已拥有" :
              <><PixelIcon name="coin" size={16}/>{w.cost}</>}</small>
            {w.slot === "supply" && has(w) && <i>×{bag.stock[w.id]}</i>}
          </button>)}
        </div>
        <article className="shop-detail">
          <div className="stage" key={item.id} data-slot={item.slot}>
            <ItemArt item={item.slot === "theme" ? item : theme}/>
            {item.slot === "design" || item.slot === "theme" ?
              <div className="badge-preview">
                {(item.slot === "theme" ? item : theme).colors.map((color,i) => {
                  const badge = item.slot === "design" ? item.id : bag.design;
                  return <span key={color} style={{background:color}}>
                    <PixelIcon name={i && badge === "trail" ? "library" : badge}/>
                  </span>;
                })}
              </div> :
              <button className="sample" aria-label={"端详" + item.title}
                onClick={() => send(item.slot === "tune" ? "music" : item.slot === "buddy" ? "arcade" :
                  item.id === "glass" ? "cinema" : item.id === "quill" ? "shelf" : item.id === "lamp" ? "legend" : "lab")}>
                <ItemArt item={item}/>
              </button>}
          </div>
          <div className="item-text">
            <h3>{item.title}
              {item.slot === "supply" && <small>持有 {bag.stock[item.id]}</small>}
              {item.slot === "tune" && <button onClick={() => {
                if (!isCardSfxEnabled()) return say("现在是静音。打开顶部音效，就能试听啦。");
                playChime("win", item.notes);
              }}>♫ 试听</button>}
            </h3>
            <small>{effects[item.slot]}</small>
            <p>{item.info}</p>
          </div>
          <div className="trade">
            <button className="button primary" disabled={worn(item) || short > 0} onClick={buy}>
              {worn(item) ? "使用中" : !price ? "换上" : short > 0 ? "还差 "+short+" 金币" :
                <><PixelIcon name="coin" size={20}/>{price}　{item.slot === "supply" ? "购买一件" : "永久解锁并换上"}</>}
            </button>
            <BackButton to="游戏" onClick={onClose} />
          </div>
        </article>
      </div>
    </section>
  </Modal>;
}

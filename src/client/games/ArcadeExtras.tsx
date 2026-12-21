import { useEffect, useState } from "react";
import { playChime } from "../audio/cardSounds";
import { Shop } from "./Shop";
import { supplies } from "./wares";
import { PixelIcon } from "../components/PixelIcon";
import { changeBag, useBag, type Supply } from "./satchel";

export function Find({ spot }: { spot: string }) {
  const bag = useBag();
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (!opened) return;
    const t = window.setTimeout(() => setOpened(false), 2400);
    return () => window.clearTimeout(t);
  }, [opened]);
  if (opened) return <span className={"find found-" + spot} role="status">
    <PixelIcon name="coin" /> +5 <small>游艺厅</small>
  </span>;
  if (bag.found.includes(spot)) return null;
  return <button className={"find found-" + spot} aria-label="拾取" onClick={() => {
    if (changeBag({ find: spot })) { playChime("quest"); setOpened(true); }
  }}><img src="/archive-chest.svg" alt="" /></button>;
}

export function Pocket() {
  const bag = useBag();
  const [open, show] = useState(false);
  return <>
    <button className="pocket" aria-label={"商店，余额 " + bag.gold + " 金币"} onClick={() => show(true)}>
      <PixelIcon name="stall" size={25}/>商店
      <strong><PixelIcon name="coin" size={21}/>{bag.gold}</strong>
    </button>
    {open && <Shop onClose={() => show(false)}/>}
  </>;
}

export function Tools({ onUse, busy, guided, errors }: {
  onUse: (item: Supply) => void; busy: boolean; guided: boolean; errors: number;
}) {
  const { stock } = useBag();
  return <span className="round-tools" role="group" aria-label="背包">
    {supplies.map(item => <button key={item.id} disabled={busy || guided || !stock[item.id] || (item.id === "quill" && !errors)}
      aria-label={"使用" + item.title + "，剩余 " + stock[item.id]} title={item.title + " · " + item.info}
      onClick={() => {
        if (changeBag({use: item.id})) {
          onUse(item.id);
          if (item.id !== "magnet") playChime("quest");
        }
      }}>
      <PixelIcon name={item.id} size={22}/><span>{item.title}</span>×{stock[item.id]}
    </button>)}
  </span>;
}

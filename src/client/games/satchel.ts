import { useSyncExternalStore } from "react";

import { supplies, wares, type InSlot, type Slot } from "./wares";
import { isAddress, sender } from "../secrets/letters";
import { readFeats, recordFinish, withBestScores, type Feat, type Finish } from "./achievements";
export type Supply = InSlot<"supply">["id"];
type Permanent = Exclude<Slot, "supply">;
type Gear = { [K in Permanent]: InSlot<K>["id"] };
export type Satchel = Gear & {
  gold: number; found: string[]; owned: Gear[Permanent][]; mail: number[]; feats: Feat[];
  stock: Record<Supply, number>;
};
export const initial: Satchel = {
  gold: 0, found: [], mail: [], feats: [], owned: ["trail"], design: "trail", theme: "sky", buddy: "solo", tune: "classic",
  stock: { lamp: 0, glass: 0, quill: 0, magnet: 0 },
};
type Move = { find: string } | { receive: number } | { award: number; finish?: Finish } | { equip: Gear[Permanent] } | { buy: Supply } | { use: Supply };

export function payout(length: number, errors: number) {
  const base = Math.min(length, 6);
  const bonus = errors === 0 ? 2 : 0;
  return { base, bonus, total: base + bonus };
}

export function updateBag(bag: Satchel, action: Move): Satchel {
  if ("receive" in action) {
    const code = action.receive;
    if (!isAddress(code) || bag.mail.some(n => sender(n) === sender(code))) return bag;
    return { ...bag, gold: Math.min(Number.MAX_SAFE_INTEGER, bag.gold + 1), mail: [...bag.mail, code] };
  }
  if ("find" in action) {
    if (bag.found.includes(action.find)) return bag;
    return { ...bag, gold: bag.gold + 5, found: [...bag.found, action.find] };
  }
  if ("equip" in action) {
    const item = wares.find(d => d.id === action.equip);
    if (!item || item.slot === "supply" || bag[item.slot] === item.id) return bag;
    const owned = !item.cost || bag.owned.includes(item.id);
    if (!owned && bag.gold < item.cost) return bag;
    const next = { ...bag, [item.slot]: item.id };
    return owned ? next : { ...next, gold: bag.gold - item.cost, owned: [...bag.owned, item.id] };
  }
  if ("award" in action) {
    return Number.isSafeInteger(action.award) && action.award > 0 && Number.isSafeInteger(bag.gold + action.award)
      ? { ...bag, gold: bag.gold + action.award, feats: action.finish ? recordFinish(bag.feats, action.finish) : bag.feats } : bag;
  }
  const buy = "buy" in action;
  const item = supplies.find(s => s.id === (buy ? action.buy : action.use));
  if (!item) return bag;
  const count = bag.stock[item.id] + (buy ? 1 : -1);
  const gold = bag.gold - (buy ? item.cost : 0);
  if (count < 0 || !Number.isSafeInteger(count) || gold < 0) return bag;
  return { ...bag, gold, stock: { ...bag.stock, [item.id]: count } };
}

const key = "arcana.arcade.v1";
export function parseBag(raw: string | null): Satchel {
  try {
    const s = JSON.parse(raw ?? "null");
    if (s && Number.isSafeInteger(s.gold) && s.gold >= 0 && Array.isArray(s.found) &&
      Array.isArray(s.owned) && s.owned.includes(s.design) && wares.some(d => d.slot === "design" && d.id === s.design)) {
      const stock = { ...initial.stock };
      for (const { id } of supplies) {
        const n = s.stock?.[id];
        if (Number.isSafeInteger(n) && n >= 0) stock[id] = n;
      }
      const mail: number[] = [];
      if (Array.isArray(s.mail)) for (const code of s.mail) {
        if (isAddress(code) && !mail.some(n => sender(n) === sender(code))) mail.push(code);
      }
      const result = { ...initial, gold:s.gold, found:s.found, owned:s.owned, stock, mail, feats:readFeats(s.feats) };
      for (const slot of ["design","theme","buddy","tune"] as const) {
        const item = wares.find(w => w.slot === slot && w.id === s[slot]);
        if (item && (!item.cost || s.owned.includes(item.id))) Object.assign(result, { [slot]:item.id });
      }
      return result;
    }
  } catch { /* Ignore malformed snapshots. */ }
  return initial;
}
function load() {
  let saved = initial;
  try {
    saved = parseBag(localStorage.getItem(key));
    return withBestScores(saved, localStorage);
  } catch { return saved; }
}
let bag = load();
const subscribers = new Set<() => void>();
function subscribe(notify: () => void) {
  subscribers.add(notify);
  return () => { subscribers.delete(notify); };
}
if (typeof window !== "undefined") window.addEventListener("storage", event => {
  if (event.key === key || event.key === null) {
    bag = load();
    subscribers.forEach(notify => notify());
  }
});
export const useBag = () => useSyncExternalStore(subscribe, () => bag);
export function changeBag(action: Move) {
  const next = updateBag(bag, action);
  if (next === bag) return false;
  bag = next;
  try { localStorage.setItem(key, JSON.stringify(bag)); } catch { /* Session only. */ }
  subscribers.forEach(notify => notify());
  return true;
}

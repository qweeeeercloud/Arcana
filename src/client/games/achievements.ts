import type { ComponentProps } from "react";
import type { PixelIcon } from "../components/PixelIcon";
import { letters, sender } from "../secrets/letters";
import type { Satchel } from "./satchel";

const feats = [
  "match", "perfect", "pairs3", "pairs4", "pairs6", "retry", "unassisted6",
  "forward", "back", "blind", "backBlind", "flawless", "unassistedBack",
] as const;
export type Feat = typeof feats[number];
export type Finish = { key: string; score: number; assisted?: boolean; retry?: boolean };

export function readFeats(raw: unknown): Feat[] {
  return Array.isArray(raw) ? feats.filter(id => raw.includes(id)) : [];
}

// Best scores record the board and result, but never whether a tool was used.
export function recordFinish(previous: Feat[], { key, score, assisted, retry }: Finish): Feat[] {
  if (!Number.isSafeInteger(score) || score < 0) return previous;
  const progress = new Set(previous);
  const match = /^match\.([2-6])$/.exec(key);
  const path = /^corridor\..+\.(\d+)(\.back)?(\.blind)?$/.exec(key);
  if (match && score >= Number(match[1])) {
    const size = Number(match[1]);
    progress.add("match");
    if (size === 3 || size === 4 || size === 6) progress.add(`pairs${size}`);
    if (score === size) progress.add("perfect");
    if (retry) progress.add("retry");
    if (assisted === false && size === 6 && score === 6) progress.add("unassisted6");
  } else if (path && Number(path[1]) >= 2) {
    const [, , back, blind] = path;
    progress.add(back ? (blind ? "backBlind" : "back") : (blind ? "blind" : "forward"));
    if (!score) progress.add("flawless");
    if (assisted === false && back && blind && !score) progress.add("unassistedBack");
  }
  return progress.size === previous.length ? previous : readFeats([...progress]);
}

export function withBestScores(bag: Satchel, storage: Pick<Storage, "length" | "key" | "getItem">) {
  let progress = bag.feats;
  const prefix = "arcana.best.";
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(prefix)) continue;
    const raw = storage.getItem(key);
    if (raw && /^\d+$/.test(raw)) {
      progress = recordFinish(progress, {key:key.slice(prefix.length), score:Number(raw)});
    }
  }
  return progress === bag.feats ? bag : {...bag, feats:progress};
}

export type Category = "镜像配对" | "时序回廊" | "彩蛋";
type Icon = ComponentProps<typeof PixelIcon>["name"];
type Prize = { title: string; detail: string; icon: Icon; code?: number };
export type Entry = { group: Category; prize: Prize | null };
const finds: [string, Icon, string, string][] = [
  ["sky", "moon", "暮色拾金", "打开夜幕下的宝箱"],
  ["books", "library", "书页之间", "找到书阁里的宝箱"],
  ["lab", "potion", "炼金术士", "发现实验室的秘密"],
  ["dorm", "lamp", "枕边奇遇", "发现寝室的秘密"],
  ["classroom", "quill", "课间十分钟", "发现教室的秘密"],
  ["airmail", "mail", "风的邮戳", "接住飞艇的来信"],
  ["constellation", "favorites", "点星人", "连起旅人座"],
  ["kitten", "paw", "多一串脚印", "和橘猫结伴同行"],
];

// Only earned items carry any identifying content into the interface.
export function achievements(bag: Satchel): Entry[] {
  const has = (...ids: Feat[]) => ids.some(id => bag.feats.includes(id));
  const all = (...ids: Feat[]) => ids.every(id => bag.feats.includes(id));
  const entries: Entry[] = [];
  function add(group: Category, earned: boolean, icon: Icon, title: string, detail: string) {
    entries.push({ group, prize: earned ? { icon, title, detail } : null });
  }
  add("镜像配对", has("match"), "decks", "初见成双", "首次完成镜像配对");
  add("镜像配对", has("perfect"), "gem", "心有灵犀", "以零失误完成配对");
  add("镜像配对", has("pairs6"), "cup", "六面镜", "一局配齐六对卡牌");
  add("镜像配对", has("retry"), "sprout", "再看一眼", "完成一次错配重练");
  add("镜像配对", all("pairs3","pairs4","pairs6"), "games", "三重镜域", "分别完成三、四、六对");
  add("镜像配对", has("unassisted6"), "favorites", "过目不忘", "不用道具，六对全对");
  add("时序回廊", has("forward","back","blind","backBlind"), "flag", "走到尽头", "首次走完时序回廊");
  add("时序回廊", has("flawless"), "trail", "一步不差", "以零失误走完全程");
  add("时序回廊", has("back","backBlind"), "glass", "循迹而归", "倒着走完一条路线");
  add("时序回廊", has("blind","backBlind"), "moon", "心中有路", "隐藏地点后走完全程");
  add("时序回廊", all("forward","back","blind","backBlind"), "palace", "四通八达", "走遍方向与难度的四种组合");
  add("时序回廊", has("unassistedBack"), "cup", "闭眼归途", "隐藏地点，倒走零失误且不用道具");
  for (const [id,icon,title,detail] of finds) add("彩蛋", bag.found.includes(id), icon, title, detail);
  const saved = new Map(bag.mail.map(n => [sender(n), n]));
  letters.forEach(([,title], i) => {
    const code = saved.get(i);
    entries.push({group:"彩蛋", prize:code ? { icon:"mail", title, detail:"重温来信", code } : null});
  });
  return entries;
}

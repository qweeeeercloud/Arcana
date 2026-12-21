import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ArrowRight, Check, Play, RotateCcw, Star, Trophy, X } from "lucide-react";
import type { StateSnapshot } from "../../server/storage/store";
import { playCardSfx, playChime } from "../audio/cardSounds";
import { advanceEcho, chooseEcho, firstLength, lastLength, newEcho, watchEcho } from "./echoRound";
import "./echo-trail.css";

const places = [["lab", "实验室"], ["dorm", "寝室"], ["classroom", "教室"], ["library", "藏书阁"]];
const recordKey = "arcana.best.echo";

function readRecord() {
  try {
    const n = Number(localStorage.getItem(recordKey));
    if (Number.isInteger(n) && n >= firstLength && n <= lastLength) return n;
  } catch { /* The session can run without browser storage. */ }
  return 0;
}

export function EchoTrail({ state, onWin }: { state: StateSnapshot; onWin?: () => void }) {
  const [round, setRound] = useState(() => newEcho());
  const [best, setBest] = useState(readRecord);
  const completed = useRef<number[]>(null);
  const { phase, cursor, size, trail, wrong } = round;
  const names = places.map(([id, fallback]) => state.palace.spaces.find(s => s.id === id)?.name || fallback);
  const watching = phase === "watch";
  const playing = phase === "recall";
  const passed = phase === "passed" || phase === "won";
  const target = names[trail[cursor]];

  function choose(place: number) {
    const next = chooseEcho(round, place);
    if (next === round) return;
    setRound(next);
    if (next.phase === "won" && completed.current !== trail) {
      completed.current = trail;
      onWin?.();
    }
  }
  const chooseByKey = useEffectEvent(choose);

  useEffect(() => {
    if (phase === "watch") {
      playCardSfx("touch");
      const timer = window.setTimeout(() => setRound(advanceEcho), 900);
      return () => window.clearTimeout(timer);
    }
    if (phase === "recall") playCardSfx(cursor ? "drop" : "lift");
    if (phase === "miss") playCardSfx("lift");
    if (phase === "passed" || phase === "won") {
      playChime(phase === "won" ? "win" : "quest");
      const record = Math.max(size, readRecord());
      setBest(old => Math.max(old, record));
      try { localStorage.setItem(recordKey, String(record)); } catch { /* Session record only. */ }
    }
  }, [phase, cursor, size]);

  useEffect(() => {
    if (!playing) return;
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || !/^[1-4]$/.test(e.key)) return;
      if (document.querySelector("dialog[open]") ||
        (e.target instanceof Element && e.target.closest("input,textarea,select,[contenteditable]"))) return;
      e.preventDefault();
      chooseByKey(Number(e.key) - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing]);

  const action = { ready: "开始演示", watch: "演示中", recall: "重看一遍", miss: "再试一次", passed: "下一关", won: "再来一局" }[phase];
  const ActionIcon = phase === "passed" ? ArrowRight : phase === "ready" || watching ? Play : RotateCcw;
  const message = {
    ready: "记住星星落下的顺序，再点亮相同的地点。",
    watch: `看星轨 · 第 ${cursor + 1} 站，${target}`,
    recall: `轮到你了 · 第 ${cursor + 1} 站，点击地点或按 1–4 键`,
    miss: `第 ${cursor + 1} 站应是${target}，再走一遍这条星轨。`,
    passed: `${size} 站全部点亮！下一关会在终点再加一站。`,
    won: `星轨完整了！你一口气记住了 ${size} 站。`,
  }[phase];

  return <section className="echo-trail" aria-label="星轨回响" data-phase={phase}>
    <div className="echo-toolbar">
      <span>第 {size - firstLength + 1} / {lastLength - firstLength + 1} 关</span>
      <span><Trophy size={19} /> 最长 {best || "—"} 站</span>
      <button className="button primary echo-action" disabled={watching}
        onClick={() => setRound(watchEcho(phase === "won" ? newEcho() : round))}>
        <ActionIcon size={16} />{action}
      </button>
    </div>
    <div className="echo-message" role="status" aria-atomic="true">{message}</div>
    <div className="echo-places">
      {places.map(([id], i) => {
        const lit = watching && i === trail[cursor];
        const hit = passed || (playing && cursor > 0 && i === trail[cursor - 1]);
        return <button key={id} className="echo-place" data-place={i + 1} data-lit={lit}
          data-hit={hit} data-wrong={wrong === i} aria-keyshortcuts={String(i + 1)} disabled={!playing}
          onClick={() => choose(i)}>
          <img src={`/art/pixel/${id}.webp`} alt="" draggable={false} />
          {lit && <Star className="echo-signal" fill="#ffdc45" />}
          {hit && <Check className="echo-signal" />}
          {wrong === i && <X className="echo-signal" />}
          <span><kbd>{i + 1}</kbd>{names[i]}</span>
        </button>;
      })}
    </div>
    <ol className="echo-track" aria-label="星轨进度">
      {trail.slice(0, size).map((place, index) => {
        const visible = index < cursor || (watching && index === cursor);
        return <li key={index} data-filled={visible} aria-current={index === cursor ? "step" : undefined}
          aria-label={`第 ${index + 1} 站，${visible ? names[place] : "待点亮"}`}>
          {visible ? place + 1 : <Star size={16} />}
        </li>;
      })}
    </ol>
  </section>;
}

import { useState } from "react";
import { playChime } from "../audio/cardSounds";
import { PixelIcon } from "../components/PixelIcon";
import { usePost } from "./PostOffice";
import type { Route } from "./letters";
import "./detours.css";

export function SkyWhale({ night }: { night: boolean }) {
  const send = usePost();
  const [breath, puff] = useState(false);
  return <button className="detour cloud-whale" aria-label={breath ? "接住水花" : "云鲸"}
    onClick={() => {
      if (breath) send(night ? "sky" : "cinema");
      else playChime("win", [294,392,494,587,784]);
      puff(!breath);
    }}>
    <svg viewBox="0 0 44 25" shapeRendering="crispEdges" aria-hidden="true" fill="#608ac7">
      <g className="flukes">
        <path d="M31 14h3v-3h-2V9h-2V6h4v1h3v2h1V6h2V4h4v5h-2v2h-2v1h-3v3h-2v2h-4Z"/>
        <path fill="#92b6eb" d="M30 6h4v1h3v3h-3V9h-2V8h-2Zm8 2h2V6h3v2h-2v2h-3Z"/>
        <path fill="#dbeeff" d="M30 6h4v1h-4Zm10-2h4v1h-4Z"/>
      </g>
      <path d="M1 12h2V9h3V7h4V5h11v1h4v2h3v3h2v2h3v3h-2v2h-4v2h-5v1H9v-1H5v-2H3v-2H1Z"/>
      <path fill="#76a9e8" d="M1 12h2V9h3V7h4V5h11v1h3v2h3v3h2v3h-6v2H8v-1H1Z"/>
      <path fill="#a5dcf7" d="M1 12h2V9h3V7h4V5h11v1h3v2H13v1H8v2H5v2H1Z"/>
      <path fill="#fff7d8" d="M6 7h4V5h10v1h-9v2H6Z"/>
      <path fill="#c8e0fa" d="M3 15h9v1h10v-1h6v2h-3v2h-4v1H9v-1H6v-2H3Z"/>
      <path fill="#fff9eb" d="M3 15h10v1h5v2H8v-1H4Z"/>
      <path fill="#5076ad" d="M8 12h2v2H8Zm8 3h4v2h3v3h-4v-1h-2v-2h-1Z"/>
      <path fill="#ffe6a8" d="M21 9h1v2h2v1h-2v2h-1v-2h-2v-1h2Z"/>
    </svg>
    {breath && <span className="whale-spray"><PixelIcon name="mail" size={23}/></span>}
  </button>;
}

export function PaperPlane({ route }: { route: Route }) {
  const send = usePost();
  const [folded, fold] = useState(false);
  return <button className="detour paper-plane" aria-label={folded ? "拆开折纸" : "纸飞机"} onClick={() => {
    if (folded) send(route);
    else playChime("win", [988,784,523]);
    fold(!folded);
  }}>
    <svg viewBox="0 0 32 22" shapeRendering="crispEdges" aria-hidden="true">
      {folded ? <g className="folded-note">
        <path fill="#9b87a6" d="M3 4H29V20H3Z"/>
        <path fill="#ffedcd" d="M4 4H28V18H4Z"/>
        <path fill="#dbb28b" d="M4 4H28L16 14Z"/>
        <path fill="#fffdf0" d="M4 3H28L16 12Z"/>
        <path fill="#d8926c" d="M14 11H18V15H14Z"/>
      </g> : <g className="paper-wing">
        <path fill="#9286a5" d="M0 9L32 1L23 20L15 16L10 21V13Z"/>
        <path fill="#e3bc95" d="M0 8L32 0L22 19L11 13Z"/>
        <path fill="#fffdf2" d="M3 8L31 1L10 12Z"/>
        <path fill="#a3a3c6" d="M10 12L31 1L13 14L11 19Z"/>
        <path fill="#d5cee0" d="M11 13L30 2L13 14L11 18Z"/>
        <path fill="#fff3d7" d="M13 14L31 1L22 18Z"/>
        <path fill="#fffef9" d="M13 14L31 1L19 16Z"/>
      </g>}
    </svg>
  </button>;
}

function Blackboard() {
  const send = usePost();
  const [notes, write] = useState<number[]>([]);
  return <div className="chalk" aria-label="粉笔谱" role="group">
    {["哆", "咪", "嗦"].map((name, i) => <button key={name} aria-label={name} aria-pressed={notes.includes(i)}
      onClick={() => {
        playChime("win", [[523,659,784][i]]);
        const next = notes.concat(i).slice(-3);
        if (new Set(next).size === 3) {
          send(next[0] === 0 ? "music" : next[0] === 1 ? "arcade" : "lab");
          write([]);
        } else write(next);
      }}>
        <svg aria-hidden="true" width="14" height="18" viewBox="0 0 7 9" fill="currentColor" shapeRendering="crispEdges">
          <path d="M3 0h1v1h2v1h1v2H6V3H4v5H3v1H0V6h1V5h2Z"/>
        </svg>
      </button>)}
  </div>;
}

export function RoomSecret({ id }: { id: string }) {
  const send = usePost();
  const [charge, setCharge] = useState(0);
  if (id === "classroom") return <Blackboard/>;
  if (id === "dorm") return <PaperPlane route="shelf"/>;
  if (id !== "lab") return null;
  return <button className="detour prism" data-charge={charge} aria-label="摇晃试剂瓶"
    onClick={() => {
      if (charge === 2) send("lab");
      else playChime("win", charge ? [494,622,740] : [392,494,587]);
      setCharge((charge + 1) % 3);
    }}>
    {charge === 2 ? <PixelIcon name="gem" size={32}/> : <i/>}
  </button>;
}

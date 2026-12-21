import { useEffect, useState, type ReactNode } from "react";
import { playCardSfx, playChime } from "../audio/cardSounds";
import { changeBag, useBag } from "../games/satchel";
import { PixelIcon } from "./PixelIcon";
import { usePost } from "../secrets/PostOffice";
import "./little-scenes.css";

function useMoment() {
  const [message, set] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => set(""), 3500);
    return () => window.clearTimeout(timer);
  }, [message]);
  function discover(id: string, first: string, again: string) {
    const fresh = changeBag({ find: id });
    playChime(fresh ? "win" : "quest");
    set(fresh ? first + "　+5 金币" : again);
  }
  const note = message && <span className="scene-note" role="status">{message}</span>;
  return { note, discover };
}

export function Flight({ children }: { children: ReactNode }) {
  const send = usePost();
  const { found } = useBag();
  const [mail, setMail] = useState(false);
  const { note, discover } = useMoment();
  return <>
    <button className="flight" aria-label="飞艇" onClick={() => { setMail(true); playCardSfx("lift"); }}>
      {children}
    </button>
    {mail && <button className="post-drop" aria-label="拆开来信" onClick={() => {
      setMail(false);
      if (found.includes("airmail")) send("sky");
      else discover("airmail", "云上邮局寄来了一封信", "致旅人：云层之上，永远是晴天。");
    }}>
      <svg viewBox="0 0 24 18" shapeRendering="crispEdges" aria-hidden="true">
        <path fill="#23335b" d="M1 1h22v16H1Z"/>
        <path fill="#fffad5" d="M3 3h18v12H3Z"/>
        <path stroke="#bc743f" strokeWidth="2" d="M3 4l9 6 9-6" fill="none"/>
        <path fill="#d34646" d="M10 8h4v5h-4Z"/>
      </svg>
    </button>}
    {note}
  </>;
}

export function NightLights() {
  const send = usePost();
  const [lit, setLit] = useState<number[]>([]);
  const { note, discover } = useMoment();
  const complete = lit.length === 3;
  return <>
    <div className="night-lights">
      {complete && <svg viewBox="0 0 100 80" aria-hidden="true">
        <path fill="none" d="M0 80L50 0L100 80M25 40H75" stroke="#fff2a6" strokeWidth="2"/>
      </svg>}
      {[0, 1, 2].map(i => <button key={i} aria-label={"星星 " + (i + 1)} aria-pressed={lit.includes(i)}
        onClick={() => {
          if (complete) { setLit([]); return; }
          if (lit.includes(i)) return;
          setLit([...lit, i]);
          if (lit.length === 2) discover("constellation", "你连起了旅人座", "它每晚都在这里等你。");
          else playChime("quest");
        }}><PixelIcon name="favorites"/></button>)}
      {complete && <button className="polestar" aria-label="旅人座" onClick={() => send(lit[0] === 1 ? "sky" : "music")}>
        <PixelIcon name="gem"/>
      </button>}
    </div>
    {note}
  </>;
}

export function Sleeper() {
  const [taps, setTaps] = useState(0);
  const { note, discover } = useMoment();
  return <>
    <button className="sleeper" aria-label="窗边的小猫" onClick={() => {
      if (taps === 2) discover("kitten", "一只橘猫决定跟你去旅行", "它在梦里追着一只蝴蝶。");
      else playCardSfx("touch");
      setTaps((taps + 1) % 3);
    }}>
      {taps > 0 && <span key={taps}>{taps === 1 ? "唔…" : "喵？"}</span>}
    </button>
    {note}
  </>;
}

export function Companion() {
  const send = usePost();
  const bag = useBag();
  const [jump, setJump] = useState(false);
  if (!bag.found.includes("kitten")) return null;
  return <button className="bridge-cat" aria-label="同行的橘猫" aria-pressed={jump}
    onClick={() => { setJump(!jump); if (jump) send("legend"); else playChime("quest"); }}>
    <svg viewBox="0 0 32 28" shapeRendering="crispEdges" aria-hidden="true" fill="#975936">
      <path d="M4 2h2v2h3v2h6V4h2V2h2v8h1v4h-2v2h2v2h2v5h3v-2h2v-5h4v7h-2v2h-4v1H8v-2h1v-7H7v-1H5v-2H3V8h1Z"/>
      <path fill="#dd8240" d="M5 3h1v2h3v1h6V5h2V4h1v7h1v3h-3v2h3v2h2v6h4v-2h2v-6h3v6h-2v2h-3v1H10v-9H7v-1H5v-2H4V8h1Z"/>
      <path fill="#ffb559" d="M5 4h1v2h3v1h6V6h2v7h-2v2h-4v2H9v-2H6v-2H4V9h1Zm11 13h3v2h1v4h-2v-3h-2Z"/>
      <path fill="#ffe5a3" d="M4 3h1v5h4v1H5v3H3V8h1Zm23 13h3v2h-3Z"/>
      <path fill="#fff0c9" d="M6 13h3v-1h3v1h4v2h-2v5h-2v4h1v1H9v-2h1v-7H7v-1H6Zm9 10h2v2h-3v-1h1Z"/>
      <path fill="#bd622f" d="M9 7h2v2H9Zm4 0h1v2h-1Zm3 4h3v1h-3Zm1 10h3v1h-3Zm10-2h3v2h-3Z"/>
      <path fill="#583e48" d="M6 10h2v2H6Zm7 0h2v2h-2Zm-4 3h2v1H9Z"/>
    </svg>
  </button>;
}

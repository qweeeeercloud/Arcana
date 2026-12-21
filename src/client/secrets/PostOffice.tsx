import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { isCardSfxEnabled, playChime } from "../audio/cardSounds";
import { Modal } from "../components/Modal";
import { PixelIcon } from "../components/PixelIcon";
import { changeBag, useBag } from "../games/satchel";
import { addressFor, afterwords, drawLetter, isAddress, letters, parseAddress, sender, type Route } from "./letters";
import { melody, paintCity } from "./skyline";
import { Stamp } from "./Stamps";
import "./post.css";

const label = (code: number) => String(code).padStart(14, "0");
type Destination = Route | number | "saved";
type Delivery = { code: number; fresh: boolean };
const Dispatch = createContext<(to: Destination) => void>(() => {});
export const usePost = () => useContext(Dispatch);

export function PostOffice({ children }: { children: ReactNode }) {
  const { mail } = useBag();
  const [current, setCurrent] = useState<Delivery | "saved">();
  const close = () => setCurrent(undefined);
  useEffect(() => {
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);
  const send = useCallback((to: Destination) => {
    if (to === "saved") return setCurrent("saved");
    const code = typeof to === "number" ? to : drawLetter(to, mail);
    if (!isAddress(code)) return;
    const fresh = changeBag({ receive: code });
    playChime(fresh ? "win" : "quest");
    setCurrent({ code, fresh });
  }, [mail]);
  return <Dispatch.Provider value={send}>
    {children}
    {current && <Modal title="云上邮局" onClose={close}>
      <section className="airmail">
        <header><PixelIcon name="mail"/>云上邮局</header>
        {current === "saved" ? <Album mail={mail}/> :
          <Letter key={current.code} delivery={current} count={mail.length}/>}
      </section>
    </Modal>}
  </Dispatch.Provider>;
}

function Letter({ delivery: { code, fresh }, count }: { delivery: Delivery; count: number }) {
  const send = usePost();
  const [signed, sign] = useState(false);
  const [playing, play] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [source, title, story] = letters[sender(code)];
  const sound = isCardSfxEnabled();
  useLayoutEffect(() => {
    const el = canvas.current!;
    const cx = paintCity(el, code, signed);
    if (cx !== undefined) el.parentElement!.style.setProperty("--relic-x", cx / el.width * 100 + "%");
  }, [code, signed]);
  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => play(false), 1300);
    return () => window.clearTimeout(id);
  }, [playing]);
  return <>
    <button className="rain-city" aria-label="听听这座城" aria-pressed={playing} onClick={() => {
      if (!playing) { playChime("win", melody(code)); play(true); }
    }}>
      <canvas ref={canvas} width="280" height="150"/>
      <Stamp code={code}/>
      <span className="song-state">{playing ? sound ? "♫  ♪  ♫" : "音效已关" : "♫"}</span>
    </button>
    <article>
      <div className="postmark">
        <b>{fresh ? <>初遇 <PixelIcon name="coin" size={18}/> +1</> : "重逢"}</b>
        <span>№ {label(code)}</span>
      </div>
      <h2>{title}</h2>
      <p>{story}</p>
      <footer>
        <button className="post-link" onClick={() => send("saved")}><PixelIcon name="library" size={19}/>收信册 · {count}</button>
        <button className="seal" aria-expanded={signed} onClick={() => {
          if (!signed && !playing) playChime("win", melody(code).slice(-3));
          sign(!signed);
        }}>
          <Stamp code={code}/>{signed ? source : "查看落款"}
        </button>
      </footer>
    </article>
  </>;
}

function Album({ mail }: { mail: number[] }) {
  const send = usePost();
  const [value, setValue] = useState("");
  const [page, turn] = useState(0);
  const notes = afterwords(mail);
  const address = parseAddress(value);
  return <article className="post-album">
    <h2>收信册 <small>{mail.length} 位老朋友</small>
      {notes.length > 0 && <button className="wax" aria-label="M 先生的批注" aria-expanded={page > 0}
        onClick={() => { turn((page + 1) % (notes.length + 1)); playChime("quest"); }}>M</button>}
    </h2>
    {notes[page - 1] && <p className="m-note" aria-live="polite">{notes[page - 1]}　—— M</p>}
    <form onSubmit={e => { e.preventDefault(); if (address) send(address); }}>
      <input inputMode="numeric" placeholder="输入邮戳编号" aria-label="邮戳编号" value={value}
        onChange={e => setValue(e.target.value)} aria-invalid={!!value && !address}/>
      <button className="seal" disabled={!address}>寻访 →</button>
    </form>
    <div className="post-list">
      {mail.slice().reverse().map(code => <button key={code} onClick={() => send(code)}>
        <Stamp code={code}/>
        <span>{letters[sender(code)][1]}<small>{label(code)}</small></span>
      </button>)}
    </div>
  </article>;
}

export function Keepsake() {
  const send = usePost();
  const { mail } = useBag();
  const [taps, tap] = useState(0);
  return <button className="keepsake" aria-label={mail.length ? "收信册" : "档案箱"} onClick={() => {
    if (mail.length) send("saved");
    else if (taps === 2) send("legend");
    else { tap(taps + 1); playChime("quest"); }
  }}>
    <img src="/archive-chest.svg" alt="" width="74" height="74"/>
    {(mail.length > 0 || taps > 0) && <span style={{ bottom: 6 + taps * 8 }}><PixelIcon name="mail"/></span>}
  </button>;
}

export function LostLetter({ query }: { query: string }) {
  const send = usePost();
  const key = query.trim().toLowerCase();
  const index = letters.findIndex(([name]) => name.toLowerCase() === key);
  const code = parseAddress(key);
  if (index < 0 && !code && !["老朋友", "彩蛋", "m先生", "arcana"].includes(key)) return null;
  return <button className="post-link" onClick={() => send(index >= 0 ? addressFor(index) : code ?? "shelf")}>
    <PixelIcon name="mail"/> 有一封寄给你的信
  </button>;
}

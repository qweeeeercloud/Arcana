import { SceneArt } from "./SceneArt";
import { useEffect, useState } from "react";
import { playChime } from "../audio/cardSounds";
import { Find } from "../games/ArcadeExtras";
import { Companion, NightLights } from "./LittleScenes";
import { PaperPlane, SkyWhale } from "../secrets/Detours";
import { usePost } from "../secrets/PostOffice";
import type { Route } from "../secrets/letters";
import { libraryArt, palaceArt } from "../data/palaceArt";
import "../scene-life.css";

function Bird() {
  return <svg viewBox="0 0 22 14" shapeRendering="crispEdges" fill="#7a9ac8">
    <path d="M1 8h9V6h5V4h4v2h2v2h-4v2h-4v2H6v-2H1Z"/>
    <path fill="#fffeec" d="M6 8h5V7h4V5h3v2h-2v2h-4v2H7Z"/>
    <path fill="#f1a13b" d="M19 6h3v1h-3Z"/>
    <g className="wing"><path d="M3 0h5v2h3v2h2v2h2v4H9V8H7V6H5V3H3Z"/>
      <path fill="#fcffff" d="M5 1h2v2h3v2h2v2h2v2h-4V7H8V5H6V3H5Z"/></g>
  </svg>;
}

export function Skyline() {
  const send = usePost();
  const [twilight, setTwilight] = useState(false);
  const [visit, setVisit] = useState(false);
  useEffect(() => {
    if (!visit) return;
    const timer = window.setTimeout(() => setVisit(false), 7100);
    return () => window.clearTimeout(timer);
  }, [visit]);
  useEffect(() => {
    let keys = "";
    function type(e: KeyboardEvent) {
      if (e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || document.querySelector("dialog[open]") ||
        (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]"))) return;
      const arrows: Record<string,string> = { ArrowUp:"↑",ArrowDown:"↓",ArrowLeft:"←",ArrowRight:"→" };
      keys = (keys + (arrows[e.key] ?? e.key.toLowerCase())).slice(-10);
      if (keys.endsWith("arcana")) { setVisit(true); playChime("win"); keys = ""; }
      if (keys === "↑↑↓↓←→←→ba") { send("arcade"); keys = ""; }
    }
    window.addEventListener("keydown", type);
    return () => window.removeEventListener("keydown", type);
  }, [send]);
  return <>
    <img className="horizon-art" src={palaceArt} alt="" fetchPriority="high"/>
    <div className="weather" aria-hidden="true">
      <div className="afterglow"/>
      <div className="flock"><Bird/><Bird/><Bird/></div>
      <i className="cascade"/><i className="cascade"/><i className="cascade"/>
      {twilight && <><i className="starfield"/><i className="meteor"/></>}
      {visit && <div className="sky-visit"><Airship/></div>}
    </div>
    <button className="orb" aria-label="天光" aria-pressed={twilight} onClick={() => {
      setTwilight(!twilight); playChime("quest");
    }}/>
    {twilight && <><Find spot="sky"/><NightLights/></>}
    {!visit && <SkyWhale night={twilight}/>}
    <Companion/>
  </>;
}

export function RoomLife({ room }: { room: string }) {
  if (room === "math") return <span className="room-life ginkgo" aria-hidden="true"><i/><i/><i/><i/><i/></span>;
  if (room === "lab") return <span className="room-life brew" aria-hidden="true"><i/><i/><i/></span>;
  if (room === "dorm") return <span className="room-life doze" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span>;
  if (room === "classroom") return <span className="room-life motes" aria-hidden="true"><i/><i/><i/></span>;
  return null;
}

export function LibrarySky({ route }: { route: Route }) {
  return <div className="collection-sky"><div className="book-view">
    <SceneArt src={libraryArt} width={960}/>
    <span className="book-falls" aria-hidden="true"><i className="cascade"/><i className="cascade"/><i className="cascade"/></span>
    <span className="page-glow" aria-hidden="true"><i/><i/><i/></span>
    <Find spot="books"/>
    <PaperPlane key={route} route={route}/>
  </div></div>;
}

export function Airship() {
  return <svg className="airship" viewBox="0 0 96 52" shapeRendering="crispEdges" aria-hidden="true" fill="#23335b">
    <path d="M19 13h5v-3h5V7h6V5h11V3h19v2h7v2h6v3h5v3h4v4h3v8h-3v4h-4v2h-6v2h-7v2h-6v4h3v5h-3v3h-4v2H42v-2h-4v-4h-4v-4h4v-4h-7v-2h-5v-3h-4v-4h-7v3H8v-7h3v-5H7V9h8v2h4Z"/>
    <path fill="#ed7148" d="M21 15h5v-3h5V9h6V7h11V5h15v2h7v2h6v3h5v3h4v3h3v6h-3v3h-4v2h-5v2H32v-2h-5v-3h-4v-3h-5v-6h3Z"/>
    <path fill="#ffcb60" d="M25 16h4v-3h5v-3h6V8h5v5h-4v4h-2v7h2v6h-6v-2h-4v-4h-2v-4h-4Zm30-9h7v2h3v4h3v5h2v5h-2v5h-3v3h-6v-4h2V14h-2v-4h-4Z"/>
    <path fill="#fff3bb" d="M32 14h5v-3h9V9h7V7h9v2h7v2h6v2H44v2H32Zm14 2h5v2h-5Z"/>
    <path fill="#9b4139" d="M25 22h6v2h9v2h35v-2h9v2h-4v2h-6v2H32v-2h-4v-2h-3Z"/>
    <path fill="#5688de" d="M10 11h4v2h4v4h-4v-2h-4Zm2 12h6v1h-4v3h-4v-3h2Z"/>
    <path fill="#e1f7ff" d="M40 34h5v5h-5zm7 0h12v5H47zm14 0h2v5h-2Z"/>
    <path fill="#ce753f" d="M37 40h28v3h-4v3H43v-2h-4v-2h-2Z"/>
    <path fill="#ffde86" d="M39 40h22v2H39zm8 4h3v2h-3zm6 0h3v2h-3Z"/>
    <path d="M32 40h4v2h-4Z"/><g className="rotor"><path d="M30 34h2v15h-2Z"/><path fill="#f5b44b" d="M29 35h2v5h-2zm2 8h2v5h-2Z"/></g>
  </svg>;
}

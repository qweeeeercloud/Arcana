import { useEffect, useMemo, useRef, useState } from "react";
import { PixelIcon } from "../components/PixelIcon";
import { Detail } from "./Objects";
import { Stage } from "./Stage";
import { RoomSound } from "./sound";
import { hitStep,type MapAction,type Room,type Spot,type XY } from "./palaceData";
import { moveToTarget } from "../domain/moveToTarget";
import "./study.css";

function read<T>(name:string,init:T):T{
  try{return JSON.parse(localStorage.getItem("arcana.study."+name)??"null")??init;}catch{return init;}
}
function save(name:string,data:unknown){
  try{localStorage.setItem("arcana.study."+name,JSON.stringify(data));}catch{/* file: may only allow session changes */}
}
type Positions=Record<string,Record<string,XY>>;
type Panel="index"|"card"|"";
type Move=(from:string,to:string)=>Promise<void>;
const blank={id:"",time:0,count:0};

function RoomTabs({rooms,active,go,move}:{rooms:Room[];active:string;go:(id:string)=>void;move:Move}){
  const gesture=useRef<{pointer:number;x:number;y:number;drag:boolean}|null>(null);
  const [placing,place]=useState("");
  const [pending,lock]=useState(false);
  async function drop(from:string,to?:string){
    place("");
    if(!to||from===to||pending)return;
    lock(true);
    try{await move(from,to);}finally{lock(false);}
  }
  return <nav className="pc-tabs" aria-label="切换场景" aria-busy={pending}>
    {rooms.map((r,index)=><button key={r.id} aria-pressed={r.id===active} data-room={r.id}
      data-target={placing===r.id||undefined} title="拖动排序 · Alt + 左右键移动"
      onPointerDown={e=>{
        if(!e.isPrimary||e.button!==0)return;
        gesture.current={pointer:e.pointerId,x:e.clientX,y:e.clientY,drag:false};
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e=>{
        const g=gesture.current,el=e.currentTarget;
        if(!g||e.pointerId!==g.pointer||!el.hasPointerCapture(e.pointerId)||rooms.length<2||pending)return;
        const dx=e.clientX-g.x;
        if(!g.drag&&Math.hypot(dx,e.clientY-g.y)<6)return;
        g.drag=true;
        el.style.transform="translateX("+dx+"px)";
        el.classList.add("pc-moving");
        const dest=Array.from(el.parentElement!.children).find(other=>{
          const rect=other.getBoundingClientRect();
          return other!==el && e.clientX>=rect.left && e.clientX<=rect.right && e.clientY>=rect.top-24 && e.clientY<=rect.bottom+24;
        });
        place(dest?.getAttribute("data-room")??"");
      }}
      onPointerUp={e=>{
        const g=gesture.current;
        if(!g||g.pointer!==e.pointerId)return;
        gesture.current=null;
        if(g.drag)void drop(r.id,placing);
        else go(r.id);
      }}
      onLostPointerCapture={e=>{gesture.current=null;e.currentTarget.style.transform="";e.currentTarget.classList.remove("pc-moving");place("");}}
      onClick={e=>{if(e.detail===0)go(r.id);}}
      onKeyDown={e=>{
        if(!e.altKey||!["ArrowLeft","ArrowRight"].includes(e.key))return;
        e.preventDefault();
        void drop(r.id,rooms[index+(e.key==="ArrowLeft"?-1:1)]?.id);
      }}>
      <PixelIcon name={r.id==="lab"?"potion":r.id==="dorm"?"moon":r.id==="classroom"?"quill":r.id==="math"?"library":"palace"} size={22}/>{r.name}
    </button>)}
  </nav>;
}

export default function Study({rooms:available,start,exit,still=false,initialMute=false,onMove,onFind}:{
  rooms:Room[];start?:string;exit?:()=>void;still?:boolean;initialMute?:boolean;onMove?:Move;
  onFind?:(id:string)=>void;
}) {
  const modal=useRef<HTMLDialogElement>(null);
  const [preview,trial]=useState(()=>read("preview",true));
  const [order,sort]=useState<string[]>(()=>onMove?[]:read("order",[]));
  const rooms=useMemo(()=>{
    const list=available.map(r=>({...r,spots:r.spots.filter(s=>s.card && (preview||!s.preview))}));
    const rank=(r:Room)=>order.includes(r.id)?order.indexOf(r.id):order.length;
    return order.length?list.sort((a,b)=>rank(a)-rank(b)):list;
  },[available,preview,order]);
  const [roomId,change]=useState(()=>rooms.find(r=>r.id===start)?.id??rooms.find(r=>r.id==="lab")?.id??rooms[0].id);
  const [panel,panelTo]=useState<Panel>(""),[picked,pick]=useState<string|MapAction>(""),[last,step]=useState(blank);
  const [weather,sky]=useState(0),[light,hour]=useState(1);
  const [positions]=useState<Positions>(()=>read("positions",{}));
  const [known,remember]=useState<string[]>(()=>read("known",[]));
  const [gold,gild]=useState<string[]>(()=>read("gold",[]));
  const [reduced,setReduced]=useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches);
  const paused=still||reduced;
  const [filter,search]=useState(""),[notice,say]=useState("");
  const [sound]=useState(()=>new RoomSound());
  const [muted,mute]=useState(()=>initialMute||read("mute",false));
  const timer=useRef(0);
  const source=rooms.find(r=>r.id===roomId)??rooms[0];
  const room=useMemo(()=>({...source,spots:source.spots.map(p=>{
    const pos=positions[source.id]?.[p.id];
    if(!pos)return p;
    const moved=Math.abs(pos.x-p.x)>p.w/2||Math.abs(pos.y-p.y)>p.h/2;
    return {...p,...pos,gesture:moved?"book" as const:p.gesture};
  })}),[source,positions]);
  const selected=room.spots.find(p=>p.id===picked);
  const entries=rooms.flatMap(r=>r.spots.filter(p=>p.card).map(p=>({room:r,point:p})));
  function message(s:string){clearTimeout(timer.current);say(s);timer.current=window.setTimeout(()=>say(""),1850);}
  function toggle(p:Panel){
    panelTo(panel===p?"":p);pick("");search("");
  }
  function reset(){
    panelTo("");pick("");search("");step(blank);say("");
  }
  function go(id:string){
    reset();change(id);
    if(exit)history.replaceState(history.state,"","#study/"+encodeURIComponent(id));
  }
  function escape(){
    if(panel||picked)reset();
    else exit?.();
  }
  function toggleSound(on:boolean){mute(on);sound.mute(on);save("mute",on);}
  async function move(from:string,to:string){
    try{
      if(onMove)await onMove(from,to);
      else{
        const next=moveToTarget(rooms.map(r=>r.id),from,to);
        sort(next);save("order",next);
      }
      sound.tap("wood");
    }catch(e){message(e instanceof Error?e.message:"顺序保存失败，请重试");}
  }
  function mark(p:Spot){
    const id=p.card?.id;
    if(id&&!known.includes(id))remember([...known,id]);
  }
  function show(p:Spot){
    mark(p);pick(p.id);panelTo("card");sound.tap("paper");
  }
  function poke(p:Spot){
    const seq=hitStep(last,p.id,performance.now());
    step(seq);mark(p);panelTo("");
    sound.tap(p.soundType,seq.count);
    if(p.gesture==="cat"&&seq.count===3)onFind?.("kitten");
    if(p.card&&seq.count===5&&!gold.includes(p.card.id))gild([...gold,p.card.id]);
    pick(p.id);
  }
  useEffect(()=>{
    const d=modal.current!,previous=document.activeElement as HTMLElement|null;
    const overflow=document.body.style.overflow;
    d.showModal();document.body.style.overflow="hidden";
    const m=matchMedia("(prefers-reduced-motion: reduce)");
    const reduce=()=>setReduced(m.matches);
    m.addEventListener("change",reduce);
    return ()=>{
      m.removeEventListener("change",reduce);clearTimeout(timer.current);
      sound.destroy();window.speechSynthesis?.cancel();
      d.close();document.body.style.overflow=overflow;previous?.focus();
    };
  },[sound]);
  // 展开详卡后原按钮已卸载，焦点可能在 body。连续 Esc 时浏览器的第二次 cancel 可能不可取消。
  useEffect(()=>{
    const back=(e:KeyboardEvent)=>{
      if(e.key!=="Escape"||!modal.current?.open)return;
      e.preventDefault();e.stopPropagation();
      if(!e.repeat)escape();
    };
    window.addEventListener("keydown",back,true);
    return ()=>window.removeEventListener("keydown",back,true);
  },[panel,picked,exit]);
  useEffect(()=>{sound.mute(muted);},[muted,sound]);
  useEffect(()=>save("known",known),[known]);
  useEffect(()=>save("gold",gold),[gold]);
  const deskItems=rooms.flatMap(r=>(r.interactions??[]).filter(a=>a.kind!=="focus"&&
    [r.name,a.label,a.term,a.meaning,a.hint].join(" ").toLowerCase().includes(filter.trim().toLowerCase()))
    .map(action=>({room:r,action})));
  const visible=entries.filter(({point:p,room:r})=>[p.card!.title,p.card!.meaning,r.name,p.label,p.locus].join(" ").toLowerCase().includes(filter.trim().toLowerCase()));
  return <dialog ref={modal} data-light={light} data-sky={weather} aria-label="记忆殿堂"
    className={"pc-room"+(paused?" paused":"")}
    onCancel={e=>{e.preventDefault();escape();}}
    onPointerDownCapture={e=>{
      sound.wake();
      if(typeof picked!=="string"&&!(e.target as Element).closest(".pc-scope,.md-sheet"))reset();
    }}>
    <div className="pc-shell">
      <div className="pc-top">
        <div className="pc-brand">
          {exit&&<button className="pc-btn" onClick={exit} aria-label="返回记忆殿堂">← <span>返回</span></button>}
          {!exit&&<PixelIcon name="palace" size={32}/>}
          <b>Arcana</b>
        </div>
        <RoomTabs rooms={rooms} active={source.id} go={go} move={move}/>
        <div className="pc-tools">
          <button className="pc-btn" aria-pressed={muted} aria-label={muted?"取消静音":"总静音"} title={muted?"取消静音":"总静音"} onClick={()=>toggleSound(!muted)}>
            <svg width="22" height="22" viewBox="0 0 18 18" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
              <path d="M1 6h4V4h2V2h2v14H7v-2H5v-2H1z"/>
              <path d={muted?"M11 6h2v2h2V6h2v2h-2v2h2v2h-2v-2h-2v2h-2v-2h2V8h-2z":"M11 6h2v6h-2zM13 3h2v2h2v8h-2v2h-2v-2h2V5h-2z"}/>
            </svg>
          </button>
          <button className="pc-btn strong" onClick={()=>toggle("index")}><PixelIcon name="library" size={21}/>图鉴</button>
        </div>
      </div>
      <Stage key={source.id+":"+preview} {...{room,light,weather,paused,last,sound,onFind}}
        selected={panel==="card"?undefined:selected}
        interaction={typeof picked==="string"?undefined:picked} interact={action=>{reset();pick(action);}}
        changeSky={()=>{sky(v=>(v+1)%4);sound.tap("glass");}}
        changeLight={()=>{hour(v=>(v+1)%3);sound.tap("brass");}}
        press={poke} notice={message} details={show} close={reset}/>
      {panel&&
        <aside className={"pc-panel pc-side "+panel} aria-label={{index:"图鉴目录",card:"知识详卡"}[panel]}>
          <div className="pc-row">
            {panel==="card"?<button onClick={()=>toggle("index")}>← 图鉴</button>:
              <strong>图鉴目录</strong>}
            <button aria-label="关闭面板" onClick={reset}>×</button>
          </div>
          {panel==="card"&&selected?.card&&<Detail key={selected.id} spot={selected} test={false} gold={gold.includes(selected.card.id)} sound={sound} message={message}/>}
          {panel==="index"&&<>
            <input aria-label="搜索图鉴" placeholder="搜词条、物件或房间" value={filter} onChange={e=>search(e.target.value)}/>
            <small>已查看 {entries.filter(e=>known.includes(e.point.card!.id)).length} / {entries.length}　·　金色 {entries.filter(e=>gold.includes(e.point.card!.id)).length} / {entries.length}</small>
            {deskItems.map(({room:r,action:a})=>
              <button key={r.id+a.label} className="pc-index" onClick={()=>{go(r.id);pick(a);}}>
                <span>⚙</span><span><strong>{a.term}</strong><small>{r.name}　·　{a.label}</small></span>→
              </button>)}
            {visible.map(({room:r,point:p})=>
              <button key={r.id+p.id} className="pc-index" onClick={()=>{go(r.id);show(p);}}>
                <span>{gold.includes(p.card!.id)?"✦":known.includes(p.card!.id)?"◆":"◇"}</span>
                <span><strong>{p.card!.title}</strong><small>{r.name}　·　{p.locus??p.label}{p.preview?"　·　试放":""}</small></span>→
              </button>)}
            {!visible.length&&!deskItems.length&&<p>{entries.length?"没有匹配的词条":"还没有放入知识。"}</p>}
            {available.some(r=>r.spots.some(s=>s.preview))&&<button className="pc-btn" onClick={()=>{
              trial(!preview);save("preview",!preview);search("");
            }}>{preview?"收起试放词卡":"显示试放词卡"}</button>}
          </>}
        </aside>}
      {notice&&<div role="status" className="pc-toast">{notice}</div>}
    </div>
  </dialog>;
}

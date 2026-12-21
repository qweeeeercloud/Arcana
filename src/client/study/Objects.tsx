import { useEffect, useRef, useState, type PointerEvent as Pointer } from "react";
import { PixelIcon } from "../components/PixelIcon";
import type { Spot, XY } from "./palaceData";
import type { RoomSound } from "./sound";

export function DragPiece({label,kind="chip",over,drop}:{label:string;kind?:string;
  over:(x:number,y:number)=>boolean;drop:()=>void}) {
  const origin=useRef<XY|null>(null);
  const moved=useRef(false);
  function stop(e:Pointer<HTMLButtonElement>,abort=false){
    if(!origin.current)return;
    const ok=!abort && moved.current && over(e.clientX,e.clientY);
    e.currentTarget.style.transform="";
    e.currentTarget.classList.remove("moving");
    origin.current=null;over(-1000,-1000);
    if(ok)drop();
  }
  return <button className={"pc-piece "+kind} onPointerDown={e=>{
    e.currentTarget.setPointerCapture(e.pointerId);
    origin.current={x:e.clientX,y:e.clientY};moved.current=false;
  }} onPointerMove={e=>{
    if(!origin.current)return;
    const dx=e.clientX-origin.current.x,dy=e.clientY-origin.current.y;
    if(Math.hypot(dx,dy)<4 && !moved.current)return;
    moved.current=true;
    e.currentTarget.classList.add("moving");
    e.currentTarget.style.transform="translate("+dx+"px,"+dy+"px)";
    over(e.clientX,e.clientY);
  }} onPointerUp={e=>stop(e)} onPointerCancel={e=>stop(e,true)}
    onClick={e=>{if(!moved.current||e.detail===0)drop();}}>
    {kind==="disk"&&<i aria-hidden="true"/>}{label}</button>;
}

export function ToyBox({spot,sound,done,target,magnet}:{
  spot:Spot;sound:RoomSound;done:(message:string)=>void;target:()=>DOMRect|undefined;magnet:(yes:boolean)=>void;
}) {
  const [open,setOpen]=useState(false);
  const [pieces,put]=useState<number[]>([]);
  const slot=useRef<HTMLSpanElement>(null);
  const [near,setNear]=useState(false);
  const [seal,cut]=useState(0);
  const tear=useRef<number|null>(null);
  const recipe=spot.recipes?.[0];
  const isSeal=spot.ritualType==="envelope";
  function release(){
    if(open)return;
    setOpen(true);sound.tap(isSeal?"paper":"drive");done(spot.hint??(isSeal?"信笺已展开":"读档完成"));
  }
  function slide(e:Pointer<HTMLButtonElement>){
    if(tear.current===null)return;
    const width=e.currentTarget.clientWidth;
    const progress=Math.min(1,Math.abs(tear.current-e.clientX)/(width*.52));
    cut(progress);
    if(progress===1){tear.current=null;release();}
  }
  return <>
    {spot.ritualType!=="none" && (open?
      <div className="pc-reads"><PixelIcon name={isSeal?"mail":"gem"} size={20}/>
        <span>{spot.hint??(isSeal?"信纸沙沙作响":"磁带转动起来了")}</span>
        <button onClick={()=>{setOpen(false);cut(0);}}>重玩</button></div>
      :isSeal?<button className="pc-letter" aria-label="划开火漆信封" onPointerDown={e=>{
        e.currentTarget.setPointerCapture(e.pointerId);tear.current=e.clientX;
      }} onPointerMove={slide} onPointerUp={()=>{tear.current=null;cut(0);}}
      onPointerCancel={()=>{tear.current=null;cut(0);}} onClick={e=>{if(e.detail===0)release();}}>
        <i style={{width:seal*100+"%"}}/><PixelIcon name="mail" size={24}/>沿虚线划开 <b>◆</b>
      </button>:
      <div className="pc-insert">
        <DragPiece label="软盘" kind="disk" over={(x,y)=>{
          const r=slot.current?.getBoundingClientRect();
          const hit=!!r&&x>r.left-13&&x<r.right+13&&y>r.top-14&&y<r.bottom+14;
          setNear(hit);return hit;
        }} drop={release}/>
        <span>→</span><span className={"pc-slot"+(near?" near":"")} ref={slot}>插入读档</span>
      </div>)}
    {recipe && <div className="pc-recipe">
      {pieces.length===recipe.parts.length ?
        <button onClick={()=>put([])}>{recipe.result}　↻</button>:
        <><small>拖到物件上，或轻点组合</small><div>{recipe.parts.map((part,i)=>pieces.includes(i)?
          <span key={i}>{part} ✓</span>:<DragPiece key={i} label={part} over={(x,y)=>{
            const r=target();
            const hit=!!r&&x>r.left-15&&x<r.right+15&&y>r.top-15&&y<r.bottom+15;
            magnet(hit);return hit;
          }} drop={()=>{
            put([...pieces,i]);sound.tap(spot.soundType,i+1);
            if(pieces.length+1===recipe.parts.length)done(recipe.result);
          }}/>)}</div></>}
    </div>}
  </>;
}

function Dust({hidden,label,sound,children}:{hidden:boolean;label:string;sound:RoomSound;children:React.ReactNode}) {
  const [shown,reveal]=useState(false);
  const surface=useRef<HTMLCanvasElement>(null);
  const stroke=useRef<XY|null>(null);
  const drag=useRef(false);
  useEffect(()=>{
    const c=surface.current?.getContext("2d");if(!c)return;
    c.globalCompositeOperation="source-over";
    c.fillStyle="#b2bfcd";c.fillRect(0,0,270,55);
    for(let i=0;i<2500;i++){
      c.fillStyle=["#dbe3ed","#a4b2c7","#c4d3dc"][i%3];
      c.fillRect(Math.random()*270,Math.random()*55,2,2);
    }
  },[hidden,shown]);
  function wipe(e:Pointer<HTMLCanvasElement>){
    const c=e.currentTarget.getContext("2d")!, r=e.currentTarget.getBoundingClientRect();
    const x=(e.clientX-r.left)*270/r.width,y=(e.clientY-r.top)*55/r.height;
    c.globalCompositeOperation="destination-out";
    c.lineWidth=24;c.lineCap="round";c.beginPath();c.moveTo(stroke.current?.x??x,stroke.current?.y??y);
    c.lineTo(x+.1,y);c.stroke();stroke.current={x,y};
  }
  const covered=hidden&&!shown;
  return <div className="pc-dust">
    <div aria-hidden={covered}>{children}</div>
    {covered&&<canvas ref={surface} width="270" height="55" aria-label={label+"，擦拭或轻点揭晓"} role="button" tabIndex={0}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current=false;wipe(e);sound.tap("chalk");}}
      onPointerMove={e=>{if(stroke.current){drag.current=true;wipe(e);}}}
      onPointerUp={()=>{stroke.current=null;}} onPointerCancel={()=>{stroke.current=null;}}
      onClick={()=>{if(!drag.current)reveal(true);}} onKeyDown={e=>{if(["Enter"," "].includes(e.key))reveal(true);}}/>}
  </div>;
}

function Formula({tex}:{tex:string}){
  const ref=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const host=ref.current!;
    const render=()=>{const math=(window as Window & {katex?:{render:(t:string,h:HTMLElement,o:object)=>void}}).katex;
      if(math&&host.isConnected)math.render(tex,host,{throwOnError:false,trust:false});
    };
    if(!document.getElementById("pc-katex")){
      const link=document.createElement("link");link.rel="stylesheet";
      link.href="https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.css";document.head.append(link);
      const js=document.createElement("script");js.id="pc-katex";
      js.src=link.href.replace(".min.css",".min.js");document.head.append(js);
    }
    const js=document.getElementById("pc-katex")!;
    js.addEventListener("load",render);render();
    return ()=>js.removeEventListener("load",render);
  },[tex]);
  return <span ref={ref}>{tex}</span>;
}

export function Detail({spot,test,gold,sound,message}:{spot:Spot;test:boolean;gold:boolean;sound:RoomSound;message:(s:string)=>void}){
  const card=spot.card!;
  const [show,all]=useState(false);
  const self=test&&!show, vocab=card.kind==="词语秘典", math=card.kind==="数学"||card.kind==="错题复盘";
  const title=(card.parts??[card.title]).join(" · ");
  const at=card.trap?title.toLowerCase().indexOf(card.trap.toLowerCase()):-1;
  return <div className={"pc-detail"+(gold?" gilded":"")}>
    <small>{spot.locus??spot.label}　/　{card.kind}</small>
    {card.image&&<img src={card.image} alt={test?"记忆画面":card.clue??card.title}/>}
    <Dust hidden={self} label="拼写" sound={sound}>
      <strong>{at<0?title:<>{title.slice(0,at)}<mark>{title.slice(at,at+card.trap!.length)}</mark>{title.slice(at+card.trap!.length)}</>}</strong>
    </Dust>
    {vocab&&<div className="pc-phonetic">{card.phonetic}
      <button onClick={()=>{
        if(sound.muted)return message("请先打开声音");
        if(!window.speechSynthesis)return message("浏览器未提供朗读");
        const v=new SpeechSynthesisUtterance(card.title);v.lang="en-US";v.rate=.86;
        v.onerror=e=>{if(e.error!=="interrupted"&&e.error!=="canceled")message("请检查设备的英语语音包");};
        speechSynthesis.cancel();speechSynthesis.speak(v);
      }}>听发音 ♪</button></div>}
    <Dust hidden={self} label="释义" sound={sound}><b>{card.meaning}</b></Dust>
    {math&&<div className="pc-formulas">{card.formula?.map((s,i)=><Formula key={i} tex={s}/>)}</div>}
    {math&&card.steps&&<><mark>破局第一步</mark><Dust hidden={!show&&(test||card.kind==="错题复盘")} label="思路" sound={sound}>
      {card.steps.map((s,i)=><p key={i}>{s}</p>)}</Dust></>}
    {(test||card.kind==="错题复盘")&&<button className="pc-show" onClick={()=>all(!show)}>{show?"重新遮住":"擦一擦 · 轻点全显"}</button>}
    {!self&&<>
      {card.origin&&<p>{card.origin}</p>}
      {vocab&&card.example&&<details><summary>看例句</summary><p>{card.example}<br/>{card.exampleZh}</p></details>}
      {math&&card.derivation&&<details><summary>展开推导</summary><p>{card.derivation}</p></details>}
      {card.caution&&<p><mark>留意</mark> {card.caution}</p>}
      {gold&&spot.easterEgg&&<p className="pc-after">✦ {spot.easterEgg}</p>}
    </>}
  </div>;
}

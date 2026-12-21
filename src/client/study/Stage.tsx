import {useEffect, useRef, useState, type CSSProperties, type PointerEvent as Pointer} from "react";
import {paint,paneMask} from "./effects";
import {actuate,restoredAt,scenePainter,type Action} from "./mechanisms";
import {position,type MapAction,type Room,type Spot,type XY} from "./palaceData";
import {ToyBox} from "./Objects";
import type { RoomSound } from "./sound";
import {Chalkboard, WindowPanes} from "./RoomObjects";
import {paintLife} from "./roomLife";
import {MathDesk} from "./MathDesk";
import {Microscope} from "./Microscope";
import {knock,paintSecrets,props as roomProps,type Reactions} from "./roomSecrets";

export type Picked = {id:string;count:number;time:number};
type Props={
  room:Room; light:number; weather:number; paused:boolean; selected?:Spot; last:Picked; sound:RoomSound;
  interaction?:MapAction; interact:(action:MapAction)=>void;
  close:()=>void; press:(p:Spot)=>void; changeSky:()=>void; changeLight:()=>void;
  notice:(msg:string)=>void; details:(p:Spot)=>void;
  onFind?:(id:string)=>void;
};
function coords(e:Pointer,el:HTMLElement){
  const r=el.getBoundingClientRect();
  return position((e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height);
}
// 先找紧挨物件的空处，给其余物件保留可点击的范围。
function notePosition(s:Spot,spots:Spot[],{width,height}:{width:number;height:number}){
  const x=s.x*width/100,y=s.y*height/100;
  const w=238,h=s.ritualType!=="none"?221:s.recipes?160:98;
  const dx=s.w*width/200+17,dy=s.h*height/200+17;
  const sides=[[x+dx,y-h/2],[x-w-dx,y-h/2]];
  if(s.x>=50)sides.reverse();
  const above=[x-w/2,y-dy-h];
  const places=s.gesture==="depth"?[[above[0],above[1]-height*.11],...sides]:[...sides,above,[x-w/2,y+dy]];
  const choices=places.map(([l,t])=>({
    left:Math.max(10,Math.min(width-w-10,l)),top:Math.max(10,Math.min(height-h-10,t))
  }));
  return choices.find(({left,top})=>spots.every(p=>
    Math.abs(width*p.x/100-left-w/2)>w/2+p.w*width/200+5 ||
    Math.abs(height*p.y/100-top-h/2)>h/2+p.h*height/200+5
  ))??choices[0];
}
function hexTheme(img:HTMLImageElement) {
  const ctx=document.createElement("canvas").getContext("2d")!;
  ctx.drawImage(img,0,0,20,15);
  const pixels=ctx.getImageData(0,0,20,15).data;
  let r=0,g=0,b=0;
  for(let i=0;i<pixels.length;i+=4){r+=pixels[i];g+=pixels[i+1];b+=pixels[i+2];}
  return [r,g,b].map(v=>Math.round(v/300)).join(" ");
}

export function Stage({room,light,weather,paused,selected,interaction,interact,last,sound,close,press,changeSky,changeLight,notice,details,onFind}:Props) {
  const custom=!room.windows.length;
  const life=useRef<HTMLCanvasElement>(null),moment=useRef(-Infinity),touches=useRef(0);
  const reactions=useRef<Reactions>(new Map());
  const restore=useRef(0);
  useEffect(()=>()=>{
    clearTimeout(restore.current);
    reactions.current.clear();
  },[paused,room.image]);
  function surprise(){
    if(!paused&&performance.now()-moment.current>5300)moment.current=performance.now();
  }
  function windowTap(action:()=>void){
    close();action();
    if(++touches.current%6===0)surprise();
  }
  const stage=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null);
  const viewport=useRef<HTMLDivElement>(null),pan=useRef<HTMLDivElement>(null);
  const [view,setView]=useState({w:0,h:0}),[scroll,track]=useState(0);
  const [ratio,setRatio]=useState(16/9);
  const wide=ratio>1.28 && view.h>view.w*1.04;
  const panHeight=Math.min(view.w*1.36,view.h- Math.min(190,view.h*.33));
  const events=useRef<Action[]>([]);
  const base=useRef<HTMLCanvasElement>(null),glass=useRef<HTMLCanvasElement|null>(null);
  const animate=useRef<ReturnType<typeof scenePainter>|null>(null);
  const held=useRef<{id:string;start:XY;drag:boolean;pointer:number}|null>(null);
  const [magnet,showMagnet]=useState(false);
  const [ready,load]=useState("");
  const [size,resize]=useState({width:900,height:500});
  const active=room.spots.find(s=>s.id===last.id);
  function draw(p:Spot,n:number,held=false) {
    if(paused)return;
    if(p.gesture==="book"||!animate.current){
      if(held)return;
      // 自定义底图没有原画轮廓可用，只改变命中位置附近原有像素的亮度和饱和度。
      const button=stage.current?.querySelectorAll<HTMLButtonElement>(".pc-hot")[room.spots.indexOf(p)];
      if(!button?.animate)return;
      const start=getComputedStyle(button).backdropFilter;
      button.getAnimations().forEach(a=>{if(a.id==="pc-press")a.cancel();});
      button.animate({
        maskImage:["radial-gradient(black 24%, transparent 71%)","radial-gradient(black 24%, transparent 71%)"],
        backdropFilter:[start,`brightness(${1.28+n*.085}) saturate(1.6)`,"brightness(1.05) saturate(1.2)","none"],
        offset:[0,.16,.6,1]
      },{id:"pc-press",duration:560+100*n,easing:"ease-out"});
      return;
    }
    const next=actuate(events.current,p,n,performance.now(),held);
    const index=events.current.findIndex(e=>e.spot.id===p.id);
    if(index<0)events.current.push(next);
    else events.current[index]=next;
  }
  useEffect(()=>{
    const area=stage.current!;
    const box=viewport.current!;
    const watch=new ResizeObserver(()=>{
      resize({width:area.clientWidth,height:area.clientHeight});
      setView({w:box.clientWidth,h:box.clientHeight});
    });
    watch.observe(area);watch.observe(box);return ()=>watch.disconnect();
  },[]);
  useEffect(()=>{
    const el=pan.current!;
    el.scrollLeft=wide?(el.scrollWidth-el.clientWidth)/2:0;
  },[view.w,view.h,wide,ratio]);
  function scrollMap(e:Pointer){
    const box=e.currentTarget.getBoundingClientRect(),el=pan.current!;
    el.scrollLeft=(e.clientX-box.left)/box.width*el.scrollWidth-el.clientWidth/2;
  }
  useEffect(()=>{
    if(active){
      draw(active,last.count);
      if(last.count===5)surprise();
    }
  },[last]);
  useEffect(()=>{
    events.current=[];
    return ()=>{held.current=null;};
  },[room.image,paused]);
  const stillSpot=paused&&selected?.id===last.id?selected:undefined;
  const stillCount=stillSpot?last.count:0;
  useEffect(()=>{
    const surface=canvas.current!;
    const w=Math.max(80,Math.round(Math.min(760,760*ratio)));
    const h=Math.max(60,Math.round(Math.min(760,760/ratio)));
    if(surface.width!==w)surface.width=w;
    if(surface.height!==h)surface.height=h;
    let raf=0,next=0;
    function tick(now:number){
      if(!paused)raf=requestAnimationFrame(tick);
      if(now<next-1)return;
      const frame=1000/(events.current.length?30:20);
      next=Math.max(next+frame,now+frame*.55);
      events.current=events.current.filter(e=>now<restoredAt(e));
      // 减少动态效果时只切换一次静态姿态，关闭词条即复原。
      if(stillSpot)animate.current?.([actuate([],stillSpot,stillCount,0)],620);
      else animate.current?.(events.current,now);
      paint(surface,{room,light,weather,custom,glass:glass.current},paused?0:now);
      if(life.current&&!paused){
        paintLife(life.current,room.id,now,now-moment.current);
        if(reactions.current.size)paintSecrets(life.current.getContext("2d")!,reactions.current,now);
      }
    }
    tick(performance.now());
    return ()=>cancelAnimationFrame(raf);
  },[room,light,weather,paused,custom,ratio,ready,stillSpot,stillCount]);
  function pointerDown(e:Pointer<HTMLButtonElement>,p:Spot){
    if(!e.isPrimary||e.button!==0)return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const start=coords(e,stage.current!);
    held.current={id:p.id,start,pointer:e.pointerId,drag:false};
    if(e.pointerType!=="touch")draw(p,1,true);
  }
  function move(e:Pointer<HTMLButtonElement>,p:Spot){
    const grip=held.current;
    if(!grip||grip.pointer!==e.pointerId||grip.id!==p.id)return;
    const v=coords(e,stage.current!),dx=v.x-grip.start.x,dy=v.y-grip.start.y;
    if(!grip.drag&&Math.hypot(dx*size.width,dy*size.height)<320)return;
    grip.drag=true;
    draw(p,Math.min(4,1+Math.floor(Math.hypot(dx,dy)/4)),true);
  }
  function finish(e:Pointer<HTMLButtonElement>,p:Spot){
    const grip=held.current;held.current=null;
    if(!grip||grip.pointer!==e.pointerId||grip.id!==p.id)return;
    press(p);
  }
  const selectedIndex=room.spots.findIndex(s=>s.id===selected?.id);
  function target(){return stage.current?.querySelectorAll<HTMLButtonElement>(".pc-hot")[selectedIndex]?.getBoundingClientRect();}
  const options=selected && (selected.ritualType!=="none"||selected.recipes);
  const bubble=selected&&<div className="pc-bubble pc-panel" data-side={selected.x<50?"right":"left"}
    style={notePosition(selected,room.spots,size)} key={selected.id}>
    <button className="pc-fold" aria-label="收起词条" onClick={close}>×</button>
    {selected.card&&<button className="pc-entry" onClick={()=>details(selected)} onDoubleClick={()=>details(selected)}>
      <strong>{selected.card.title}</strong><span aria-label="展开详卡">详卡 →</span>
      {selected.card.kind==="词语秘典"&&<small>{selected.card.meaning}</small>}
      {selected.preview&&<small className="pc-hint">{selected.hint}</small>}
    </button>}
    {options&&<ToyBox spot={selected} sound={sound} magnet={showMagnet} target={target} done={msg=>{
      draw(selected,5);sound.chord();notice(msg);
    }}/>}
  </div>;
  const docked=wide||size.width<660||size.height<300;
  return <>
    <div ref={viewport} className={"pc-viewport"+(wide?" portrait-pan":"")} onClick={e=>{if(e.currentTarget===e.target)close();}}>
      <div ref={pan} className="pc-pan" style={wide?{height:panHeight}:undefined}
        onScroll={e=>track(100*e.currentTarget.scrollLeft/e.currentTarget.scrollWidth)}>
      <div ref={stage} className="pc-scene"
        style={{"--aspect":ratio,width:wide?panHeight*ratio:undefined} as CSSProperties} onPointerDown={e=>{
          if(e.target===e.currentTarget)close();
        }}>
        <img draggable={false} className="pc-base" src={room.image} alt={room.name}
          onLoad={e=>{
            const img=e.currentTarget;
            setRatio(img.naturalWidth/img.naturalHeight);
            load(room.image);
            animate.current=null;glass.current=null;
            const scene=base.current!;
            scene.hidden=true;
            try {
              stage.current!.closest<HTMLElement>(".pc-room")!.style.setProperty("--swatch",hexTheme(img));
              if(custom)return;
              glass.current=paneMask(img,room);
              if(!room.spots.some(s=>s.gesture!=="book"))return;
              scene.width=img.naturalWidth;
              scene.height=img.naturalHeight;
              const ctx=scene.getContext("2d",{willReadFrequently:true})!;
              ctx.drawImage(img,0,0);
              animate.current=scenePainter(ctx);
              scene.hidden=false;
            }catch{/* 无法采样的图片仍然可以正常浏览和查词。 */}
          }} onError={()=>notice("无法读取底图，请检查场景图片")}/>
        <canvas ref={base} aria-hidden="true" className="pc-surface" hidden/>
        {!custom&&<canvas key={String(paused)} ref={life} width={760} height={428} className="pc-life" aria-hidden="true"/>}
        {!custom&&room.id==="classroom"&&<Chalkboard sound={sound} begin={close} flourish={surprise}/>}
        <div className="pc-tint"/>
        <div className="pc-lighting" data-room={room.id}>
          {(custom?[[50,55,25]]:room.lights).map(([x,y,r],i)=>
            <div key={i} className="pc-glow" style={{left:x+"%",top:y+"%",width:r*2+"%"}}/>)}
        </div>
        <canvas ref={canvas} aria-hidden="true" className="pc-effects"/>
        <WindowPanes {...{room,light,weather}} changeSky={()=>windowTap(changeSky)} changeLight={()=>windowTap(changeLight)}/>
        {room.interactions?.map(action=>action.kind!=="focus"?
          <MathDesk key={action.label} {...{action,sound,paused,close}} image={room.image}
            active={interaction===action} open={()=>interact(action)}/>:
          <Microscope key={action.label} {...{action,sound,paused,close}} active={interaction===action}
            open={()=>interact(action)} viewportX={wide?(action.x-scroll)*size.width/100:undefined}/>)}
        {!custom&&roomProps[room.id]?.map(prop=><button key={prop.kind} className="pc-prop" aria-label={prop.name}
          style={{left:prop.x/7.6+"%",top:prop.y/4.28+"%",width:prop.w/7.6+"%",height:prop.h/4.28+"%"}}
          onClick={()=>{
            close();
            const now=performance.now(),count=knock(reactions.current,prop,now);
            sound.tap(prop.sound,count);
            if(count===3)onFind?.(room.id);
            if(paused&&life.current){
              const ctx=life.current.getContext("2d")!;
              const clear=()=>ctx.clearRect(0,0,760,428);
              clearTimeout(restore.current);clear();
              paintSecrets(ctx,reactions.current,now,true);
              restore.current=window.setTimeout(clear,1500);
            }
          }}/>)}
        {room.spots.map((s,index)=><button key={s.id} className={"pc-hot"+(magnet&&selected?.id===s.id?" magnet":"")}
          aria-label={s.label} data-kind={s.gesture} data-note={s.card?"true":undefined}
          data-active={selected?.id===s.id||undefined}
          style={{left:s.x+"%",top:s.y+"%",width:s.w+"%",height:s.h+"%","--delay":-index*.53+"s"} as CSSProperties}
          onPointerDown={e=>pointerDown(e,s)} onPointerMove={e=>move(e,s)} onPointerUp={e=>finish(e,s)}
          onPointerCancel={()=>{held.current=null;}}
          onClick={e=>{if(e.detail===0)press(s);}}>
          <i/><span>{s.label}</span>
        </button>)}
        {!docked&&bubble}
      </div>
      </div>
      {wide&&!selected&&<div className="pc-navigator">
        <button aria-label="拖动全景调整视野" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);scrollMap(e);}}
          onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))scrollMap(e);}}
          onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft")pan.current!.scrollLeft+=e.key==="ArrowRight"?90:-90;}}>
          <img alt="" draggable={false} src={room.image}/>
          <span style={{left:scroll+"%",width:100*view.w/(panHeight*ratio)+"%"}}/>
        </button>
        <small>←　左右滑动探索房间　→</small>
      </div>}
    </div>
    {docked&&bubble}
  </>;
}

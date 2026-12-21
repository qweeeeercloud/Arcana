import {useLayoutEffect,useRef,type CSSProperties,type PointerEvent} from "react";
import type {MapAction} from "./palaceData";
import type {RoomSound} from "./sound";
import {focusFrame,focusWheel} from "./focusFrame";

const limit=(n:number)=>Math.max(0,Math.min(1,n));

export function Microscope({action,sound,paused,active,open,close,viewportX}:{
  action:MapAction;sound:RoomSound;paused:boolean;active:boolean;open:()=>void;close:()=>void;viewportX?:number;
}){
  const canvas=useRef<HTMLCanvasElement>(null),wheel=useRef<HTMLCanvasElement>(null);
  const state=useRef({last:-Infinity,focus:0,goal:0,angle:0,count:0,frame:0,timer:0});
  const drag=useRef<{id:number;y:number;start:number}|null>(null);
  useLayoutEffect(()=>{
    const s=state.current;
    if(!active){
      drag.current=null;
      s.last=-Infinity;s.focus=s.angle=s.count=s.goal=0;
      return;
    }
    paint();
    return ()=>{cancelAnimationFrame(s.frame);clearTimeout(s.timer);};
  },[active]);
  function paint(){
    const s=state.current;
    const age=performance.now()-s.last;
    const settled=paused||age>=800;
    s.focus=settled?s.goal:s.focus+(s.goal-s.focus)*.18;
    const target=s.focus*2.3+s.count*.75;
    s.angle=settled?target:s.angle+(target-s.angle)*.25;
    focusWheel(wheel.current!.getContext("2d")!,s.angle,s.focus);
    focusFrame(canvas.current!.getContext("2d")!,s.focus,s.angle,paused?0:limit(1-age/520));
    if(!settled)s.frame=requestAnimationFrame(paint);
  }
  function tap(){
    const s=state.current,now=performance.now();
    clearTimeout(s.timer);cancelAnimationFrame(s.frame);
    s.count=now-s.last<1350?s.count+1:1;
    s.goal=s.count===1 ? .36 : s.count===2 ? .67 : 1;
    s.last=now;sound.tap(action.soundType,Math.min(5,s.count));
    if(active)paint();else open();
  }
  function release(){
    drag.current=null;
    const s=state.current;
    s.last=performance.now();
    s.timer=window.setTimeout(close,5800);
  }
  function adjust(e:PointerEvent<HTMLDivElement>){
    const d=drag.current,s=state.current;
    if(!d||d.id!==e.pointerId)return;
    const dy=(d.y-e.clientY)/e.currentTarget.clientHeight;
    if(Math.abs(dy)<.01)return;
    const goal=limit(d.start+dy*3.8);
    if(Math.round(goal*5)!==Math.round(s.goal*5))sound.tap(action.soundType,1+Math.round(goal*4));
    s.goal=goal;s.last=performance.now();
    cancelAnimationFrame(s.frame);paint();
  }
  return <div className="pc-scope" data-open={active||undefined}
    style={{left:action.x+"%",top:action.y+"%","--scope-x":viewportX===undefined?undefined:viewportX+"px"} as CSSProperties}
    onPointerDown={e=>{
      if(e.button!==0||!e.isPrimary)return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const start=active?state.current.goal:.36;
      tap();drag.current={id:e.pointerId,y:e.clientY,start};
    }} onPointerMove={adjust}
    onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId)release();}}>
    <div className="pc-scope-view" aria-hidden="true">
      <canvas ref={wheel} className="pc-wheel" width={40} height={40}/>
      <i className="pc-arm"/>
      <div className="pc-optic">
        <canvas ref={canvas} width={144} height={144}/>
        <span>{action.term}<i/>{action.meaning}</span>
      </div>
    </div>
    <button className="pc-prop" aria-label={action.label+" · "+action.term} aria-expanded={active}
      aria-description={action.hint+"，点空白处收起"}
      onClick={e=>{if(!e.detail){tap();release();}}}/>
  </div>;
}

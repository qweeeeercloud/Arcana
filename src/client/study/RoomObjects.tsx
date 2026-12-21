import { useEffect, useRef, useState, type PointerEvent as Pointer } from "react";
import type {Room} from "./palaceData";
import type {RoomSound} from "./sound";

const weatherNames=["晴朗","细雨","飘雪","星空"],lightNames=["清晨","午后","深夜"];

export function WindowPanes({room,light,weather,changeSky,changeLight}:{
  room:Room;light:number;weather:number;changeSky:()=>void;changeLight:()=>void;
}){
  const panes=room.windows;
  const control=(sky:boolean)=>{
    const label=sky?"切换天气":"切换光影",value=sky?weatherNames[weather]:lightNames[light];
    return <button className="pc-pane" aria-label={label+" · "+value} onClick={sky?changeSky:changeLight}/>;
  };
  return <>{panes.map((poly,i)=>{
    const xs=poly.map(([x])=>x),ys=poly.map(([,y])=>y);
    const l=Math.min(...xs),t=Math.min(...ys),w=Math.max(...xs)-l,h=Math.max(...ys)-t;
    const clipPath="polygon("+poly.map(([x,y])=>(x-l)*100/w+"% "+(y-t)*100/h+"%").join(",")+")";
    return <div className="pc-window" key={i} style={{left:l+"%",top:t+"%",width:w+"%",height:h+"%",clipPath}}>
      {panes.length===1?<>{control(true)}{control(false)}</>:control(i%2===0)}
    </div>;
  })}</>;
}

const chalkKey="arcana.study.chalk.v1";
type Pen={id:number;x:number;y:number;erase:boolean};
export function Chalkboard({sound,begin,flourish}:{sound:RoomSound;begin:()=>void;flourish:()=>void}){
  const board=useRef<HTMLCanvasElement>(null),pen=useRef<Pen|null>(null);
  const history=useRef<ImageData[]>([]);
  const [eraser,rub]=useState(false),[tools,show]=useState(false);
  const strokes=useRef(0);
  const ctx=()=>board.current!.getContext("2d",{willReadFrequently:true})!;
  useEffect(()=>{
    let saved="";
    try{saved=localStorage.getItem(chalkKey)??"";}catch{return;}
    if(!saved.startsWith("data:image/png;base64,"))return;
    const image=new Image();
    image.onload=()=>{if(board.current&&!history.current.length)ctx().drawImage(image,0,0);};
    image.src=saved;
    return ()=>{image.onload=null;};
  },[]);
  function save(){
    try{localStorage.setItem(chalkKey,board.current!.toDataURL());}catch{/* 本次会话仍可书写。 */}
  }
  function checkpoint(){
    const c=ctx();
    history.current.push(c.getImageData(0,0,c.canvas.width,c.canvas.height));
    if(history.current.length>10)history.current.shift();
  }
  function undo(){
    const last=history.current.pop();
    if(last){ctx().putImageData(last,0,0);save();}
  }
  function point(e:Pointer<HTMLCanvasElement>){
    const canvas=e.currentTarget,r=canvas.getBoundingClientRect();
    return {x:Math.round((e.clientX-r.left)*canvas.width/r.width),y:Math.round((e.clientY-r.top)*canvas.height/r.height)};
  }
  function draw(e:Pointer<HTMLCanvasElement>){
    const p=pen.current;
    if(!p||p.id!==e.pointerId)return;
    const {x,y}=point(e),c=ctx();
    const span=Math.max(1,Math.abs(x-p.x),Math.abs(y-p.y));
    c.fillStyle="#fffbe2";
    for(let j=1;j<=span;j++){
      const u=Math.round(p.x+(x-p.x)*j/span),v=Math.round(p.y+(y-p.y)*j/span);
      if(p.erase)c.clearRect(u-10,v-8,21,17);
      else{
        c.globalAlpha=.68+((u*7+v*13)&7)*.04;
        c.fillRect(u-1,v-1,3,3);
        if((u+v)%4===0){c.globalAlpha=.33;c.fillRect(u+1,v+2,1,1);}
      }
    }
    c.globalAlpha=1;p.x=x;p.y=y;
  }
  function end(e:Pointer<HTMLCanvasElement>){
    if(pen.current?.id!==e.pointerId)return;
    if(!pen.current.erase&&++strokes.current%7===0)flourish();
    pen.current=null;save();
  }
  // 触屏快速写完一笔后，浏览器偶尔会略过紧接着的 click。
  function tool(label:string,run:()=>void,pressed?:boolean){
    return <button aria-pressed={pressed} onClick={e=>{if(e.detail===0)run();}}
      onPointerDown={e=>{if(e.isPrimary&&e.button===0)e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerUp={e=>{
        if(!e.isPrimary||e.button!==0||!e.currentTarget.hasPointerCapture(e.pointerId))return;
        const r=e.currentTarget.getBoundingClientRect();
        if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)run();
      }}>{label}</button>;
  }
  return <div className="pc-slate"
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))show(false);}}>
    <canvas width={392} height={204} ref={board} tabIndex={0} aria-label="黑板，拖动写字，右键擦除"
      className={eraser?"rub":""} onContextMenu={e=>e.preventDefault()}
      onFocus={()=>show(true)}
      onKeyDown={e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();undo();}}}
      onPointerDown={e=>{
        if(!e.isPrimary||![0,2,5].includes(e.button))return;
        e.preventDefault();begin();show(true);
        e.currentTarget.focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);
        checkpoint();pen.current={...point(e),id:e.pointerId,erase:eraser||e.button!==0};
        sound.tap("chalk");draw(e);
      }} onPointerMove={draw} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}/>
    {tools&&<div className="pc-chalk-tools" onMouseDown={e=>e.preventDefault()}>
      {tool(eraser?"粉笔":"板擦",()=>rub(!eraser),eraser)}
      {tool("撤销",undo)}
      {tool("擦干净",()=>{checkpoint();ctx().clearRect(0,0,392,204);save();rub(false);sound.tap("chalk");})}
    </div>}
  </div>;
}

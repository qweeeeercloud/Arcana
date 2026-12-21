import {useLayoutEffect,useRef,useState,type ReactNode} from "react";
import {paintDetail} from "./deskMotion";
import {lower} from "./mathRoom";
import type {MapAction} from "./palaceData";
import type {RoomSound} from "./sound";
import "./mathDesk.css";

type DeskItem=Exclude<MapAction,{kind:"focus"}>;
const term=(n:number,s:string)=>(n===1?"":n)+s;

function Step({title,children,note}:{title:string;children:ReactNode;note:ReactNode}){
  return <li><h4>{title}</h4><div className="md-equation">{children}</div><p>{note}</p></li>;
}
function PowerSteps(){
  const [fourth,setFourth]=useState(false);
  const power=fourth?"A⁴":"A³";
  const {a,b}=fourth?lower(2,1):{a:2,b:1};
  const next=lower(a,b);
  return <div aria-live="polite">
    <div className="md-question">已知 A² = 2A + I，求 {power}。{fourth&&<span>上一步得到 A³ = {a}A + {b}I。</span>}</div>
    <ol>
      <Step title="再乘一个 A" note={<>单位矩阵 I 乘 A 还是 A，别漏掉最后的 <b>{term(b,"A")}</b>。</>}>
        {power} = ({a}A + {term(b,"I")})A <span>= {a}A² + <b>{term(b,"A")}</b></span>
      </Step>
      <Step title="把每个 A² 换掉" note={<>一份 A² 可以换成两份 A 和一份 I。这里有 {a} 份。</>}>
        {a}<em>A²</em> + {term(b,"A")} <span>= {a}(<em>2A + I</em>) + {term(b,"A")}</span>
      </Step>
      <Step title="分进两个抽屉" note={<>蓝格收 {2*a} + {b} = {next.a} 份 A，金格收 {next.b} 份 I。</>}>
        <b>{2*a}A + {term(b,"A")}</b> + <em>{a}I</em> <span>= <b>{next.a}A</b> + <em>{next.b}I</em></span>
      </Step>
    </ol>
    <div className="md-answer"><span>{power} = {next.a}A + {next.b}I</span>
      <button onClick={()=>setFourth(!fourth)}>{fourth?"回到 A³":"再看 A⁴ →"}</button>
    </div>
  </div>;
}
function InverseSteps(){
  return <>
    <div className="md-question">已知 M² − 3M − 10I = O，<span className="md-goal">求 (M − I)⁻¹。</span></div>
    <ol>
      <Step title="先移项，留下能替换的部分" note="O 是零矩阵。两边都加上 10I，就得到这个等式。">
        <b>M² − 3M</b> = 10I
      </Step>
      <Step title="保留 M − I，另一个因子怎么找？" note="已有 −M，还差 −2M 才能凑成 −3M，所以配 M − 2I。">
        <span>(<em>M − 2I</em>)(M − I)</span> <span>= <b>M² − 3M</b> + 2I</span>
      </Step>
      <Step title="把乘积凑成单位矩阵 I" note="乘积是 12I，把左边的因子除以 12，乘积就变成 I。">
        <span><b>10I</b> + 2I = 12I</span>
        <div><span className="md-frac"><span>M − 2I</span><span>12</span></span> (M − I) = I</div>
      </Step>
    </ol>
    <div className="md-answer"><span>(M − I)⁻¹ = <span className="md-frac"><span>1</span><span>12</span></span> (M − 2I)</span></div>
  </>;
}

function DetailMotion({inverse}:{inverse:boolean}){
  const ref=useRef<HTMLCanvasElement>(null);
  useLayoutEffect(()=>{
    const canvas=ref.current!,c=canvas.getContext("2d")!;
    const img=canvas.parentElement!.querySelector("img")!;
    const start=performance.now();
    let raf=0,last=-Infinity;
    function frame(now:number){
      raf=requestAnimationFrame(frame);
      if(now-last<40)return;
      last=now;
      paintDetail(c,img,inverse,(now-start)/1000);
    }
    raf=requestAnimationFrame(frame);
    return ()=>cancelAnimationFrame(raf);
  },[inverse]);
  return <canvas width={inverse?139:152} height={102} ref={ref} aria-hidden="true"/>;
}

function Sheet({action,image,close,paused}:{action:DeskItem;image:string;paused:boolean;close:()=>void}){
  const ref=useRef<HTMLDialogElement>(null);
  useLayoutEffect(()=>{
    const dialog=ref.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  const inverse=action.kind==="inverse";
  return <dialog className="md-sheet" ref={ref} aria-label={action.term+"解题过程"}
    onClick={e=>{if(e.target===e.currentTarget)close();}}>
    <article>
      <button className="md-close" aria-label="收起解题过程" onClick={close}>×</button>
      <header>
        <div className="md-picture"><img src={image} alt={action.label} draggable={false}
          style={{width:10000/action.w+"%",left:(50-action.x*100/action.w)+"%",top:(50-action.y*100/action.h)+"%",height:10000/action.h+"%"}}/>
          {!paused&&<DetailMotion inverse={inverse}/>}
        </div>
        <div><small>{inverse?"求逆 · 第 48 页例 1":"矩阵降幂　·　随手练 05"}</small>
          <h3>{inverse?"凑出单位矩阵 I":"乘一步，降一次"}</h3>
          <p>{inverse?"找一把钥匙，乘上 M − I 恰好得到 I。":"只要出现 A²，就用题目给的等式把它换掉。"}</p>
        </div>
      </header>
      {inverse?<InverseSteps/>:<PowerSteps/>}
    </article>
  </dialog>;
}

export function MathDesk({action,active,open,close,sound,image,paused}:{
  action:DeskItem;active:boolean;open:()=>void;close:()=>void;sound:RoomSound;image:string;paused:boolean;
}){
  return <>
    <button className="md-target" data-kind={action.kind} aria-label={action.label+"，查看"+action.term+"解题过程"}
      aria-haspopup="dialog" aria-expanded={active} onClick={()=>{sound.tap(action.soundType);open();}}
      style={{left:action.x+"%",top:action.y+"%",width:action.w+"%",height:action.h+"%"}}/>
    {active&&<Sheet {...{action,image,close,paused}}/>}
  </>;
}

import type { Gesture, Spot } from "./palaceData";

export interface Action {
  spot: Spot; time: number; started: number; from: number; peak: number; held:boolean; taps:number[];
}

const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
export const restoredAt=(a:Action)=>a.time+(a.peak===1?9600:1500+a.peak*2600);

export function pose(a:Action,now:number) {
  const rise=a.from+(a.peak-a.from)*ease((now-a.time)/(a.held?85:190));
  return rise*ease((restoredAt(a)-now)/(a.peak===1?4100:1150+a.peak*950));
}

// 慢变化从当前姿态接续。每次轻触另有短促的受力和回弹，满阶停留期间也有反馈。
export function actuate(actions:Action[],spot:Spot,count:number,time:number,held=false):Action {
  const old=actions.find(a=>a.spot.id===spot.id && time<restoredAt(a));
  const from=old?pose(old,time):0;
  const peak=Math.max(from,count>=5?1:.44+count*.11);
  const taps=old?.taps.filter(t=>time-t<1350)??[];
  if(!held)taps.push(time);
  return {spot,time,started:old?.started??time,from,peak:old?.peak===1&&from>.02?1:peak,held,taps:taps.slice(-8)};
}

// 原画的 760 × 428 参考坐标。矩形仅限定脏区，内部运动与光照在边缘前衰减到零。
// 同一房间的区域互不相交。每个物件按需采样一次，所有帧都从原图计算，绝不累积变形。
const bounds:Partial<Record<Gesture,[number,number,number,number]>>={
  bloom:[75,182,200,304], crystal:[343,164,416,263], turn:[647,35,722,108],
  settle:[451,262,497,302], glow:[10,173,196,310], cat:[551,239,670,323],
  leaf:[299,138,391,221], depth:[175,237,746,363]
};
const falloff=(x:number,y:number)=>ease(1-x*x-y*y);

function patch(c:CanvasRenderingContext2D,kind:Gesture,box:number[]) {
  const sx=c.canvas.width/760,sy=c.canvas.height/428;
  const left=Math.floor(box[0]*sx),top=Math.floor(box[1]*sy);
  const w=Math.ceil(box[2]*sx)-left,h=Math.ceil(box[3]*sy)-top;
  const source=c.getImageData(left,top,w,h),out=c.createImageData(w,h);
  const src=source.data,dst=out.data;

  // 亚像素取样沿物体内部的局部活动方向，支点和外部背景保持静止。
  function sample(i:number,u:number,v:number) {
    const x=Math.min(w-1.001,Math.max(0,u)),y=Math.min(h-1.001,Math.max(0,v));
    const a=Math.floor(x),b=Math.floor(y),fx=x-a,fy=y-b;
    const k=(b*w+a)*4,l=k+w*4;
    for(let j=0;j<3;j++){
      const upper=src[k+j]*(1-fx)+src[k+4+j]*fx;
      const lower=src[l+j]*(1-fx)+src[l+4+j]*fx;
      dst[i+j]=upper*(1-fy)+lower*fy;
    }
  }
  // 按材质保留原来的暗线和反光，不用纯色图形盖住原物。
  function lift(v:number,d:number) {
    return d<=0?v+d:v+d*(255-v)/(255-v+d*.72);
  }
  function light(i:number,amount:number,r:number,g:number,b:number){
    const shade=amount*(.13+(dst[i]+dst[i+1]+dst[i+2])/820);
    dst[i]=lift(dst[i],shade*r);
    dst[i+1]=lift(dst[i+1],shade*g);
    dst[i+2]=lift(dst[i+2],shade*b);
  }
  function tint(i:number,mix:number,r:number,g:number,b:number){
    dst[i]+=(r-dst[i])*mix;dst[i+1]+=(g-dst[i+1])*mix;dst[i+2]+=(b-dst[i+2])*mix;
  }
  // 顺着原画像素网格落笔。碎屑和微粒也写入同一张画布。
  function grain(x:number,y:number,width:number,height:number,mix:number,r:number,g:number,b:number){
    const startX=Math.round(x*sx)-left,startY=Math.round(y*sy)-top;
    for(let v=startY;v<startY+Math.round(sy*height);v++)for(let u=startX;u<startX+Math.round(sx*width);u++){
      if(u>=0&&u<w&&v>=0&&v<h)tint(4*(v*w+u),mix,r,g,b);
    }
  }
  let settled=-1;
  return (a?:Action,now=0)=>{
    const k=a?pose(a,now):0;
    if(!a||k===0){settled=-1;c.putImageData(source,left,top);return;}
    const t=(now-a.started)/1000;
    let push=0,returning=0;
    for(const tap of a.taps){
      const age=(now-tap)/1000;
      push+=(1-push)*ease(age/.12)*ease((.54-age)/.42);
      returning+=(1-returning)*ease((age-.12)/.28)*ease((1.32-age)/.92);
    }
    const impulse=push-.55*returning,full=ease((k-.88)/.12);
    // 已停稳的物件保留原样，新的点击会立即唤醒它。
    if((kind==="settle"||kind==="depth")&&t>1.82&&!push&&!returning){
      if(settled===k)return;
      settled=k;
    }else settled=-1;
    const breath=.5-.5*Math.cos(t*2.55),sway=Math.sin(t*2.4);
    const reach=ease(t/1.36);
    const drift=push*.88+returning*.22;
    const sweepX=17*Math.sin(t*2.7)+14*impulse;
    dst.set(src);
    for(let row=0;row<h;row++){
      const y=(top+row+.5)/sy;
      for(let col=0;col<w;col++){
        const x=(left+col+.5)/sx,i=(row*w+col)*4;
        const r=src[i],g=src[i+1],b=src[i+2];
        switch(kind){
          case "glow": {
            const angle=.195*impulse*falloff((x-96)/41,(y-211)/36);
            if(angle)sample(i,col+(y-193)*sx*angle,row-(x-89)*sy*angle);
            const lamp=falloff((x-95+4*impulse)/41,(y-218)/37);
            const bounce=falloff((x-105+25*impulse)/88,(y-276)/32);
            const beam=falloff((x-96+12*impulse)/(23+Math.max(0,y-223)*.64),(y-252)/50);
            const power=k*(.9+.08*sway)+push*.65+full*.22;
            light(i,power*(lamp*1.8+(beam*.95+bounce*1.35)*ease(t/.42)),166,103,36);
            break;
          }
          case "cat": {
            const back=falloff((x-629)/36,(y-272)/25);
            const head=falloff((x-595)/26,(y-278)/26);
            const ear=falloff((x-579)/12,(y-268)/14)-falloff((x-603)/12,(y-265)/14);
            const tail=falloff((x-628)/22,(y-298)/13);
            const rise=k*(back*(1.1+3.1*breath+full*.45)-head*1.3);
            sample(i,col+sx*impulse*(ear*2.3-head*1.6),row+sy*(rise+2.35*impulse*(back-head)+tail*returning*3));
            const bed=falloff((x-611)/58,(y-282)/40);
            light(i,k*(.64+.25*breath)*bed,46,24,-18);
            break;
          }
          case "leaf": {
            const lift=falloff((x-345)/46,(y-181)/43)*ease((218-y)/20);
            if(!lift)break;
            const amount=k*lift;
            const rustle=impulse*lift;
            sample(i,col-sx*(amount*((x-345)*.27+sway*1.7)+rustle*5),row+sy*(amount*(8.1+breath)+rustle*(x-345)*.17));
            if(dst[i+1]>dst[i] && dst[i+1]>dst[i+2])
              light(i,amount*(1.1+.33*sway+full*.48+push),70,83,-21);
            break;
          }
          case "settle": {
            const liquid=clamp((y-277)*1.4)*clamp((297-y)*1.3)*clamp((19-Math.hypot(x-474,y-281))*.7);
            if(!liquid || b<=r)break;
            const depth=y-296.6+6.1*reach*(1-.84*drift)+.5*Math.sin(x*1.53);
            const sand=ease(depth)*liquid*k;
            light(i,liquid*k*(1-sand)*(.4+.6*reach),20,56,13);
            const hue=clamp(1-depth/7)*.58+clamp((b-r)/480);
            tint(i,sand,152+99*hue,93+99*hue,64+77*hue);
            const crest=clamp(1-Math.abs(y-281-(x-474)*impulse*.18)/2.6);
            light(i,liquid*crest*drift,147,185,28);
            break;
          }
          case "depth": {
            if(r<=g||g<=b||y<257||y>=347)break;
            const far=y<297;
            const lane=(x-457+(y-274)*.11)/(155+(y-274)*.64);
            if(Math.abs(lane)>1.38)break;
            // 同一束光先后扫过两排课桌，桌面纹样随透视向远处收窄。
            const axis=lane-Math.round(lane);
            const v=far?(y-272)/8:(y-319)/10;
            const top=falloff(axis/.39,v/1.75);
            if(!top)break;
            const pass=far?returning:push;
            const reflection=top*(k*(far?.42+reach:1.3-.75*reach)+pass);
            const glint=falloff((axis+.3-.55*(far?returning:push))/.2,v/1.6);
            const inlay=clamp(1-Math.abs(Math.abs(axis)*3.15+Math.abs(v)*.91-.8)/.24);
            tint(i,clamp((pass*.72+k*.26)*top),165,81,35);
            light(i,reflection*.64+glint*(push+returning),135,82,33);
            tint(i,clamp(inlay*(.85*k+pass)),255,247,171);
            break;
          }
          case "bloom": {
            const leftBud=falloff((x-115)/26,(y-244)/23);
            const rightBud=falloff((x-145)/28,(y-225)/26);
            const flower=Math.max(leftBud,rightBud);
            if(!flower)break;
            const grow=(k*.175+push*.14)*flower;
            sample(i,col-(x-(leftBud>rightBud?115:145))*sx*grow,
              row+sy*(flower*(impulse*2.5+k*1.4)-(y-(leftBud>rightBud?244:225))*grow));
            if(dst[i+2]<=dst[i+1]||dst[i+2]<=dst[i])break;
            const wave=.5+.5*Math.cos((x+y)*.12-t*2.9);
            const flash=ease(1-Math.abs(t-.7)*.86);
            light(i,k*flower*(.66+wave+flash),162,43,8);
            dst[i+1]-=flower*(k*wave*28+push*20+full*46);
            break;
          }
          case "turn": {
            const dx=x-685,dy=y-72;
            const rim=falloff(dx/36,dy/36);
            if(!rim)break;
            // 外圈和前方的黄铜环不动，只有轴心受力偏转，随后回到支点。
            const rail=10.5-dx*.28-dx*dx*.006;
            const core=falloff(dx/22,dy/22)*ease((rail-dy-3)/5);
            const spring=impulse*6.7+k*(1.7+1.8*sway);
            if(core)sample(i,col-spring*core*sx,row+spring*core*sy*.15);
            const glint=clamp(1-Math.abs(dx+dy*.34-sweepX)/7);
            if(dst[i]>dst[i+2])light(i,(k*(1+.46*sway)+push+glint*(push+returning)*1.3)*rim,134,109,55);
            break;
          }
          case "crystal": {
            const dx=x-380,dy=y-213;
            const radius=Math.abs(dx)/29+Math.abs(dy)/44;
            const facet=clamp((1-radius)*9);
            if(!facet||b+14<r)break;
            // 在原本的蓝色切面内显出节点与连杆，保留经过晶体前方的黄铜环。
            const seam=clamp(1-Math.abs(dx*.47+dy-sweepX)/10);
            const u=Math.abs(dx+dy*.67-Math.round((dx+dy*.67)/14)*14);
            const v=Math.abs(dx-dy*.67-Math.round((dx-dy*.67)/14)*14);
            const node=clamp(3.7-u-v),link=clamp(1.75-Math.min(u,v));
            const network=facet*clamp((k*1.55+push*.45-radius)*4);
            tint(i,facet*k*(.39+full*.28),61+(b-r)*.34,32+g*.24,195+b*.18);
            tint(i,network*link*(.52+full*.28),103,234,253);
            light(i,facet*(seam*(k+push)+push*.42),133,97,35);
            tint(i,network*node,255,232,139);
            break;
          }
        }
      }
    }
    if(kind==="settle"){
      // 再次触碰时从当前沉积层扬起细粒，松手后按各自深度落回。
      for(let n=0;n<38;n++){
        const dx=(n*17%27)-13;
        const drop=ease((t-.016*n)/1.18)*(1-drift*(.68+.06*(n%6)));
        const x=474+dx+1.6*(1-drop)*Math.sin(t*3+n);
        const y=279+(n%6)*(1-drop)+(14-.006*dx*dx-n%3)*drop;
        grain(x,y,1.6,1.4,k*(1-.43*drop),255,225-(n%4)*15,128);
      }
    }
    if(kind==="bloom"){
      for(let n=0;n<8;n++){
        const travel=(t-n*.16)/1.9;
        if(travel<0||travel>=1)continue;
        const alpha=clamp(2*k-n*.12)*Math.sin(travel*Math.PI);
        const x=(n%2?145:115)+Math.sin(n*3.31+travel*6)*11+travel*(n%2?24:-23);
        const y=(n%2?223:241)+travel*56;
        grain(x,y,4,3,alpha,164,133,209);
        grain(x+1,y-1,3,2,alpha,255,224,249);
      }
    }
    c.putImageData(out,left,top);
  };
}

// 底图和可动物件共用一块原生分辨率画布，天气和房间光照在最后统一作用。
export function scenePainter(c:CanvasRenderingContext2D){
  const cache=new Map<Gesture,ReturnType<typeof patch>>();
  const live=new Set<Gesture>();
  return (actions:Action[],now:number)=>{
    for(const kind of live){
      if(!actions.some(a=>a.spot.gesture===kind)){
        cache.get(kind)!();
        live.delete(kind);
      }
    }
    for(const a of actions){
      const kind=a.spot.gesture,box=bounds[kind];
      if(!box)continue;
      let paint=cache.get(kind);
      if(!paint){paint=patch(c,kind,box);cache.set(kind,paint);}
      paint(a,now);
      live.add(kind);
    }
  };
}

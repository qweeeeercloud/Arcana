import type { Room } from "./palaceData";

type Paint = { room:Room; light:number; weather:number; custom:boolean; glass:HTMLCanvasElement|null };
const noise=(n:number)=>Math.abs(Math.sin(n*971.27)*3571.827)%1;
const cream="#fffadc", gold="#ffce4a", mint="#87ffff";
// 书房的点击区绕过了挂饰和望远镜。天气要铺满两层窗景，再由原画颜色扣掉前景。
const studySky=[
  [[32,2],[85,2],[85,37],[81,49],[34,49],[32,34]],
  [[63,55],[85,55],[85,80],[63,80]]
];

// 按内置原画中玻璃透出的天色生成遮罩，雨雪和星光不会覆盖窗棂与前景物件。
export function paneMask(img:HTMLImageElement,room:Room){
  if(!room.windows.length||!["lab","dorm","classroom","math"].includes(room.id))return null;
  const mask=document.createElement("canvas");
  mask.width=760;mask.height=428;
  const c=mask.getContext("2d")!;
  c.drawImage(img,0,0,760,428);
  const pixels=c.getImageData(0,0,760,428),p=pixels.data;
  const clamp=(x:number)=>Math.max(0,Math.min(1,x));
  for(let i=0;i<p.length;i+=4){
    const r=p[i],g=p[i+1],b=p[i+2];
    const sky=room.id==="math"
      ?clamp((b-85)/60)*clamp((b-r+15)/32)
      :room.id==="dorm"
      ?clamp((g-103)/32)*clamp((b-85)/35)
      :clamp((b-177)/54)*clamp((b-r+17)/30);
    p[i+3]=sky*255;
  }
  c.putImageData(pixels,0,0);
  if(room.id==="lab"){
    // 与天空同色的玻璃器皿按实际轮廓避让。
    c.globalCompositeOperation="destination-out";
    c.fill(new Path2D("M380 167 L410 213 L380 261 L349 213Z M466 236h16v11h-16Z M500 226h20v24h-20Z M229 202l18-4 13 50h-21Z"));
  }
  return mask;
}

// 仅绘制窗外天气和极轻的环境浮尘。场景物体由原画画布统一处理。
export function paint(canvas:HTMLCanvasElement, env:Paint, time:number) {
  const c=canvas.getContext("2d")!;
  const w=canvas.width,h=canvas.height,t=time/1000;
  const {room,weather,light,custom}=env;
  const sky=room.id==="math"&&!custom?studySky:room.windows;
  const px=(x:number)=>Math.round(x*w/100),py=(y:number)=>Math.round(y*h/100);
  const rect=(x:number,y:number,a:number,b:number,color:string)=>{
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b));
  };
  const shine=(x:number,y:number,r:number,col:string)=>{
    rect(x-r,y,2*r+1,1,col);rect(x,y-r,1,2*r+1,col);rect(x,y,1,1,cream);
  };
  c.clearRect(0,0,w,h);
  c.imageSmoothingEnabled=false;
  c.save();
  if (!custom && room.windows.length) {
    c.beginPath();
    for (const poly of sky) {
      poly.forEach(([x,y],i)=> i===0?c.moveTo(px(x),py(y)):c.lineTo(px(x),py(y)));
      c.closePath();
    }
    c.clip();
  }
  if (weather===3) rect(0,0,w,h,custom?"#201b7133":"#18185980");
  if (weather===1) rect(0,0,w,h,"#416bb12b");
  for(let i=0;i<850 && weather!==0;i++) {
    const s=noise(i+1213);
    const y=(noise(i)*h+t*(weather===1?130+90*s:weather===2?12+22*s:0))%h;
    const x=(w+noise(i+32)*w+(weather===1?-y*.18:Math.sin(t+i)*5))%w;
    if(weather===1) {rect(x,y,1,6*s+2,"#c5f5ff9e");rect(x-1,y+6*s+2,1,3,"#f3ffff85");}
    if(weather===2) rect(x,y,1+2*s,1+2*s,cream);
    if(weather===3 && i%3===0) shine(x,y,Math.sin(t*3+i)>.91?1:0,i%2?cream:mint);
  }
  if (weather===3) {
    const phase=(t%4)/1.2;
    if (phase<1) for(const poly of custom||!sky.length?[[[12,65],[85,6]]]:sky) {
      const xs=poly.map(p=>p[0]);
      const x=px(Math.max(...xs)-(Math.max(...xs)-Math.min(...xs))*phase);
      const y=py(7+31*phase);
      for(let i=0;i<24;i++)rect(x+i,y-i*.6,1,1,i<10?cream:"#ffd4ea9d");
      shine(x,y,2,gold);
    }
  }
  c.restore();
  if(weather && env.glass) {
    c.globalCompositeOperation="destination-in";
    c.drawImage(env.glass,0,0,w,h);
    c.globalCompositeOperation="source-over";
  }
  for(let i=0;i<22;i++) {
    const x=noise(i+42)*w+4*Math.sin(t+i),y=(h+noise(i+11)*h-(t*(1+noise(i)*5))%h)%h;
    c.globalAlpha=Math.max(0,Math.sin(i+t)*.42);
    rect(x,y,1,1,light===2?gold:cream);
  }
  c.globalAlpha=1;
}

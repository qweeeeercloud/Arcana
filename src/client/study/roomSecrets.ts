import type { Sound } from "./palaceData";

// 物件和动效使用原画的 760 × 428 坐标。自定义房间不套用这些点位。
type Kind="vials"|"atlas"|"score"|"flowers"|"orrery"|"paper";
type Prop={kind:Kind;name:string;x:number;y:number;w:number;h:number;sound:Sound};
export const props:Record<string,Prop[]>={
  lab:[
    {kind:"vials",name:"试管架",x:307,y:284,w:55,h:42,sound:"glass"},
    {kind:"atlas",name:"蓝皮书",x:536,y:313,w:75,h:35,sound:"paper"}
  ],
  dorm:[
    {kind:"score",name:"摊开的书",x:120,y:280,w:73,h:32,sound:"paper"},
    {kind:"flowers",name:"床边小花",x:263,y:266,w:62,h:70,sound:"fur"}
  ],
  classroom:[
    {kind:"orrery",name:"书架上的星仪",x:728,y:75,w:57,h:56,sound:"brass"},
    {kind:"paper",name:"右前方的课桌",x:639,y:337,w:112,h:44,sound:"wood"}
  ]
};

type Response={time:number;count:number;start:number};
export type Reactions=Map<Prop,Response>;
export function knock(list:Reactions,p:Prop,now:number){
  const last=list.get(p);
  const count=last&&now-last.time<1200?last.count%5+1:1;
  // 持续连点只刷新近处的反馈，不把飞行中的画面拉回起点。
  let start=last?.start??-Infinity;
  if(count===3&&now-start>3400)start=now;
  list.set(p,{time:now,count,start});
  return count;
}

const ink="#382b51",cream="#fff8bb",gold="#ffae39",mint="#66ffe4";
const notes=["000111","000121","000100","000100","011100","122100","011000"];
const wing=["1100000","1221000","1322100","0122311","0012311","0122100","0111000"];
const bird=["00001111000","00012222100","00122221211","11123322210","01233332100","00122331000","00011110000"];
const slime=["000011110000","001122221100","012333322210","012222222210","122122221221","122144441221","122222222221","012223322210","001111111100"];
const plane=["00000000000000011","00000000000111121","00000001111222210","00011112222233100","11122222233311000","01111233333210000","00001133322100000","00000131222100000","00000112121000000","00000110011000000"];

export function paintSecrets(c:CanvasRenderingContext2D,list:Reactions,now:number,still=false){
  const pixel=(x:number,y:number,color:string,w=1,h=w)=>{
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);
  };
  function sprite(rows:string[],x:number,y:number,palette:string[],sx=2,sy=2){
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]!=="0")
        pixel(x+sx*i,y+j*sy,palette[Number(row[i])-1],Math.ceil(Math.abs(sx)),Math.ceil(sy));
    });
  }
  function star(x:number,y:number,r:number,color:string){
    pixel(x-r,y,color,2*r+1,1);pixel(x,y-r,color,1,2*r+1);pixel(x,y,"#fffef3",2);
  }
  for(const [p,a] of list){
    const age=now-a.time,since=now-a.start;
    if(age>1250&&since>3400){list.delete(p);continue;}
    const x=p.x,y=p.y-p.h*.33;
    const big=since>=0&&since<3400;
    const u=still ? .38 : since/3400;
    const t=still ? .34 : age/1250;
    const arc=Math.sin(Math.PI*u);
    const alpha=big?Math.min(1,arc*6):0;
    const level=Math.min(3,a.count);
    // 一碰就有回应，动作在物件边缘起落。
    if(age<1250)for(let i=0;i<level+2;i++){
      const v=t-i*.065;
      if(v<0||v>=.74)continue;
      c.globalAlpha=Math.min(1,(.74-v)*3);
      const dx=(i%2?-1:1)*Math.ceil(i/2),px=x+dx*9+Math.sin(v*10+i)*4,py=y-v*49;
      if(p.kind==="vials"){
        const r=2+i%3;
        pixel(px-r,py-r,"#184578",r*2+1);pixel(px-r+1,py-r+1,mint,r*2-1);
        pixel(px-r+1,py-r+1,"#fff",2);
      }else if(p.kind==="score"){
        sprite(notes,px,py-8,[ink,i%2?gold:cream],1.6,1.6);
      }else if(p.kind==="flowers"){
        const q=v*18+i;
        pixel(px,py,"#c02761",4);pixel(px+Math.sin(q)*2,py-1,"#ffd5ad",3);
      }else if(p.kind==="orrery"){
        const q=i*2+v*6;
        star(x+29*Math.cos(q),p.y+13*Math.sin(q)-7*Math.cos(q),3,cream);
      }else if(p.kind==="paper"){
        pixel(px,py,"#4d5991",5,3);pixel(px,py-1,cream,4,2);
      }else star(px,py,3,cream);
    }
    if(!big)continue;
    c.globalAlpha=alpha;
    switch(p.kind){
      case "vials":{
        const h=Math.abs(Math.sin(u*Math.PI*3)),s=1.65+h*.56;
        const bx=x-17+34*u,by=y-5-42*h;
        sprite(slime,bx-12,by-9*s,[ink,mint,"#f2fff8","#ff8493"],2,s);
        for(let i=0;i<3;i++)star(bx+19*Math.sin(i*3+u*9),by-24+i*8,2,cream);
        break;
      }
      case "atlas":{
        const stars=[[0,0],[0,-14],[-21,-4],[-17,-28],[-35,-44],[-11,-47],[0,-69],[11,-47],[35,-44],[17,-28],[21,-4],[0,-14]];
        const progress=Math.min(1,u*2.6)*(stars.length-1);
        for(let i=1;i<=progress+1&&i<stars.length;i++){
          const [ax,ay]=stars[i-1],[bx,by]=stars[i],q=Math.min(1,progress-i+1);
          for(let k=0;k<q;k+=.035)pixel(x+ax+(bx-ax)*k,y+ay+(by-ay)*k,"#b76738",3);
          for(let k=0;k<q;k+=.035)pixel(x+ax+(bx-ax)*k,y+ay+(by-ay)*k,gold,2);
          star(x+ax+(bx-ax)*q,y+ay+(by-ay)*q,2+Math.round(1+Math.sin(i+u*21)),cream);
        }
        break;
      }
      case "score":{
        const bx=x+52*u,by=y-18-41*arc+4*Math.sin(u*36);
        sprite(bird,bx-10,by,[ink,"#5ccded",cream]);
        const lift=Math.round(Math.sin(u*55)*5);
        pixel(bx-7,by+7+lift,ink,10,6);pixel(bx-6,by+8+lift,"#5387c9",8,4);
        sprite(notes,bx+13,by-6+lift,[ink,gold]);
        break;
      }
      case "flowers":{
        for(let i=0;i<3;i++){
          const bx=x+Math.sin(u*9+i*3)*arc*37,by=y-arc*(44+17*i);
          const scale=1.3+.75*Math.sin(u*50+i);
          for(const dir of [-1,1])sprite(wing,bx-dir*6*scale,by,[ink,["#ff9761","#ed87c9","#68d9ff"][i],cream],dir*scale);
        }
        break;
      }
      case "orrery":{
        for(let i=0;i<3;i++){
          const q=u*Math.PI*4+i*2,r=35+17*i,dx=Math.cos(q)*r,dy=Math.sin(q)*r*.56;
          const bx=x-23+dx*.68,by=p.y+dy-dx*.38;
          // 星体经过仪盘背面时由原画遮住。
          if(dy<0&&Math.hypot(bx-x,by-p.y)<18)continue;
          for(let k=1;k<12;k++){
            const b=q-k*.05;
            pixel(x-23+r*.68*Math.cos(b),p.y+r*(.56*Math.sin(b)-.38*Math.cos(b)),cream);
          }
          pixel(bx-5,by-3,ink,11,7);pixel(bx-3,by-5,ink,7,11);
          const color=[gold,mint,"#ff80ab"][i];
          pixel(bx-4,by-2,color,9,5);pixel(bx-2,by-4,color,5,9);pixel(bx-2,by-3,cream,3,3);
          if(i===2)for(let j=-9;j<=9;j++)pixel(bx+j,by+2-j*.28,cream,1,2);
        }
        break;
      }
      case "paper":{
        const flight=(v:number)=>[x-209*v+31*Math.sin(v*8),y-88*Math.sin(v*2.7)+15*Math.sin(v*15)];
        for(let j=1;j<18;j++){
          if(u<j*.008)break;
          const [px,py]=flight(u-j*.008);
          pixel(px,py,cream,2);
        }
        const [px,py]=flight(u);
        sprite(plane,px+13,py-12,[ink,"#fffde7","#97beee"],-2,1.5+.48*Math.cos(u*24));
        break;
      }
    }
  }
  c.globalAlpha=1;
}

const limit=(n:number)=>Math.max(0,Math.min(1,n));
const ink="#111831",bronze="#975032",gold="#ffbf53",glint="#fff4bb",aqua="#78ffec";

function brush(c:CanvasRenderingContext2D){
  c.clearRect(0,0,c.canvas.width,c.canvas.height);
  function rect(x:number,y:number,w:number,h:number,color:string){
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function disk(x:number,y:number,r:number,color:string){
    for(let j=-r;j<=r;j++){
      const dx=Math.floor(Math.sqrt(r*r-j*j));
      rect(x-dx,y+j,dx*2+1,1,color);
    }
  }
  return {rect,disk};
}

// 镜身上的调焦轮和透射光跟着原图走，镜面可以独立避开屏幕边缘。
export function focusWheel(c:CanvasRenderingContext2D,angle:number,focus:number){
  const {disk,rect}=brush(c);
  disk(13,8,8,ink);disk(13,8,6,bronze);disk(13,7,5,gold);
  for(let j=0;j<6;j++){
    const a=angle+j*Math.PI/3;
    rect(12+5*Math.cos(a),7+5*Math.sin(a),2,2,j===0?glint:"#85502d");
  }
  disk(13,8,2,ink);rect(12,6,2,2,glint);
  rect(23,34,15,2,"#45d7ff");rect(26,33,9,2,"#fffef0");
  c.globalAlpha=focus*.6;
  rect(28,27,5,6,"#93ffff");rect(26,31,9,2,"#93ffff");
  c.globalAlpha=1;
}

export function focusFrame(c:CanvasRenderingContext2D,focus:number,angle:number,accent:number){
  const {disk,rect}=brush(c);
  // 黄铜表圈、珐琅内圈与深蓝镜片。用错开一两格的同心圆表现左上方来光。
  disk(72,73,70,ink);disk(72,72,68,bronze);disk(72,70,67,gold);
  disk(71,69,65,glint);disk(72,71,64,"#db893e");
  disk(72,72,62,ink);disk(72,72,60,"#48759a");disk(72,73,58,"#192744");
  disk(72,73,55,"#35899b");disk(72,71,54,"#195475");disk(72,69,51,"#15395b");
  disk(72,66,46,"#102b4b");
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24+angle*.085;
    const x=Math.cos(a),y=Math.sin(a);
    rect(71+57*x,71+57*y,2,2,i%3?"#638aa8":glint);
    if(i%3===0)rect(71+54*x,71+54*y,2,2,gold);
  }
  for(const side of [-1,1]){
    const x=72+side*65;
    disk(x,72,5,ink);disk(x,72,3,gold);rect(x-2,70,4,2,glint);rect(x-2,72,5,1,bronze);
    rect(71,72+side*34,3,1,"#37647a");
    rect(71+side*45,72,6,1,"#3f829b");
  }
  for(let i=0;i<11;i++){
    const a=.46+i*.053+accent*.22;
    rect(70-65*Math.cos(a),70-65*Math.sin(a),4,4,"#fffad5");
    if(i<7)rect(71-50*Math.cos(a),71-50*Math.sin(a),3,2,"#77d8e4");
  }

  // 上下两把钥匙共用轮廓，只有中间的一齿反向。调焦时两侧的色散逐渐合拢。
  for(const side of [-1,1]){
    const y=72+side*19,offset=(1-focus)*6,tip=side<0?y+2:y-13;
    for(const ghost of [-1,1,0]){
      if(ghost&&offset<.5)continue;
      const dx=ghost*offset,dy=ghost*offset*.6;
      const metal=ghost?(ghost<0?"#52ffff":"#f78fa1"):gold;
      c.globalAlpha=ghost ? .36 : .5+.5*focus;
      if(!ghost){
        rect(50,y-5,61,12,ink);rect(95,y,13,15,ink);
        rect(76,tip-2,13,16,ink);disk(43,y+1,15,ink);
      }
      rect(50+dx,y-3+dy,59,8,metal);
      rect(97+dx,y+dy,9,13,metal);rect(78+dx,tip+dy,9,11,metal);
      disk(43+dx,y+dy,13,metal);disk(43+dx,y+dy,7,"#102b4b");
    }
    c.globalAlpha=.5+.5*focus;
    rect(56,y-3,52,2,glint);rect(56,y+3,53,2,bronze);
    rect(97,y+3,9,10,bronze);rect(97,y+2,7,9,gold);rect(97,y+3,2,7,glint);
    rect(78,tip,9,11,bronze);rect(78,tip,7,10,gold);rect(78,tip,2,10,glint);
    rect(78,tip,8,2,glint);
    rect(57,y-6,7,14,bronze);rect(57,y-6,5,12,gold);rect(57,y-6,2,10,glint);
    rect(67,y,8,1,"#df8937");rect(89,y,13,1,"#df8937");
    rect(38,y-12,10,2,glint);rect(31,y-5,2,9,glint);rect(38,y+11,11,2,bronze);
    rect(34,y-10,2,7,"#ffffef");rect(32,y-8,6,2,"#ffffef");

    c.globalAlpha=limit((focus-.7)*4);
    const cy=y-side*10,r=9+Math.round(accent*3);
    for(const i of [-1,1])for(const j of [-1,1]){
      rect(82+i*r-(i>0?4:0),cy+j*7,5,2,aqua);
      rect(82+i*r-(i>0?1:0),cy+j*7-(j>0?2:0),2,4,aqua);
    }
  }
  c.globalAlpha=1;
  // 三颗指示灯与三次轻点共用同一条焦距刻度。
  for(let i=0;i<3;i++){
    const x=61+i*11,lit=focus>[.25,.58,.92][i];
    disk(x,114,4,ink);disk(x,114,3,lit?"#239eb0":"#42637f");
    disk(x,113,2,lit?aqua:"#213953");
    if(lit)rect(x-1,112,2,2,"#edffff");
  }
}

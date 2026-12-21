// 与场景统一使用 760 × 428 的网格。环境细节独立于窗外天气，均受房间光影影响。
const marks={
  lab:["0001000","0012100","0112110","1222221","0112110","0012100","0001000"],
  dorm:["0100000110","0110022221","0111222211","0110021110","0100000100"],
  classroom:["00000110","00011210","00122110","01221100","01110000","10000000"]
};
export function paintLife(canvas:HTMLCanvasElement,id:string,now:number,age:number){
  const c=canvas.getContext("2d")!,t=now/1000;
  c.clearRect(0,0,760,428);
  function rect(x:number,y:number,w:number,h:number,color:string,alpha:number){
    c.globalAlpha=Math.min(1,Math.max(0,alpha));c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  if(id==="lab"){
    for(let i=0;i<5;i++){
      const u=(t*.57+i*.2)%1;
      rect(474+9*Math.sin(i*19+u*2),294-u*14,1+i%2,1+i%2,"#ccffff",.8*Math.sin(u*Math.PI));
    }
    const a=t*.72,x=380+64*Math.cos(a),y=214+64*Math.sin(a);
    for(let j=0;j<2;j++)rect(x-j*2,y-(1-j)*2,1+j*4,5-j*4,"#fffcc2",.46+.4*Math.cos(t*4));
  }else if(id==="dorm"){
    for(let i=0;i<3;i++){
      const u=(t*.28+i/3)%1,n=3+Math.round(u*3);
      const x=590+u*17+Math.sin(u*7)*4,y=259-u*41,a=.83*Math.sin(u*Math.PI);
      rect(x,y,n,1,"#fff9d6",a);rect(x,y+n-1,n,1,"#fff9d6",a);
      for(let j=1;j<n-1;j++)rect(x+n-j-1,y+j,1,1,"#fff9d6",a);
    }
  }else if(id==="math"){
    // 五盏灯错开明暗，光晕留在房间的昼夜滤镜下。
    for(const [x,y,r] of [[69,71,34],[235,72,26],[736,46,25],[234,259,31],[509,262,31]]){
      const glow=c.createRadialGradient(x,y,3,x,y,r);
      glow.addColorStop(0,"#fffbb0");glow.addColorStop(.46,"#ffb42e96");glow.addColorStop(1,"#ff9a0000");
      c.globalAlpha=.29+.16*Math.sin(t*2+x)+.055*Math.sin(t*5+y);
      c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
    }
    // 在茶杯原有的白汽上方延续两缕逐渐散开的热气。
    for(let i=0;i<2;i++)for(let j=0;j<11;j++){
      const u=(t*.31+i*.5+j*.018)%1;
      const x=231+Math.sin(10*u+t*1.9+i)*3+u*(i?6:-4);
      rect(x,331-37*u,2,2,"#fff6cf",.75*Math.sin(Math.PI*u)*Math.sin(Math.PI*j/11));
    }
    // 桌上只保留玻璃反光与匙柄的星点。
    const pulse=Math.max(0,Math.sin(t*1.2))**5;
    rect(322,300,30,13,"#75ffdf",.19*pulse);
    const glint=Math.max(0,Math.sin(t*1.35+3))**12;
    rect(425,308,9,1,"#fffdd7",glint);rect(429,304,1,9,"#fffdd7",glint);
    for(let i=0;i<6;i++){
      const u=(t*.105+i/6)%1,x=282+i*57+14*Math.sin(i+u*10),y=38+u*167;
      const alpha=.86*Math.sin(u*Math.PI),w=2+Math.round(Math.cos(i+u*20));
      rect(x-w,y,w*2,2,"#ffcd26",alpha);
      rect(x-1,y+2,3,1,"#ff9e10",alpha);
      rect(x+1,y+3,1,2,"#b75312",alpha);
    }
    for(let i=0;i<3;i++){
      const u=(t*.12+i/3)%1,x=57+i*295+12*Math.sin(u*8+i),y=18+u*(i===1?216:367);
      const a=.9*Math.sin(u*Math.PI);
      rect(x-3,y,6,2,"#ffb01e",a);rect(x-2,y+2,4,1,"#ffdf37",a);rect(x,y+3,1,2,"#bc640c",a);
    }
  }else if(id==="classroom"){
    for(let i=0;i<13;i++){
      const u=(t*.09+i*.37)%1;
      rect(66+(i*47)%216+u*35,306-u*109,i%2+1,2,"#fffccb",.57*Math.sin(u*Math.PI));
    }
  }
  if(age>=0&&age<5000&&Object.hasOwn(marks,id)){
    const motif=marks[id as keyof typeof marks];
    const [x0,y0,dir,color]=id==="lab"?[380,198,1,"#91ddff"] as const:
      id==="dorm"?[590,252,-1,"#ffac60"] as const:[335,184,1,"#a7ce52"] as const;
    for(let n=0;n<5;n++){
      const u=age/3700-n*.08;
      if(u<=0||u>=1)continue;
      const alpha=Math.min(1,Math.sin(u*Math.PI)*2.2);
      const x=x0+dir*(u*156+Math.sin(u*6+n)*18),y=y0-u*60-58*Math.sin(u*Math.PI)+n*5;
      const size=n===0?2:1;
      motif.forEach((row,j)=>{
        for(let i=0;i<row.length;i++)if(row[i]!=="0"){
          const flip=id==="classroom"?Math.cos(u*18):dir;
          rect(x+(i-row.length/2)*size*flip,y+j*size+Math.sin(i*.6+u*13)*.85,size,size,row[i]==="1"?color:"#fff9cc",alpha);
        }
      });
      for(let i=1;i<=4;i++)rect(x-dir*i*5,y+6+3*Math.sin(u*12-i),1,1,"#fff7d9",alpha*(1-i/5));
    }
  }
  c.globalAlpha=1;
}

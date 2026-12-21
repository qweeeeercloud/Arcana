// 以桌面原画的像素为单位。只画活动部分，透明帧直接透出原图。
export function paintDetail(c:CanvasRenderingContext2D,img:HTMLImageElement,inverse:boolean,t:number){
  c.clearRect(0,0,152,102);
  if(!img.naturalWidth)return;
  c.save();
  if(inverse){
    // 光沿钥匙齿移到匙柄，末端闪一下。
    const u=(t%4.8)/1.65;
    if(u<1){
      c.globalAlpha=Math.sin(Math.PI*u);
      c.fillStyle="#fffbd9";
      for(let i=0;i<6;i++)c.fillRect(45+Math.round(44*u)-i,48+i-Math.round(2*u),3,1);
      const r=Math.round(7*Math.max(0,1-Math.abs(u-.82)*6));
      if(r>0){
        c.fillRect(85-r,41,2*r+1,2);c.fillRect(85,41-r,2,2*r+1);
        c.fillRect(84,40,4,4);
      }
    }
  }else{
    const u=(t%5.4)/2.1;
    if(u<1){
      // 飞轮从侧面看是椭圆，手柄沿轮缘转一圈后停在原处。
      const angle=.56+Math.PI*(1-Math.cos(u*Math.PI));
      const x=Math.round(114+5*Math.cos(angle)),y=Math.round(41+16*Math.sin(angle));
      c.fillStyle="rgba(109,255,224,"+(.24*Math.sin(u*Math.PI))+")";
      for(let i=0;i<27;i++)c.fillRect(29+Math.round(u*51)-Math.floor(i/4),22+i,6,1);
      // 用轮缘上半圈和相邻墙面补上手柄移走后露出的区域。
      c.save();c.translate(0,82);c.scale(1,-1);
      c.drawImage(img,805,662,30,12,118,26,30,12);
      c.restore();
      c.strokeStyle="#de881b";c.lineWidth=3;
      c.beginPath();c.moveTo(117,41);c.lineTo(x+2,y);c.stroke();
      c.beginPath();c.roundRect(x,y-4,27,9,4);c.clip();
      c.drawImage(img,805,681,27,9,x,y-4,27,9);
    }
  }
  c.restore();
}

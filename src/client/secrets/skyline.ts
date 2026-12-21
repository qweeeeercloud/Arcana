
// Fourteen independent roof heights encode the address. Each digit can be
// recovered from the previous heights, so the skyline isn't a 32-bit hash.
export function skyline(address: number) {
  let offset = 3;
  return Array.from(String(address).padStart(14, "0"), (d, i) => {
    const floor = (Number(d) + offset) % 10;
    offset = (floor * 3 + i + 1) % 10;
    return floor;
  });
}

const scales = [
  [392,440,523,587,659,784,880,1047,1175,1319],
  [330,392,440,494,587,659,784,880,988,1175],
  [349,392,440,523,587,698,784,880,1047,1175],
];
export function melody(address: number) {
  const scale = scales[address % scales.length];
  return skyline(address).map(i => scale[i]);
}

// Sky, horizon, sun, highlights, mist, hills, lake, ink, roof, wall, shade, accent.
const skies = [
  "312363 c887bd ffe8a2 fffff4 9262a8 584281 575395 231c4b a74469 d38383 743e6a ffd16b",
  "205bb4 a2e7f4 fff5bb fffaff 76b9e1 5483b9 328bb3 203462 3865ae fff2c8 9da6c6 fda44d",
  "103657 65dbc0 fff4bb fffff9 5496aa 346484 245874 142440 267678 92c6a8 3c6974 ffb54e",
  "170e47 706acf fff4d9 fffbd5 594c9a 393069 272a63 151237 523382 827cc6 414376 ffad67",
  "bf4a68 ffd680 fff8c9 ffe5c5 ec8c75 b65d6e 9e5372 442345 a43352 e7a066 9d5164 ffe58a",
  "6978bc ffbdc3 fffee1 ffffff b784bc 746ab0 7560a7 35295a 914777 ffd5bf b887a1 ffad62",
  "226489 f1d9b2 fff7be ffffee 98beb8 508482 367f8b 17384d 9e493b ffddb4 c08e75 ffd470",
  "252659 ef7065 ffcc59 fff1a1 b75479 753763 703d76 25183c 9e3856 c87058 703251 ffea7d",
];

export function paintCity(canvas: HTMLCanvasElement, address: number, signed = false) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const extra = canvas.height - 120;
  ctx.setTransform(1,0,0,1,0,extra);
  const heights = skyline(address);
  let seed = heights.reduce((v, n) => Math.imul(v ^ n, 16777619), 2166136261);
  function roll(max: number) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed * max / 4294967296);
  }
  const [sky,horizon,sun,light,mist,hills,lake,ink,roof,wall,shade,gold] =
    skies[roll(skies.length)].split(" ").map(hex => "#" + hex);
  const rect = (x:number, y:number, w:number, h:number, color:string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x,y,w,h);
  };
  function disc(x:number,y:number,r:number,color:string) {
    for (let dy=-r; dy<=r; dy++) {
      const w = Math.round(Math.sqrt(r*r-dy*dy));
      rect(x-w,y+dy,2*w+1,1,color);
    }
  }
  const gradient = ctx.createLinearGradient(0,-extra,0,78);
  gradient.addColorStop(0,sky);
  gradient.addColorStop(1,horizon);
  ctx.fillStyle = gradient;
  ctx.fillRect(0,-extra,280,96+extra);
  for (let i=0;i<90;i++) {
    const x=roll(280), y=roll(52+extra)-extra;
    rect(x,y,1,1,light+"af");
    if (i<6) { rect(x-1,y,3,1,light); rect(x,y-2,1,5,light); }
  }
  const sx=35+roll(210), sy=18+roll(13), radius=10+roll(7);
  for (const r of [18,9,4]) disc(sx,sy,radius+r,sun+"19");
  disc(sx,sy,radius,sun);
  for(let i=0;i<10;i++) {
    const x=roll(315)-24,y=10+roll(45);
    rect(x-12,y,48,1,light+"50");
    for(let j=0;j<5;j++) {
      const h=1+roll(5);
      rect(x+j*5,y-h,9,h,light+"45");
    }
  }
  for (let layer=0;layer<2;layer++) {
    let y=54+layer*12, drift=0;
    for(let x=0;x<280;x++) {
      if (!roll(9)) drift=roll(3)-1;
      y=Math.min(68+layer*11,Math.max(36+layer*17,y+drift+roll(3)-1));
      rect(x,y,1,93-y,layer ? hills : mist);
      if (!layer && drift<=0) rect(x,y,1,roll(4),light+"7a");
    }
  }
  // Distant spires, then the fourteen waterfront houses.
  for(let i=0;i<46;i++){
    const x=roll(280),y=54+roll(26);
    rect(x,y,3+roll(9),90-y,shade);
    if(!roll(3)) rect(x+2,y-7,1,9,shade);
  }
  heights.forEach((level,i) => {
    const x=i*20+10, y=77-3*level, half=5+roll(4);
    const stone=roll(3) ? wall : shade;
    rect(x-half,y,half*2+1,92-y,ink);
    rect(x-half+1,y+1,half*2-1,90-y,stone);
    rect(x+1,y+1,half-1,90-y,shade);
    rect(x-half+1,y+1,1,90-y,light+"7f");
    const tower=roll(2);
    for(let k=0;k<=half+1;k++){
      const dy=tower ? 2 : 1;
      rect(x-k,y-(half+1-k)*dy,k*2+1,dy,ink);
      if(k>1){
        rect(x-k+1,y-(half+1-k)*dy,k*2-1,dy,roof);
        rect(x-k+1,y-(half+1-k)*dy,2,dy,gold);
      }
    }
    if(tower) {
      const tip=y-2*(half+1);
      rect(x,tip-6,1,7,ink); rect(x+1,tip-6,5,2,gold); rect(x+1,tip-4,3,1,gold);
    }
    rect(x-half,y+2,2*half+1,1,ink);
    for(let row=y+5;row<87;row+=6){
      for(const dx of [-3,2]){
        rect(x+dx-1,row,3,4,ink);
        if(roll(4))rect(x+dx-1,row+1,2,2,roll(3)?gold:light);
      }
    }
    if(!roll(3)) {
      disc(x,y+7,3,ink); disc(x,y+7,2,sun);
      rect(x,y+5,1,3,ink);rect(x,y+7,2,1,ink);
    }
    for(const edge of [-10,9]){
      const t=9+roll(14);
      for(let k=0;k<t;k++){
        const w=Math.floor(k/5);
        rect(x+edge-w,91-t+k,2*w+1,1,ink);
      }
    }
  });
  rect(0,91,280,4,ink);
  rect(0,91,280,1,gold);
  rect(0,95,280,25,lake);
  for(let y=0;y<25;y++){
    ctx.globalAlpha=.5-y*.012;
    ctx.drawImage(canvas,0,92-y*2+extra,280,1,roll(4)-2,95+y,280,1);
  }
  ctx.globalAlpha=1;
  for(let i=0;i<112;i++)rect(roll(280),96+roll(24),roll(7)+1,1,light+"66");
  for(let i=0;i<32;i++)rect(sx+roll(38)-19,96+roll(24),roll(9)+1,1,gold);
  for(let i=0;i<3;i++){
    const x=28+roll(218), y=99+roll(16);
    rect(x-6,y,13,1,ink);rect(x-4,y+1,9,1,ink);rect(x,y-12,1,12,ink);
    for(let k=0;k<9;k++)rect(x+1,y-10+k,1+Math.floor(k/2),1,light);
    rect(x+1,y-12,4,2,roof);
  }
  for(let i=0;i<5;i++) {
    const x=110+roll(55),y=roll(18)-12;
    rect(x,y,2,1,ink);rect(x+2,y+1,2,1,ink);rect(x+4,y,2,1,ink);
  }

  // Keep the keepsake above the rooftops, opposite the sun.
  const side = sx < 140 ? 1 : -1;
  const cx = 140 + side * 74, cy = 7;
  const spectrum = ["#ff4489","#ff8847","#ffec66","#39fca8","#36deff","#b388ff"];
  for(let i=0; i<68; i++) {
    const y = cy - 8 + Math.floor(i*i/200);
    spectrum.forEach((colour,k) => rect(cx+side*i,y+3*k,1,3,colour+"e8"));
  }
  for (const r of [37,33,29]) disc(cx,cy,r,light+"38");
  const sparkle = (x:number,y:number,r:number,colour:string) => {
    rect(x-r,y,2*r+1,1,colour); rect(x,y-r,1,2*r+1,colour);
    rect(x-1,y-1,3,3,light);
  };
  for (let i=0; i<12; i++) {
    const x=cx+(i%2 ? -1 : 1)*(30+roll(22)), y=cy-30+roll(55);
    sparkle(x,y,2+roll(3),spectrum[i%6]);
  }
  if (signed) {
    for(let i=0;i<36;i++) {
      const theta = i*Math.PI/18;
      const x=cx+Math.round(Math.cos(theta)*34), y=cy+Math.round(Math.sin(theta)*34);
      if(i%3)rect(x-1,y-1,3,3,spectrum[i%6]);
      else sparkle(x,y,4,"#ffee59");
    }
  }
  return cx;
}

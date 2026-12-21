// Each miniature is drawn on a 16 × 16 grid. The border sits outside it,
// so the same coloured pixels can be used at stamp and landscape scale.
const ink = "#211b4d";
const colours = [
  ["#4b5481",ink,ink],
  ["#ffffff","#fffbe2","#a6c5ee"],
  ["#ff9882","#ff454e","#b21755"],
  ["#ffde69","#ff9231","#d44a35"],
  ["#fffca5","#ffdb35","#f48a1d"],
  ["#b2ff7a","#4ede59","#118855"],
  ["#a1fff6","#1fe7cb","#0882a2"],
  ["#83eaff","#3485fc","#3734ab"],
  ["#e3a3ff","#9b55ff","#482399"],
  ["#ffb7eb","#ff5cae","#b12888"],
  ["#ffd387","#b96a3b","#6d3041"],
  ["#b6ddff","#7091c2","#36457a"],
];
const [K,W,R,O,Y,G,T,B,V,P,H,S] = colours;
type Colour = string[];
type Dot = {x:number; y:number; colour:string};

export const frameCount = 16;
export function relic(index:number, frame = -1): Dot[] {
  const angle = frame * 2 * Math.PI / frameCount;
  const wave = (distance:number, offset = 0) => Math.round(distance * Math.sin(angle + offset));
  const lift = (distance:number) => Math.round(distance * (1 - Math.cos(angle)) / 2);
  const field = Array.from({length:18}, () => Array<Colour | undefined>(18));
  function dot(c:Colour | undefined,x:number,y:number) {
    if (x>=0 && y>=0 && x<16 && y<16) field[y+1][x+1] = c;
  }
  function move(x:number,y:number,right:number,bottom:number,dx:number,dy:number) {
    if (!dx && !dy) return;
    const part = field.slice(y+1,bottom+2).map(row=>row.slice(x+1,right+2));
    part.forEach((row,j)=>row.forEach((_,i)=>dot(undefined,x+i,y+j)));
    part.forEach((row,j)=>row.forEach((c,i)=>{ if(c) dot(c,x+i+dx,y+j+dy); }));
  }
  function box(c:Colour,x:number,y:number,right:number,bottom:number) {
    for(let j=y;j<=bottom;j++) for(let i=x;i<=right;i++) dot(c,i,j);
  }
  function oval(c:Colour,x:number,y:number,rx:number,ry=rx) {
    for(let j=-ry;j<=ry;j++) for(let i=-rx;i<=rx;i++)
      if((i/(rx+.35))**2+(j/(ry+.35))**2<=1) dot(c,x+i,y+j);
  }
  function line(c:Colour,x:number,y:number,u:number,v:number) {
    const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    for(let i=0;i<=n;i++) dot(c,Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n));
  }
  function spark(c:Colour,x:number,y:number,r=1) {
    line(c,x-r,y,x+r,y); line(c,x,y-r,x,y+r); dot(W,x,y);
  }
  function peak(c:Colour,x:number,y:number,r:number) {
    for(let i=0;i<=r;i++) box(c,x-i,y+i,x+i,y+i);
  }
  function blossom(c:Colour,x:number,y:number,r:number) {
    for(const a of [-1,1]) for(const b of [-1,1]) oval(c,x+a*r,y+b*r,r);
    oval(Y,x,y,r);
  }
  function dial(c:Colour,x:number,y:number,r:number) {
    oval(c,x,y,r); oval(W,x,y,r-1); line(K,x,y,x,y-r+2); line(K,x,y,x+2,y+1);
  }
  function ship(c:Colour) {
    box(H,7,1,8,12);
    for(let i=0;i<7;i++) box(c,9,i+3,9+Math.floor(i*.8),i+3);
    box(Y,1,11,14,11);box(H,3,12,12,13);box(T,0,14,15,14);box(R,9,1,12,2);
  }
  switch(index) {
    // Arcade
    case 0:
      [3,2,4,1,3].forEach((n,i)=>{for(let j=0;j<n;j++)box([V,O,T,B,P][(i+j)%5],i*3,12-j*3,i*3+2,14-j*3);});
      for(let i=0;i<3;i++)box(Y,9,1+i*3,11,3+i*3);
      break;
    case 1:
      box(T,4,9,12,15);box(G,2,7,14,10);box(W,4,8,5,9);box(G,5,11,6,14);
      oval(O,8,3,3);oval(Y,8,3,2);box(W,7,1,7,4);
      break;
    case 2:
      box(H,2,14,13,15);peak(R,7,9,5);peak(Y,8,10,4);
      oval(S,8,8,6,3);box(K,0,5,15,6);oval(O,8,5,5,1);
      box(W,4,7,5,8);line(W,6,0,5,3);line(T,10,1,9,3);dot(G,9,5);
      break;
    case 3:
      for(const x of [2,7,12]) {oval([O,B,G][x%3],x,6,2,3);dot(W,x-1,5);}
      for(let i=0;i<5;i++){line(T,2+i*3,14,i*3,9);line(G,i*3,14,i*3+2,10);}
      box(G,1,13,14,14);
      break;
    case 4:
      box(H,6,6,9,15);box(Y,6,10,9,11);oval(R,8,6,5,4);oval(O,7,5,3,4);
      box(O,8,0,9,4);oval(Y,8,6,2,3);box(W,7,5,8,7);dot(Y,2,1);dot(Y,13,3);
      break;
    case 5:
      box(G,7,5,8,13);oval(G,4,6,3,2);oval(T,11,3,3,2);line(Y,7,8,2,5);line(W,8,6,13,2);
      oval(H,8,13,6,2);box(O,4,11,11,12);dot(Y,8,13);
      break;
    case 6:
      oval(B,4,7,3,6);oval(T,4,7,2,5);oval(K,4,7,1,4);
      oval(R,11,8,3,6);oval(O,11,8,2,5);oval(K,11,8,1,4);box(W,9,5,9,8);box(W,2,4,2,7);
      break;
    case 7:
      line(G,3,10,8,2);line(G,12,11,8,2);oval(G,11,2,3,1);
      oval(R,4,10,3);oval(P,11,12,3);box(W,2,9,3,9);box(W,9,11,10,11);
      break;
    case 8:
      oval(T,8,10,5);box(T,6,3,10,8);box(H,5,0,11,2);box(W,5,8,11,12);
      line(O,5,8,8,10);line(O,8,10,11,8);box(W,4,7,4,9);dot(R,8,11);
      break;
    case 9:
      peak(O,6,5,6);peak(Y,11,9,4);box(O,0,13,15,15);oval(Y,13,3,2);
      box(R,6,2,7,6);box(R,8,3,11,4);dot(Y,11,4);
      break;
    // Cinema
    case 10:
      box(H,0,3,15,13);box(R,1,4,14,5);
      for(let i=1;i<15;i+=2)box(W,i,6,i+1,12);
      for(const x of [2,4,8,10,12])box(K,x,6,x,9);
      box(Y,0,13,15,14);
      break;
    case 11:
      box(H,0,2,15,14);[R,Y,V,T].forEach((c,i)=>box(c,1+i*3,3,3+i*3,12));
      oval(Y,10,9,5);dial(O,10,9,4);box(W,2,5,2,9);
      break;
    case 12:
      box(B,3,1,12,14);box(K,5,2,11,13);box(T,4,2,8,13);box(Y,7,8,8,9);
      box(W,0,14,15,15);box(W,0,6,4,7);box(W,11,3,15,4);
      break;
    case 13:
      box(Y,7,1,8,14);peak(V,7,3,5);oval(T,7,8,7,2);box(Y,2,8,13,8);
      box(V,4,10,10,11);box(R,6,12,8,13);dot(W,3,7);
      break;
    case 14:
      box(R,4,6,11,15);peak(B,8,0,6);dial(Y,8,7,5);box(K,7,13,9,15);line(Y,1,2,4,4);line(Y,1,8,4,4);
      break;
    case 15:
      box(O,1,4,14,12);box(Y,0,5,15,11);box(R,2,6,8,7);box(V,2,9,6,9);
      for(const y of [4,6,8,10,12])dot(K,10,y);box(R,12,6,13,10);
      break;
    case 16:
      peak(O,8,8,7);peak(K,8,11,4);blossom(P,5,5,2);blossom(O,11,4,2);blossom(Y,13,10,1);dot(R,3,11);
      break;
    case 17:
      line(G,5,8,8,3);oval(G,4,3,3,1);oval(T,10,2,2,1);box(O,2,7,8,13);box(H,1,6,9,7);
      oval(H,10,12,4,2);box(K,2,14,14,15);box(Y,6,9,8,9);box(Y,6,11,8,11);
      break;
    case 18:
      for(const x of [3,8,12])line(S,x,4,8,11);
      oval(P,3,5,3,4);oval(T,12,5,3,4);oval(Y,8,3,3);oval(V,7,7,2);
      box(O,6,12,10,15);peak(R,8,10,3);dot(W,7,2);
      break;
    case 19:
      box(O,1,5,14,12);box(V,2,6,13,11);box(Y,0,3,15,5);box(Y,0,12,15,13);
      box(Y,6,6,9,11);oval(R,8,8,2);dot(W,7,7);box(T,3,7,4,9);box(T,11,7,12,9);
      break;
    // Books
    case 20:
      box(O,2,4,4,15);box(Y,3,5,6,9);box(R,2,10,12,11);box(H,10,12,12,15);oval(Y,12,3,3);
      box(H,2,3,6,4);box(W,4,10,8,10);
      break;
    case 21:
      oval(Y,12,8,3);oval(K,12,8,1);oval(W,6,8,5,4);box(P,1,5,11,6);box(T,2,9,10,10);
      box(Y,0,13,14,14);box(W,4,1,4,3);box(W,8,0,8,2);
      break;
    case 22:
      box(O,1,1,14,2);box(T,4,1,12,14);box(B,4,10,12,12);box(P,4,8,12,9);
      box(W,5,2,5,6);box(Y,4,13,12,13);for(let x=4;x<=12;x+=2)dot(W,x,15);
      break;
    case 23:
      oval(R,4,5,4);oval(Y,11,4,3);oval(O,9,11,4);box(W,2,3,4,3);
      box(W,10,3,11,3);box(Y,7,10,9,10);dot(T,1,13);
      break;
    case 24:
      box(K,3,12,5,15);box(K,10,12,12,15);box(R,2,3,13,13);box(Y,3,1,12,3);box(K,3,4,12,9);
      box(T,4,5,6,8);box(T,9,5,11,8);box(Y,3,10,5,11);box(Y,10,10,12,11);box(S,6,12,9,13);
      break;
    case 25:
      oval(H,8,8,7);oval(G,8,8,6);line(T,8,3,8,13);line(T,5,5,5,11);line(T,11,5,11,11);
      oval(Y,8,8,1);box(O,0,13,6,15);box(Y,9,13,15,15);
      break;
    case 26:
      line(H,7,7,14,14);line(O,8,7,15,14);oval(Y,6,6,6);oval(K,6,6,5);oval(B,6,6,4);
      line(W,3,6,6,3);dot(T,8,7);box(R,12,11,13,12);
      break;
    case 27:
      oval(Y,8,8,7);oval(B,8,8,5);box(T,4,6,12,9);box(B,4,9,12,10);
      oval(O,8,8,2,1);box(O,5,7,5,9);dot(K,9,8);dot(W,10,5);
      for(const x of [3,13])for(const y of [4,12])dot(W,x,y);
      break;
    case 28:
      oval(Y,4,5,4);oval(Y,11,5,4);oval(O,4,11,3);oval(O,11,11,3);
      oval(P,4,5,2);oval(P,11,5,2);box(K,7,4,8,12);line(K,5,1,8,5);line(K,11,1,8,5);
      break;
    case 29:
      peak(G,7,4,7);box(G,0,12,15,15);box(T,4,0,11,5);peak(Y,7,5,3);
      for(let i=0;i<7;i++)box(i%2?O:Y,5-i%3,i+9,10+i%5,i+9);
      break;
    // Folklore
    case 30:
      oval(G,11,3,4,2);oval(T,4,2,3,1);oval(P,5,8,4,5);oval(R,10,8,4,5);
      oval(P,8,11,4,3);box(W,3,6,4,8);line(O,8,5,8,9);dot(Y,8,14);
      break;
    case 31:
      box(O,6,4,10,15);box(R,7,6,9,14);blossom(P,6,5,2);blossom(W,11,8,2);
      box(Y,7,12,9,12);dot(W,1,9);dot(P,13,1);
      break;
    case 32:
      box(H,3,7,13,14);peak(O,8,1,7);peak(Y,8,2,3);box(K,6,10,9,14);box(T,11,9,12,11);
      box(G,0,13,4,15);box(G,12,13,15,15);dot(W,2,2);dot(W,12,4);
      break;
    case 33:
      box(H,2,0,3,15);box(R,4,2,13,9);box(O,8,4,14,10);box(Y,5,3,9,7);
      box(K,7,4,7,6);dot(K,6,5);dot(K,8,5);box(Y,1,0,4,1);
      break;
    case 34:
      oval(O,8,5,3);line(K,1,4,4,6);line(K,4,6,7,4);box(T,1,10,15,13);
      oval(B,3,12,3,2);oval(B,12,12,3,2);peak(S,8,7,5);peak(W,8,7,2);
      break;
    case 35: ship(P);blossom(P,3,4,1);box(G,11,14,14,15);break;
    case 36:
      oval(T,7,13,7,2);oval(P,7,7,3,5);
      for(let i=0;i<6;i++){box(P,1+i,6+i,3+i,7+i);box(R,12-i,6+i,14-i,7+i);}
      oval(Y,7,10,2,2);box(W,6,4,7,6);
      break;
    case 37:
      oval(O,7,5,3,4);box(R,7,0,8,2);oval(Y,7,6,1,2);box(W,5,8,9,13);
      box(R,5,10,8,12);box(Y,2,14,12,15);dot(Y,1,5);dot(P,13,2);
      break;
    case 38:
      box(Y,7,1,8,14);box(H,5,13,7,15);oval(V,7,7,7,4);oval(P,7,7,4,4);box(W,7,3,8,8);
      box(K,0,9,14,11);box(T,0,9,14,10);dot(B,2,13);dot(B,13,13);
      break;
    case 39:
      box(Y,5,11,10,14);box(O,3,14,12,15);oval(V,8,9,6,3);oval(P,8,9,4,2);
      oval(Y,8,4,3,4);oval(W,8,5,1,2);line(T,2,7,7,11);line(T,14,7,9,11);
      break;
    // Space
    case 40:
      oval(T,8,7,6);oval(B,8,7,4);oval(G,8,8,3);oval(Y,9,8,1);
      box(W,4,4,5,6);box(V,2,12,14,14);box(Y,6,13,10,13);
      break;
    case 41:
      oval(O,4,5,4);oval(Y,12,8,3);box(O,0,12,15,15);peak(H,5,9,5);peak(R,11,11,4);box(Y,0,14,8,14);
      break;
    case 42:
      box(H,1,9,14,14);box(O,0,8,15,10);box(Y,6,11,9,12);
      oval(O,8,5,6,2);box(H,2,4,14,5);oval(Y,8,3,6,2);box(W,5,2,8,2);
      break;
    case 43:
      box(B,0,5,14,12);box(V,0,4,13,5);box(Y,1,6,3,8);box(T,5,6,7,8);box(Y,9,6,11,8);box(R,12,9,15,11);
      oval(S,3,13,2);oval(S,12,13,2);box(W,9,1,9,3);box(Y,8,2,10,2);dot(Y,3,1);
      break;
    case 44:
      for(let i=0;i<6;i++)box(H,1+i,9+i,14-i,9+i);
      box(Y,5,4,10,8);peak(T,8,0,4);box(G,1,8,14,9);oval(G,3,6,2);oval(G,12,5,3);
      line(T,7,10,7,15);dot(W,8,11);
      break;
    case 45:
      oval(R,8,9,6,4);box(O,2,12,14,14);oval(W,8,9,3);oval(B,8,9,2);
      box(R,1,1,14,3);box(R,0,2,3,5);box(R,12,2,15,5);box(W,3,1,8,1);
      break;
    case 46:
      oval(V,8,8,7);oval(K,8,8,6);oval(R,8,8,4);oval(O,8,8,3);oval(Y,8,8,1);dot(W,6,6);
      break;
    case 47:
      oval(B,8,8,7);oval(G,5,5,3,2);oval(G,6,10,2,3);oval(T,12,6,2,3);line(W,1,4,6,2);
      box(Y,4,0,5,2);box(O,10,0,11,3);box(W,9,11,13,11);
      break;
    case 48:
      line(H,1,14,13,11);line(H,2,11,13,14);oval(R,7,8,5,4);
      peak(O,6,1,5);oval(O,7,8,4);oval(Y,8,9,2);line(H,9,7,15,1);box(W,10,3,13,6);
      break;
    case 49:
      oval(R,7,12,7,3);oval(O,11,11,4,3);line(G,8,11,8,3);oval(G,4,5,3,2);oval(T,11,3,3,2);
      oval(Y,5,12,3,2);dot(H,6,11);dot(H,4,13);
      break;
    // Music
    case 50:
      oval(O,5,10,4);oval(Y,8,7,3);line(H,4,11,13,2);line(H,5,11,14,2);box(O,12,1,15,3);box(K,3,10,5,12);
      line(W,5,9,12,2);line(Y,8,15,15,5);dot(P,1,3);
      break;
    case 51:
      oval(Y,7,6,6);oval(K,10,4,5,4);box(W,11,2,11,6);box(W,9,4,13,4);dot(T,6,0);
      box(T,2,13,13,13);box(B,5,15,10,15);
      break;
    case 52:
      box(V,4,3,5,11);box(P,12,1,13,9);box(T,4,2,13,4);box(T,9,1,13,2);
      oval(V,3,12,3,2);oval(P,11,10,3,2);box(Y,8,7,8,14);oval(Y,7,14,2,1);
      break;
    case 53:
      oval(W,10,10,5,3);oval(S,11,10,3,2);box(W,4,4,6,11);oval(W,5,4,2);
      box(O,0,4,3,5);dot(K,4,3);line(W,10,10,15,6);box(T,1,14,15,15);
      break;
    case 54:
      ship(W);box(B,1,13,14,14);box(T,2,15,7,15);box(P,3,4,4,8);oval(P,2,8,2,1);box(Y,4,4,6,5);
      break;
    case 55:
      box(R,2,0,13,15);box(H,5,1,10,15);oval(Y,8,9,5);oval(K,8,9,3);
      box(O,6,2,10,6);box(Y,7,3,9,5);dot(W,8,4);
      break;
    case 56:
      peak(G,6,2,6);peak(W,6,2,2);peak(T,11,6,4);box(B,0,10,15,14);line(W,2,10,11,12);line(T,5,14,11,12);
      break;
    case 57:
      blossom(P,5,5,2);box(V,5,3,5,8);blossom(T,11,11,2);box(B,11,9,11,14);
      dot(Y,1,12);dot(Y,13,3);
      break;
    case 58:
      box(P,0,5,3,11);box(P,12,5,15,11);oval(R,8,8,5);oval(W,8,8,4);
      line(G,6,11,10,5);line(R,4,9,7,4);line(R,9,12,12,7);
      break;
    case 59:
      line(G,8,5,8,15);oval(G,5,11,3,1);oval(T,11,13,2,1);oval(R,7,5,5);
      oval(P,8,4,3);oval(R,7,5,2);dot(Y,8,5);
      break;
    // Gallery
    case 60:
      oval(B,7,7,7);oval(V,7,7,6);line(T,1,8,11,4);line(T,4,11,14,7);
      box(Y,7,0,8,14);box(Y,1,6,14,7);oval(Y,7,7,3);oval(W,7,7,1);
      break;
    case 61:
      peak(B,9,7,6);peak(W,9,7,2);oval(T,5,8,5,6);oval(B,6,9,4,5);oval(K,8,8,3);
      box(W,4,1,10,3);box(W,9,3,12,5);box(B,0,12,15,15);box(T,3,13,14,14);dot(W,13,1);
      break;
    case 62:
      box(H,0,11,15,14);box(T,9,8,12,15);dial(Y,7,6,6);box(T,10,9,12,13);box(W,11,10,11,13);
      break;
    case 63:
      box(Y,1,0,14,15);box(H,2,1,13,14);box(T,3,2,12,13);peak(G,7,6,4);
      box(B,3,10,12,13);oval(Y,10,5,2);dot(W,2,1);dot(W,13,14);
      break;
    case 64:
      oval(O,8,4,4);oval(K,8,4,2);box(Y,7,6,9,10);oval(B,8,11,4);
      oval(T,8,11,3);oval(W,7,10,2);dot(W,13,5);
      break;
    case 65:
      oval(R,8,11,7,4);oval(B,8,11,5,2);box(T,0,12,15,15);box(Y,0,6,15,7);
      for(const x of [1,5,10,14])box(H,x,3,x+1,6);
      box(O,0,3,15,3);box(W,2,13,7,13);
      break;
    case 66:
      oval(Y,11,3,3);peak(B,6,2,6);peak(T,5,5,5);peak(G,10,7,5);
      box(T,0,13,15,15);box(Y,9,13,13,14);box(W,1,11,8,11);dot(W,6,4);
      break;
    case 67:
      oval(B,7,10,7,4);oval(G,6,11,6,2);oval(T,12,8,3,2);
      blossom(P,6,6,2);box(W,1,8,4,8);blossom(W,12,11,1);dot(Y,13,2);
      break;
    case 68:
      box(G,7,9,8,15);oval(G,4,13,3,1);oval(T,11,12,3,1);
      for(const [x,y] of [[3,3],[7,2],[11,3],[12,6],[10,9],[6,10],[3,9],[2,6]])oval(Y,x,y,2);
      oval(O,7,6,4);oval(H,7,6,3);dot(Y,6,5);dot(Y,8,6);dot(Y,7,8);
      break;
    case 69:
      box(V,0,8,5,12);box(P,10,8,15,12);box(O,4,7,6,9);box(Y,9,7,11,9);
      box(Y,7,0,8,5);box(W,4,2,11,3);dot(W,7,10);box(T,7,12,8,15);
      break;
    // Curiosities
    case 70:
      peak(V,4,2,2);peak(V,10,2,2);oval(V,7,6,5,3);dot(Y,5,6);dot(Y,9,6);
      box(O,2,8,13,14);box(Y,0,8,15,10);box(R,6,8,9,14);box(W,11,11,12,12);
      break;
    case 71:
      oval(W,5,4,2,4);oval(W,11,4,2,4);box(P,5,2,5,6);box(P,11,2,11,6);
      oval(W,8,10,6,5);box(K,5,9,5,10);box(K,11,9,11,10);box(P,7,11,8,11);dot(P,4,11);dot(P,12,11);
      break;
    case 72:
      box(Y,2,8,13,12);for(let n=0;n<5;n++){line(O,1+n,10,1,4+n);line(O,14-n,10,14,4+n);}
      peak(Y,7,3,5);oval(R,7,9,2);box(Y,1,12,14,13);box(T,0,14,15,15);
      for(const x of [1,7,14])oval(Y,x,3,1);
      break;
    case 73:
      box(H,7,1,8,5);oval(G,11,2,3,1);oval(R,5,9,4,5);oval(R,10,9,4,5);
      oval(P,4,8,1,2);dot(W,4,7);box(R,7,6,8,12);
      break;
    case 74:
      oval(T,8,8,7);oval(K,8,8,5);box(Y,3,5,12,6);line(Y,6,7,5,11);box(Y,9,6,10,11);dot(W,11,11);
      break;
    case 75:
      box(W,0,8,7,9);peak(B,7,2,6);peak(T,7,5,4);peak(V,7,9,4);
      [R,O,Y,G,T,B,V].forEach((c,i)=>line(c,8,8,15,i*2+1));
      break;
    case 76:
      oval(Y,8,13,2);box(R,7,1,9,3);oval(O,8,8,5,6);box(Y,1,11,14,12);
      box(P,3,8,13,9);box(W,5,5,6,7);dot(T,2,2);dot(T,14,4);
      break;
    case 77:
      oval(T,4,8,4,5);oval(P,11,8,4,5);oval(K,4,8,2,3);oval(K,11,8,2,3);
      line(Y,5,5,10,11);line(Y,6,5,11,11);line(B,6,11,9,6);
      break;
    case 78:
      for(const x of [1,5,9,13]){box(V,x,2,x+1,13);box(T,x,5,x+1,10);}
      box(W,0,7,15,8);box(Y,4,1,5,6);box(Y,9,9,10,14);
      break;
    case 79:
      for(let j=0;j<4;j++)for(let i=0;i<5;i++)if(j>1||i===0||i===4||j===1&&i>1)
        box([P,O,Y,G,B][i],i*3,j*3+2,i*3+2,j*3+4);
      break;
  }
  // Pose individual parts before computing the ink outline and edge lighting.
  // A negative frame requests the original still image.
  if (frame >= 0) switch(index) {
    case 0: {
      const drop = Math.min(3, Math.floor(frame / 2));
      move(9,1,11,9,0,drop);
      if (frame >= 8 && frame < 12) box(W,0,12,14,14);
      if (frame >= 12) { move(0,12,14,14,0,4); move(0,0,14,11,0,3); }
      break;
    }
    case 1: {
      const width = Math.abs(Math.round(3*Math.cos(angle)));
      for (let y=0;y<7;y++) for (let x=5;x<12;x++) dot(undefined,x,y);
      oval(O,8,3,width,3);oval(Y,8,3,Math.max(0,width-1),2);
      const shine = 8 + Math.round(Math.sin(angle)*width);
      line(W,shine,2,shine,4);
      break;
    }
    case 2: {
      for(let i=0;i<3;i++){
        const y=5-(frame+i*5)%6;
        dot(i===1?Y:W,4+4*i+wave(1,i),y);
      }
      box(frame%4<2?R:Y,4,12,11,13);
      break;
    }
    case 3: {
      for(let i=0;i<3;i++){
        const y=Math.round(2*Math.max(0,Math.sin(angle-i*1.7)));
        move(5*i,3,5*i+4,8,0,-y);
        line(G,2+5*i,14,2+5*i+wave(2,i),10);
      }
      break;
    }
    case 4: {
      move(4,0,11,3,wave(2),lift(1));
      oval(Y,8+wave(1),6,2,2+frame%3);
      line(W,7,7,8+wave(1),4+frame%3);
      dot(O,12+wave(2),7-frame%8);
      break;
    }
    case 5: {
      move(1,4,6,8,0,lift(2));move(9,0,14,6,wave(1),lift(2));
      line(G,7,8,11+wave(1),3+lift(2));
      spark(Y,2,2+wave(1));
      break;
    }
    case 6: {
      const x=frame<8?4:11;
      oval(frame<8?Y:T,x,3+frame%8,1);
      line(W,frame<8?11:4,11-frame%8,frame<8?11:4,12-frame%8);
      break;
    }
    case 7: {
      move(0,7,7,13,wave(1),-lift(2));move(8,9,15,15,wave(1),-lift(3));
      line(G,8,2,3+wave(1),8-lift(2));line(G,8,2,12+wave(1),10-lift(3));
      break;
    }
    case 8: {
      move(3,0,13,15,wave(1),-lift(1));
      for(let x=0;x<16;x++) dot(x%4===0?W:B,x,14+wave(1,x*.6));
      break;
    }
    case 9: {
      for(let x=8;x<12;x++)move(x,3,x,4,0,wave(1,(8-x)*.75));
      line(W,frame,14,frame+2,14);
      break;
    }
    case 10: {
      const key=[0,2,4,3,6,5,4,2][frame>>1];
      box(T,1+key*2,10,2+key*2,12);
      box(Y,1+key*2,6,1+key*2,9);
      break;
    }
    case 11: {
      oval(W,10,9,3);line(K,10,9,10+wave(3),9-wave(3,Math.PI/2));
      line(R,10,9,12,10);move(1,3,3,12,0,-lift(2));
      break;
    }
    case 12: {
      box(Y,5,2,11,13);box(W,6,2,11,9);
      box(T,4,2,8-lift(4),13);box(O,7-lift(4),8,8-lift(4),9);
      move(11,3,15,4,-lift(2),0);
      break;
    }
    case 13: {
      move(2,1,13,5,wave(2),0);
      line(Y,7+wave(2),4,7,8);box(W,7+wave(5),7,8+wave(5),8);
      break;
    }
    case 14: {
      oval(W,8,7,4);line(K,8,7,8+wave(4),7-wave(4,Math.PI/2));
      line(B,8,7,6,9);
      if(frame>8 && frame<12){line(Y,2,0,0,5);line(W,0,5,4,4);line(Y,4,4,1,10);}
      break;
    }
    case 15: {
      move(11,4,15,12,0,lift(3));
      for(let y=4;y<=4+lift(8);y++)dot(undefined,10,y);
      if(frame>5 && frame<12)oval(R,5,8,2);
      break;
    }
    case 16: {
      for(let i=0;i<3;i++) {
        const y=(frame+i*5)%16;
        box([Y,P,R][i],2+5*i+wave(1,i),y,3+5*i+wave(1,i),y+1);
      }
      break;
    }
    case 17: {
      move(0,0,15,5,wave(1),lift(2));
      line(G,5,6,8+wave(1),3+lift(2));dot(T,13,frame%10);
      break;
    }
    case 18: {
      move(0,0,15,8,wave(1),lift(2));
      line(S,8,11,4+wave(1),7+lift(2));line(S,8,11,12+wave(1),7+lift(2));
      break;
    }
    case 19: {
      move(0,3,15,5,0,-lift(3));box(Y,2,6-lift(3),13,6);
      if(frame>3 && frame<13)spark(W,7+wave(3),4,2);
      break;
    }
    case 20: {
      move(9,0,15,7,0,lift(3));box(Y,8,13,15,14);
      if(frame>6 && frame<11)line(O,9,13,15,13);
      break;
    }
    case 21: {
      for (let x=3;x<=9;x+=5) {
        for(let j=0;j<4;j++)dot(W,x+wave(1,j+x),j);
      }
      line(H,2,5,9,5);dot(Y,4+wave(2),5);
      break;
    }
    case 22: {
      for(let y=3;y<=15;y++)move(4,y,12,y,Math.round(wave(2,-y*.4)*y/15),0);
      break;
    }
    case 23: {
      move(0,0,7,8,lift(2),0);
      move(9,0,15,7,0,lift(2));
      move(5,9,13,15,-lift(4),0);
      break;
    }
    case 24: {
      move(2,1,13,11,0,frame%4===2?-1:0);
      for(const x of [4,11])dot(W,x+wave(1),13+wave(1,Math.PI/2));
      line(Y,15-frame,15,17-frame,15);
      break;
    }
    case 25: {
      oval(K,8,8,lift(4),5);oval(Y,8-lift(4),8,1);line(O,7-lift(3),13,10,13);
      if(frame>=5&&frame<=11)line(Y,8,8,10,10);
      break;
    }
    case 26: {
      oval(T,6+wave(2),6-wave(2,Math.PI/2),1);
      line(W,3,6+wave(2),6,3+wave(2));
      break;
    }
    case 27: {
      box(T,4,6,12,9);oval(O,8+wave(2),8,2,1);line(O,5+wave(2),7,5+wave(2),9);
      dot(K,9+wave(2),8);dot(W,10+wave(1),8-frame%5);
      break;
    }
    case 28: {
      const fold = Math.round(4*Math.sin(angle)**2);
      for(let y=1;y<15;y++) {
        const row=field[y+1].slice();
        for(let x=0;x<16;x++) {
          if(x===7||x===8)continue;
          const from=Math.round((x-7.5)*7/(7-fold)+7.5);
          dot(row[from+1],x,y);
        }
      }
      break;
    }
    case 29: {
      for(let i=0;i<3;i++){
        const y=6+(frame+i*4)%10;
        box(W,7-i,y,8+i,y);
      }
      break;
    }
    case 30: {
      move(8,0,15,4,0,lift(2));
      line(G,8,4,13,2+lift(2));spark(W,4+wave(1),7-wave(2));
      break;
    }
    case 31: {
      move(10,4,15,11,0,-lift(2));
      dot(P,1+wave(1),frame);dot(W,3+wave(1),(frame+7)%16);
      break;
    }
    case 32: {
      box(frame<8?Y:O,11,9,12,11);
      for(let i=0;i<4;i++)dot(W,1+4*i+wave(1,i),(frame+i*4)%14);
      line(W,6,3,2,7);
      break;
    }
    case 33: {
      for(let x=5;x<15;x++)move(x,1,x,11,0,Math.round(wave(2,-x*.55)*(x-4)/10));
      break;
    }
    case 34: {
      move(0,3,6,6,lift(7),-lift(2));
      line(T,0,11+wave(1),4,11-wave(1));dot(W,11,11);
      break;
    }
    case 35: {
      move(1,2,5,6,lift(1),lift(3));move(7,0,15,10,0,wave(1));
      line(W,frame,14,frame+2,14);
      break;
    }
    case 36: {
      move(0,5,4,11,lift(2),-lift(2));move(10,5,14,11,-lift(2),-lift(2));
      oval(Y,7,10-lift(2),2);dot(W,7,7-lift(2));
      if (frame >= 4 && frame <= 12) {
        const rise = Math.floor((frame-4)/2);
        spark(Y,5+rise,5-rise,frame === 12 ? 0 : 1);
        dot(W,10-wave(2),6-rise);
      }
      break;
    }
    case 37: {
      move(3,0,11,6,wave(1),frame%3-1);line(Y,7,7,7+wave(2),3);
      dot(P,12,12-frame%10);
      break;
    }
    case 38: {
      for(let i=0;i<5;i++){
        const y=(frame*2+i*3)%16;
        if(y<4||y>11)line(T,i*3,y,i*3-1,y+1);
      }
      move(0,3,14,10,1,0);
      break;
    }
    case 39: {
      oval(Y,8,5,2+lift(1),2+lift(2));
      oval(W,8,5,1,1+lift(1));line(T,5,9,10,9);spark(P,2,6+wave(3));
      break;
    }
    case 40: {
      oval(B,8,7,4);oval(G,8,7+wave(2),3,2);dot(Y,9,7+wave(2));
      dot(W,10,8-frame%6);box(T,4,13,4+frame%8,13);
      break;
    }
    case 41: {
      move(0,1,8,8,0,lift(4));move(9,5,15,10,0,-lift(4));
      peak(H,5,9,5);peak(R,11,11,4);
      break;
    }
    case 42: {
      move(1,0,14,3,0,-lift(1));move(1,10,14,14,0,lift(1));
      line(P,3,4,12,4);spark(Y,2+frame%12,9);
      break;
    }
    case 43: {
      for (let x=1;x<12;x+=4)box(((frame>>1)+x/4)%3<1?W:O,x,6,x+2,8);
      for (const x of [3,12])line(K,x,13,x+wave(2),13+wave(2,Math.PI/2));
      break;
    }
    case 44: {
      move(0,0,15,13,0,lift(1));line(T,7,10,7,15);
      dot(W,7,10+frame%6);dot(B,9,11+(frame+2)%5);
      break;
    }
    case 45: {
      move(0,1,15,5,wave(1),frame%4<2?-1:0);
      dot(W,8+wave(2),9+wave(2,Math.PI/2));
      break;
    }
    case 46: {
      oval(K,8,8,5);oval(R,8+wave(2),8,3);oval(O,8+wave(2),8,2);
      dot(W,8+wave(2),7);
      break;
    }
    case 47: {
      for(let y=3;y<=12;y++) {
        const offset=Math.round(Math.sqrt(42-(y-8)**2));
        for(let x=8-offset;x<=8+offset;x++) {
          const longitude=(x+frame+Math.abs(y-7))%16;
          dot(longitude<5||longitude===10?G:B,x,y);
        }
      }
      box(T,3,1,5,2);line(Y,10,2,10,frame%3);
      break;
    }
    case 48: {
      move(9,1,15,7,0,lift(2));oval(O,7,8,3,3);peak(Y,7+wave(1),4+frame%3,3);
      dot(Y,4+wave(2),10-frame%10);
      break;
    }
    case 49: {
      move(2,1,14,7,wave(1),lift(2));move(2,10,8,14,0,-lift(2));
      box(G,7,8,8,10);dot(O,10,10+frame%5);
      break;
    }
    case 50: {
      line(Y,8-wave(2),15,15,5-wave(3));line(W,2,9+wave(3),9,2+wave(3));
      dot(P,1+wave(1),4-wave(2));
      break;
    }
    case 51: {
      line(T,2+wave(2),13,13-wave(2),13);line(B,5-wave(3),15,10+wave(3),15);
      spark(W,11,4,1+lift(2));
      break;
    }
    case 52: {
      move(0,11,5,14,0,-lift(3));move(9,9,14,12,0,wave(2));
      move(6,12,8,15,0,-Math.round(3*Math.sin(angle)**2));
      break;
    }
    case 53: {
      move(0,2,7,8,0,lift(2));oval(W,11,9,3,2);line(W,10,9,15,6-wave(3));
      line(B,frame,14,frame+2,14);
      break;
    }
    case 54: {
      move(0,3,5,9,0,wave(2));move(7,1,14,10,0,Math.round(Math.sin(angle*3)));
      line(W,frame,13,frame+3,13);
      break;
    }
    case 55: {
      const knock=[0,2,0,2,0,2,0,1,2,3,3,3,2,1,0,0][frame];
      oval(H,8,9,5);oval(Y,8,9-knock,5,5-knock);oval(K,8,9-knock,3,3-knock);
      box(Y,7,3,9,5);
      if (knock >= 2) {
        const reach = frame < 8 ? 1 : frame % 3;
        for (const side of [-1,1]) line(W,8+side*5,5,8+side*(5+reach),5-reach);
      }
      break;
    }
    case 56: {
      for(let y=10;y<=14;y++)box(B,0,y,15,y);
      for(let i=0;i<3;i++)line(i===1?T:W,(frame+5*i)%16,10+i*2,(frame+5*i)%16+3,11+i*2);
      break;
    }
    case 57: {
      move(1,1,8,8,lift(1),lift(2));move(9,8,15,15,-lift(2),-lift(2));
      box(P,3,4,6,4+frame%3);dot(Y,10,12-wave(2));
      break;
    }
    case 58: {
      move(0,5,2,11,0,wave(2));move(14,5,15,11,0,-wave(2));
      oval(W,8,8,4);line(R,8+wave(4),8-wave(4,Math.PI/2),8-wave(4),8+wave(4,Math.PI/2));
      break;
    }
    case 59: {
      move(2,0,12,8,wave(1),lift(2));move(0,10,6,12,0,wave(1));dot(Y,13+wave(1),frame);
      break;
    }
    case 60: {
      for(let i=0;i<4;i++) {
        const a=angle+i*Math.PI/2;
        line(i%2===0?T:W,7+Math.round(4*Math.cos(a)),7+Math.round(4*Math.sin(a)),7+Math.round(6*Math.cos(a+.4)),7+Math.round(6*Math.sin(a+.4)));
      }
      break;
    }
    case 61: {
      move(2,1,12,5,lift(2),lift(3));line(T,1,12,8,11+wave(1));
      for(let i=0;i<3;i++)dot(W,10+2*i,(frame+i*3)%10);
      break;
    }
    case 62: {
      oval(W,7,6,5);line(K,7,6,7+wave(4),6-wave(4,Math.PI/2));
      box(T,10,9,12,10+lift(5));line(W,10,9,10,10+lift(4));
      break;
    }
    case 63: {
      box(T,3,2,12,12);oval(Y,10-lift(4),4+lift(4),2);peak(G,7,6,4);box(B,3,10,12,13);
      line(Y,9-lift(4),11,11-lift(4),11);
      break;
    }
    case 64: {
      move(3,8,13,15,wave(2),0);line(Y,8,6,8+wave(2),9);
      spark(W,7+wave(2),10,1+frame%2);
      break;
    }
    case 65: {
      const x=frame;
      line(H,x,11,x+4,11);box(Y,x+1,10,x+3,10);line(W,x-3,13,x+1,13);
      break;
    }
    case 66: {
      move(1,11,8,11,lift(6),-1);move(9,13,13,14,-lift(8),0);
      dot(W,13-wave(2),14);
      break;
    }
    case 67: {
      move(2,2,9,9,wave(1),0);
      for(let i=0;i<3;i++)line(W,1+i*5,13+wave(1,i),3+i*5,13+wave(1,i));
      break;
    }
    case 68: {
      for(const offset of [0,4,8,12]) {
        const a=angle+offset*Math.PI/8;
        oval(O,7+Math.round(5*Math.cos(a)),6+Math.round(4*Math.sin(a)),1);
      }
      line(G,5,12,3,11-wave(2));
      break;
    }
    case 69: {
      move(0,7,6,12,-2+lift(2),0);move(9,7,15,12,2-lift(2),0);
      if(frame>4&&frame<12)spark(Y,8,7,4-Math.abs(frame-8));
      break;
    }
    case 70: {
      move(1,1,13,7,0,lift(6));box(O,2,8,13,14);box(Y,0,8,15,10);box(R,6,8,9,14);box(W,11,11,12,12);
      if (frame<4||frame>13){dot(Y,5,6+lift(6));dot(Y,9,6+lift(6));}
      break;
    }
    case 71: {
      move(3,0,7,5,-lift(2),lift(1));move(9,0,13,5,lift(2),lift(1));
      if(frame===8||frame===9){dot(W,5,9);dot(W,11,9);}
      break;
    }
    case 72: {
      move(0,2,15,13,0,lift(2));box(T,0,14,15,15);
      for(const x of [0,15])dot(T,x,13-lift(5));
      break;
    }
    case 73: {
      const fall=Math.round(4*Math.sin(angle/2)**4);
      move(1,0,14,14,0,-fall);line(H,2,15,13,15);
      if(frame===2||frame===14) {spark(Y,1,11);spark(Y,14,11);}
      break;
    }
    case 74: {
      const a=angle-Math.PI/2;
      line(P,8,8,8+Math.round(6*Math.cos(a)),8+Math.round(6*Math.sin(a)));
      dot(W,8+wave(7),8-wave(7,Math.PI/2));
      break;
    }
    case 75: {
      line(Y,frame%8,8,frame%8+1,9);
      [R,O,Y,G,T,B,V].forEach((c,i)=>line(c,8,8,15,8+Math.round((i-3)*(1+lift(1)))));
      spark(W,9+frame%6,8);
      break;
    }
    case 76: {
      move(6,13,10,15,wave(3),0);
      move(2,4,13,10,wave(1),0);line(Y,1,11,14,11);
      if(Math.abs(wave(3))===3)line(T,1,3,0,7);
      break;
    }
    case 77: {
      const x=8+wave(7);
      spark(Y,x,8+Math.round(4*Math.sin(2*angle)));
      break;
    }
    case 78: {
      for(let i=0;i<4;i++){
        const h=2+Math.round(3*(1+Math.sin(angle+i*1.6)));
        box(B,1+i*4,1,2+i*4,14);
        box(T,1+i*4,Math.max(0,8-h),2+i*4,Math.min(15,8+h));
      }
      box(W,0,7,15,8);
      break;
    }
    case 79: {
      for(let i=0;i<5;i++){
        const rise=Math.round(2*Math.max(0,Math.sin(angle-i*.9)));
        move(i*3,2,i*3+2,13,0,-rise);
        if(rise===2)box(W,i*3,10,i*3+2,10);
      }
      break;
    }
  }
  const pixels: Dot[] = [];
  for(let y=0;y<18;y++)for(let x=0;x<18;x++) {
    const c=field[y][x];
    const up=field[y-1]?.[x], left=field[y][x-1], down=field[y+1]?.[x], right=field[y][x+1];
    if(c) {
      const shade=down!==c && right!==c ? 2 : up!==c || left!==c ? 0 : 1;
      pixels.push({x,y,colour:c[shade]});
    } else if(up || left || down || right) pixels.push({x,y,colour:ink});
  }
  return pixels;
}

